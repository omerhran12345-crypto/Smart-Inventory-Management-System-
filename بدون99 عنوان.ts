// products.service.spec.ts
import { Test } from '@nestjs/testing';
import { ProductsService } from './products.service';
import { PrismaService } from '../prisma/prisma.service';

describe('ProductsService', () => {
  let service: ProductsService;
  let prisma: PrismaService;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [ProductsService, PrismaService],
    }).compile();
    service = module.get(ProductsService);
    prisma = module.get(PrismaService);
  });

  it('should create a product', async () => {
    const dto = { name: 'Test', sku: 'TST', price: 10, cost: 5, minStock: 1, maxStock: 10, status: 'Active', isPublic: true };
    prisma.product.create = jest.fn().mockResolvedValue({ id: '1', ...dto, tenantId: 'tenant1' });
    const result = await service.create(dto, 'tenant1');
    expect(result).toHaveProperty('id');
  });
});