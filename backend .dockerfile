# apps/api/Dockerfile
FROM node:18-alpine AS builder
WORKDIR /app

# نسخ ملفات package.json و package-lock.json
COPY package*.json ./
COPY prisma ./prisma/

# تثبيت التبعيات
RUN npm ci

# نسخ باقي الملفات
COPY . .

# توليد Prisma Client
RUN npx prisma generate

# بناء التطبيق
RUN npm run build

# مرحلة الإنتاج
FROM node:18-alpine
WORKDIR /app

COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/prisma ./prisma
COPY package*.json ./

# تشغيل Prisma Migrations ثم بدء التطبيق
CMD ["sh", "-c", "npx prisma migrate deploy && node dist/main.js"]