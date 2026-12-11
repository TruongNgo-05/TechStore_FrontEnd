export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
}

export function isValidVietnamPhone(phone) {
  const cleaned = String(phone || '').replace(/\s+/g, '');
  return /^(0|\+84)(3|5|7|8|9)\d{8}$/.test(cleaned);
}

export function validateRequired(value, label) {
  if (value === null || value === undefined || String(value).trim() === '') {
    return `${label} không được để trống.`;
  }
  return '';
}

export function validateProductForm(values) {
  const errors = {};
  if (!values.name?.trim()) errors.name = 'Vui lòng nhập tên sản phẩm.';
  if (!values.sku?.trim()) errors.sku = 'Vui lòng nhập mã SKU.';
  if (!values.categoryId) errors.categoryId = 'Vui lòng chọn danh mục.';
  if (!values.brand?.trim()) errors.brand = 'Vui lòng nhập thương hiệu.';
  if (Number(values.price) <= 0) errors.price = 'Giá bán phải lớn hơn 0.';
  if (values.originalPrice && Number(values.originalPrice) < Number(values.price)) {
    errors.originalPrice = 'Giá niêm yết phải lớn hơn hoặc bằng giá bán.';
  }
  if (Number(values.stock) < 0 || !Number.isInteger(Number(values.stock))) {
    errors.stock = 'Tồn kho phải là số nguyên >= 0.';
  }
  return errors;
}

export function validateCheckoutForm(values) {
  const errors = {};
  if (!values.fullName?.trim()) errors.fullName = 'Vui lòng nhập họ tên người nhận.';
  if (!isValidVietnamPhone(values.phone)) {
    errors.phone = 'Số điện thoại không hợp lệ (VD: 0912345678).';
  }
  if (!values.city?.trim()) errors.city = 'Vui lòng chọn Tỉnh / Thành phố.';
  if (!values.district?.trim()) errors.district = 'Vui lòng nhập Quận / Huyện.';
  if (!values.street?.trim()) errors.street = 'Vui lòng nhập địa chỉ chi tiết.';
  return errors;
}
