import { useState, useCallback } from 'react';
import type { Toast, ToastType } from '@shared/ui/Toast';

let toastIdCounter = 0;

export const useToast = () => {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const push = useCallback((message: string, type: ToastType = 'info', duration?: number) => {
    const id = `toast-${++toastIdCounter}`;
    const newToast: Toast = { id, message, type, duration };
    setToasts((prev) => [...prev, newToast]);
    if (duration ?? 5000) {
      const timeout = duration ?? 5000;
      setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), timeout + 50);
    }
    return id;
  }, []);
  const removeToast = useCallback((id: string) => setToasts((prev) => prev.filter((t) => t.id !== id)), []);
  const showError = useCallback((m: string, d?: number) => push(m, 'error', d), [push]);
  const showSuccess = useCallback((m: string, d?: number) => push(m, 'success', d), [push]);
  const showInfo = useCallback((m: string, d?: number) => push(m, 'info', d), [push]);
  return { toasts, showError, showSuccess, showInfo, removeToast };
};
