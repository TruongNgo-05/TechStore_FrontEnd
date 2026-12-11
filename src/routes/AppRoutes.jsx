import React, { Suspense, lazy } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { Skeleton } from '../components/feedback/Skeleton';
import { ROLES } from '../constants/roles';
import { AdminLayout } from '../layouts/AdminLayout';
import { AuthLayout } from '../layouts/AuthLayout';
import { StorefrontLayout } from '../layouts/StorefrontLayout';
import { ProtectedRoute } from './ProtectedRoute';

// Lazy-loaded Route Pages for optimal bundle splitting
const HomePage = lazy(() =>
  import('../features/storefront/pages/HomePage').then((m) => ({ default: m.HomePage }))
);
const CatalogPage = lazy(() =>
  import('../features/storefront/pages/CatalogPage').then((m) => ({ default: m.CatalogPage }))
);
const ProductDetailPage = lazy(() =>
  import('../features/storefront/pages/ProductDetailPage').then((m) => ({ default: m.ProductDetailPage }))
);
const CartPage = lazy(() =>
  import('../features/storefront/pages/CartPage').then((m) => ({ default: m.CartPage }))
);
const CheckoutPage = lazy(() =>
  import('../features/storefront/pages/CheckoutPage').then((m) => ({ default: m.CheckoutPage }))
);

const LoginPage = lazy(() =>
  import('../features/auth/pages/LoginPage').then((m) => ({ default: m.LoginPage }))
);
const RegisterPage = lazy(() =>
  import('../features/auth/pages/RegisterPage').then((m) => ({ default: m.RegisterPage }))
);

const AccountLayoutPage = lazy(() =>
  import('../features/account/pages/AccountLayoutPage').then((m) => ({ default: m.AccountLayoutPage }))
);
const ProfilePage = lazy(() =>
  import('../features/account/pages/ProfilePage').then((m) => ({ default: m.ProfilePage }))
);
const OrdersPage = lazy(() =>
  import('../features/account/pages/OrdersPage').then((m) => ({ default: m.OrdersPage }))
);
const OrderDetailPage = lazy(() =>
  import('../features/account/pages/OrderDetailPage').then((m) => ({ default: m.OrderDetailPage }))
);
const WishlistPage = lazy(() =>
  import('../features/account/pages/WishlistPage').then((m) => ({ default: m.WishlistPage }))
);

const DashboardPage = lazy(() =>
  import('../features/admin/pages/DashboardPage').then((m) => ({ default: m.DashboardPage }))
);
const AdminOrdersPage = lazy(() =>
  import('../features/admin/pages/AdminOrdersPage').then((m) => ({ default: m.AdminOrdersPage }))
);
const AdminProductsPage = lazy(() =>
  import('../features/admin/pages/AdminProductsPage').then((m) => ({ default: m.AdminProductsPage }))
);
const AdminCategoriesPage = lazy(() =>
  import('../features/admin/pages/AdminCategoriesPage').then((m) => ({ default: m.AdminCategoriesPage }))
);
const AdminVouchersPage = lazy(() =>
  import('../features/admin/pages/AdminVouchersPage').then((m) => ({ default: m.AdminVouchersPage }))
);
const AdminReviewsPage = lazy(() =>
  import('../features/admin/pages/AdminReviewsPage').then((m) => ({ default: m.AdminReviewsPage }))
);
const AdminUsersPage = lazy(() =>
  import('../features/admin/pages/AdminUsersPage').then((m) => ({ default: m.AdminUsersPage }))
);

const ForbiddenPage = lazy(() =>
  import('../features/errors/pages/ForbiddenPage').then((m) => ({ default: m.ForbiddenPage }))
);
const NotFoundPage = lazy(() =>
  import('../features/errors/pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
);

function PageFallback() {
  return (
    <div className="container page-section flex-col gap-4">
      <Skeleton height={36} width="40%" />
      <Skeleton height={280} />
    </div>
  );
}

export function AppRoutes() {
  return (
    <Suspense fallback={<PageFallback />}>
      <Routes>
        {/* Auth Routes */}
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>

        {/* Public & Customer Storefront Routes */}
        <Route element={<StorefrontLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/products" element={<CatalogPage />} />
          <Route path="/products/:slug" element={<ProductDetailPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/403" element={<ForbiddenPage />} />

          {/* Authenticated Routes (Customer / Staff / Admin) */}
          <Route element={<ProtectedRoute allowedRoles={[ROLES.CUSTOMER, ROLES.STAFF, ROLES.ADMIN]} />}>
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/account" element={<AccountLayoutPage />}>
              <Route index element={<Navigate to="profile" replace />} />
              <Route path="profile" element={<ProfilePage />} />
              <Route path="orders" element={<OrdersPage />} />
              <Route path="orders/:orderId" element={<OrderDetailPage />} />
              <Route path="wishlist" element={<WishlistPage />} />
            </Route>
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Route>

        {/* Admin & Staff Operations Console */}
        <Route element={<ProtectedRoute allowedRoles={[ROLES.ADMIN, ROLES.STAFF]} />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<DashboardPage />} />
            <Route path="orders" element={<AdminOrdersPage />} />
            <Route path="products" element={<AdminProductsPage />} />
            <Route path="reviews" element={<AdminReviewsPage />} />

            {/* Strict Admin-Only Management Routes */}
            <Route element={<ProtectedRoute allowedRoles={[ROLES.ADMIN]} />}>
              <Route path="categories" element={<AdminCategoriesPage />} />
              <Route path="vouchers" element={<AdminVouchersPage />} />
              <Route path="users" element={<AdminUsersPage />} />
            </Route>
          </Route>
        </Route>
      </Routes>
    </Suspense>
  );
}
