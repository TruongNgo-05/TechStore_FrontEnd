import React from 'react';
import { Badge } from '../../../components/common/Badge';
import { Card } from '../../../components/common/Card';

export function StatCard({ title, value, subtitle, badgeText = '', badgeVariant = 'accent', icon }) {
  return (
    <Card className="flex-col gap-3">
      <div className="flex items-center justify-between">
        <span style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)', fontWeight: 500 }}>
          {title}
        </span>
        <div
          style={{
            width: 38,
            height: 38,
            borderRadius: 'var(--radius-md)',
            backgroundColor: 'var(--color-primary-soft)',
            color: 'var(--color-accent)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {icon}
        </div>
      </div>

      <div className="mono" style={{ fontSize: 'var(--text-2xl)', fontWeight: 800, letterSpacing: '-0.02em' }}>
        {value}
      </div>

      <div className="flex items-center justify-between gap-2 flex-wrap">
        <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>{subtitle}</span>
        {badgeText && <Badge variant={badgeVariant}>{badgeText}</Badge>}
      </div>
    </Card>
  );
}
