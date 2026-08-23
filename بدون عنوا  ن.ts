// apps/api/src/modules/automation/automation.service.ts
import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { MailService } from '../mail/mail.service';

@Injectable()
export class AutomationService {
  private readonly logger = new Logger(AutomationService.name);

  constructor(private prisma: PrismaService, private mailService: MailService) {}

  // تنفيذ الأتمتة عند حدث معين
  async triggerEvent(event: string, payload: any) {
    const automations = await this.prisma.automationTask.findMany({
      where: { trigger: event, isActive: true },
    });

    for (const automation of automations) {
      this.executeAutomation(automation, payload);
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
        // يمكن تنفيذ منطق مخزون مخصص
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
      },
    });
  }

  private async sendEmail(automation: any, payload: any) {
    const to = automation.config?.to || 'admin@example.com';
    const subject = automation.config?.subject || 'تنبيه';
    const body = automation.config?.body || 'حدث نظام';
    await this.mailService.sendMail(to, subject, body);
  }
}