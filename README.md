# SIMS v2.0 - Smart Integrated Management System

نظام ERP متكامل للقطاعات السودانية (بنوك، مستشفيات، سوبرماركت، إلخ)

## المميزات
- Multi-Tenancy مع عزل تام للبيانات
- دعم العربية والإنجليزية مع RTL/LTR
- مصادقة JWT + OTP
- لوحة معلومات Real-time
- إدارة المنتجات والمخزون والفواتير
- بوابة عامة للمواطنين
- تنبؤات الذكاء الاصطناعي (Placeholder)
- أتمتة الأحداث

## التشغيل
1. انسخ `.env.example` إلى `.env` واملأ القيم
2. `docker-compose up --build`
3. افتح `http://localhost:3000` للواجهة و `http://localhost:3001/api/docs` للـ Swagger

## البنية
- `/apps/api` - Backend NestJS
- `/apps/web` - Frontend Next.js
- `/packages/db` - Prisma Schema