import React from 'react';

export function RadioGroup({ name, options = [], value, onChange }) {
  return (
    <div className="flex-col gap-3">
      {options.map((opt) => {
        const selected = value === opt.id;
        return (
          <label
            key={opt.id}
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: 12,
              padding: '14px 16px',
              borderRadius: 'var(--radius-md)',
              border: `1px solid ${selected ? 'var(--color-primary)' : 'var(--color-border-strong)'}`,
              backgroundColor: selected ? 'var(--color-primary-soft)' : 'var(--color-surface-subtle)',
              cursor: 'pointer',
            }}
          >
            <input
              type="radio"
              name={name}
              value={opt.id}
              checked={selected}
              onChange={() => onChange(opt.id)}
              style={{ marginTop: 3, accentColor: 'var(--color-primary)' }}
            />
            <div>
              <div style={{ fontWeight: 600, fontSize: 'var(--text-sm)' }}>{opt.label}</div>
              {opt.description && (
                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)', marginTop: 2 }}>
                  {opt.description}
                </div>
              )}
            </div>
          </label>
        );
      })}
    </div>
  );
}
