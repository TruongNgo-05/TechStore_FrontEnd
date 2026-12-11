import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { Badge } from '../../../components/common/Badge';
import { Button } from '../../../components/common/Button';
import { ROLE_LABELS } from '../../../constants/roles';
import { useAuth } from '../../../contexts/AuthContext';
import { useDocumentTitle } from '../../../hooks/useDocumentTitle';

export function ForbiddenPage() {
  useDocumentTitle('403 — Không có quyền truy cập');
  const { role } = useAuth();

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
          backgroundColor: 'var(--color-error-soft)',
          color: 'var(--color-error)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <ShieldAlert size={34} />
      </div>
      <Badge variant="error">HTTP 403 • FORBIDDEN</Badge>
      <h1 style={{ fontSize: 'var(--text-3xl)', fontWeight: 800 }}>Bạn không có quyền truy cập trang này</h1>
      <p style={{ color: 'var(--color-text-secondary)', maxWidth: 480, fontSize: 'var(--text-sm)' }}>
        Vai trò hiện tại của bạn là <strong>{ROLE_LABELS[role]}</strong>, không nằm trong phạm vi phân quyền
        cho khu vực này. Vui lòng chuyển sang tài khoản có quyền phù hợp hoặc quay lại trang chủ.
      </p>
      <div className="flex gap-3 flex-wrap justify-center" style={{ marginTop: 8 }}>
        <Link to="/">
          <Button variant="primary">Về trang chủ cửa hàng</Button>
        </Link>
        <Link to="/login">
          <Button variant="secondary">Đổi tài khoản kiểm thử</Button>
        </Link>
      </div>
    </div>
  );
}
