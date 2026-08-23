// apps/api/src/modules/auth/guards/jwt-auth.guard.ts
import { Injectable, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  constructor(private prisma: PrismaService) {
    super();
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const result = (await super.canActivate(context)) as boolean;
    if (!result) return false;

    const request = context.switchToHttp().getRequest();
    const user = request.user;
    if (user?.tenantId) {
      // نمرر الطلب كاملاً داخل سياق الـ tenant عبر Interceptor (لكن نكتفي بتعيين السياق هنا)
      // لكن الأفضل استخدام Interceptor، لكن سنقوم بتعيين السياق مؤقتاً باستخدام runWithTenant
      // ولكننا لا نستطيع استدعاء runWithTenant هكذا لأنها تحتاج إلى تنفيذ async.
      // لذا سنستخدم middleware أو interceptor بدلاً من ذلك.
      // لكن الحل البديل: سنقوم بتعيين tenantId في AsyncLocalStorage باستخدام middleware.
      // لذلك سنضيف TenantMiddleware منفصل.
      // لكن لتجنب التعقيد، سنقوم بإضافة Interceptor في main.ts.
    }
    return true;
  }
}// apps/api/src/modules/prisma/prisma.service.ts
import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { AsyncLocalStorage } from 'async_hooks';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  private readonly als = new AsyncLocalStorage<{ tenantId: string }>();

  constructor() {
    super({ log: ['error', 'warn'] });
    this.applyTenantMiddleware();
  }

  private applyTenantMiddleware() {
    const tenantModels = [
      'User', 'Product', 'Invoice', 'Customer', 'Supplier', 'Branch',
      'Inventory', 'Notification', 'AuditLog', 'AIPrediction',
      'AutomationTask', 'Setting', 'StockMovement'
    ];

    this.$use(async (params, next) => {
      const store = this.als.getStore();
      const tenantId = store?.tenantId;

      if (tenantModels.includes(params.model) && tenantId) {
        if (['findMany', 'findFirst', 'findUnique'].includes(params.action)) {
          params.args = {
            ...params.args,
            where: { ...params.args?.where, tenantId }
          };
        } else if (params.action === 'create') {
          params.args.data = { ...params.args.data, tenantId };
        } else if (['update', 'updateMany', 'delete', 'deleteMany'].includes(params.action)) {
          params.args = {
            ...params.args,
            where: { ...params.args?.where, tenantId }
          };
        }
      }
      return next(params);
    });
  }

  // تشغيل دالة ضمن سياق tenantId
  runWithTenant<T>(tenantId: string, fn: () => Promise<T>): Promise<T> {
    return this.als.run({ tenantId }, fn);
  }

  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}// apps/api/src/modules/common/tenant.middleware.ts
import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class TenantMiddleware implements NestMiddleware {
  constructor(private prisma: PrismaService) {}

  use(req: Request, res: Response, next: NextFunction) {
    const user = (req as any).user;
    if (user?.tenantId) {
      // نضع tenantId في السياق لكل استعلام Prisma خلال هذا الطلب
      this.prisma.runWithTenant(user.tenantId, async () => {
        next();
      });
    } else {
      next();
    }
  }
}// apps/api/src/app.module.ts (إضافة داخل imports)
import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { TenantMiddleware } from './modules/common/tenant.middleware';

@Module({ ... })
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(TenantMiddleware).forRoutes('*');
  }
}
// apps/api/src/modules/products/products.service.ts
import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { ProductStatus } from '@prisma/client';

@Injectable()
export class ProductsService {
  constructor(private prisma: PrismaService) {}

  async create(createProductDto: CreateProductDto, tenantId: string) {
    if (createProductDto.barcode) {
      const existing = await this.prisma.product.findUnique({
        where: { barcode: createProductDto.barcode }
      });
      if (existing) throw new BadRequestException('الباركود مستخدم مسبقاً');
    }
    const product = await this.prisma.product.create({
      data: { ...createProductDto, tenantId }
    });
    return product;
  }

