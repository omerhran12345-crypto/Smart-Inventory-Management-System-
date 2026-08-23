// عند تسجيل الدخول
async login(loginDto: LoginDto) {
  // ... التحقق
  const accessToken = this.generateToken(user);
  const refreshToken = crypto.randomBytes(64).toString('hex');
  await this.prisma.refreshToken.create({
    data: {
      token: refreshToken,
      userId: user.id,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 أيام
    },
  });
  return { user: this.sanitizeUser(user), accessToken, refreshToken };
}

// إضافة طريقة لتجديد التوكن
async refreshToken(refreshToken: string) {
  const stored = await this.prisma.refreshToken.findUnique({
    where: { token: refreshToken },
    include: { user: true },
  });
  if (!stored || stored.expiresAt < new Date()) {
    throw new UnauthorizedException('رمز التحديث غير صالح');
  }
  const newAccessToken = this.generateToken(stored.user);
  return { accessToken: newAccessToken };
}