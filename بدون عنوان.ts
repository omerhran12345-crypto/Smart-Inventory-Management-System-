// apps/api/src/modules/products/products.service.ts
import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { ProductStatus } from '@prisma/client';

@Injectable()
export class ProductsService {
  constructor(private prisma: PrismaService) {}

  // إنشاء منتج جديد
  async create(createProductDto: CreateProductDto, tenantId: string) {
    // التحقق من عدم تكرار SKU أو Barcode
    if (createProductDto.barcode) {
      const existingBarcode = await this.prisma.product.findUnique({
        where: { barcode: createProductDto.barcode },
      });
      if (existingBarcode) {
        throw new BadRequestException('الباركود مستخدم مسبقاً');
      }
    }

    const product = await this.prisma.product.create({
      data: {
        ...createProductDto,
        tenantId,
      },
    });
    return product;
  }

  // الحصول على جميع المنتجات مع التصفية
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
        branchProducts: {
          select: { branchId: true, quantity: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  // الحصول على منتج محدد
  async findOne(id: string, tenantId: string) {
    const product = await this.prisma.product.findFirst({
      where: { id, tenantId },
      include: {
        branchProducts: { include: { branch: true } },
      },
    });
    if (!product) {
      throw new NotFoundException('المنتج غير موجود');
    }
    return product;
  }

  // تحديث منتج
  async update(id: string, updateProductDto: UpdateProductDto, tenantId: string) {
    const existing = await this.prisma.product.findFirst({
      where: { id, tenantId },
    });
    if (!existing) throw new NotFoundException('المنتج غير موجود');

    return this.prisma.product.update({
      where: { id },
      data: updateProductDto,
    });
  }

  // حذف منتج
  async remove(id: string, tenantId: string) {
    const existing = await this.prisma.product.findFirst({
      where: { id, tenantId },
    });
    if (!existing) throw new NotFoundException('المنتج غير موجود');

    await this.prisma.product.delete({ where: { id } });
    return { message: 'تم حذف المنتج بنجاح' };
  }

  // إضافة مخزون لمنتج في فرع معين
  async addStock(productId: string, branchId: string, quantity: number, tenantId: string) {
    const branchProduct = await this.prisma.branchProduct.upsert({
      where: {
        branchId_productId: { branchId, productId },
      },
      update: { quantity: { increment: quantity } },
      create: { branchId, productId, quantity },
    });

    // تسجيل حركة المخزون
    await this.prisma.stockMovement.create({
      data: {
        productId,
        branchId,
        type: 'IN',
        quantity,
        referenceId: `STOCK-${Date.now()}`,
        userId: null, // يمكن تمريره من الطلب
      },
    });

    return branchProduct;
  }

  // التحقق من انخفاض المخزون
  async checkLowStock(tenantId: string) {
    const lowStockProducts = await this.prisma.branchProduct.findMany({
      where: {
        product: { tenantId },
        quantity: { lte: this.prisma.branchProduct.fields.minStock }, // استعلام معقد قليلاً
      },
      include: { product: true, branch: true },
    });
    return lowStockProducts;
  }
}