  async findAll(tenantId: string, filters?: { category?: string; status?: ProductStatus; search?: string }) {
    const where: any = { tenantId };
    if (filters?.category) where.category = filters.category;
    if (filters?.status) where.status = filters.status;
    if (filters?.search) {
      where.OR = [
        { name: { contains: filters.search, mode: 'insensitive' } },
        { nameAr: { contains: filters.search, mode: 'insensitive' } },
        { barcode: { contains: filters.search, mode: 'insensitive' } },
        { sku: { contains: filters.search, mode: 'insensitive' } },
      ];
    }
    return this.prisma.product.findMany({
      where,
      include: {
        inventories: { // تأكد من أن العلاقة اسمها inventories
          select: { branchId: true, quantity: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
  }

  async findOne(id: string, tenantId: string) {
    const product = await this.prisma.product.findFirst({
      where: { id, tenantId },
      include: { inventories: { include: { branch: true } } }
    });
    if (!product) throw new NotFoundException('المنتج غير موجود');
    return product;
  }

  async update(id: string, updateProductDto: UpdateProductDto, tenantId: string) {
    const existing = await this.prisma.product.findFirst({ where: { id, tenantId } });
    if (!existing) throw new NotFoundException('المنتج غير موجود أو لا ينتمي للقطاع');
    return this.prisma.product.update({
      where: { id },
      data: updateProductDto
    });
  }

  async remove(id: string, tenantId: string) {
    const existing = await this.prisma.product.findFirst({ where: { id, tenantId } });
    if (!existing) throw new NotFoundException('المنتج غير موجود');
    await this.prisma.product.delete({ where: { id } });
    return { message: 'تم حذف المنتج بنجاح' };
  }

  // إضافة مخزون باستخدام نموذج Inventory فقط
  async addStock(productId: string, branchId: string, quantity: number, tenantId: string) {
    // التحقق من أن الفرع يتبع القطاع
    const branch = await this.prisma.branch.findFirst({ where: { id: branchId, tenantId } });
    if (!branch) throw new NotFoundException('الفرع غير موجود');

    const inventory = await this.prisma.inventory.upsert({
      where: { branchId_productId: { branchId, productId } },
      update: { quantity: { increment: quantity } },
      create: { branchId, productId, quantity, minStock: 0 }
    });

    await this.prisma.stockMovement.create({
      data: {
        productId,
        branchId,
        type: 'IN',
        quantity,
        referenceId: `STOCK-${Date.now()}`
      }
    });

    return inventory;
  }
}// apps/api/src/modules/inventory/inventory.service.ts
import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class InventoryService {
  constructor(private prisma: PrismaService) {}

  async getInventory(tenantId: string, branchId?: string) {
    const where: any = { product: { tenantId } };
    if (branchId) where.branchId = branchId;
    return this.prisma.inventory.findMany({
      where,
      include: { product: true, branch: true },
      orderBy: { quantity: 'asc' }
    });
  }

  async getLowStock(tenantId: string) {
    // جلب جميع المخزون مع المنتجات
    const all = await this.prisma.inventory.findMany({
      where: { product: { tenantId } },
      include: { product: true, branch: true }
    });
    // تصفية حسب minStock
    return all.filter(item => item.quantity <= item.product.minStock);
  }

  async adjustStock(tenantId: string, inventoryId: string, quantityChange: number) {
    const inventory = await this.prisma.inventory.findFirst({
      where: { id: inventoryId, product: { tenantId } }
    });
    if (!inventory) throw new NotFoundException('عنصر المخزون غير موجود');

    const newQuantity = inventory.quantity + quantityChange;
    if (newQuantity < 0) throw new BadRequestException('المخزون غير كافٍ');

    const updated = await this.prisma.inventory.update({
      where: { id: inventoryId },
      data: { quantity: newQuantity }
    });

    await this.prisma.stockMovement.create({
      data: {
        productId: inventory.productId,
        branchId: inventory.branchId,
        type: quantityChange > 0 ? 'IN' : 'OUT',
        quantity: Math.abs(quantityChange),
        referenceId: `ADJ-${Date.now()}`
      }
    });

    return updated;
  }

  async transferStock(tenantId: string, productId: string, fromBranchId: string, toBranchId: string, quantity: number) {
    // التحقق من صحة الفروع
    const branches = await this.prisma.branch.findMany({
      where: { id: { in: [fromBranchId, toBranchId] }, tenantId }
    });
    if (branches.length !== 2) throw new BadRequestException('أحد الفروع غير صحيح');

    const fromInventory = await this.prisma.inventory.findFirst({
      where: { productId, branchId: fromBranchId, product: { tenantId } }
    });
    if (!fromInventory || fromInventory.quantity < quantity) {
      throw new BadRequestException('المخزون غير كافٍ في الفرع المصدر');
    }

    await this.prisma.$transaction([
      this.prisma.inventory.update({
        where: { id: fromInventory.id },
        data: { quantity: { decrement: quantity } }
      }),
      this.prisma.inventory.upsert({
        where: { branchId_productId: { branchId: toBranchId, productId } },
        update: { quantity: { increment: quantity } },
        create: { branchId: toBranchId, productId, quantity }
      })
    ]);

    await this.prisma.stockMovement.create({
      data: {
        productId,
        branchId: fromBranchId,
        type: 'TRANSFER',
        quantity,
        referenceId: `TRF-${Date.now()}`
      }
    });

    return { message: 'تم نقل المخزون بنجاح' };
  }
}// apps/api/src/modules/invoices/invoices.service.ts
import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateInvoiceDto } from './dto/create-invoice.dto';
import { InvoiceStatus, PaymentMethod } from '@prisma/client';
import { SocketGateway } from '../socket/socket.gateway';
import { AutomationService } from '../automation/automation.service';

@Injectable()
export class InvoicesService {
  constructor(
    private prisma: PrismaService,
    private socketGateway: SocketGateway,
    private automationService: AutomationService,
  ) {}

  async create(createInvoiceDto: CreateInvoiceDto, tenantId: string, userId: string) {
    const { items, customerId, branchId, discount = 0, tax = 0 } = createInvoiceDto;

    // التحقق من المخزون
    for (const item of items) {
      const inventory = await this.prisma.inventory.findFirst({
        where: { productId: item.productId, branchId }
      });
      if (!inventory || inventory.quantity < item.quantity) {
        throw new BadRequestException(`المخزون غير كافٍ للمنتج ${item.productId}`);
      }
    }

    let totalAmount = 0;
    const invoiceItems = [];
    for (const item of items) {
      const product = await this.prisma.product.findFirst({
        where: { id: item.productId, tenantId }
      });
      if (!product) throw new NotFoundException(`المنتج ${item.productId} غير موجود`);

      const unitPrice = product.price;
      const cost = product.cost; // حفظ التكلفة
      const itemTotal = unitPrice * item.quantity - (item.discount || 0);
      totalAmount += itemTotal;

      invoiceItems.push({
        productId: item.productId,
        quantity: item.quantity,
        unitPrice,
        cost, // 👈 إضافة
        totalPrice: itemTotal,
        discount: item.discount || 0,
        tax: 0,
      });
    }
    totalAmount = totalAmount - discount + tax;

    const invoiceNumber = `INV-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

    const invoice = await this.prisma.$transaction(async (prisma) => {
      const newInvoice = await prisma.invoice.create({
        data: {
          invoiceNumber,
          customerId,
          branchId,
          totalAmount,
          discount,
          tax,
          status: InvoiceStatus.Paid,
          paymentMethod: PaymentMethod.Cash,
          createdById: userId,
          tenantId,
          items: { create: invoiceItems },
        },
        include: { items: true },
      });

      // خصم المخزون
      for (const item of items) {
        await prisma.inventory.update({
          where: { branchId_productId: { branchId, productId: item.productId } },
          data: { quantity: { decrement: item.quantity } }
        });
        await prisma.stockMovement.create({
          data: {
            productId: item.productId,
            branchId,
            type: 'OUT',
            quantity: item.quantity,
            referenceId: invoiceNumber,
            userId,
          }
        });
      }

      return newInvoice;
    });

    this.socketGateway.emitToTenant(tenantId, 'invoice-created', invoice);
    this.automationService.triggerEvent('InvoiceCreated', { tenantId, invoiceId: invoice.id });

    return invoice;
  }

  // باقي الدوال (findAll, findOne, cancel) تبقى كما هي مع إضافة التحقق من tenantId
  async findAll(tenantId: string, filters?: { status?: InvoiceStatus; from?: string; to?: string }) {
    const where: any = { tenantId };
    if (filters?.status) where.status = filters.status;
    if (filters?.from && filters?.to) {
      where.createdAt = { gte: new Date(filters.from), lte: new Date(filters.to) };
    }
    return this.prisma.invoice.findMany({
      where,
      include: { customer: true, branch: true, items: { include: { product: true } } },
      orderBy: { createdAt: 'desc' }
    });
  }

  async findOne(id: string, tenantId: string) {
    const invoice = await this.prisma.invoice.findFirst({
      where: { id, tenantId },
      include: { customer: true, branch: true, items: { include: { product: true } }, payments: true }
    });
    if (!invoice) throw new NotFoundException('الفاتورة غير موجودة');
    return invoice;
  }

  async cancel(id: string, tenantId: string) {
    const invoice = await this.prisma.invoice.findFirst({
      where: { id, tenantId },
      include: { items: true }
    });
    if (!invoice) throw new NotFoundException('الفاتورة غير موجودة');
    if (invoice.status === InvoiceStatus.Cancelled) {
      throw new BadRequestException('الفاتورة ملغاة بالفعل');
    }

    await this.prisma.$transaction(async (prisma) => {
      for (const item of invoice.items) {
        await prisma.inventory.update({
          where: { branchId_productId: { branchId: invoice.branchId, productId: item.productId } },
          data: { quantity: { increment: item.quantity } }
        });
      }
      await prisma.invoice.update({
        where: { id },
        data: { status: InvoiceStatus.Cancelled }
      });
    });

    return { message: 'تم إلغاء الفاتورة وإعادة المخزون' };
  }
}// apps/api/src/modules/dashboard/dashboard.service.ts
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  async getKPIs(tenantId: string, branchId?: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const where: any = { tenantId, createdAt: { gte: today, lt: tomorrow } };
    if (branchId) where.branchId = branchId;

    const salesToday = await this.prisma.invoice.aggregate({
      where,
      _sum: { totalAmount: true },
      _count: true,
    });

    // الربح اليوم باستخدام cost المخزنة في InvoiceItem
    const invoicesToday = await this.prisma.invoice.findMany({
      where,
      include: { items: true } // لا حاجة لجلب product، لأن cost موجود
    });
    let profitToday = 0;
    for (const inv of invoicesToday) {
      for (const item of inv.items) {
        profitToday += (item.unitPrice - item.cost) * item.quantity;
      }
    }

    const invoiceCount = await this.prisma.invoice.count({ where });

    // أقل مخزون
    const lowStock = await this.prisma.inventory.findMany({
      where: { product: { tenantId } },
      include: { product: true }
    });
    const criticalLow = lowStock.filter(inv => inv.quantity <= inv.product.minStock).length;

    return {
      salesToday: salesToday._sum.totalAmount || 0,
      profitToday,
      invoiceCount: salesToday._count,
      lowStockItems: criticalLow,
    };
  }

  // باقي الدوال (getSalesChart, getTopProducts, getSalesByBranch) تبقى كما هي
  // ...
}// apps/api/src/modules/socket/socket.gateway.ts
import { WebSocketGateway, WebSocketServer, SubscribeMessage, OnGatewayConnection, OnGatewayDisconnect } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger } from '@nestjs/common';

@WebSocketGateway({ cors: { origin: '*' }, namespace: '/' })
export class SocketGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer() server: Server;
  private readonly logger = new Logger(SocketGateway.name);

  handleConnection(client: Socket) {
    const tenantId = client.handshake.query.tenantId as string;
    if (tenantId) {
      client.join(`tenant:${tenantId}`);
      this.logger.log(`Client ${client.id} joined tenant ${tenantId}`);
    }
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected: ${client.id}`);
  }

  emitToTenant(tenantId: string, event: string, data: any) {
    this.server.to(`tenant:${tenantId}`).emit(event, data);
  }

  @SubscribeMessage('joinTenant')
  handleJoinTenant(client: Socket, payload: { tenantId: string }) {
    if (payload.tenantId) {
      client.join(`tenant:${payload.tenantId}`);
    }
  }

  @SubscribeMessage('ping')
  handlePing(client: Socket, payload: any) {
    client.emit('pong', { received: payload, timestamp: Date.now() });
  }
}// apps/api/src/modules/dashboard/dashboard.service.ts
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  async getKPIs(tenantId: string, branchId?: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const where: any = { tenantId, createdAt: { gte: today, lt: tomorrow } };
    if (branchId) where.branchId = branchId;

    const salesToday = await this.prisma.invoice.aggregate({
      where,
      _sum: { totalAmount: true },
      _count: true,
    });

    // الربح اليوم باستخدام cost المخزنة في InvoiceItem
    const invoicesToday = await this.prisma.invoice.findMany({
      where,
      include: { items: true } // لا حاجة لجلب product، لأن cost موجود
    });
    let profitToday = 0;
    for (const inv of invoicesToday) {
      for (const item of inv.items) {
        profitToday += (item.unitPrice - item.cost) * item.quantity;
      }
    }

    const invoiceCount = await this.prisma.invoice.count({ where });

    // أقل مخزون
    const lowStock = await this.prisma.inventory.findMany({
      where: { product: { tenantId } },
      include: { product: true }
    });
    const criticalLow = lowStock.filter(inv => inv.quantity <= inv.product.minStock).length;

    return {
      salesToday: salesToday._sum.totalAmount || 0,
      profitToday,
      invoiceCount: salesToday._count,
      lowStockItems: criticalLow,
    };
  }

  // باقي الدوال (getSalesChart, getTopProducts, getSalesByBranch) تبقى كما هي
  // ...
}// apps/api/src/modules/automation/automation.service.ts
import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { MailService } from '../mail/mail.service';

@Injectable()
export class AutomationService {
  private readonly logger = new Logger(AutomationService.name);

  constructor(private prisma: PrismaService, private mailService: MailService) {}

  async triggerEvent(event: string, payload: any) {
    const automations = await this.prisma.automationTask.findMany({
      where: { trigger: event, isActive: true }
    });
    for (const automation of automations) {
      this.executeAutomation(automation, payload).catch(err => {
        this.logger.error(`فشل تنفيذ الأتمتة ${automation.id}: ${err.message}`);
      });
    }
  }

  private async executeAutomation(automation: any, payload: any) {
    switch (automation.action) {
      case 'SendNotification':
        await this.sendNotification(automation, payload);
        break;
      case 'SendEmail':
        await this.sendEmail(automation, payload);
        break;
      case 'AdjustStock':
        // منطق مخصص
        break;
      default:
        this.logger.warn(`Action ${automation.action} غير مدعوم`);
    }
  }

  private async sendNotification(automation: any, payload: any) {
    const title = automation.config?.title || 'تنبيه';
    const message = automation.config?.message || 'حدث نظام';
    const level = automation.config?.level || 'Info';
    await this.prisma.notification.create({
      data: {
        tenantId: payload.tenantId,
        type: 'Automation',
        title,
        message,
        level,
        metadata: payload,
      }
    });
  }

  private async sendEmail(automation: any, payload: any) {
    const to = automation.config?.to || 'admin@example.com';
    const subject = automation.config?.subject || 'تنبيه';
    const body = automation.config?.body || 'حدث نظام';
    await this.mailService.sendMail(to, subject, body);
  }
}// apps/api/src/modules/auth/auth.service.ts (إضافة دوال refreshToken وتعديل login)
import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import { MailService } from '../mail/mail.service';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { SendOtpDto } from './dto/send-otp.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private mailService: MailService,
  ) {}

