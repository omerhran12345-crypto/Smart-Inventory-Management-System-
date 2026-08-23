// apps/api/src/modules/auth/auth.controller.ts
import { Controller, Post, Body, UseGuards, Get, Request } from '@nestjs/common';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { SendOtpDto } from './dto/send-otp.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  /**
   * تسجيل الدخول
   */
  @Post('login')
  @ApiOperation({ summary: 'تسجيل الدخول', description: 'تسجيل الدخول باستخدام البريد وكلمة المرور' })
  @ApiResponse({ status: 200, description: 'تم تسجيل الدخول بنجاح' })
  @ApiResponse({ status: 401, description: 'بيانات الدخول غير صحيحة' })
  async login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }

  /**
   * تسجيل مستخدم جديد
   */
  @Post('register')
  @ApiOperation({ summary: 'تسجيل مستخدم جديد', description: 'إنشاء حساب جديد' })
  @ApiResponse({ status: 201, description: 'تم إنشاء الحساب بنجاح' })
  @ApiResponse({ status: 400, description: 'خطأ في البيانات' })
  async register(@Body() registerDto: RegisterDto) {
    return this.authService.register(registerDto);
  }

  /**
   * إرسال رمز OTP
   */
  @Post('send-otp')
  @ApiOperation({ summary: 'إرسال رمز التحقق', description: 'إرسال رمز OTP إلى البريد الإلكتروني' })
  @ApiResponse({ status: 200, description: 'تم إرسال الرمز' })
  @ApiResponse({ status: 400, description: 'البريد غير مسجل' })
  async sendOtp(@Body() sendOtpDto: SendOtpDto) {
    return this.authService.sendOtp(sendOtpDto);
  }

  /**
   * التحقق من رمز OTP
   */
  @Post('verify-otp')
  @ApiOperation({ summary: 'التحقق من الرمز', description: 'التحقق من رمز OTP' })
  @ApiResponse({ status: 200, description: 'تم التحقق بنجاح' })
  @ApiResponse({ status: 400, description: 'رمز غير صحيح' })
  async verifyOtp(@Body() verifyOtpDto: VerifyOtpDto) {
    return this.authService.verifyOtp(verifyOtpDto);
  }

  /**
   * الحصول على الملف الشخصي
   */
  @Get('profile')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'الملف الشخصي', description: 'الحصول على بيانات المستخدم الحالي' })
  @ApiResponse({ status: 200, description: 'بيانات المستخدم' })
  async getProfile(@Request() req) {
    return req.user;
  }
}