// apps/api/src/modules/notifications/notifications.service.ts
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationType, AlertLevel } from '@prisma/client';

@Injectable()
export class NotificationsService {
  constructor(private prisma: PrismaService) {}

  async findAll(tenantId: string, userId: string) {
    return this.prisma.notification.findMany({
      where: {
        tenantId,
        OR: [{ userId }, { userId: null }],
      },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
  }

  async markAsRead(id: string, userId: string) {
    return this.prisma.notification.update({
      where: { id },
      data: { isRead: true, readAt: new Date() },
    });
  }

  async createStockAlert(tenantId: string, productName: string, currentStock: number) {
    return this.prisma.notification.create({
      data: {
        tenantId,
        type: NotificationType.StockAlert,
        title: 'تنبيه انخفاض المخزون',
        message: `المنتج ${productName} وصل إلى ${currentStock} قطعة`,
        level: AlertLevel.Critical,
      },
    });
  }
}