  async login(loginDto: LoginDto) {
    const { email, password } = loginDto;
    const user = await this.prisma.user.findUnique({
      where: { email },
      include: { tenant: true }
    });
    if (!user || !user.isActive) throw new UnauthorizedException('بيانات الدخول غير صحيحة');

    const isValid = await bcrypt.compare(password, user.passwordHash);
    if (!isValid) throw new UnauthorizedException('بيانات الدخول غير صحيحة');

    await this.prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() }
    });

    const accessToken = this.generateToken(user);
    const refreshToken = crypto.randomBytes(64).toString('hex');
    await this.prisma.refreshToken.create({
      data: {
        token: refreshToken,
        userId: user.id,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 أيام
      }
    });

    return {
      user: this.sanitizeUser(user),
      accessToken,
      refreshToken
    };
  }

  // دوال أخرى (register, sendOtp, verifyOtp) تبقى كما هي

  async refreshToken(refreshToken: string) {
    const stored = await this.prisma.refreshToken.findUnique({
      where: { token: refreshToken },
      include: { user: true }
    });
    if (!stored || stored.expiresAt < new Date()) {
      throw new UnauthorizedException('رمز التحديث غير صالح');
    }
    const newAccessToken = this.generateToken(stored.user);
    return { accessToken: newAccessToken };
  }

  private generateToken(user: any) {
    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
      tenantId: user.tenantId,
      fullName: user.fullName,
    };
    return this.jwtService.sign(payload);
  }

  private sanitizeUser(user: any) {
    const { passwordHash, otpCode, otpExpiresAt, ...safeUser } = user;
    return safeUser;
  }
}
// apps/api/src/modules/auth/auth.controller.ts (إضافة داخل class)
@Post('refresh')
@ApiOperation({ summary: 'تجديد التوكن' })
async refresh(@Body('refreshToken') refreshToken: string) {
  return this.authService.refreshToken(refreshToken);
}// apps/api/src/app.module.ts
import { Module, MiddlewareConsumer, NestModule } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { AuthModule } from './modules/auth/auth.module';
import { PrismaService } from './modules/prisma/prisma.service';
import { MailService } from './modules/mail/mail.service';
import { JwtAuthGuard } from './modules/auth/guards/jwt-auth.guard';
import { RolesGuard } from './modules/auth/guards/roles.guard';
import { ProductsModule } from './modules/products/products.module';
import { InventoryModule } from './modules/inventory/inventory.module';
import { InvoicesModule } from './modules/invoices/invoices.module';
import { CustomersModule } from './modules/customers/customers.module';
import { DashboardModule } from './modules/dashboard/dashboard.module';
import { AiModule } from './modules/ai/ai.module';
import { AutomationModule } from './modules/automation/automation.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { PublicPortalModule } from './modules/public-portal/public-portal.module';
import { SocketModule } from './modules/socket/socket.module';
import { TenantMiddleware } from './modules/common/tenant.middleware';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, envFilePath: ['.env', '../../.env'] }),
    ThrottlerModule.forRoot({ ttl: 60, limit: 10 }),
    AuthModule,
    ProductsModule,
    InventoryModule,
    InvoicesModule,
    CustomersModule,
    DashboardModule,
    AiModule,
    AutomationModule,
    NotificationsModule,
    PublicPortalModule,
    SocketModule,
  ],
  providers: [
    PrismaService,
    MailService,
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
    { provide: APP_GUARD, useClass: ThrottlerGuard }, // إضافة ThrottlerGuard كـ APP_GUARD
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(TenantMiddleware).forRoutes('*');
  }
}// apps/api/src/main.ts (كما هو مع إضافة maybe compression)
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import * as compression from 'compression';
import * as helmet from 'helmet';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);
  const port = configService.get('PORT', 3001);

  app.enableCors({ origin: process.env.FRONTEND_URL || 'http://localhost:3000', credentials: true });
  app.use(helmet());
  app.use(compression());

  app.useGlobalPipes(
    new ValidationPipe({ whitelist: true, transform: true, forbidNonWhitelisted: true })
  );

  const config = new DocumentBuilder()
    .setTitle('SIMS API')
    .setDescription('نظام SIMS - Smart Integrated Management System')
    .setVersion('2.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  await app.listen(port);
  console.log(`SIMS API running on: http://localhost:${port}`);
  console.log(`Swagger docs: http://localhost:${port}/api/docs`);
}
bootstrap();// apps/api/src/modules/common/tenant.middleware.ts
import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class TenantMiddleware implements NestMiddleware {
  constructor(private prisma: PrismaService) {}

  use(req: Request, res: Response, next: NextFunction) {
    const user = (req as any).user;
    if (user?.tenantId) {
      this.prisma.runWithTenant(user.tenantId, async () => {
        next();
      });
    } else {
      next();
    }
  }
}
// apps/api/src/modules/common/tenant.middleware.ts
import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class TenantMiddleware implements NestMiddleware {
  constructor(private prisma: PrismaService) {}

  use(req: Request, res: Response, next: NextFunction) {
    const user = (req as any).user;
    if (user?.tenantId) {
      this.prisma.runWithTenant(user.tenantId, async () => {
        next();
      });
    } else {
      next();
    }
  }
}// أضف هذا النموذج في ملف schema.prisma
model RefreshToken {
  id        String   @id @default(cuid())
  token     String   @unique
  userId    String
  user      User     @relation(fields: [userId], references: [id])
  expiresAt DateTime
  createdAt DateTime @default(now())
}// apps/web/app/dashboard/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Header from '@/components/Header';
import api from '@/lib/api';
import { useRouter } from 'next/navigation';
import { isAuthenticated } from '@/lib/auth';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

