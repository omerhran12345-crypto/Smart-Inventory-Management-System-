// apps/api/src/modules/prisma/prisma.service.ts
import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { Request } from 'express';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  constructor() {
    super({
      log: ['error', 'warn'],
    });

    // تطبيق Middleware للعزل التلقائي حسب tenant_id
    this.$use(async (params, next) => {
      // الحصول على tenant_id من السياق (يتم ضبطه في الطلب)
      const tenantId = (params as any)?.tenantId || null;

      // إذا كانت العملية على نموذج يدعم Multi-Tenancy
      const tenantModels = ['User', 'Product', 'Invoice', 'Customer', 'Supplier', 'Branch', 'Inventory', 'Notification', 'AuditLog', 'AIPrediction', 'AutomationTask', 'Setting', 'StockMovement'];
      
      if (tenantModels.includes(params.model) && tenantId) {
        // إضافة شرط tenant_id للقراءة
        if (params.action === 'findMany' || params.action === 'findFirst' || params.action === 'findUnique') {
          params.args = {
            ...params.args,
            where: {
              ...params.args?.where,
              tenantId: tenantId,
            },
          };
        }
        // للعمليات الأخرى مثل create، نتأكد من إضافة tenant_id تلقائياً
        else if (params.action === 'create') {
          params.args.data = {
            ...params.args.data,
            tenantId: tenantId,
          };
        }
        // للتحديث، نضيف شرط tenant_id في where لضمان عدم التعديل على بيانات قطاع آخر
        else if (params.action === 'update' || params.action === 'updateMany' || params.action === 'delete' || params.action === 'deleteMany') {
          params.args = {
            ...params.args,
            where: {
              ...params.args?.where,
              tenantId: tenantId,
            },
          };
        }
      }

      return next(params);
    });
  }

  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }

  // طريقة لتعيين tenant_id في سياق الطلب
  setTenantId(tenantId: string) {
    (this as any).tenantId = tenantId;
  }
}