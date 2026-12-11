import React from 'react';
import { PackageOpen } from 'lucide-react';

export function EmptyState({
  icon = <PackageOpen size={26} />,
  title = 'Không có dữ liệu hiển thị',
  description = 'Thử điều chỉnh từ khóa tìm kiếm hoặc xóa bớt bộ lọc.',
  action = null,
}) {
  return (
    <div className="state-box">
      <div className="state-icon">{icon}</div>
      <h3 style={{ fontSize: 'var(--text-lg)', fontWeight: 700 }}>{title}</h3>
      <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)', maxWidth: 440 }}>
        {description}
      </p>
      {action && <div style={{ marginTop: 8 }}>{action}</div>}
    </div>
  );
}
