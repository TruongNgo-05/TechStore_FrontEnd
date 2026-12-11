import React from 'react';

export function Select({
  label,
  required = false,
  error = '',
  options = [],
  placeholder = '',
  id,
  className = '',
  ...rest
}) {
  const selectId = id || `select-${Math.random().toString(36).slice(2, 8)}`;

  return (
    <div className="form-field">
      {label && (
        <label htmlFor={selectId} className="form-label">
          {label}
          {required && <span className="form-required">*</span>}
        </label>
      )}
      <select
        id={selectId}
        className={`form-control ${error ? 'is-error' : ''} ${className}`.trim()}
        {...rest}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {error && <span className="form-error">{error}</span>}
    </div>
  );
}
