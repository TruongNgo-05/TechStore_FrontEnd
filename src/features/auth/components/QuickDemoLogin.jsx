import React from 'react';
import { Shield, Truck, UserCheck, Zap } from 'lucide-react';
import { ROLES } from '../../../constants/roles';

export function QuickDemoLogin({ onQuickLogin, loading }) {
  const demoAccounts = [
    {
      role: ROLES.ADMIN,
      title: 'Quản trị viên (Admin)',
      subtitle: 'admin@nexcore.vn • Toàn quyền Dashboard, CRUD, Phân quyền',
      icon: <Shield size={17} color="var(--color-primary)" />,
    },
    {
      role: ROLES.STAFF,
      title: 'Nhân viên vận hành (Staff)',
      subtitle: 'staff@nexcore.vn • Xử lý đơn hàng, Tồn kho, Phản hồi đánh giá',
      icon: <Truck size={17} color="var(--color-warning)" />,
    },
    {
      role: ROLES.CUSTOMER,
      title: 'Khách hàng Diamond (Customer)',
      subtitle: 'customer@nexcore.vn • Mua sắm, Theo dõi đơn, Đánh giá',
      icon: <UserCheck size={17} color="var(--color-accent)" />,
    },
  ];

  return (
    <div
      style={{
        marginTop: 'var(--space-6)',
        padding: 'var(--space-4)',
        borderRadius: 'var(--radius-lg)',
        backgroundColor: 'var(--color-surface-subtle)',
        border: '1px solid var(--color-border-strong)',
      }}
    >
      <div
        className="flex items-center gap-2"
        style={{
          fontSize: 'var(--text-xs)',
          fontWeight: 700,
          textTransform: 'uppercase',
          letterSpacing: '0.05em',
          color: 'var(--color-accent)',
          marginBottom: 'var(--space-3)',
        }}
      >
        <Zap size={14} /> Đăng nhập nhanh 1-Click (Kiểm thử theo vai trò)
      </div>
      <div className="flex-col gap-2">
        {demoAccounts.map((acc) => (
          <button
            key={acc.role}
            type="button"
            disabled={loading}
            onClick={() => onQuickLogin(acc.role)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              padding: '10px 12px',
              borderRadius: 'var(--radius-md)',
              backgroundColor: 'var(--color-surface)',
              border: '1px solid var(--color-border-strong)',
              textAlign: 'left',
              transition: 'border-color 150ms ease',
            }}
          >
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: 8,
                backgroundColor: 'var(--color-surface-elevated)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              {acc.icon}
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 'var(--text-sm)', fontWeight: 600 }}>{acc.title}</div>
              <div
                style={{
                  fontSize: 'var(--text-xs)',
                  color: 'var(--color-text-secondary)',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {acc.subtitle}
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
