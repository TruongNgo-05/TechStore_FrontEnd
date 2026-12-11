import { APP_CONFIG } from '../config/appConfig';
import { ORDER_NEXT_STATUSES, ORDER_STATUS } from '../constants/orderStatus';
import { ROLES } from '../constants/roles';
import { STORAGE_KEYS } from '../constants/storageKeys';
import { generateId, generateOrderCode, slugify } from '../utils/helpers';
import { ensureMockSeeded } from './seed';
import { mockStorage } from './store';

function computeProductStockStatus(product) {
  if (product.status === 'HIDDEN') return 'HIDDEN';
  const stock = Number(product.stock) || 0;
  if (stock <= 0) return 'OUT_OF_STOCK';
  if (stock <= 5) return 'LOW_STOCK';
  return 'ACTIVE';
}

export const mockHandlers = {
  resetDemoData() {
    ensureMockSeeded(true);
    return true;
  },

  /* ==================== CATEGORIES ==================== */
  getCategories({ includeInactive = false } = {}) {
    ensureMockSeeded();
    const categories = mockStorage.getJSON(STORAGE_KEYS.CATEGORIES, []);
    const products = mockStorage.getJSON(STORAGE_KEYS.PRODUCTS, []);
    return categories
      .filter((c) => includeInactive || c.active)
      .map((cat) => ({
        ...cat,
        productCount: products.filter((p) => p.categoryId === cat.id && p.status !== 'HIDDEN').length,
      }));
  },

  saveCategory(payload) {
    ensureMockSeeded();
    const categories = mockStorage.getJSON(STORAGE_KEYS.CATEGORIES, []);
    const name = String(payload.name || '').trim();
    if (!name) throw new Error('Tên danh mục không được để trống.');

    if (payload.id) {
      const idx = categories.findIndex((c) => c.id === payload.id);
      if (idx === -1) throw new Error('Không tìm thấy danh mục cần cập nhật.');
      categories[idx] = {
        ...categories[idx],
        name,
        slug: slugify(name),
        description: String(payload.description || '').trim(),
        icon: payload.icon || categories[idx].icon || 'Cpu',
        active: payload.active !== undefined ? Boolean(payload.active) : categories[idx].active,
      };
      mockStorage.setJSON(STORAGE_KEYS.CATEGORIES, categories);
      return categories[idx];
    }

    const newCat = {
      id: generateId('cat'),
      name,
      slug: slugify(name),
      description: String(payload.description || '').trim(),
      icon: payload.icon || 'Cpu',
      featured: true,
      active: payload.active !== undefined ? Boolean(payload.active) : true,
    };
    categories.push(newCat);
    mockStorage.setJSON(STORAGE_KEYS.CATEGORIES, categories);
    return newCat;
  },

  deleteCategory(categoryId) {
    ensureMockSeeded();
    const products = mockStorage.getJSON(STORAGE_KEYS.PRODUCTS, []);
    if (products.some((p) => p.categoryId === categoryId)) {
      throw new Error('Không thể xóa danh mục đang có sản phẩm. Hãy chuyển sản phẩm sang danh mục khác trước.');
    }
    const categories = mockStorage.getJSON(STORAGE_KEYS.CATEGORIES, []);
    mockStorage.setJSON(
      STORAGE_KEYS.CATEGORIES,
      categories.filter((c) => c.id !== categoryId)
    );
    return true;
  },

  /* ==================== PRODUCTS ==================== */
  queryProducts({
    search = '',
    categoryId = '',
    brand = '',
    status = '',
    minPrice = null,
    maxPrice = null,
    onlyInStock = false,
    onlyFeatured = false,
    includeHidden = false,
    sortBy = 'newest',
    page = 1,
    pageSize = APP_CONFIG.defaultPageSize,
  } = {}) {
    ensureMockSeeded();
    const allProducts = mockStorage.getJSON(STORAGE_KEYS.PRODUCTS, []);
    const categories = mockStorage.getJSON(STORAGE_KEYS.CATEGORIES, []);
    const catMap = Object.fromEntries(categories.map((c) => [c.id, c]));

    const q = String(search || '').trim().toLowerCase();

    let filtered = allProducts.filter((item) => {
      if (!includeHidden && item.status === 'HIDDEN') return false;
      if (categoryId && item.categoryId !== categoryId) return false;
      if (brand && item.brand !== brand) return false;
      if (status && item.status !== status) return false;
      if (onlyInStock && Number(item.stock) <= 0) return false;
      if (onlyFeatured && !item.featured) return false;
      if (minPrice !== null && minPrice !== '' && Number(item.price) < Number(minPrice)) return false;
      if (maxPrice !== null && maxPrice !== '' && Number(item.price) > Number(maxPrice)) return false;
      if (q) {
        const haystack = `${item.name} ${item.sku} ${item.brand} ${item.shortDescription}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    switch (sortBy) {
      case 'price_asc':
        filtered.sort((a, b) => a.price - b.price);
        break;
      case 'price_desc':
        filtered.sort((a, b) => b.price - a.price);
        break;
      case 'best_selling':
        filtered.sort((a, b) => (b.soldCount || 0) - (a.soldCount || 0));
        break;
      case 'rating':
        filtered.sort((a, b) => (b.rating || 0) - (a.rating || 0));
        break;
      case 'newest':
      default:
        filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        break;
    }

    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const safePage = Math.min(Math.max(1, Number(page) || 1), totalPages);
    const startIdx = (safePage - 1) * pageSize;

    const items = filtered.slice(startIdx, startIdx + pageSize).map((p) => ({
      ...p,
      categoryName: catMap[p.categoryId]?.name || 'Thiết bị công nghệ',
    }));

    const brands = Array.from(new Set(allProducts.map((p) => p.brand))).sort();

    return {
      items,
      total,
      page: safePage,
      pageSize,
      totalPages,
      brands,
    };
  },

  getProductByIdOrSlug(idOrSlug) {
    ensureMockSeeded();
    const products = mockStorage.getJSON(STORAGE_KEYS.PRODUCTS, []);
    const categories = mockStorage.getJSON(STORAGE_KEYS.CATEGORIES, []);
    const found = products.find((p) => p.id === idOrSlug || p.slug === idOrSlug);
    if (!found) return null;
    const category = categories.find((c) => c.id === found.categoryId);
    return {
      ...found,
      categoryName: category?.name || 'Thiết bị công nghệ',
      categorySlug: category?.slug || '',
    };
  },

  saveProduct(payload) {
    ensureMockSeeded();
    const products = mockStorage.getJSON(STORAGE_KEYS.PRODUCTS, []);
    const name = String(payload.name || '').trim();
    const sku = String(payload.sku || '').trim().toUpperCase();
    if (!name || !sku) throw new Error('Tên sản phẩm và mã SKU là bắt buộc.');

    const duplicateSku = products.find((p) => p.sku.toUpperCase() === sku && p.id !== payload.id);
    if (duplicateSku) throw new Error(`Mã SKU "${sku}" đã tồn tại trên hệ thống.`);

    const price = Number(payload.price) || 0;
    const originalPrice = Number(payload.originalPrice) || price;
    const stock = Math.max(0, Math.floor(Number(payload.stock) || 0));

    const cleanSpecs =
      payload.specs && typeof payload.specs === 'object' && Object.keys(payload.specs).length > 0
        ? payload.specs
        : {
            'Thương hiệu': payload.brand || 'NEXCORE',
            'Bảo hành': '24 tháng chính hãng',
          };

    const cleanVariants =
      Array.isArray(payload.variants) && payload.variants.length > 0
        ? payload.variants
        : [{ id: generateId('var'), label: 'Phiên bản tiêu chuẩn', priceDelta: 0 }];

    if (payload.id) {
      const idx = products.findIndex((p) => p.id === payload.id);
      if (idx === -1) throw new Error('Không tìm thấy sản phẩm.');
      const updated = {
        ...products[idx],
        ...payload,
        name,
        sku,
        slug: slugify(name),
        price,
        originalPrice,
        stock,
        specs: cleanSpecs,
        variants: cleanVariants,
        images:
          Array.isArray(payload.images) && payload.images.length > 0
            ? payload.images
            : products[idx].images,
      };
      updated.status = payload.status === 'HIDDEN' ? 'HIDDEN' : computeProductStockStatus(updated);
      products[idx] = updated;
      mockStorage.setJSON(STORAGE_KEYS.PRODUCTS, products);
      return updated;
    }

    const newProduct = {
      id: generateId('prod'),
      sku,
      name,
      slug: slugify(name),
      categoryId: payload.categoryId,
      brand: String(payload.brand || 'NEXCORE').trim(),
      price,
      originalPrice,
      stock,
      soldCount: 0,
      rating: 5.0,
      reviewCount: 0,
      status: payload.status === 'HIDDEN' ? 'HIDDEN' : computeProductStockStatus({ stock, status: 'ACTIVE' }),
      featured: Boolean(payload.featured),
      isNew: true,
      images:
        Array.isArray(payload.images) && payload.images.length > 0
          ? payload.images
          : ['/images/products/prod-01.svg'],
      variants: cleanVariants,
      specs: cleanSpecs,
      shortDescription: String(payload.shortDescription || '').trim() || name,
      description: String(payload.description || '').trim() || String(payload.shortDescription || name),
      createdAt: new Date().toISOString(),
    };

    products.unshift(newProduct);
    mockStorage.setJSON(STORAGE_KEYS.PRODUCTS, products);
    return newProduct;
  },

  updateProductStock(productId, newStock) {
    ensureMockSeeded();
    const products = mockStorage.getJSON(STORAGE_KEYS.PRODUCTS, []);
    const idx = products.findIndex((p) => p.id === productId);
    if (idx === -1) throw new Error('Không tìm thấy sản phẩm.');
    const safeStock = Math.max(0, Math.floor(Number(newStock) || 0));
    products[idx].stock = safeStock;
    products[idx].status = computeProductStockStatus(products[idx]);
    mockStorage.setJSON(STORAGE_KEYS.PRODUCTS, products);
    return products[idx];
  },

  deleteProduct(productId) {
    ensureMockSeeded();
    const products = mockStorage.getJSON(STORAGE_KEYS.PRODUCTS, []);
    mockStorage.setJSON(
      STORAGE_KEYS.PRODUCTS,
      products.filter((p) => p.id !== productId)
    );
    return true;
  },

  /* ==================== VOUCHERS ==================== */
  getVouchers({ onlyActive = false } = {}) {
    ensureMockSeeded();
    const vouchers = mockStorage.getJSON(STORAGE_KEYS.VOUCHERS, []);
    const now = Date.now();
    return vouchers.filter((v) => {
      if (!onlyActive) return true;
      return v.active && new Date(v.expiresAt).getTime() > now && v.usedCount < v.usageLimit;
    });
  },

  validateVoucher(code, subtotal) {
    ensureMockSeeded();
    const cleanCode = String(code || '').trim().toUpperCase();
    if (!cleanCode) throw new Error('Vui lòng nhập mã giảm giá.');
    const vouchers = mockStorage.getJSON(STORAGE_KEYS.VOUCHERS, []);
    const voucher = vouchers.find((v) => v.code.toUpperCase() === cleanCode);

    if (!voucher) throw new Error(`Mã giảm giá "${cleanCode}" không tồn tại.`);
    if (!voucher.active || new Date(voucher.expiresAt).getTime() <= Date.now()) {
      throw new Error(`Mã giảm giá "${cleanCode}" đã hết hạn hoặc tạm ngừng áp dụng.`);
    }
    if (voucher.usedCount >= voucher.usageLimit) {
      throw new Error(`Mã giảm giá "${cleanCode}" đã hết lượt sử dụng.`);
    }
    if (Number(subtotal) < Number(voucher.minOrderAmount)) {
      throw new Error(
        `Đơn hàng tối thiểu ${Number(voucher.minOrderAmount).toLocaleString('vi-VN')}đ để dùng mã này.`
      );
    }

    let discountAmount = 0;
    if (voucher.discountType === 'PERCENT') {
      discountAmount = Math.round((Number(subtotal) * Number(voucher.discountValue)) / 100);
      if (voucher.maxDiscount) {
        discountAmount = Math.min(discountAmount, Number(voucher.maxDiscount));
      }
    } else {
      discountAmount = Math.min(Number(voucher.discountValue), Number(subtotal));
    }

    return {
      voucher,
      discountAmount,
    };
  },

  saveVoucher(payload) {
    ensureMockSeeded();
    const vouchers = mockStorage.getJSON(STORAGE_KEYS.VOUCHERS, []);
    const code = String(payload.code || '').trim().toUpperCase();
    if (!code) throw new Error('Mã voucher không được để trống.');
    if (vouchers.some((v) => v.code.toUpperCase() === code && v.id !== payload.id)) {
      throw new Error(`Mã voucher "${code}" đã tồn tại.`);
    }

    if (payload.id) {
      const idx = vouchers.findIndex((v) => v.id === payload.id);
      if (idx === -1) throw new Error('Không tìm thấy voucher.');
      vouchers[idx] = {
        ...vouchers[idx],
        ...payload,
        code,
        discountValue: Number(payload.discountValue) || 0,
        maxDiscount: Number(payload.maxDiscount) || 0,
        minOrderAmount: Number(payload.minOrderAmount) || 0,
        usageLimit: Number(payload.usageLimit) || 100,
      };
      mockStorage.setJSON(STORAGE_KEYS.VOUCHERS, vouchers);
      return vouchers[idx];
    }

    const newVoucher = {
      id: generateId('vch'),
      code,
      title: String(payload.title || code).trim(),
      description: String(payload.description || '').trim(),
      discountType: payload.discountType || 'FIXED',
      discountValue: Number(payload.discountValue) || 0,
      maxDiscount: Number(payload.maxDiscount) || Number(payload.discountValue) || 0,
      minOrderAmount: Number(payload.minOrderAmount) || 0,
      usageLimit: Number(payload.usageLimit) || 100,
      usedCount: 0,
      expiresAt: payload.expiresAt || '2027-12-31T23:59:59.000Z',
      active: payload.active !== undefined ? Boolean(payload.active) : true,
    };
    vouchers.unshift(newVoucher);
    mockStorage.setJSON(STORAGE_KEYS.VOUCHERS, vouchers);
    return newVoucher;
  },

  deleteVoucher(voucherId) {
    ensureMockSeeded();
    const vouchers = mockStorage.getJSON(STORAGE_KEYS.VOUCHERS, []);
    mockStorage.setJSON(
      STORAGE_KEYS.VOUCHERS,
      vouchers.filter((v) => v.id !== voucherId)
    );
    return true;
  },

  /* ==================== ORDERS ==================== */
  queryOrders({ userId = '', status = '', search = '', page = 1, pageSize = 8 } = {}) {
    ensureMockSeeded();
    const orders = mockStorage.getJSON(STORAGE_KEYS.ORDERS, []);
    const q = String(search || '').trim().toLowerCase();

    const filtered = orders
      .filter((o) => {
        if (userId && o.userId !== userId) return false;
        if (status && o.status !== status) return false;
        if (q) {
          const hay = `${o.orderCode} ${o.customerName} ${o.customerPhone} ${o.customerEmail}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const safePage = Math.min(Math.max(1, Number(page) || 1), totalPages);
    const startIdx = (safePage - 1) * pageSize;

    return {
      items: filtered.slice(startIdx, startIdx + pageSize),
      total,
      page: safePage,
      pageSize,
      totalPages,
    };
  },

  getOrderById(orderId) {
    ensureMockSeeded();
    const orders = mockStorage.getJSON(STORAGE_KEYS.ORDERS, []);
    return orders.find((o) => o.id === orderId || o.orderCode === orderId) || null;
  },

  createOrder({
    userId,
    customerName,
    customerEmail,
    customerPhone,
    shippingAddress,
    paymentMethod,
    voucherCode = '',
    note = '',
    items = [],
  }) {
    ensureMockSeeded();
    if (!Array.isArray(items) || items.length === 0) {
      throw new Error('Giỏ hàng trống, không thể tạo đơn hàng.');
    }

    const products = mockStorage.getJSON(STORAGE_KEYS.PRODUCTS, []);
    let subtotal = 0;
    const orderItems = [];

    for (const cartItem of items) {
      const prod = products.find((p) => p.id === cartItem.productId);
      if (!prod) throw new Error(`Sản phẩm "${cartItem.name}" không còn tồn tại.`);
      const qty = Math.max(1, Math.floor(Number(cartItem.quantity) || 1));
      if (prod.stock < qty) {
        throw new Error(`Sản phẩm "${prod.name}" chỉ còn ${prod.stock} chiếc trong kho.`);
      }
      const unitPrice = Number(cartItem.unitPrice || prod.price);
      subtotal += unitPrice * qty;
      orderItems.push({
        productId: prod.id,
        sku: prod.sku,
        name: prod.name,
        variantLabel: cartItem.variantLabel || prod.variants?.[0]?.label || 'Tiêu chuẩn',
        image: prod.images?.[0] || '/images/fallback-product.svg',
        unitPrice,
        quantity: qty,
      });
    }

    let discountAmount = 0;
    let appliedVoucherCode = '';
    if (voucherCode) {
      const validated = this.validateVoucher(voucherCode, subtotal);
      discountAmount = validated.discountAmount;
      appliedVoucherCode = validated.voucher.code;
    }

    const shippingFee =
      subtotal - discountAmount >= APP_CONFIG.freeShippingThreshold ? 0 : APP_CONFIG.defaultShippingFee;
    const totalAmount = Math.max(0, subtotal - discountAmount + shippingFee);

    // Deduct inventory & increment soldCount
    for (const item of orderItems) {
      const pIdx = products.findIndex((p) => p.id === item.productId);
      if (pIdx !== -1) {
        products[pIdx].stock = Math.max(0, products[pIdx].stock - item.quantity);
        products[pIdx].soldCount = (products[pIdx].soldCount || 0) + item.quantity;
        products[pIdx].status = computeProductStockStatus(products[pIdx]);
      }
    }
    mockStorage.setJSON(STORAGE_KEYS.PRODUCTS, products);

    // Increment voucher usedCount
    if (appliedVoucherCode) {
      const vouchers = mockStorage.getJSON(STORAGE_KEYS.VOUCHERS, []);
      const vIdx = vouchers.findIndex((v) => v.code === appliedVoucherCode);
      if (vIdx !== -1) {
        vouchers[vIdx].usedCount += 1;
        mockStorage.setJSON(STORAGE_KEYS.VOUCHERS, vouchers);
      }
    }

    const now = new Date().toISOString();
    const newOrder = {
      id: generateId('ord'),
      orderCode: generateOrderCode(),
      userId,
      customerName: String(customerName || '').trim(),
      customerEmail: String(customerEmail || '').trim(),
      customerPhone: String(customerPhone || '').trim(),
      shippingAddress: String(shippingAddress || '').trim(),
      paymentMethod: paymentMethod || 'COD',
      status: ORDER_STATUS.PENDING,
      voucherCode: appliedVoucherCode,
      subtotal,
      discountAmount,
      shippingFee,
      totalAmount,
      note: String(note || '').trim(),
      items: orderItems,
      statusHistory: [
        {
          status: ORDER_STATUS.PENDING,
          at: now,
          note: 'Đơn hàng mới được đặt trên hệ thống NEXCORE',
        },
      ],
      createdAt: now,
    };

    const orders = mockStorage.getJSON(STORAGE_KEYS.ORDERS, []);
    orders.unshift(newOrder);
    mockStorage.setJSON(STORAGE_KEYS.ORDERS, orders);
    return newOrder;
  },

  updateOrderStatus({ orderId, nextStatus, note = '', actorRole = ROLES.ADMIN }) {
    ensureMockSeeded();
    const orders = mockStorage.getJSON(STORAGE_KEYS.ORDERS, []);
    const idx = orders.findIndex((o) => o.id === orderId);
    if (idx === -1) throw new Error('Không tìm thấy đơn hàng.');

    const order = orders[idx];
    if (actorRole === ROLES.CUSTOMER) {
      if (nextStatus !== ORDER_STATUS.CANCELLED || order.status !== ORDER_STATUS.PENDING) {
        throw new Error('Bạn chỉ có thể hủy đơn hàng khi đang ở trạng thái Chờ xác nhận.');
      }
    } else {
      const allowed = ORDER_NEXT_STATUSES[order.status] || [];
      if (!allowed.includes(nextStatus)) {
        throw new Error(`Không thể chuyển trạng thái từ ${order.status} sang ${nextStatus}.`);
      }
    }

    // Restore stock if order transitions to CANCELLED
    if (nextStatus === ORDER_STATUS.CANCELLED && order.status !== ORDER_STATUS.CANCELLED) {
      const products = mockStorage.getJSON(STORAGE_KEYS.PRODUCTS, []);
      for (const item of order.items) {
        const pIdx = products.findIndex((p) => p.id === item.productId);
        if (pIdx !== -1) {
          products[pIdx].stock += item.quantity;
          products[pIdx].soldCount = Math.max(0, (products[pIdx].soldCount || 0) - item.quantity);
          products[pIdx].status = computeProductStockStatus(products[pIdx]);
        }
      }
      mockStorage.setJSON(STORAGE_KEYS.PRODUCTS, products);
    }

    order.status = nextStatus;
    order.statusHistory.push({
      status: nextStatus,
      at: new Date().toISOString(),
      note:
        note.trim() ||
        (nextStatus === ORDER_STATUS.CANCELLED
          ? 'Đơn hàng đã bị hủy và hoàn tồn kho'
          : `Cập nhật trạng thái sang ${nextStatus}`),
    });

    orders[idx] = order;
    mockStorage.setJSON(STORAGE_KEYS.ORDERS, orders);
    return order;
  },

  /* ==================== REVIEWS ==================== */
  getReviews({ productId = '' } = {}) {
    ensureMockSeeded();
    const reviews = mockStorage.getJSON(STORAGE_KEYS.REVIEWS, []);
    const products = mockStorage.getJSON(STORAGE_KEYS.PRODUCTS, []);
    const prodMap = Object.fromEntries(products.map((p) => [p.id, p]));

    return reviews
      .filter((r) => !productId || r.productId === productId)
      .map((r) => ({
        ...r,
        productName: prodMap[r.productId]?.name || 'Sản phẩm NEXCORE',
      }))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  addReview({ productId, userId, userName, rating, title, comment }) {
    ensureMockSeeded();
    const cleanRating = Math.min(5, Math.max(1, Number(rating) || 5));
    if (!String(comment || '').trim()) {
      throw new Error('Vui lòng nhập nội dung đánh giá sản phẩm.');
    }

    const orders = mockStorage.getJSON(STORAGE_KEYS.ORDERS, []);
    const verifiedPurchase = orders.some(
      (o) =>
        o.userId === userId &&
        o.status === ORDER_STATUS.DELIVERED &&
        o.items.some((it) => it.productId === productId)
    );

    const reviews = mockStorage.getJSON(STORAGE_KEYS.REVIEWS, []);
    const newReview = {
      id: generateId('rev'),
      productId,
      userId,
      userName,
      rating: cleanRating,
      title: String(title || 'Đánh giá sản phẩm').trim(),
      comment: String(comment || '').trim(),
      reply: '',
      verifiedPurchase,
      createdAt: new Date().toISOString(),
    };
    reviews.unshift(newReview);
    mockStorage.setJSON(STORAGE_KEYS.REVIEWS, reviews);

    // Recalculate product rating
    const productReviews = reviews.filter((r) => r.productId === productId);
    const avgRating =
      productReviews.reduce((acc, r) => acc + Number(r.rating), 0) / productReviews.length;
    const products = mockStorage.getJSON(STORAGE_KEYS.PRODUCTS, []);
    const pIdx = products.findIndex((p) => p.id === productId);
    if (pIdx !== -1) {
      products[pIdx].rating = Number(avgRating.toFixed(1));
      products[pIdx].reviewCount = productReviews.length;
      mockStorage.setJSON(STORAGE_KEYS.PRODUCTS, products);
    }

    return newReview;
  },

  replyReview(reviewId, replyText) {
    ensureMockSeeded();
    const reviews = mockStorage.getJSON(STORAGE_KEYS.REVIEWS, []);
    const idx = reviews.findIndex((r) => r.id === reviewId);
    if (idx === -1) throw new Error('Không tìm thấy đánh giá.');
    reviews[idx].reply = String(replyText || '').trim();
    mockStorage.setJSON(STORAGE_KEYS.REVIEWS, reviews);
    return reviews[idx];
  },

  deleteReview(reviewId) {
    ensureMockSeeded();
    const reviews = mockStorage.getJSON(STORAGE_KEYS.REVIEWS, []);
    mockStorage.setJSON(
      STORAGE_KEYS.REVIEWS,
      reviews.filter((r) => r.id !== reviewId)
    );
    return true;
  },

  /* ==================== USERS & PROFILE ==================== */
  getUsers({ search = '', role = '' } = {}) {
    ensureMockSeeded();
    const users = mockStorage.getJSON(STORAGE_KEYS.USERS, []);
    const q = String(search || '').trim().toLowerCase();
    return users
      .filter((u) => {
        if (role && u.role !== role) return false;
        if (q) {
          const hay = `${u.fullName} ${u.email} ${u.phone}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .map(({ password, ...safe }) => safe);
  },

  updateUserAdmin(userId, updates) {
    ensureMockSeeded();
    const users = mockStorage.getJSON(STORAGE_KEYS.USERS, []);
    const idx = users.findIndex((u) => u.id === userId);
    if (idx === -1) throw new Error('Không tìm thấy người dùng.');
    if (updates.role) users[idx].role = updates.role;
    if (updates.status) users[idx].status = updates.status;
    if (updates.fullName) users[idx].fullName = String(updates.fullName).trim();
    if (updates.phone) users[idx].phone = String(updates.phone).trim();
    mockStorage.setJSON(STORAGE_KEYS.USERS, users);
    const { password, ...safe } = users[idx];
    return safe;
  },

  updateProfile(userId, { fullName, phone, addresses }) {
    ensureMockSeeded();
    const users = mockStorage.getJSON(STORAGE_KEYS.USERS, []);
    const idx = users.findIndex((u) => u.id === userId);
    if (idx === -1) throw new Error('Không tìm thấy hồ sơ người dùng.');
    if (fullName) users[idx].fullName = String(fullName).trim();
    if (phone) users[idx].phone = String(phone).trim();
    if (Array.isArray(addresses)) users[idx].addresses = addresses;
    mockStorage.setJSON(STORAGE_KEYS.USERS, users);
    const { password, ...safe } = users[idx];
    return safe;
  },

  /* ==================== DASHBOARD ANALYTICS ==================== */
  getDashboardMetrics() {
    ensureMockSeeded();
    const orders = mockStorage.getJSON(STORAGE_KEYS.ORDERS, []);
    const products = mockStorage.getJSON(STORAGE_KEYS.PRODUCTS, []);
    const categories = mockStorage.getJSON(STORAGE_KEYS.CATEGORIES, []);
    const users = mockStorage.getJSON(STORAGE_KEYS.USERS, []);

    const activeOrders = orders.filter((o) => o.status !== ORDER_STATUS.CANCELLED);
    const deliveredOrders = orders.filter((o) => o.status === ORDER_STATUS.DELIVERED);
    const totalRevenue = activeOrders.reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);
    const deliveredRevenue = deliveredOrders.reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);
    const pendingOrdersCount = orders.filter((o) => o.status === ORDER_STATUS.PENDING).length;
    const lowStockProducts = products.filter((p) => p.status !== 'HIDDEN' && Number(p.stock) <= 5);
    const customerCount = users.filter((u) => u.role === ROLES.CUSTOMER).length;

    // Monthly revenue trend (last 6 months dynamically aggregated from orders)
    const monthBuckets = {};
    for (const ord of activeOrders) {
      const d = new Date(ord.createdAt);
      if (Number.isNaN(d.getTime())) continue;
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = `T${d.getMonth() + 1}/${String(d.getFullYear()).slice(-2)}`;
      if (!monthBuckets[key]) {
        monthBuckets[key] = { key, month: label, revenue: 0, orders: 0 };
      }
      monthBuckets[key].revenue += Number(ord.totalAmount || 0);
      monthBuckets[key].orders += 1;
    }
    const monthlyRevenue = Object.values(monthBuckets).sort((a, b) => a.key.localeCompare(b.key));

    // Revenue by Category
    const catMap = Object.fromEntries(categories.map((c) => [c.id, c.name]));
    const prodMap = Object.fromEntries(products.map((p) => [p.id, p]));
    const categoryTotals = {};
    for (const ord of activeOrders) {
      for (const item of ord.items) {
        const prod = prodMap[item.productId];
        const catName = catMap[prod?.categoryId] || 'Khác';
        categoryTotals[catName] = (categoryTotals[catName] || 0) + item.unitPrice * item.quantity;
      }
    }
    const categoryDistribution = Object.entries(categoryTotals)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);

    // Top selling products
    const topProducts = [...products]
      .sort((a, b) => (b.soldCount || 0) - (a.soldCount || 0))
      .slice(0, 5);

    return {
      totalRevenue,
      deliveredRevenue,
      totalOrders: orders.length,
      pendingOrdersCount,
      totalProducts: products.length,
      lowStockCount: lowStockProducts.length,
      lowStockProducts,
      customerCount,
      monthlyRevenue,
      categoryDistribution,
      topProducts,
      recentOrders: orders.slice(0, 6),
    };
  },
};
