import React from 'react';
import { AlertOctagon } from 'lucide-react';
import { Button } from '../common/Button';

export function ErrorState({
  title = 'Không thể tải dữ liệu',
  message = 'Đã xảy ra sự cố trong quá trình xử lý yêu cầu.',
  onRetry = null,
}) {
  return (
    <div className="state-box" style={{ borderColor: 'rgba(239, 68, 68, 0.4)' }}>
      <div className="state-icon" style={{ backgroundColor: 'var(--color-error-soft)', color: 'var(--color-error)' }}>
        <AlertOctagon size={26} />
      </div>
      <h3 style={{ fontSize: 'var(--text-lg)', fontWeight: 700 }}>{title}</h3>
      <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)', maxWidth: 440 }}>
        {message}
      </p>
      {onRetry && (
        <Button variant="secondary" onClick={onRetry} style={{ marginTop: 8 }}>
          Thử lại
        </Button>
      )}
    </div>
  );
}