export default function DashboardPage() {
  const { t } = useTranslation();
  const router = useRouter();
  const [kpis, setKpis] = useState({ salesToday: 0, profitToday: 0, invoiceCount: 0, lowStockItems: 0 });
  const [salesChart, setSalesChart] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [salesByBranch, setSalesByBranch] = useState([]);

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push('/');
      return;
    }
    const fetchData = async () => {
      try {
        const [kpiRes, chartRes, topRes, branchRes] = await Promise.all([
          api.get('/dashboard/kpis'),
          api.get('/dashboard/sales-chart'),
          api.get('/dashboard/top-products'),
          api.get('/dashboard/sales-by-branch'),
        ]);
        setKpis(kpiRes.data);
        setSalesChart(chartRes.data);
        setTopProducts(topRes.data);
        setSalesByBranch(branchRes.data);
      } catch (err) {
        console.error('Error fetching dashboard data', err);
      }
    };
    fetchData();
  }, [router]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Header />
      <main className="container mx-auto p-4">
        <h1 className="mb-6 text-2xl font-bold text-gray-800 dark:text-white">{t('dashboard.title')}</h1>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <KpiCard title={t('dashboard.salesToday')} value={kpis.salesToday} color="green" />
          <KpiCard title={t('dashboard.profitToday')} value={kpis.profitToday} color="blue" />
          <KpiCard title={t('dashboard.invoiceCount')} value={kpis.invoiceCount} color="yellow" />
          <KpiCard title={t('dashboard.lowStock')} value={kpis.lowStockItems} color="red" />
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="rounded-lg bg-white p-4 shadow dark:bg-gray-800">
            <h2 className="mb-4 text-lg font-semibold">مبيعات آخر 30 يوم</h2>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={salesChart}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="total" stroke="#8884d8" />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="rounded-lg bg-white p-4 shadow dark:bg-gray-800">
            <h2 className="mb-4 text-lg font-semibold">أفضل 10 منتجات</h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={topProducts}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="quantity" fill="#82ca9d" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </main>
    </div>
  );
}

