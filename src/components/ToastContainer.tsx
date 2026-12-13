'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useStepifyStore } from '@/store/useStepifyStore';

export function ToastContainer() {
  const toasts = useStepifyStore((s) => s.toasts);
  const dismissToast = useStepifyStore((s) => s.dismissToast);

  return (
    <div
      className="pointer-events-none fixed bottom-5 right-5 z-[140] flex max-w-[calc(100vw-2rem)] flex-col gap-2"
      aria-live="polite"
      aria-atomic="true"
    >
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.15 }}
            className="pointer-events-auto flex items-center gap-3 rounded-lg px-3.5 py-2 text-xs shadow-2xl"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
            role="status"
          >
            <span
              className="h-1.5 w-1.5 shrink-0 rounded-full"
              style={{
                backgroundColor:
                  toast.type === 'success'
                    ? 'var(--accent-emerald)'
                    : toast.type === 'error'
                      ? 'var(--accent-rose)'
                      : 'var(--text-secondary)',
              }}
            />
            <span className="flex-1 leading-snug">{toast.message}</span>

            {toast.onUndo && (
              <button
                type="button"
                onClick={() => {
                  toast.onUndo?.();
                  dismissToast(toast.id);
                }}
                className="rounded px-2 py-0.5 text-[11px] font-semibold text-[var(--text-primary)] underline underline-offset-2 hover:opacity-80"
              >
                {toast.undoLabel || 'Undo'}
              </button>
            )}

            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="rounded p-0.5 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              aria-label="Dismiss notification"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
