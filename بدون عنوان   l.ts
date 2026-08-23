// apps/api/src/modules/automation/automation.module.ts
import { Module } from '@nestjs/common';
import { AutomationService } from './automation.service';
import { AutomationController } from './automation.controller';
import { PrismaService } from '../prisma/prisma.service';
import { MailService } from '../mail/mail.service';

@Module({
  controllers: [AutomationController],
  providers: [AutomationService, PrismaService, MailService],
  exports: [AutomationService],
})
export class AutomationModule {}