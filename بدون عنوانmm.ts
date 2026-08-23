// apps/api/src/modules/dashboard/dashboard.service.ts
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  // الحصول على بيانات KPI
  async getKPIs(tenantId: string, branchId?: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const where: any = { tenantId, createdAt: { gte: today, lt: tomorrow } };
    if (branchId) where.branchId = branchId;

    // مبيعات اليوم
    const salesToday = await this.prisma.invoice.aggregate({
      where,
      _sum: { totalAmount: true },
      _count: true,
    });

    // الربح اليوم
    const invoicesToday = await this.prisma.invoice.findMany({
      where,
      include: { items: { include: { product: true } } },
    });
    let profitToday = 0;
    for (const inv of invoicesToday) {
      for (const item of inv.items) {
        profitToday += (item.unitPrice - item.product.cost) * item.quantity;
      }
    }

    // عدد الفواتير
    const invoiceCount = await this.prisma.invoice.count({ where });

    // أقل مخزون
    const lowStock = await this.prisma.inventory.findMany({
      where: { product: { tenantId } },
      include: { product: true },
    });
    const criticalLow = lowStock.filter((inv) => inv.quantity <= inv.product.minStock).length;

    return {
      salesToday: salesToday._sum.totalAmount || 0,
      profitToday,
      invoiceCount: salesToday._count,
      lowStockItems: criticalLow,
    };
  }

  // بيانات الرسم البياني للمبيعات آخر 30 يوم
  async getSalesChart(tenantId: string, branchId?: string) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 30);
    startDate.setHours(0, 0, 0, 0);

    const where: any = { tenantId, createdAt: { gte: startDate } };
    if (branchId) where.branchId = branchId;

    const invoices = await this.prisma.invoice.findMany({
      where,
      select: { totalAmount: true, createdAt: true },
      orderBy: { createdAt: 'asc' },
    });

    // تجميع حسب اليوم
    const dailySales = {};
    invoices.forEach((inv) => {
      const date = inv.createdAt.toISOString().split('T')[0];
      dailySales[date] = (dailySales[date] || 0) + inv.totalAmount;
    });

    return Object.entries(dailySales).map(([date, total]) => ({ date, total }));
  }

  // أفضل 10 منتجات مبيعاً
  async getTopProducts(tenantId: string, branchId?: string) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 30);

    const where: any = { tenantId, createdAt: { gte: startDate } };
    if (branchId) where.branchId = branchId;

    const invoiceItems = await this.prisma.invoiceItem.findMany({
      where: { invoice: where },
      include: { product: true },
    });

    const productSales = {};
    invoiceItems.forEach((item) => {
      if (!productSales[item.productId]) {
        productSales[item.productId] = { name: item.product.name, quantity: 0, total: 0 };
      }
      productSales[item.productId].quantity += item.quantity;
      productSales[item.productId].total += item.totalPrice;
    });

    return Object.values(productSales)
      .sort((a: any, b: any) => b.quantity - a.quantity)
      .slice(0, 10);
  }

  // المبيعات حسب الفرع
  async getSalesByBranch(tenantId: string) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 30);

    const branches = await this.prisma.branch.findMany({
      where: { tenantId },
      include: {
        invoices: {
          where: { createdAt: { gte: startDate } },
          select: { totalAmount: true },
        },
      },
    });

    return branches.map((branch) => ({
      branchName: branch.name,
      totalSales: branch.invoices.reduce((sum, inv) => sum + inv.totalAmount, 0),
    }));
  }
}