import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Search,
  ShoppingCart,
  User,
} from 'lucide-react';
import { APP_CONFIG } from '../../config/appConfig';
import { ROLE_LABELS } from '../../constants/roles';
import { useAuth } from '../../contexts/AuthContext';
import { useCart } from '../../contexts/CartContext';
import { useToast } from '../../contexts/ToastContext';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { Drawer } from '../feedback/Drawer';
import { Dropdown } from './Dropdown';

export function StoreHeader() {
  const navigate = useNavigate();
  const toast = useToast();
  const { user, isAuthenticated, canAccessAdmin, logout } = useAuth();
  const { totalItems, wishlistIds } = useCart();
  const [searchTerm, setSearchTerm] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = searchTerm.trim();
    navigate(q ? `/products?search=${encodeURIComponent(q)}` : '/products');
    setMobileMenuOpen(false);
  };

  const handleLogout = () => {
    logout();
    toast.info('Bạn đã đăng xuất khỏi hệ thống.');
    navigate('/');
  };

  return (
    <header className="store-header">
      <div className="container store-header-inner">
        <div className="flex items-center gap-3">
          <button
            type="button"
            className="icon-btn mobile-only"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Mở menu danh mục"
          >
            <Menu size={20} />
          </button>

          <Link to="/" className="brand-logo">
            <span className="brand-logo-mark">NX</span>
            <span>{APP_CONFIG.appName}</span>
          </Link>
        </div>

        <form onSubmit={handleSearchSubmit} className="header-search">
          <div className="input-wrapper">
            <span className="input-icon-left">
              <Search size={16} />
            </span>
            <input
              type="search"
              className="form-control has-left-icon"
              placeholder="Tìm Laptop RTX 4090, Màn hình OLED, Bàn phím cơ..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              aria-label="Tìm kiếm sản phẩm"
            />
          </div>
        </form>

        <nav className="header-nav" aria-label="Điều hướng chính">
          <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            Trang chủ
          </NavLink>
          <NavLink to="/products" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            Sản phẩm
          </NavLink>
          {canAccessAdmin && (
            <NavLink to="/admin" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              Quản trị
            </NavLink>
          )}
        </nav>

        <div className="flex items-center gap-2">
          <Link to="/account/wishlist" className="icon-btn" aria-label="Danh sách yêu thích">
            <Heart size={20} />
            {wishlistIds.length > 0 && <span className="cart-badge-count">{wishlistIds.length}</span>}
          </Link>

          <Link to="/cart" className="icon-btn" aria-label="Giỏ hàng">
            <ShoppingCart size={20} />
            {totalItems > 0 && <span className="cart-badge-count">{totalItems}</span>}
          </Link>

          {isAuthenticated ? (
            <Dropdown
              trigger={
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  style={{ gap: 8, paddingInline: 10 }}
                >
                  <span
                    style={{
                      width: 24,
                      height: 24,
                      borderRadius: '50%',
                      background: 'var(--color-primary)',
                      color: '#fff',
                      fontSize: 11,
                      fontWeight: 700,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {user.avatarInitials || 'NX'}
                  </span>
                  <span className="desktop-only" style={{ maxWidth: 110, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {user.fullName}
                  </span>
                  <ChevronDown size={14} />
                </button>
              }
            >
              <div style={{ padding: '8px 12px' }}>
                <div style={{ fontWeight: 700, fontSize: 'var(--text-sm)' }}>{user.fullName}</div>
                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)' }}>
                  {user.email}
                </div>
                <div style={{ marginTop: 6 }}>
                  <Badge variant="primary">{ROLE_LABELS[user.role]}</Badge>
                </div>
              </div>
              <div className="dropdown-divider" />
              {canAccessAdmin && (
                <Link to="/admin" className="dropdown-item">
                  <LayoutDashboard size={16} /> Khu vực Quản trị
                </Link>
              )}
              <Link to="/account/profile" className="dropdown-item">
                <User size={16} /> Hồ sơ cá nhân
              </Link>
              <Link to="/account/orders" className="dropdown-item">
                <Package size={16} /> Đơn hàng của tôi
              </Link>
              <Link to="/account/wishlist" className="dropdown-item">
                <Heart size={16} /> Sản phẩm yêu thích
              </Link>
              <div className="dropdown-divider" />
              <button type="button" className="dropdown-item danger" onClick={handleLogout}>
                <LogOut size={16} /> Đăng xuất
              </button>
            </Dropdown>
          ) : (
            <Link to="/login">
              <Button size="sm" variant="primary">
                Đăng nhập
              </Button>
            </Link>
          )}
        </div>
      </div>

      <Drawer open={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} title="NEXCORE MENU">
        <form onSubmit={handleSearchSubmit} style={{ marginBottom: 'var(--space-4)' }}>
          <div className="input-wrapper">
            <span className="input-icon-left">
              <Search size={16} />
            </span>
            <input
              type="search"
              className="form-control has-left-icon"
              placeholder="Tìm sản phẩm công nghệ..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </form>
        <div className="flex-col gap-2">
          <Link to="/" className="admin-nav-item" onClick={() => setMobileMenuOpen(false)}>
            Trang chủ
          </Link>
          <Link to="/products" className="admin-nav-item" onClick={() => setMobileMenuOpen(false)}>
            Tất cả sản phẩm
          </Link>
          <Link to="/products?category=cat-laptop" className="admin-nav-item" onClick={() => setMobileMenuOpen(false)}>
            Laptop & Workstation
          </Link>
          <Link to="/products?category=cat-pc" className="admin-nav-item" onClick={() => setMobileMenuOpen(false)}>
            PC Gaming & Đồ họa
          </Link>
          <Link to="/products?category=cat-monitor" className="admin-nav-item" onClick={() => setMobileMenuOpen(false)}>
            Màn hình Chuyên dụng
          </Link>
          <Link to="/products?category=cat-gear" className="admin-nav-item" onClick={() => setMobileMenuOpen(false)}>
            Bàn phím & Chuột
          </Link>
          <Link to="/cart" className="admin-nav-item" onClick={() => setMobileMenuOpen(false)}>
            Giỏ hàng ({totalItems})
          </Link>
          {canAccessAdmin && (
            <Link to="/admin" className="admin-nav-item" onClick={() => setMobileMenuOpen(false)}>
              Khu vực Quản trị
            </Link>
          )}
        </div>
      </Drawer>
    </header>
  );
}
