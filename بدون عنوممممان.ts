// apps/api/src/modules/public-portal/public-portal.controller.ts
import { Controller, Get, Query } from '@nestjs/common';
import { PublicPortalService } from './public-portal.service';
import { ApiTags, ApiOperation } from '@nestjs/swagger';

@ApiTags('Public Portal')
@Controller('public')
export class PublicPortalController {
  constructor(private readonly publicPortalService: PublicPortalService) {}

  @Get('search')
  @ApiOperation({ summary: 'البحث العام عن المنتجات (بدون تسجيل)' })
  search(
    @Query('q') search: string,
    @Query('sector') sector?: string,
    @Query('location') location?: string,
  ) {
    return this.publicPortalService.searchProducts(search, sector, location);
  }
}