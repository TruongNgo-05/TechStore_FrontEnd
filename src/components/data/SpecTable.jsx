import React from 'react';

export function SpecTable({ specs = {} }) {
  const entries = Object.entries(specs);
  if (!entries.length) return null;

  return (
    <div className="table-wrapper">
      <table className="data-table">
        <tbody>
          {entries.map(([key, value]) => (
            <tr key={key}>
              <td
                style={{
                  width: '34%',
                  fontWeight: 600,
                  color: 'var(--color-text-secondary)',
                  backgroundColor: 'var(--color-surface-subtle)',
                }}
              >
                {key}
              </td>
              <td style={{ color: 'var(--color-text-primary)' }}>{value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
