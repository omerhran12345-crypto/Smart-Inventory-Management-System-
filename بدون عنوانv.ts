// apps/api/src/modules/invoices/invoices.service.ts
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

  // إنشاء فاتورة جديدة (مع خصم المخزون تلقائياً)
  async create(createInvoiceDto: CreateInvoiceDto, tenantId: string, userId: string) {
    const { items, customerId, branchId, discount = 0, tax = 0 } = createInvoiceDto;

    // التحقق من توفر المخزون
    for (const item of items) {
      const inventory = await this.prisma.inventory.findFirst({
        where: { productId: item.productId, branchId },
      });
      if (!inventory || inventory.quantity < item.quantity) {
        throw new BadRequestException(`المخزون غير كافٍ للمنتج ${item.productId}`);
      }
    }

    // حساب الإجمالي
    let totalAmount = 0;
    const invoiceItems = [];
    for (const item of items) {
      const product = await this.prisma.product.findFirst({
        where: { id: item.productId, tenantId },
      });
      if (!product) throw new NotFoundException(`المنتج ${item.productId} غير موجود`);
      const unitPrice = product.price;
      const itemTotal = unitPrice * item.quantity - (item.discount || 0);
      totalAmount += itemTotal;
      invoiceItems.push({
        productId: item.productId,
        quantity: item.quantity,
        unitPrice,
        totalPrice: itemTotal,
        discount: item.discount || 0,
        tax: 0,
      });
    }
    totalAmount = totalAmount - discount + tax;

    // إنشاء رقم فاتورة فريد
    const invoiceNumber = `INV-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

    // بدء معاملة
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
          items: {
            create: invoiceItems,
          },
        },
        include: { items: true },
      });

      // خصم المخزون
      for (const item of items) {
        await prisma.inventory.update({
          where: {
            branchId_productId: { branchId, productId: item.productId },
          },
          data: { quantity: { decrement: item.quantity } },
        });
        // تسجيل حركة المخزون
        await prisma.stockMovement.create({
          data: {
            productId: item.productId,
            branchId,
            type: 'OUT',
            quantity: item.quantity,
            referenceId: invoiceNumber,
            userId,
          },
        });
      }

      return newInvoice;
    });

    // إرسال حدث Real-time
    this.socketGateway.emitToTenant(tenantId, 'invoice-created', invoice);

    // تفعيل الأتمتة
    this.automationService.triggerEvent('InvoiceCreated', { tenantId, invoiceId: invoice.id });

    return invoice;
  }

  // الحصول على جميع الفواتير
  async findAll(tenantId: string, filters?: { status?: InvoiceStatus; from?: string; to?: string }) {
    const where: any = { tenantId };
    if (filters?.status) where.status = filters.status;
    if (filters?.from && filters?.to) {
      where.createdAt = {
        gte: new Date(filters.from),
        lte: new Date(filters.to),
      };
    }
    return this.prisma.invoice.findMany({
      where,
      include: {
        customer: true,
        branch: true,
        items: { include: { product: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  // الحصول على فاتورة محددة
  async findOne(id: string, tenantId: string) {
    const invoice = await this.prisma.invoice.findFirst({
      where: { id, tenantId },
      include: {
        customer: true,
        branch: true,
        items: { include: { product: true } },
        payments: true,
      },
    });
    if (!invoice) throw new NotFoundException('الفاتورة غير موجودة');
    return invoice;
  }

  // إلغاء فاتورة وإعادة المخزون
  async cancel(id: string, tenantId: string) {
    const invoice = await this.prisma.invoice.findFirst({
      where: { id, tenantId },
      include: { items: true },
    });
    if (!invoice) throw new NotFoundException('الفاتورة غير موجودة');
    if (invoice.status === InvoiceStatus.Cancelled) {
      throw new BadRequestException('الفاتورة ملغاة بالفعل');
    }

    await this.prisma.$transaction(async (prisma) => {
      // إعادة المخزون
      for (const item of invoice.items) {
        await prisma.inventory.update({
          where: {
            branchId_productId: { branchId: invoice.branchId, productId: item.productId },
          },
          data: { quantity: { increment: item.quantity } },
        });
      }
      // تحديث حالة الفاتورة
      await prisma.invoice.update({
        where: { id },
        data: { status: InvoiceStatus.Cancelled },
      });
    });

    return { message: 'تم إلغاء الفاتورة وإعادة المخزون' };
  }
}