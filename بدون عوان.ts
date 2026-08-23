// apps/api/src/modules/products/dto/create-product.dto.ts
import { IsString, IsNumber, IsOptional, IsBoolean, IsEnum, Min, Max } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { ProductStatus } from '@prisma/client';

export class CreateProductDto {
  @ApiProperty({ example: 'زيت عباد الشمس' })
  @IsString()
  name: string;

  @ApiProperty({ example: 'زيت عباد الشمس 1 لتر', required: false })
  @IsOptional()
  @IsString()
  nameAr?: string;

  @ApiProperty({ example: '6291041500212', required: false })
  @IsOptional()
  @IsString()
  barcode?: string;

  @ApiProperty({ example: 'SKU-001' })
  @IsString()
  sku: string;

  @ApiProperty({ example: 'زيت نباتي', required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ example: 1500 })
  @IsNumber()
  @Min(0)
  price: number;

  @ApiProperty({ example: 1200 })
  @IsNumber()
  @Min(0)
  cost: number;

  @ApiProperty({ example: 'piece', default: 'piece' })
  @IsString()
  unitType: string;

  @ApiProperty({ example: 'زيوت', required: false })
  @IsOptional()
  @IsString()
  category?: string;

  @ApiProperty({ example: 5 })
  @IsNumber()
  @Min(0)
  minStock: number;

  @ApiProperty({ example: 100 })
  @IsNumber()
  @Min(0)
  maxStock: number;

  @ApiProperty({ enum: ProductStatus, default: ProductStatus.Active })
  @IsEnum(ProductStatus)
  status: ProductStatus;

  @ApiProperty({ example: true })
  @IsBoolean()
  isPublic: boolean;
}