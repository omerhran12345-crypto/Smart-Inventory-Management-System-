// apps/api/src/modules/invoices/invoices.controller.ts
import { Controller, Get, Post, Body, Param, Query, UseGuards, Request, Delete } from '@nestjs/common';
import { InvoicesService } from './invoices.service';
import { CreateInvoiceDto } from './dto/create-invoice.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard, Roles } from '../auth/guards/roles.guard';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { UserRole, InvoiceStatus } from '@prisma/client';

@ApiTags('Invoices')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
@Controller('invoices')
export class InvoicesController {
  constructor(private readonly invoicesService: InvoicesService) {}

  @Post()
  @Roles(UserRole.Admin, UserRole.SuperAdmin, UserRole.Accountant, UserRole.Cashier)
  create(@Body() createInvoiceDto: CreateInvoiceDto, @Request() req) {
    return this.invoicesService.create(createInvoiceDto, req.user.tenantId, req.user.id);
  }

  @Get()
  @Roles(UserRole.Admin, UserRole.SuperAdmin, UserRole.Accountant, UserRole.Cashier, UserRole.Viewer)
  findAll(
    @Request() req,
    @Query('status') status?: InvoiceStatus,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    return this.invoicesService.findAll(req.user.tenantId, { status, from, to });
  }

  @Get(':id')
  @Roles(UserRole.Admin, UserRole.SuperAdmin, UserRole.Accountant, UserRole.Cashier, UserRole.Viewer)
  findOne(@Param('id') id: string, @Request() req) {
    return this.invoicesService.findOne(id, req.user.tenantId);
  }

  @Delete(':id/cancel')
  @Roles(UserRole.Admin, UserRole.SuperAdmin, UserRole.Accountant)
  cancel(@Param('id') id: string, @Request() req) {
    return this.invoicesService.cancel(id, req.user.tenantId);
  }
}