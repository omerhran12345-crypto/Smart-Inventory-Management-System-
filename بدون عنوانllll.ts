// عند حساب items
const product = await this.prisma.product.findFirst({ where: { id: item.productId, tenantId } });
const unitPrice = product.price;
const cost = product.cost; // حفظ التكلفة
const itemTotal = unitPrice * item.quantity - (item.discount || 0);
invoiceItems.push({
  productId: item.productId,
  quantity: item.quantity,
  unitPrice,
  cost, // إضافة
  totalPrice: itemTotal,
  discount: item.discount || 0,
});
availability: product.branchProducts.map((bp) => ({
  branchName: bp.branch.name,
  address: bp.branch.address,
  quantity: bp.quantity > 0 ? 'متوفر' : 'غير متوفر', // إخفاء الرقم
  phone: bp.branch.phone,
  location: bp.branch.latitude ? { lat: bp.branch.latitude, lng: bp.branch.longitude } : null,
})),