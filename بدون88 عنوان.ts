async update(id: string, updateProductDto: UpdateProductDto, tenantId: string) {
  const existing = await this.prisma.product.findFirst({ where: { id, tenantId } });
  if (!existing) throw new NotFoundException('المنتج غير موجود أو لا ينتمي للقطاع');
  // ... تحديث
}