function KpiCard({ title, value, color }: { title: string; value: number; color: string }) {
  const colorClasses = {
    green: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
    blue: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
    yellow: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
    red: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
  };
  return (
    <div className={`rounded-lg p-4 shadow ${colorClasses[color]}`}>
      <div className="text-sm font-medium">{title}</div>
      <div className="mt-2 text-2xl font-bold">{value.toLocaleString()}</div>
    </div>
  );
}// apps/web/lib/auth.ts
export function setToken(token: string) {
  localStorage.setItem('sims_token', token);
}
export function getToken(): string | null {
  return localStorage.getItem('sims_token');
}
export function removeToken() {
  localStorage.removeItem('sims_token');
  localStorage.removeItem('sims_refresh_token');
}
export function isAuthenticated(): boolean {
  return !!getToken();
}
export function setRefreshToken(token: string) {
  localStorage.setItem('sims_refresh_token', token);
}
export function getRefreshToken(): string | null {
  return localStorage.getItem('sims_refresh_token');
}
# Database
DATABASE_URL=postgresql://sims_user:sims_password@localhost:5432/sims_db?schema=public

# JWT
JWT_SECRET=your_super_secret_jwt_key_2024
JWT_EXPIRES_IN=1d

# Email
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
SMTP_FROM=noreply@sims.com.sd

# Redis (اختياري)
REDIS_URL=redis://localhost:6379

# OpenAI (اختياري)
OPENAI_API_KEY=sk-...

# Frontend URL for CORS
FRONTEND_URL=http://localhost:3000

# Server port
PORT=3001"dependencies": {
  "@nestjs/throttler": "^5.0.0",
  ...
}// apps/api/src/modules/products/products.service.spec.ts
import { Test } from '@nestjs/testing';
import { ProductsService } from './products.service';
import { PrismaService } from '../prisma/prisma.service';

describe('ProductsService', () => {
  let service: ProductsService;
  let prisma: PrismaService;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [ProductsService, PrismaService],
    }).compile();
    service = module.get(ProductsService);
    prisma = module.get(PrismaService);
  });

  it('should create a product', async () => {
    const dto = { name: 'Test', sku: 'TST', price: 10, cost: 5, minStock: 1, maxStock: 10, status: 'Active', isPublic: true };
    prisma.product.create = jest.fn().mockResolvedValue({ id: '1', ...dto, tenantId: 'tenant1' });
    const result = await service.create(dto, 'tenant1');
    expect(result).toHaveProperty('id');
  });
});
