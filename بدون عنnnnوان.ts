// apps/api/src/modules/public-portal/public-portal.module.ts
import { Module } from '@nestjs/common';
import { PublicPortalService } from './public-portal.service';
import { PublicPortalController } from './public-portal.controller';
import { PrismaService } from '../prisma/prisma.service';

@Module({
  controllers: [PublicPortalController],
  providers: [PublicPortalService, PrismaService],
})
export class PublicPortalModule {}