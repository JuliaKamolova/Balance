import React, { useEffect } from 'react';
export type ToastType = 'error' | 'success' | 'info';
export interface Toast { id: string; message: string; type: ToastType; duration?: number; }
interface ToastProps { toast: Toast; onClose: (id: string) => void; }

const ToastItem: React.FC<ToastProps> = ({ toast, onClose }) => {
  useEffect(() => { const t = setTimeout(() => onClose(toast.id), toast.duration ?? 5000); return () => clearTimeout(t); }, [toast, onClose]);
  const base = 'min-w-[280px] max-w-[360px] w-full p-3.5 rounded-lg shadow-lg text-sm z-[10000] flex items-start justify-between gap-3 animate-slide-in';
  const kind = toast.type === 'error' ? 'bg-red-100 text-red-900 border-l-4 border-red-600'
    : toast.type === 'success' ? 'bg-green-100 text-green-900 border-l-4 border-green-600' : 'bg-blue-100 text-blue-900 border-l-4 border-blue-600';
  const role: React.AriaRole = toast.type === 'error' ? 'alert' : 'status';
  const live: 'polite' | 'assertive' = toast.type === 'error' ? 'assertive' : 'polite';
  return (
    <div className={`${base} ${kind}`} role={role} aria-live={live} aria-atomic="true">
      <div className="flex-1">{toast.message}</div>
      <button onClick={() => onClose(toast.id)} className="bg-transparent border-none cursor-pointer text-xl opacity-80 w-6 h-6 flex items-center justify-center hover:opacity-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-current rounded" aria-label="Закрыть уведомление"><span aria-hidden>×</span></button>
    </div>
  );
};

export const ToastContainer: React.FC<{ toasts: Toast[]; onClose: (id: string) => void; }> = ({ toasts, onClose }) => (
  <div className="fixed top-5 right-5 z-[10000] pointer-events-none" role="region" aria-label="Уведомления">
    <ul className="flex flex-col gap-3 p-0 m-0 list-none pointer-events-none">{toasts.map(t => (
      <li key={t.id} className="pointer-events-auto"><ToastItem toast={t} onClose={onClose} /></li>
    ))}</ul>
  </div>
);

export default ToastContainer;
