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
    const tenantModels = ['User', 'Product', 'Invoice', 'Customer', 'Supplier', 'Branch', 'Inventory', 'Notification', 'AuditLog', 'AIPrediction', 'AutomationTask', 'Setting', 'StockMovement'];
    
    this.$use(async (params, next) => {
      const store = this.als.getStore();
      const tenantId = store?.tenantId;

      if (tenantModels.includes(params.model) && tenantId) {
        // إضافة شرط tenantId لجميع العمليات
        if (params.action === 'findMany' || params.action === 'findFirst' || params.action === 'findUnique') {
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

  async onModuleInit() { await this.$connect(); }
  async onModuleDestroy() { await this.$disconnect(); }
}
import { Injectable, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  constructor(private prisma: PrismaService) { super(); }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const result = (await super.canActivate(context)) as boolean;
    if (!result) return false;
    const request = context.switchToHttp().getRequest();
    const user = request.user;
    if (user?.tenantId) {
      // تخزين tenantId في AsyncLocalStorage
      this.prisma.runWithTenant(user.tenantId, async () => {});
      // نعيد تعيين المستخدم في الطلب بعد السياق
    }
    return true;
  }
}
async addStock(productId: string, branchId: string, quantity: number, tenantId: string) {
  // التأكد من أن الفرع يتبع القطاع
  const branch = await this.prisma.branch.findFirst({ where: { id: branchId, tenantId } });
  if (!branch) throw new NotFoundException('الفرع غير موجود');
  
  const inventory = await this.prisma.inventory.upsert({
    where: { branchId_productId: { branchId, productId } },
    update: { quantity: { increment: quantity } },
    create: { branchId, productId, quantity, minStock: 0 },
  });
  // تسجيل حركة المخزون...
  return inventory;
}
// ProductsService.findAll
include: {
  inventories: { // تغيير الاسم من branchProducts إلى inventories
    select: { branchId: true, quantity: true },
  },
}