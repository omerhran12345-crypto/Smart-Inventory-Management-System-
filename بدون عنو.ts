// apps/api/src/modules/inventory/inventory.service.ts
import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class InventoryService {
  constructor(private prisma: PrismaService) {}

  // الحصول على المخزون الكامل للقطاع
  async getInventory(tenantId: string, branchId?: string) {
    const where: any = { product: { tenantId } };
    if (branchId) where.branchId = branchId;

    return this.prisma.inventory.findMany({
      where,
      include: {
        product: true,
        branch: true,
      },
      orderBy: { quantity: 'asc' },
    });
  }

  // الحصول على عناصر منخفضة المخزون
  async getLowStock(tenantId: string) {
    const lowStock = await this.prisma.inventory.findMany({
      where: {
        product: { tenantId },
        quantity: { lte: this.prisma.inventory.fields.minStock }, // نستخدم minStock من المنتج
      },
      include: { product: true, branch: true },
    });

    // تصفية حسب minStock الفعلي للمنتج
    return lowStock.filter((item) => item.quantity <= item.product.minStock);
  }

  // تعديل المخزون (إضافة/خصم)
  async adjustStock(tenantId: string, inventoryId: string, quantityChange: number) {
    const inventory = await this.prisma.inventory.findFirst({
      where: { id: inventoryId, product: { tenantId } },
    });
    if (!inventory) throw new NotFoundException('عنصر المخزون غير موجود');

    const newQuantity = inventory.quantity + quantityChange;
    if (newQuantity < 0) throw new BadRequestException('المخزون غير كافٍ');

    const updated = await this.prisma.inventory.update({
      where: { id: inventoryId },
      data: { quantity: newQuantity },
    });

    // تسجيل حركة المخزون
    await this.prisma.stockMovement.create({
      data: {
        productId: inventory.productId,
        branchId: inventory.branchId,
        type: quantityChange > 0 ? 'IN' : 'OUT',
        quantity: Math.abs(quantityChange),
        referenceId: `ADJ-${Date.now()}`,
      },
    });

    return updated;
  }

  // نقل مخزون بين فروع
  async transferStock(tenantId: string, productId: string, fromBranchId: string, toBranchId: string, quantity: number) {
    const fromInventory = await this.prisma.inventory.findFirst({
      where: { productId, branchId: fromBranchId, product: { tenantId } },
    });
    if (!fromInventory || fromInventory.quantity < quantity) {
      throw new BadRequestException('المخزون غير كافٍ في الفرع المصدر');
    }

    await this.prisma.$transaction([
      this.prisma.inventory.update({
        where: { id: fromInventory.id },
        data: { quantity: { decrement: quantity } },
      }),
      this.prisma.inventory.upsert({
        where: {
          branchId_productId: { branchId: toBranchId, productId },
        },
        update: { quantity: { increment: quantity } },
        create: { branchId: toBranchId, productId, quantity },
      }),
    ]);

    // تسجيل حركة المخزون
    await this.prisma.stockMovement.create({
      data: {
        productId,
        branchId: fromBranchId,
        type: 'TRANSFER',
        quantity,
        referenceId: `TRF-${Date.now()}`,
      },
    });

    return { message: 'تم نقل المخزون بنجاح' };
  }
}