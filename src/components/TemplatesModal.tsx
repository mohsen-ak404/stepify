'use client';

import { Compass, X } from 'lucide-react';
import { useEffect } from 'react';
import { STARTER_TEMPLATES } from '@/data/templates';
import { useStepifyStore } from '@/store/useStepifyStore';

interface TemplatesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function TemplatesModal({ isOpen, onClose }: TemplatesModalProps) {
  const importTemplate = useStepifyStore((s) => s.importTemplate);
  const pushToast = useStepifyStore((s) => s.pushToast);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
      style={{ backgroundColor: 'var(--bg-overlay)' }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="templates-modal-title"
    >
      <div
        className="flex max-h-[88vh] w-full max-w-[640px] flex-col overflow-hidden rounded-lg shadow-2xl"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
        }}
      >
        <div
          className="flex items-start justify-between gap-3 px-5 py-4"
          style={{ borderBottom: '1px solid var(--border-hairline)' }}
        >
          <div className="flex items-start gap-2.5">
            <Compass className="mt-0.5 h-4 w-4 shrink-0 text-[var(--text-primary)]" />
            <div>
              <h2 id="templates-modal-title" className="text-sm font-semibold text-[var(--text-primary)]">
                Starter Roadmaps
              </h2>
              <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                Add a curated multi-phase learning path in one click.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-[var(--text-muted)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 overflow-y-auto p-5 sm:grid-cols-2">
          {STARTER_TEMPLATES.map((tpl) => {
            const phaseCount = new Set(tpl.tasks.map((t) => t.phase)).size;
            return (
              <div
                key={tpl.id}
                className="flex flex-col justify-between gap-4 rounded-lg p-4 transition-colors hover:border-[var(--border-subtle)]"
                style={{
                  backgroundColor: 'var(--bg-input)',
                  border: '1px solid var(--border-hairline)',
                }}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: tpl.color }}
                    />
                    <h3 className="text-[13.5px] font-semibold text-[var(--text-primary)]">
                      {tpl.name}
                    </h3>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {tpl.description}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-num text-[11px] text-[var(--text-muted)]">
                    {phaseCount} phases · {tpl.tasks.length} steps
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      importTemplate(tpl);
                      onClose();
                      pushToast({ message: `Added "${tpl.name}"`, type: 'success' });
                    }}
                    className="btn-primary rounded-md px-3 py-1 text-xs font-semibold"
                  >
                    Use Template
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
