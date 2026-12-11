import React from 'react';
import { GitCompareArrows, Trash2 } from 'lucide-react';
import { useCompare } from '../../contexts/CompareContext';
import { mockHandlers } from '../../mocks/handlers';
import { Button } from './Button';

export function CompareBar() {
  const { compareIds, removeCompare, clearCompare, openCompareModal } = useCompare();

  if (!compareIds.length) return null;

  const products = compareIds
    .map((id) => mockHandlers.getProductByIdOrSlug(id))
    .filter(Boolean);

  return (
    <div className="compare-bar">
      <div className="flex items-center gap-3 flex-wrap">
        <span className="badge badge-accent">
          <GitCompareArrows size={14} /> So sánh ({products.length}/3)
        </span>
        {products.map((p) => (
          <div
            key={p.id}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '4px 10px',
              backgroundColor: 'var(--color-surface)',
              border: '1px solid var(--color-border-strong)',
              borderRadius: 'var(--radius-full)',
              fontSize: 'var(--text-xs)',
            }}
          >
            <span style={{ maxWidth: 150, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {p.name}
            </span>
            <button
              type="button"
              onClick={() => removeCompare(p.id)}
              style={{ color: 'var(--color-text-muted)' }}
              aria-label={`Xóa ${p.name}`}
            >
              ×
            </button>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-2">
        <Button size="sm" variant="ghost" onClick={clearCompare} leftIcon={<Trash2 size={14} />}>
          Xóa hết
        </Button>
        <Button size="sm" variant="primary" onClick={openCompareModal} disabled={products.length < 2}>
          So sánh ngay
        </Button>
      </div>
    </div>
  );
}
