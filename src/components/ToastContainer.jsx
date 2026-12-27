import React from 'react';
import { CheckCircle2, AlertTriangle, Info, XCircle, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

const STYLE_MAP = {
  success: {
    border: 'border-emerald-500/40 bg-slate-900/95 text-emerald-100',
    icon: <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />,
  },
  warning: {
    border: 'border-amber-500/40 bg-slate-900/95 text-amber-100',
    icon: <AlertTriangle className="h-5 w-5 shrink-0 text-amber-400" />,
  },
  error: {
    border: 'border-rose-500/40 bg-slate-900/95 text-rose-100',
    icon: <XCircle className="h-5 w-5 shrink-0 text-rose-400" />,
  },
  info: {
    border: 'border-sky-500/40 bg-slate-900/95 text-sky-100',
    icon: <Info className="h-5 w-5 shrink-0 text-sky-400" />,
  },
};

export default function ToastContainer() {
  const { toasts, dismissToast } = useApp();

  if (!toasts.length) return null;

  return (
    <div
      className="no-print fixed bottom-20 right-4 z-[90] flex w-[min(92vw,380px)] flex-col gap-2.5 sm:bottom-5 sm:right-5"
      aria-live="polite"
      aria-atomic="true"
    >
      {toasts.map((toast) => {
        const meta = STYLE_MAP[toast.type] || STYLE_MAP.success;
        return (
          <div
            key={toast.id}
            role="status"
            className={`animate-toast-in flex items-start gap-3 rounded-xl border px-4 py-3 shadow-2xl backdrop-blur-md ${meta.border}`}
          >
            {meta.icon}
            <p className="flex-1 text-sm font-medium leading-snug">{toast.message}</p>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="rounded-md p-0.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
              aria-label="Dismiss notification"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
