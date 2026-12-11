import test from 'node:test';
import assert from 'node:assert/strict';
import { mockAuthHandler } from '../src/mocks/auth.js';
import { mockHandlers } from '../src/mocks/handlers.js';
import { ORDER_STATUS } from '../src/constants/orderStatus.js';
import { ROLES } from '../src/constants/roles.js';

test('1. Seed Data & Catalog Query Flow', () => {
  mockHandlers.resetDemoData();

  const categories = mockHandlers.getCategories();
  assert.equal(categories.length, 6, 'Phải có đủ 6 danh mục thiết bị');

  const catalog = mockHandlers.queryProducts({ pageSize: 20 });
  assert.equal(catalog.total, 16, 'Phải có đủ 16 sản phẩm công nghệ');

  const laptops = mockHandlers.queryProducts({ categoryId: 'cat-laptop', pageSize: 20 });
  assert.equal(laptops.total, 4, 'Danh mục Laptop phải có 4 sản phẩm');

  const searchRes = mockHandlers.queryProducts({ search: 'RTX 4090' });
  assert.ok(searchRes.total >= 2, 'Tìm kiếm RTX 4090 phải trả về ít nhất 2 cấu hình');
});

test('2. Authentication & Locked Account Guard', () => {
  mockHandlers.resetDemoData();

  const admin = mockAuthHandler.login({ email: 'admin@nexcore.vn', password: 'Admin@123' });
  assert.equal(admin.role, ROLES.ADMIN);

  assert.throws(() => {
    mockAuthHandler.login({ email: 'locked@nexcore.vn', password: 'Customer@123' });
  }, /tạm khóa/);

  const registered = mockAuthHandler.register({
    fullName: 'Trần Kiểm Thử',
    email: 'tester.new@nexcore.vn',
    phone: '0911223344',
    password: 'Password@123',
  });
  assert.equal(registered.role, ROLES.CUSTOMER);
});

test('3. Voucher Validation Rules', () => {
  mockHandlers.resetDemoData();

  const validPercent = mockHandlers.validateVoucher('NEXCORE10', 30000000);
  assert.equal(validPercent.discountAmount, 2000000, 'Giảm 10% của 30tr phải chạm trần tối đa 2tr');

  assert.throws(() => {
    mockHandlers.validateVoucher('EXPIRED50', 10000000);
  }, /hết hạn/);

  assert.throws(() => {
    mockHandlers.validateVoucher('NEXCORE10', 2000000);
  }, /tối thiểu/);
});

test('4. End-to-End Order Placement, Inventory Deduction & Cancellation Restoration', () => {
  mockHandlers.resetDemoData();

  const beforeProd = mockHandlers.getProductByIdOrSlug('prod-02');
  const initialStock = beforeProd.stock;

  const createdOrder = mockHandlers.createOrder({
    userId: 'user-cust-01',
    customerName: 'Nguyễn Thảo Vy',
    customerEmail: 'customer@nexcore.vn',
    customerPhone: '0987654321',
    shippingAddress: '88 Nguyễn Huệ, Quận 1, TP. HCM',
    paymentMethod: 'COD',
    voucherCode: 'CYBER500K',
    items: [
      {
        productId: 'prod-02',
        name: beforeProd.name,
        unitPrice: beforeProd.price,
        quantity: 2,
      },
    ],
  });

  assert.equal(createdOrder.status, ORDER_STATUS.PENDING);
  const afterOrderProd = mockHandlers.getProductByIdOrSlug('prod-02');
  assert.equal(afterOrderProd.stock, initialStock - 2, 'Tồn kho phải giảm 2 sau khi đặt đơn');

  // Cancel order and verify stock restoration
  const cancelled = mockHandlers.updateOrderStatus({
    orderId: createdOrder.id,
    nextStatus: ORDER_STATUS.CANCELLED,
    actorRole: ROLES.CUSTOMER,
  });
  assert.equal(cancelled.status, ORDER_STATUS.CANCELLED);

  const afterCancelProd = mockHandlers.getProductByIdOrSlug('prod-02');
  assert.equal(afterCancelProd.stock, initialStock, 'Tồn kho phải được hoàn lại khi hủy đơn');
});

test('5. Product CRUD & Dashboard Analytics Calculation', () => {
  mockHandlers.resetDemoData();

  const createdProd = mockHandlers.saveProduct({
    name: 'NEXCORE Studio Monitor Arm Pro',
    sku: 'NX-ARM-PRO01',
    categoryId: 'cat-monitor',
    brand: 'NEXCORE',
    price: 2490000,
    originalPrice: 2990000,
    stock: 15,
    shortDescription: 'Tay nâng màn hình trợ lực tải trọng 20kg',
  });
  assert.equal(createdProd.sku, 'NX-ARM-PRO01');

  const metrics = mockHandlers.getDashboardMetrics();
  assert.ok(metrics.totalRevenue > 0);
  assert.equal(metrics.totalProducts, 17);
});
