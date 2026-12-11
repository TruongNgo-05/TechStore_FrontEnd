# NEXCORE — Hệ thống Thương mại Điện tử & Quản trị Bán lẻ Thiết bị Công nghệ

Ứng dụng Frontend thương mại hoàn chỉnh cho lĩnh vực **bán lẻ thiết bị công nghệ cao cấp** (Laptop Workstation, PC Gaming Custom, Màn hình 4K/OLED, Bàn phím cơ, Chuột Esports, Thiết bị âm thanh & Lưu trữ), được xây dựng bằng **React 18 + Vite** với tông màu chủ đạo **Đen Obsidian (`#111827`), Tím Electric Indigo (`#6366F1`) và Xanh Cyan (`#06B6D4`)**.

---

## 1. Hướng dẫn cài đặt & chạy dự án

Yêu cầu môi trường: **Node.js >= 18.x** và **npm >= 9.x**.

```bash
# Bước 1: Cài đặt thư viện phụ thuộc
npm install

# Bước 2: Khởi chạy môi trường phát triển (mặc định http://localhost:5173)
npm run dev

# Bước 3: Kiểm thử logic nghiệp vụ tự động
npm test

# Bước 4: Đóng gói bản build Production
npm run build
```

---

## 2. Tài khoản kiểm thử theo từng vai trò (RBAC)

Trang `/login` hỗ trợ nút **Đăng nhập nhanh 1-Click** hoặc nhập trực tiếp thông tin dưới đây:

| Vai trò | Email | Mật khẩu | Phạm vi chức năng chính |
| :--- | :--- | :--- | :--- |
| **Quản trị viên (Admin)** | `admin@nexcore.vn` | `Admin@123` | Toàn quyền Dashboard thống kê (Recharts), CRUD Sản phẩm/Danh mục/Voucher, Điều phối đơn hàng, Phân quyền & Khóa tài khoản, Khôi phục Mock Data. |
| **Nhân viên vận hành (Staff)** | `staff@nexcore.vn` | `Staff@123` | Xem Dashboard, Xử lý quy trình đơn hàng (`PENDING -> CONFIRMED -> SHIPPING -> DELIVERED`), Cập nhật tồn kho, Phản hồi đánh giá. Bị chặn truy cập `/admin/users`, `/admin/categories`, `/admin/vouchers` (403). |
| **Khách hàng (Customer)** | `customer@nexcore.vn` | `Customer@123` | Mua sắm, áp mã giảm giá, đặt hàng, theo dõi trạng thái đơn, hủy đơn `PENDING`, viết đánh giá sản phẩm đã mua, quản lý sổ địa chỉ & yêu thích. |
| **Khách hàng #2** | `truong.dev@nexcore.vn` | `Customer@123` | Tài khoản khách hàng thứ hai có sẵn lịch sử đơn hàng nhiều trạng thái. |
| **Tài khoản bị khóa** | `locked@nexcore.vn` | `Customer@123` | Dùng để kiểm thử thông báo chặn đăng nhập khi tài khoản ở trạng thái `LOCKED`. |

---

## 3. Mã giảm giá (Voucher) mẫu để kiểm thử

- `NEXCORE10`: Giảm 10% tối đa `2.000.000đ` cho đơn từ `10.000.000đ`.
- `CYBER500K`: Giảm trực tiếp `500.000đ` cho đơn từ `5.000.000đ`.
- `SETUP2026`: Giảm 15% tối đa `1.500.000đ` cho đơn từ `4.000.000đ`.
- `WELCOME200`: Giảm `200.000đ` cho đơn từ `2.000.000đ`.
- `EXPIRED50`: Mã đã hết hạn (dùng để kiểm thử thông báo lỗi validation).

---

## 4. Kiến trúc thư mục

```text
├── public/
│   ├── favicon.svg
│   └── images/               # Tài nguyên hình ảnh SVG cục bộ (hoạt động 100% offline)
├── src/
│   ├── config/               # Cấu hình ứng dụng & ngưỡng nghiệp vụ
│   ├── constants/            # Phân quyền Roles, Trạng thái đơn hàng, Storage keys
│   ├── styles/               # Design System CSS Variables (tokens, reset, global, components, responsive)
│   ├── utils/                # Định dạng tiền tệ VNĐ, ngày giờ, validation form
│   ├── mocks/                # Mock Data thực tế, Seed Engine & LocalStorage Handlers
│   ├── services/             # Tầng Service tách biệt giao diện với nguồn dữ liệu
│   ├── contexts/             # AuthContext, CartContext, CompareContext, ToastContext
│   ├── hooks/                # useDebounce, useDocumentTitle
│   ├── components/           # Thư viện UI tái sử dụng (Button, Modal, Drawer, DataTable, Pagination...)
│   ├── layouts/              # StorefrontLayout, AdminLayout, AuthLayout
│   ├── features/             # Phân tách theo nghiệp vụ: auth, storefront, account, admin, errors
│   └── routes/               # ProtectedRoute (RBAC) & Lazy-loaded AppRoutes
├── docs/
│   └── BACKEND_INTEGRATION.md
└── tests/
    └── businessFlows.test.mjs
```
