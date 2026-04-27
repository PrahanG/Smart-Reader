'use client';

import { useEffect, useState } from 'react';
import { CheckCircle, AlertCircle, X, Info } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'info';

interface ToastMessage {
  id: string;
  message: string;
  type: ToastType;
}

let addToastFn: ((msg: string, type: ToastType) => void) | null = null;

export function toast(message: string, type: ToastType = 'info') {
  addToastFn?.(message, type);
}

export function ToastContainer() {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    addToastFn = (message, type) => {
      const id = Math.random().toString(36).slice(2);
      setToasts((prev) => [...prev, { id, message, type }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3500);
    };
    return () => { addToastFn = null; };
  }, []);

  const icons = { success: CheckCircle, error: AlertCircle, info: Info };
  const colors = {
    success: 'var(--success)',
    error: 'var(--danger)',
    info: 'var(--accent)',
  };

  return (
    <div
      className="fixed bottom-6 right-6 z-50 flex flex-col gap-2"
      aria-live="polite"
    >
      {toasts.map((t) => {
        const Icon = icons[t.type];
        return (
          <div
            key={t.id}
            className="glass slide-up flex items-center gap-3 px-4 py-3 rounded-xl"
            style={{
              minWidth: '260px',
              maxWidth: '360px',
              boxShadow: 'var(--shadow-md)',
              borderColor: `${colors[t.type]}33`,
            }}
          >
            <Icon size={16} style={{ color: colors[t.type], flexShrink: 0 }} />
            <span style={{ fontSize: '14px', color: 'var(--text-primary)', flex: 1 }}>
              {t.message}
            </span>
            <button
              onClick={() => setToasts((p) => p.filter((x) => x.id !== t.id))}
              className="btn-icon"
              style={{ width: '24px', height: '24px', flexShrink: 0 }}
              aria-label="Dismiss"
            >
              <X size={12} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
