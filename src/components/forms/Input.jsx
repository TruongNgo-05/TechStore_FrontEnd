import React from 'react';

export function Input({
  label,
  required = false,
  error = '',
  hint = '',
  leftIcon = null,
  rightIcon = null,
  id,
  className = '',
  ...rest
}) {
  const inputId = id || `input-${Math.random().toString(36).slice(2, 8)}`;

  return (
    <div className="form-field">
      {label && (
        <label htmlFor={inputId} className="form-label">
          {label}
          {required && <span className="form-required">*</span>}
        </label>
      )}
      <div className="input-wrapper">
        {leftIcon && <span className="input-icon-left">{leftIcon}</span>}
        <input
          id={inputId}
          className={[
            'form-control',
            leftIcon ? 'has-left-icon' : '',
            rightIcon ? 'has-right-icon' : '',
            error ? 'is-error' : '',
            className,
          ]
            .filter(Boolean)
            .join(' ')}
          {...rest}
        />
        {rightIcon && <span className="input-icon-right">{rightIcon}</span>}
      </div>
      {error && <span className="form-error">{error}</span>}
      {!error && hint && <span className="form-hint">{hint}</span>}
    </div>
  );
}
