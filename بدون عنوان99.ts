// apps/api/src/modules/automation/automation.controller.ts
import { Controller, Get, Post, Body, UseGuards, Request } from '@nestjs/common';
import { AutomationService } from './automation.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard, Roles } from '../auth/guards/roles.guard';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@ApiTags('Automation')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
@Controller('automation')
export class AutomationController {
  constructor(
    private automationService: AutomationService,
    private prisma: PrismaService,
  ) {}

  @Get()
  @Roles(UserRole.Admin, UserRole.SuperAdmin)
  async getAutomations(@Request() req) {
    return this.prisma.automationTask.findMany({ where: { tenantId: req.user.tenantId } });
  }

  @Post()
  @Roles(UserRole.Admin, UserRole.SuperAdmin)
  async createAutomation(@Body() body: any, @Request() req) {
    return this.prisma.automationTask.create({
      data: {
        ...body,
        tenantId: req.user.tenantId,
        createdById: req.user.id,
      },
    });
  }
}