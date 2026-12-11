import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';

const ToastContext = createContext(null);

const ICONS = {
  success: <CheckCircle2 size={18} color="var(--color-success)" />,
  error: <XCircle size={18} color="var(--color-error)" />,
  warning: <AlertTriangle size={18} color="var(--color-warning)" />,
  info: <Info size={18} color="var(--color-accent)" />,
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    ({ type = 'info', title = '', message = '', duration = 3500 }) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, type, title, message }]);
      if (duration > 0) {
        setTimeout(() => dismissToast(id), duration);
      }
    },
    [dismissToast]
  );

  const api = useMemo(
    () => ({
      showToast,
      success: (message, title = 'Thành công') => showToast({ type: 'success', title, message }),
      error: (message, title = 'Có lỗi xảy ra') => showToast({ type: 'error', title, message }),
      warning: (message, title = 'Lưu ý') => showToast({ type: 'warning', title, message }),
      info: (message, title = 'Thông báo') => showToast({ type: 'info', title, message }),
    }),
    [showToast]
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className="toast-container" role="region" aria-label="Thông báo hệ thống">
        {toasts.map((toast) => (
          <div key={toast.id} className={`toast-item ${toast.type}`} role="status">
            <div style={{ marginTop: 2, flexShrink: 0 }}>{ICONS[toast.type] || ICONS.info}</div>
            <div style={{ flex: 1, minWidth: 0 }}>
              {toast.title && (
                <div style={{ fontWeight: 600, fontSize: 'var(--text-sm)', marginBottom: 2 }}>
                  {toast.title}
                </div>
              )}
              {toast.message && (
                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)' }}>
                  {toast.message}
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Đóng thông báo"
              style={{ color: 'var(--color-text-muted)', padding: 2 }}
            >
              <X size={15} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}
