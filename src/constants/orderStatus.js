export const ORDER_STATUS = {
  PENDING: 'PENDING',
  CONFIRMED: 'CONFIRMED',
  SHIPPING: 'SHIPPING',
  DELIVERED: 'DELIVERED',
  CANCELLED: 'CANCELLED',
};

export const ORDER_STATUS_META = {
  [ORDER_STATUS.PENDING]: {
    label: 'Chờ xác nhận',
    variant: 'warning',
    description: 'Đơn hàng mới tạo, đang chờ bộ phận xử lý xác nhận tồn kho.',
  },
  [ORDER_STATUS.CONFIRMED]: {
    label: 'Đã xác nhận',
    variant: 'primary',
    description: 'Đã kiểm tra hàng hóa và xuất phiếu đóng gói kỹ thuật.',
  },
  [ORDER_STATUS.SHIPPING]: {
    label: 'Đang giao hàng',
    variant: 'accent',
    description: 'Đơn vị vận chuyển chuyên dụng đang giao thiết bị tới bạn.',
  },
  [ORDER_STATUS.DELIVERED]: {
    label: 'Đã giao thành công',
    variant: 'success',
    description: 'Khách hàng đã nhận hàng và kích hoạt bảo hành điện tử.',
  },
  [ORDER_STATUS.CANCELLED]: {
    label: 'Đã hủy',
    variant: 'error',
    description: 'Đơn hàng đã hủy và hoàn trả số lượng về kho.',
  },
};

export const ORDER_NEXT_STATUSES = {
  [ORDER_STATUS.PENDING]: [ORDER_STATUS.CONFIRMED, ORDER_STATUS.CANCELLED],
  [ORDER_STATUS.CONFIRMED]: [ORDER_STATUS.SHIPPING, ORDER_STATUS.CANCELLED],
  [ORDER_STATUS.SHIPPING]: [ORDER_STATUS.DELIVERED, ORDER_STATUS.CANCELLED],
  [ORDER_STATUS.DELIVERED]: [],
  [ORDER_STATUS.CANCELLED]: [],
};

export const PAYMENT_METHODS = [
  {
    id: 'COD',
    label: 'Thanh toán khi nhận hàng (COD)',
    description: 'Kiểm tra ngoại quan & tem niêm phong trước khi thanh toán.',
  },
  {
    id: 'BANK_TRANSFER',
    label: 'Chuyển khoản ngân hàng QR 24/7',
    description: 'Xác nhận tự động qua VietQR Techcombank / Vietcombank.',
  },
  {
    id: 'VNPAY_MOCK',
    label: 'Cổng thanh toán VNPAY / Thẻ quốc tế',
    description: 'Hỗ trợ trả góp 0% qua thẻ tín dụng Visa / Mastercard / JCB.',
  },
];
