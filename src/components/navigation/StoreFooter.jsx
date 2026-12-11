import React from 'react';
import { Link } from 'react-router-dom';
import { Cpu, Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { APP_CONFIG } from '../../config/appConfig';

export function StoreFooter() {
  return (
    <footer className="store-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="flex-col gap-3">
            <Link to="/" className="brand-logo">
              <span className="brand-logo-mark">NX</span>
              <span>{APP_CONFIG.appName}</span>
            </Link>
            <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)', maxWidth: 380 }}>
              Hệ thống bán lẻ thiết bị công nghệ cao cấp, Workstation AI, PC Gaming Custom và Gear chuyên
              nghiệp chính hãng tại Việt Nam.
            </p>
            <div className="flex items-center gap-2 text-accent" style={{ fontSize: 'var(--text-xs)' }}>
              <ShieldCheck size={16} />
              <span>Bảo hành chính hãng 100% • Đổi mới 15 ngày lỗi phần cứng</span>
            </div>
          </div>

          <div className="flex-col gap-2">
            <h4 style={{ fontSize: 'var(--text-sm)', fontWeight: 700, marginBottom: 6 }}>Danh mục nổi bật</h4>
            <Link to="/products?category=cat-laptop" className="text-secondary" style={{ fontSize: 'var(--text-sm)' }}>
              Laptop & Workstation
            </Link>
            <Link to="/products?category=cat-pc" className="text-secondary" style={{ fontSize: 'var(--text-sm)' }}>
              PC Gaming & Đồ họa
            </Link>
            <Link to="/products?category=cat-monitor" className="text-secondary" style={{ fontSize: 'var(--text-sm)' }}>
              Màn hình 4K & OLED
            </Link>
            <Link to="/products?category=cat-gear" className="text-secondary" style={{ fontSize: 'var(--text-sm)' }}>
              Bàn phím cơ & Chuột
            </Link>
          </div>

          <div className="flex-col gap-2">
            <h4 style={{ fontSize: 'var(--text-sm)', fontWeight: 700, marginBottom: 6 }}>Tài khoản & Hỗ trợ</h4>
            <Link to="/account/orders" className="text-secondary" style={{ fontSize: 'var(--text-sm)' }}>
              Tra cứu đơn hàng
            </Link>
            <Link to="/account/wishlist" className="text-secondary" style={{ fontSize: 'var(--text-sm)' }}>
              Danh sách yêu thích
            </Link>
            <Link to="/login" className="text-secondary" style={{ fontSize: 'var(--text-sm)' }}>
              Tài khoản Demo (Admin / Staff)
            </Link>
            <Link to="/cart" className="text-secondary" style={{ fontSize: 'var(--text-sm)' }}>
              Giỏ hàng & Mã ưu đãi
            </Link>
          </div>

          <div className="flex-col gap-2">
            <h4 style={{ fontSize: 'var(--text-sm)', fontWeight: 700, marginBottom: 6 }}>Showroom & Liên hệ</h4>
            <p className="flex items-center gap-2 text-secondary" style={{ fontSize: 'var(--text-xs)' }}>
              <MapPin size={15} className="text-accent" /> 68 Duy Tân, Cầu Giấy, Hà Nội
            </p>
            <p className="flex items-center gap-2 text-secondary" style={{ fontSize: 'var(--text-xs)' }}>
              <Phone size={15} className="text-accent" /> Hotline: {APP_CONFIG.supportPhone}
            </p>
            <p className="flex items-center gap-2 text-secondary" style={{ fontSize: 'var(--text-xs)' }}>
              <Mail size={15} className="text-accent" /> {APP_CONFIG.supportEmail}
            </p>
            <p className="flex items-center gap-2 text-muted" style={{ fontSize: 'var(--text-xs)', marginTop: 4 }}>
              <Cpu size={14} /> Frontend Demo • LocalStorage Mock Engine
            </p>
          </div>
        </div>

        <div
          style={{
            marginTop: 'var(--space-8)',
            paddingTop: 'var(--space-5)',
            borderTop: '1px solid var(--color-border)',
            display: 'flex',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
            fontSize: 'var(--text-xs)',
            color: 'var(--color-text-muted)',
          }}
        >
          <span>© 2026 NEXCORE Technology Retail. All rights reserved.</span>
          <span>Bảo mật Mock Data chỉ phục vụ bản demo giao diện, không thay thế xác thực Backend thực tế.</span>
        </div>
      </div>
    </footer>
  );
}
