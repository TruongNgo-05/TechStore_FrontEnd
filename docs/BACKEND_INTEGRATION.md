# Tài liệu Tích hợp Backend API (REST / JWT)

Kiến trúc của NEXCORE được phân lớp theo luồng:

```text
Pages / Features  ──►  Services (src/services/*.js)  ──►  Mock Handlers (src/mocks/handlers.js)
```

Toàn bộ các trang giao diện (`HomePage`, `CatalogPage`, `CheckoutPage`, `AdminOrdersPage`, `DashboardPage`...) **không gọi trực tiếp `localStorage` hay dữ liệu tĩnh**, mà chỉ giao tiếp thông qua các module trong `src/services/`.

## Các bước chuyển đổi sang Backend thật

1. **Cấu hình biến môi trường** (`.env`):
   ```env
   VITE_API_BASE_URL=https://api.nexcore.vn/api/v1
   VITE_USE_MOCK_API=false
   ```

2. **Nâng cấp `src/services/httpClient.js`**:
   Thay thế hàm giả lập độ trễ bằng `fetch` hoặc `axios` có gắn Header `Authorization: Bearer <accessToken>` và xử lý tự động làm mới token khi gặp mã `401 Unauthorized`.

3. **Ánh xạ Endpoint tương ứng cho từng Service**:
   - `authService.js`:
     - `POST /auth/login`
     - `POST /auth/register`
     - `GET /auth/me`
   - `productService.js`:
     - `GET /products?search=&categoryId=&brand=&minPrice=&maxPrice=&sortBy=&page=&pageSize=`
     - `GET /products/:idOrSlug`
     - `POST /admin/products`, `PUT /admin/products/:id`, `PATCH /admin/products/:id/stock`, `DELETE /admin/products/:id`
   - `orderService.js`:
     - `GET /orders` (Customer lấy đơn của mình; Admin/Staff lấy toàn bộ đơn)
     - `POST /orders` (Tạo đơn hàng & trừ kho trong Transaction)
     - `PATCH /orders/:id/status` (Cập nhật trạng thái & hoàn kho khi hủy)
   - `voucherService.js`:
     - `POST /vouchers/validate`
     - `CRUD /admin/vouchers`
   - `dashboardService.js`:
     - `GET /admin/analytics/overview`
