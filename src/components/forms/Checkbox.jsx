import React from 'react';

export function Checkbox({ label, checked, onChange, ...rest }) {
  return (
    <label className="checkbox-label">
      <input type="checkbox" checked={Boolean(checked)} onChange={onChange} {...rest} />
      <span>{label}</span>
    </label>
  );
}
