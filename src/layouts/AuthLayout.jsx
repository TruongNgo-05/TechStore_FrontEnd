import React from 'react';
import { Link, Outlet } from 'react-router-dom';
import { ArrowLeft, Cpu, ShieldCheck, Sparkles } from 'lucide-react';
import { APP_CONFIG } from '../config/appConfig';

export function AuthLayout() {
  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 440px), 1fr))',
        backgroundColor: 'var(--color-bg)',
      }}
    >
      <div
        className="desktop-only"
        style={{
          background: 'linear-gradient(155deg, #0b0f19 0%, #111827 55%, #19223c 100%)',
          borderRight: '1px solid var(--color-border)',
          padding: 'var(--space-12)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <Link to="/" className="brand-logo">
          <span className="brand-logo-mark">NX</span>
          <span>{APP_CONFIG.appName}</span>
        </Link>

        <div className="flex-col gap-5" style={{ maxWidth: 460 }}>
          <span className="badge badge-accent" style={{ alignSelf: 'flex-start' }}>
            <Sparkles size={14} /> NEXT-GEN TECH COMMERCE
          </span>
          <h1 style={{ fontSize: 'var(--text-3xl)', fontWeight: 800, lineHeight: 1.2 }}>
            Trải nghiệm mua sắm & quản trị thiết bị công nghệ chuẩn thương mại.
          </h1>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--text-base)' }}>
            Hệ thống tích hợp đầy đủ giỏ hàng, so sánh thông số kỹ thuật, theo dõi đơn hàng thời gian thực
            và bảng điều khiển vận hành dành cho Admin & Staff.
          </p>
          <div className="flex-col gap-3" style={{ marginTop: 8 }}>
            <div className="flex items-center gap-3 text-secondary" style={{ fontSize: 'var(--text-sm)' }}>
              <Cpu size={18} className="text-brand" />
              <span>16+ cấu hình Workstation, Laptop, Màn hình OLED & Gear</span>
            </div>
            <div className="flex items-center gap-3 text-secondary" style={{ fontSize: 'var(--text-sm)' }}>
              <ShieldCheck size={18} className="text-accent" />
              <span>Đăng nhập nhanh 1-click cho từng vai trò kiểm thử</span>
            </div>
          </div>
        </div>

        <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
          © 2026 NEXCORE — Phiên bản Demo Frontend chạy độc lập với LocalStorage.
        </div>
      </div>

      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          padding: 'var(--space-6)',
        }}
      >
        <div style={{ width: '100%', maxWidth: 460 }}>
          <div style={{ marginBottom: 'var(--space-6)' }}>
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-secondary"
              style={{ fontSize: 'var(--text-sm)', display: 'inline-flex', alignItems: 'center', gap: 6 }}
            >
              <ArrowLeft size={16} /> Quay lại trang chủ NEXCORE
            </Link>
          </div>
          <Outlet />
        </div>
      </div>
    </div>
  );
}
