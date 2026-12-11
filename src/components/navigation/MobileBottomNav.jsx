import React from 'react';
import { NavLink } from 'react-router-dom';
import { Grid, Heart, Home, ShoppingCart, User } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useCart } from '../../contexts/CartContext';

export function MobileBottomNav() {
  const { totalItems } = useCart();
  const { isAuthenticated } = useAuth();

  return (
    <nav className="mobile-bottom-nav" aria-label="Điều hướng di động">
      <NavLink to="/" end className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}>
        <Home size={20} />
        <span>Trang chủ</span>
      </NavLink>
      <NavLink to="/products" className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}>
        <Grid size={20} />
        <span>Danh mục</span>
      </NavLink>
      <NavLink to="/cart" className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}>
        <div style={{ position: 'relative' }}>
          <ShoppingCart size={20} />
          {totalItems > 0 && (
            <span className="cart-badge-count" style={{ top: -6, right: -10 }}>
              {totalItems}
            </span>
          )}
        </div>
        <span>Giỏ hàng</span>
      </NavLink>
      <NavLink
        to="/account/wishlist"
        className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}
      >
        <Heart size={20} />
        <span>Yêu thích</span>
      </NavLink>
      <NavLink
        to={isAuthenticated ? '/account/profile' : '/login'}
        className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}
      >
        <User size={20} />
        <span>Tài khoản</span>
      </NavLink>
    </nav>
  );
}
