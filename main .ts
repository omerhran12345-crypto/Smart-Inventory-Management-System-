// apps/api/src/main.ts
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import * as compression from 'compression';
import * as helmet from 'helmet';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);
  const port = configService.get('PORT', 3001);

  // تفعيل CORS
  app.enableCors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
  });

  // إضافة Helmet للأمان
  app.use(helmet());

  // ضغط الاستجابات
  app.use(compression());

  // تفعيل ValidationPipe مع تحويل تلقائي
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );

  // إعداد Swagger Documentation
  const config = new DocumentBuilder()
    .setTitle('SIMS API')
    .setDescription('نظام SIMS - Smart Integrated Management System')
    .setVersion('2.0')
    .addBearerAuth()
    .addTag('Authentication', 'عمليات المصادقة')
    .addTag('Products', 'إدارة المنتجات')
    .addTag('Invoices', 'إدارة الفواتير')
    .addTag('Inventory', 'إدارة المخزون')
    .addTag('Dashboard', 'لوحة المعلومات')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  await app.listen(port);
  console.log(`SIMS API running on: http://localhost:${port}`);
  console.log(`Swagger docs: http://localhost:${port}/api/docs`);
}

bootstrap();