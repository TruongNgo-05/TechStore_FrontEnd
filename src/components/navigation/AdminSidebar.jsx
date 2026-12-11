import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  ArrowLeft,
  FolderTree,
  LayoutDashboard,
  MessageSquareText,
  Package,
  ShoppingBag,
  TicketPercent,
  Users,
} from 'lucide-react';
import { APP_CONFIG } from '../../config/appConfig';
import { ROLE_LABELS } from '../../constants/roles';
import { useAuth } from '../../contexts/AuthContext';
import { Badge } from '../common/Badge';

export function AdminSidebar({ onNavigate = () => {} }) {
  const { user, isAdmin } = useAuth();

  const navItems = [
    { to: '/admin', end: true, label: 'Tổng quan Dashboard', icon: <LayoutDashboard size={18} />, allowed: true },
    { to: '/admin/orders', label: 'Quản lý Đơn hàng', icon: <ShoppingBag size={18} />, allowed: true },
    { to: '/admin/products', label: 'Sản phẩm & Tồn kho', icon: <Package size={18} />, allowed: true },
    { to: '/admin/categories', label: 'Danh mục thiết bị', icon: <FolderTree size={18} />, allowed: isAdmin },
    { to: '/admin/vouchers', label: 'Mã giảm giá & Ưu đãi', icon: <TicketPercent size={18} />, allowed: isAdmin },
    { to: '/admin/reviews', label: 'Đánh giá & Phản hồi', icon: <MessageSquareText size={18} />, allowed: true },
    { to: '/admin/users', label: 'Người dùng & Phân quyền', icon: <Users size={18} />, allowed: isAdmin },
  ];

  return (
    <div className="flex-col" style={{ height: '100%' }}>
      <div
        style={{
          height: 'var(--header-height)',
          paddingInline: 'var(--space-5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '1px solid var(--color-border)',
        }}
      >
        <Link to="/admin" className="brand-logo" onClick={onNavigate}>
          <span className="brand-logo-mark">NX</span>
          <span>{APP_CONFIG.appName}</span>
        </Link>
        <Badge variant="accent">OPS</Badge>
      </div>

      <div className="admin-sidebar-nav">
        {navItems
          .filter((item) => item.allowed)
          .map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={onNavigate}
              className={({ isActive }) => `admin-nav-item ${isActive ? 'active' : ''}`}
            >
              {item.icon}
              <span>{item.label}</span>
            </NavLink>
          ))}
      </div>

      <div
        style={{
          padding: 'var(--space-4)',
          borderTop: '1px solid var(--color-border)',
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
        }}
      >
        <div style={{ fontSize: 'var(--text-xs)' }}>
          <div style={{ fontWeight: 700, color: 'var(--color-text-primary)' }}>{user?.fullName}</div>
          <div style={{ color: 'var(--color-text-secondary)', marginTop: 2 }}>
            {ROLE_LABELS[user?.role]}
          </div>
        </div>
        <Link to="/" className="btn btn-secondary btn-sm btn-block" onClick={onNavigate}>
          <ArrowLeft size={14} /> Về trang bán hàng
        </Link>
      </div>
    </div>
  );
}
