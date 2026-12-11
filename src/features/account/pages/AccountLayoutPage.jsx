import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { Heart, Package, User } from 'lucide-react';
import { Badge } from '../../../components/common/Badge';
import { Card } from '../../../components/common/Card';
import { Breadcrumb } from '../../../components/navigation/Breadcrumb';
import { ROLE_LABELS } from '../../../constants/roles';
import { useAuth } from '../../../contexts/AuthContext';

export function AccountLayoutPage() {
  const { user } = useAuth();

  return (
    <div className="container page-section">
      <Breadcrumb items={[{ label: 'Tài khoản của tôi' }]} />

      <div
        className="catalog-layout"
        style={{
          display: 'grid',
          gridTemplateColumns: '260px minmax(0, 1fr)',
          gap: 'var(--space-6)',
          alignItems: 'start',
        }}
      >
        <Card className="flex-col gap-4">
          <div className="flex items-center gap-3">
            <div
              style={{
                width: 46,
                height: 46,
                borderRadius: '50%',
                background: 'linear-gradient(135deg, var(--color-primary), var(--color-accent))',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 800,
                fontSize: 'var(--text-base)',
              }}
            >
              {user?.avatarInitials || 'NX'}
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontWeight: 700, fontSize: 'var(--text-sm)' }}>{user?.fullName}</div>
              <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)' }}>
                {user?.tier || ROLE_LABELS[user?.role]}
              </div>
            </div>
          </div>

          <Badge variant="accent" className="self-start">
            {ROLE_LABELS[user?.role]}
          </Badge>

          <nav className="flex-col gap-1" style={{ borderTop: '1px solid var(--color-border)', paddingTop: 12 }}>
            <NavLink
              to="/account/profile"
              className={({ isActive }) => `admin-nav-item ${isActive ? 'active' : ''}`}
            >
              <User size={17} /> Hồ sơ & Địa chỉ
            </NavLink>
            <NavLink
              to="/account/orders"
              className={({ isActive }) => `admin-nav-item ${isActive ? 'active' : ''}`}
            >
              <Package size={17} /> Lịch sử đơn hàng
            </NavLink>
            <NavLink
              to="/account/wishlist"
              className={({ isActive }) => `admin-nav-item ${isActive ? 'active' : ''}`}
            >
              <Heart size={17} /> Sản phẩm yêu thích
            </NavLink>
          </nav>
        </Card>

        <div style={{ minWidth: 0 }}>
          <Outlet />
        </div>
      </div>
    </div>
  );
}
