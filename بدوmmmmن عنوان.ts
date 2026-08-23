// apps/api/src/modules/public-portal/public-portal.service.ts
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class PublicPortalService {
  constructor(private prisma: PrismaService) {}

  // البحث العام عن المنتجات المتاحة للبيع
  async searchProducts(search: string, sector?: string, location?: string) {
    const where: any = {
      status: 'Active',
      isPublic: true,
      tenant: { status: 'Active' },
      OR: [
        { name: { contains: search, mode: 'insensitive' } },
        { nameAr: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
        { barcode: { contains: search } },
      ],
    };

    if (sector) {
      where.tenant = { ...where.tenant, sector };
    }

    // إحضار المنتجات مع الفروع المتوفرة
    const products = await this.prisma.product.findMany({
      where,
      include: {
        tenant: { select: { name: true, nameAr: true, phone: true, sector: true } },
        branchProducts: {
          where: { quantity: { gt: 0 } },
          include: {
            branch: { select: { name: true, address: true, latitude: true, longitude: true, phone: true } },
          },
        },
      },
      take: 50,
    });

    // فلترة حسب الموقع إذا تم توفيره (نصياً)
    let filteredProducts = products;
    if (location) {
      filteredProducts = products.filter((product) =>
        product.branchProducts.some(
          (bp) =>
            bp.branch.address?.toLowerCase().includes(location.toLowerCase()) ||
            bp.branch.name.toLowerCase().includes(location.toLowerCase()),
        ),
      );
    }

    // تنسيق النتائج للمواطن
    return filteredProducts.map((product) => ({
      productName: product.name,
      productNameAr: product.nameAr,
      price: product.price,
      description: product.description,
      tenant: {
        name: product.tenant.name,
        sector: product.tenant.sector,
        phone: product.tenant.phone,
      },
      availability: product.branchProducts.map((bp) => ({
        branchName: bp.branch.name,
        address: bp.branch.address,
        quantity: bp.quantity, // لن نعرض الكمية الكاملة، فقط "متوفر"
        phone: bp.branch.phone,
        location: bp.branch.latitude ? { lat: bp.branch.latitude, lng: bp.branch.longitude } : null,
      })),
    }));
  }
}