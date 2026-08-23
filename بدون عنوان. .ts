// apps/api/src/modules/inventory/inventory.controller.ts
import { Controller, Get, Post, Body, Query, UseGuards, Request, Param } from '@nestjs/common';
import { InventoryService } from './inventory.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard, Roles } from '../auth/guards/roles.guard';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';

@ApiTags('Inventory')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
@Controller('inventory')
export class InventoryController {
  constructor(private readonly inventoryService: InventoryService) {}

  @Get()
  @Roles(UserRole.Admin, UserRole.SuperAdmin, UserRole.Accountant, UserRole.Viewer)
  getInventory(@Request() req, @Query('branchId') branchId?: string) {
    return this.inventoryService.getInventory(req.user.tenantId, branchId);
  }

  @Get('low-stock')
  @Roles(UserRole.Admin, UserRole.SuperAdmin, UserRole.Accountant, UserRole.Viewer)
  getLowStock(@Request() req) {
    return this.inventoryService.getLowStock(req.user.tenantId);
  }

  @Post(':id/adjust')
  @Roles(UserRole.Admin, UserRole.SuperAdmin, UserRole.Accountant)
  adjustStock(@Param('id') id: string, @Body('quantityChange') quantityChange: number, @Request() req) {
    return this.inventoryService.adjustStock(req.user.tenantId, id, quantityChange);
  }

  @Post('transfer')
  @Roles(UserRole.Admin, UserRole.SuperAdmin, UserRole.Accountant)
  transferStock(
    @Body() body: { productId: string; fromBranchId: string; toBranchId: string; quantity: number },
    @Request() req,
  ) {
    return this.inventoryService.transferStock(
      req.user.tenantId,
      body.productId,
      body.fromBranchId,
      body.toBranchId,
      body.quantity,
    );
  }
}