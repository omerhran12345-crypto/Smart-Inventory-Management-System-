// apps/api/src/modules/dashboard/dashboard.controller.ts
import { Controller, Get, Query, UseGuards, Request } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard, Roles } from '../auth/guards/roles.guard';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';

@ApiTags('Dashboard')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('kpis')
  @Roles(UserRole.Admin, UserRole.SuperAdmin, UserRole.Accountant, UserRole.Cashier, UserRole.Viewer)
  getKPIs(@Request() req, @Query('branchId') branchId?: string) {
    return this.dashboardService.getKPIs(req.user.tenantId, branchId);
  }

  @Get('sales-chart')
  @Roles(UserRole.Admin, UserRole.SuperAdmin, UserRole.Accountant, UserRole.Cashier, UserRole.Viewer)
  getSalesChart(@Request() req, @Query('branchId') branchId?: string) {
    return this.dashboardService.getSalesChart(req.user.tenantId, branchId);
  }

  @Get('top-products')
  @Roles(UserRole.Admin, UserRole.SuperAdmin, UserRole.Accountant, UserRole.Cashier, UserRole.Viewer)
  getTopProducts(@Request() req, @Query('branchId') branchId?: string) {
    return this.dashboardService.getTopProducts(req.user.tenantId, branchId);
  }

  @Get('sales-by-branch')
  @Roles(UserRole.Admin, UserRole.SuperAdmin, UserRole.Accountant, UserRole.Cashier, UserRole.Viewer)
  getSalesByBranch(@Request() req) {
    return this.dashboardService.getSalesByBranch(req.user.tenantId);
  }
}