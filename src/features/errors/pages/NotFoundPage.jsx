import React from 'react';
import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { Badge } from '../../../components/common/Badge';
import { Button } from '../../../components/common/Button';
import { useDocumentTitle } from '../../../hooks/useDocumentTitle';

export function NotFoundPage() {
  useDocumentTitle('404 — Không tìm thấy trang');

  return (
    <div
      className="container"
      style={{
        minHeight: '75vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        gap: 14,
      }}
    >
      <div
        style={{
          width: 68,
          height: 68,
          borderRadius: '50%',
          backgroundColor: 'var(--color-primary-soft)',
          color: 'var(--color-accent)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Compass size={34} />
      </div>
      <Badge variant="accent">HTTP 404 • NOT FOUND</Badge>
      <h1 style={{ fontSize: 'var(--text-3xl)', fontWeight: 800 }}>Đường dẫn không tồn tại</h1>
      <p style={{ color: 'var(--color-text-secondary)', maxWidth: 460, fontSize: 'var(--text-sm)' }}>
        Trang bạn đang tìm kiếm có thể đã được di chuyển hoặc địa chỉ URL không chính xác.
      </p>
      <div className="flex gap-3 flex-wrap justify-center" style={{ marginTop: 8 }}>
        <Link to="/">
          <Button variant="primary">Về trang chủ</Button>
        </Link>
        <Link to="/products">
          <Button variant="secondary">Xem danh mục sản phẩm</Button>
        </Link>
      </div>
    </div>
  );
}
