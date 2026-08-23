// apps/api/src/modules/mail/mail.service.ts
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import { Transporter } from 'nodemailer';

@Injectable()
export class MailService {
  private transporter: Transporter;
  private readonly logger = new Logger(MailService.name);

  constructor(private configService: ConfigService) {
    // إعداد Nodemailer مع دعم Gmail و SendGrid
    const smtpHost = this.configService.get('SMTP_HOST', 'smtp.gmail.com');
    const smtpPort = this.configService.get('SMTP_PORT', 587);
    const smtpUser = this.configService.get('SMTP_USER');
    const smtpPass = this.configService.get('SMTP_PASS');

    this.transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465, // true for 465, false for other ports
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });
  }

  /**
   * إرسال بريد إلكتروني
   * @param to البريد المستلم
   * @param subject الموضوع
   * @param html محتوى HTML
   */
  async sendMail(to: string, subject: string, html: string): Promise<void> {
    try {
      const from = this.configService.get('SMTP_FROM', 'noreply@sims.com.sd');
      await this.transporter.sendMail({
        from,
        to,
        subject,
        html,
      });
      this.logger.log(`تم إرسال البريد إلى ${to}`);
    } catch (error) {
      this.logger.error(`فشل إرسال البريد: ${error.message}`);
      throw error;
    }
  }

  /**
   * إرسال رمز OTP
   */
  async sendOtpEmail(to: string, otpCode: string): Promise<void> {
    const html = `
      <div dir="rtl" style="font-family: Arial, sans-serif; padding: 20px;">
        <h2>رمز التحقق</h2>
        <p>مرحباً،</p>
        <p>رمز التحقق الخاص بك هو:</p>
        <h1 style="color: #4CAF50; font-size: 32px; letter-spacing: 5px;">${otpCode}</h1>
        <p>هذا الرمز صالح لمدة 10 دقائق فقط.</p>
        <p>إذا لم تطلب هذا الرمز، يرجى تجاهل هذا البريد.</p>
      </div>
    `;
    await this.sendMail(to, 'رمز التحقق - SIMS', html);
  }

  /**
   * إرسال بريد ترحيبي
   */
  async sendWelcomeEmail(to: string, fullName: string): Promise<void> {
    const html = `
      <div dir="rtl" style="font-family: Arial, sans-serif; padding: 20px;">
        <h2>مرحباً ${fullName}!</h2>
        <p>تم إنشاء حسابك في نظام SIMS بنجاح.</p>
        <p>يمكنك الآن تسجيل الدخول والبدء في استخدام النظام.</p>
      </div>
    `;
    await this.sendMail(to, 'مرحباً بك في SIMS', html);
  }

  /**
   * إرسال تنبيه انخفاض المخزون
   */
  async sendStockAlert(to: string, productName: string, currentStock: number): Promise<void> {
    const html = `
      <div dir="rtl" style="font-family: Arial, sans-serif; padding: 20px;">
        <h2>⚠️ تنبيه انخفاض المخزون</h2>
        <p>المنتج: <strong>${productName}</strong></p>
        <p>المخزون الحالي: <strong>${currentStock}</strong></p>
        <p>يرجى إعادة الطلب فوراً.</p>
      </div>
    `;
    await this.sendMail(to, 'تنبيه انخفاض المخزون - SIMS', html);
  }
}