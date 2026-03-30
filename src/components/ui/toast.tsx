/**
 * Modern Toast Notification System
 *
 * Beautiful toast notifications with animations and auto-dismiss.
 */

'use client';

import { useEffect } from 'react';

import { useTranslations } from 'next-intl';

import { AlertCircle, AlertTriangle, CheckCircle, Info, X } from 'lucide-react';

import { cn } from '@/lib/utils';

import { type Toast, useUIStore } from '@/stores';

const icons = {
  success: CheckCircle,
  error: AlertCircle,
  info: Info,
  warning: AlertTriangle,
};

const styles = {
  success:
    'bg-emerald-50 text-emerald-900 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-300 dark:border-emerald-800/60',
  error:
    'bg-rose-50 text-rose-900 border-rose-200 dark:bg-rose-950/30 dark:text-rose-300 dark:border-rose-800/60',
  info: 'bg-blue-50 text-blue-900 border-blue-200 dark:bg-blue-950/30 dark:text-blue-300 dark:border-blue-800/60',
  warning:
    'bg-amber-50 text-amber-900 border-amber-200 dark:bg-amber-950/30 dark:text-amber-300 dark:border-amber-800/60',
};

function ToastItem({ toast }: { toast: Toast }) {
  const t = useTranslations('toast');
  const removeToast = useUIStore((state) => state.removeToast);

  useEffect(() => {
    if (toast.duration === 0) return;

    const timer = setTimeout(() => {
      removeToast(toast.id);
    }, toast.duration ?? 5000);

    return () => {
      clearTimeout(timer);
    };
  }, [toast.id, toast.duration, removeToast]);

  const Icon = icons[toast.type];

  return (
    <div
      className={cn(
        'flex items-start gap-3 rounded-xl border p-4 shadow-lg shadow-foreground/5',
        'animate-slide-up duration-300',
        styles[toast.type]
      )}
      role="alert"
    >
      <Icon className="mt-0.5 h-5 w-5 shrink-0" />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium">{toast.message}</p>
      </div>
      <button
        onClick={() => {
          removeToast(toast.id);
        }}
        className="rounded-lg p-1 opacity-70 transition-opacity hover:opacity-100 hover:bg-black/5 dark:hover:bg-white/5"
        aria-label={t('dismiss')}
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

export function ToastContainer() {
  const toasts = useUIStore((state) => state.toasts);

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2 sm:bottom-6 sm:right-6">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} />
      ))}
    </div>
  );
}

export function useToast() {
  const addToast = useUIStore((state) => state.addToast);

  return {
    toast: addToast,
    success: (message: string, duration?: number) => {
      addToast({ message, type: 'success', ...(duration !== undefined && { duration }) });
    },
    error: (message: string, duration?: number) => {
      addToast({ message, type: 'error', ...(duration !== undefined && { duration }) });
    },
    info: (message: string, duration?: number) => {
      addToast({ message, type: 'info', ...(duration !== undefined && { duration }) });
    },
    warning: (message: string, duration?: number) => {
      addToast({ message, type: 'warning', ...(duration !== undefined && { duration }) });
    },
  };
}
