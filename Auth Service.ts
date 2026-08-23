// apps/api/src/modules/auth/auth.service.ts
import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import { MailService } from '../mail/mail.service';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { SendOtpDto } from './dto/send-otp.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private mailService: MailService,
  ) {}

  /**
   * تسجيل الدخول للمستخدم
   * @param loginDto بيانات تسجيل الدخول
   */
  async login(loginDto: LoginDto) {
    const { email, password } = loginDto;

    // البحث عن المستخدم
    const user = await this.prisma.user.findUnique({
      where: { email },
      include: { tenant: true },
    });

    if (!user) {
      throw new UnauthorizedException('بيانات الدخول غير صحيحة');
    }

    if (!user.isActive) {
      throw new UnauthorizedException('الحساب معطل. يرجى التواصل مع الإدارة');
    }

    // التحقق من كلمة المرور
    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);

    if (!isPasswordValid) {
      throw new UnauthorizedException('بيانات الدخول غير صحيحة');
    }

    // تحديث آخر تسجيل دخول
    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        lastLoginAt: new Date(),
      },
    });

    // إنشاء التوكن
    const token = this.generateToken(user);

    return {
      user: this.sanitizeUser(user),
      token,
    };
  }

  /**
   * تسجيل مستخدم جديد
   * @param registerDto بيانات التسجيل
   */
  async register(registerDto: RegisterDto) {
    const { email, password, fullName, tenantId } = registerDto;

    // التحقق من عدم وجود المستخدم
    const existingUser = await this.prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      throw new BadRequestException('البريد الإلكتروني مسجل مسبقاً');
    }

    // تشفير كلمة المرور
    const passwordHash = await bcrypt.hash(password, 10);

    // إنشاء المستخدم
    const user = await this.prisma.user.create({
      data: {
        email,
        passwordHash,
        fullName,
        tenantId,
        role: 'Admin', // الدور الافتراضي
      },
      include: { tenant: true },
    });

    // إرسال بريد ترحيبي
    await this.mailService.sendWelcomeEmail(email, fullName);

    const token = this.generateToken(user);

    return {
      user: this.sanitizeUser(user),
      token,
    };
  }

  /**
   * إرسال رمز OTP للتحقق
   * @param sendOtpDto بيانات إرسال الرمز
   */
  async sendOtp(sendOtpDto: SendOtpDto) {
    const { email } = sendOtpDto;

    // البحث عن المستخدم
    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw new BadRequestException('البريد الإلكتروني غير مسجل');
    }

    // إنشاء رمز OTP عشوائي
    const otpCode = crypto.randomInt(100000, 999999).toString();
    const otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000); // صالح لمدة 10 دقائق

    // حفظ الرمز في قاعدة البيانات
    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        otpCode,
        otpExpiresAt,
      },
    });

    // إرسال الرمز عبر البريد
    await this.mailService.sendOtpEmail(email, otpCode);

    return {
      message: 'تم إرسال رمز التحقق إلى بريدك الإلكتروني',
      expiresIn: 600, // 10 دقائق
    };
  }

  /**
   * التحقق من رمز OTP
   * @param verifyOtpDto بيانات التحقق
   */
  async verifyOtp(verifyOtpDto: VerifyOtpDto) {
    const { email, otpCode } = verifyOtpDto;

    // البحث عن المستخدم
    const user = await this.prisma.user.findUnique({
      where: { email },
      include: { tenant: true },
    });

    if (!user) {
      throw new BadRequestException('البريد الإلكتروني غير مسجل');
    }

    // التحقق من الرمز
    if (user.otpCode !== otpCode) {
      throw new BadRequestException('رمز التحقق غير صحيح');
    }

    // التحقق من صلاحية الرمز
    if (new Date() > user.otpExpiresAt) {
      throw new BadRequestException('رمز التحقق منتهي الصلاحية');
    }

    // مسح الرمز بعد الاستخدام
    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        otpCode: null,
        otpExpiresAt: null,
      },
    });

    // إنشاء التوكن
    const token = this.generateToken(user);

    return {
      user: this.sanitizeUser(user),
      token,
    };
  }

  /**
   * إنشاء JWT Token
   * @param user المستخدم
   */
  private generateToken(user: any) {
    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
      tenantId: user.tenantId,
      fullName: user.fullName,
    };

    return this.jwtService.sign(payload);
  }

  /**
   * إزالة البيانات الحساسة من المستخدم
   * @param user المستخدم
   */
  private sanitizeUser(user: any) {
    const { passwordHash, otpCode, otpExpiresAt, ...safeUser } = user;
    return safeUser;
  }
}