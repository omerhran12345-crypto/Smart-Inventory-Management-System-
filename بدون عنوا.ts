// apps/api/src/modules/products/products.controller.ts
import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query, Request } from '@nestjs/common';
import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard, Roles } from '../auth/guards/roles.guard';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { UserRole, ProductStatus } from '@prisma/client';

@ApiTags('Products')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Post()
  @Roles(UserRole.Admin, UserRole.SuperAdmin, UserRole.Accountant)
  @ApiOperation({ summary: 'إنشاء منتج جديد' })
  create(@Body() createProductDto: CreateProductDto, @Request() req) {
    return this.productsService.create(createProductDto, req.user.tenantId);
  }

  @Get()
  @Roles(UserRole.Admin, UserRole.SuperAdmin, UserRole.Accountant, UserRole.Cashier, UserRole.Viewer)
  @ApiOperation({ summary: 'الحصول على جميع المنتجات' })
  findAll(
    @Request() req,
    @Query('category') category?: string,
    @Query('status') status?: ProductStatus,
    @Query('search') search?: string,
  ) {
    return this.productsService.findAll(req.user.tenantId, { category, status, search });
  }

  @Get(':id')
  @Roles(UserRole.Admin, UserRole.SuperAdmin, UserRole.Accountant, UserRole.Cashier, UserRole.Viewer)
  findOne(@Param('id') id: string, @Request() req) {
    return this.productsService.findOne(id, req.user.tenantId);
  }

  @Patch(':id')
  @Roles(UserRole.Admin, UserRole.SuperAdmin, UserRole.Accountant)
  update(@Param('id') id: string, @Body() updateProductDto: UpdateProductDto, @Request() req) {
    return this.productsService.update(id, updateProductDto, req.user.tenantId);
  }

  @Delete(':id')
  @Roles(UserRole.Admin, UserRole.SuperAdmin)
  remove(@Param('id') id: string, @Request() req) {
    return this.productsService.remove(id, req.user.tenantId);
  }

  @Post(':id/stock/add')
  @Roles(UserRole.Admin, UserRole.SuperAdmin, UserRole.Accountant)
  addStock(@Param('id') id: string, @Body() body: { branchId: string; quantity: number }, @Request() req) {
    return this.productsService.addStock(id, body.branchId, body.quantity, req.user.tenantId);
  }
}