'use client';

import { Sparkles, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { parseAIText } from '@/lib/parser';
import { useStepifyStore } from '@/store/useStepifyStore';

interface AiImportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const SAMPLE_AI_PLAN = `## Phase 1: TypeScript Foundations
- [ ] Set up tsconfig.json with strict compiler flags [Easy] (15m)
- [ ] Master primitive types, unions & type narrowing [Easy] (30m)
1. Compare Interfaces vs Type Aliases [Medium] (30m)

## Phase 2: Generics & Real-World Patterns
2) Build reusable Generic functions & constraints [Hard] (45m)
Step 5: Explore Utility Types (Partial, Pick, Omit, Record) [Medium] (35m)
* Type async Fetch API responses & error boundaries [Hard] (40m)`;

export function AiImportModal({ isOpen, onClose }: AiImportModalProps) {
  const [rawText, setRawText] = useState('');

  const categories = useStepifyStore((s) => s.categories);
  const activeCategoryId = useStepifyStore((s) => s.activeCategoryId);
  const createCategory = useStepifyStore((s) => s.createCategory);
  const importParsedTasks = useStepifyStore((s) => s.importParsedTasks);
  const pushToast = useStepifyStore((s) => s.pushToast);

  const activeCategory = categories.find((c) => c.id === activeCategoryId) || null;
  const parsed = useMemo(() => parseAIText(rawText), [rawText]);

  useEffect(() => {
    if (!isOpen) setRawText('');
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleImport = () => {
    if (parsed.items.length === 0) return;
    let targetId = activeCategory?.id;
    if (!targetId) {
      targetId = createCategory('AI Study Roadmap', '#10B981');
    }
    const count = importParsedTasks(targetId, parsed.items);
    onClose();
    pushToast({
      message: `${count} ${count === 1 ? 'step' : 'steps'} imported`,
      type: 'success',
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
      style={{ backgroundColor: 'var(--bg-overlay)' }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="ai-import-title"
    >
      <div
        className="flex max-h-[90vh] w-full max-w-[600px] flex-col overflow-hidden rounded-lg shadow-2xl"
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
            <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[var(--text-primary)]" />
            <div>
              <h2 id="ai-import-title" className="text-sm font-semibold text-[var(--text-primary)]">
                Import Study Plan from AI
              </h2>
              <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                Paste output from Gemini, ChatGPT, or Claude into{' '}
                <strong className="font-medium text-[var(--text-primary)]" dir="auto">
                  {activeCategory?.name || 'AI Study Roadmap'}
                </strong>
                .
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

        <div className="flex-1 space-y-3 overflow-y-auto p-5">
          <div className="flex items-center justify-between">
            <label htmlFor="ai-plan-textarea" className="text-xs font-medium text-[var(--text-secondary)]">
              Raw Study Plan or Markdown List
            </label>
            <button
              type="button"
              onClick={() => setRawText(SAMPLE_AI_PLAN)}
              className="text-xs text-[var(--text-secondary)] underline underline-offset-2 hover:text-[var(--text-primary)]"
            >
              Paste sample plan
            </button>
          </div>

          <textarea
            id="ai-plan-textarea"
            dir="auto"
            autoFocus
            rows={8}
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            placeholder={`## Phase 1: Fundamentals\n- [ ] Variables, Scope & Closures\n1. Async/Await & Fetch API\n\n[Phase 2: Projects] Build an interactive app`}
            className="w-full rounded-md p-3 text-[13px] leading-relaxed text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-subtle)] focus:outline-none"
            style={{
              backgroundColor: 'var(--bg-input)',
              border: '1px solid var(--border-hairline)',
            }}
          />

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-mono-num text-[var(--text-secondary)]">
              {parsed.items.length} {parsed.items.length === 1 ? 'task' : 'tasks'} detected
              {parsed.phases.length > 0 ? ` · ${parsed.phases.length} phases` : ''}
            </span>
            <span className="text-[11px] text-[var(--text-muted)]">
              Supports ## headings &amp; [Phase ...] prefixes
            </span>
          </div>

          {parsed.items.length > 0 && (
            <div
              className="max-h-36 space-y-1.5 overflow-y-auto rounded-md p-3"
              style={{
                backgroundColor: 'var(--bg-input)',
                border: '1px solid var(--border-hairline)',
              }}
            >
              {parsed.items.slice(0, 25).map((item, idx) => (
                <div
                  key={idx}
                  dir="auto"
                  className="flex items-center justify-between gap-2 text-xs text-[var(--text-secondary)]"
                >
                  <span className="truncate">
                    {item.phase ? (
                      <span className="font-mono-num mr-1.5 text-[11px] text-[var(--text-muted)]">
                        [{item.phase}]
                      </span>
                    ) : null}
                    {item.title}
                  </span>
                  <span className="font-mono-num shrink-0 text-[11px] text-[var(--text-muted)]">
                    {item.difficulty} · {item.estimatedMinutes}m
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div
          className="flex items-center justify-end gap-2 px-5 py-3"
          style={{ borderTop: '1px solid var(--border-hairline)' }}
        >
          <button
            type="button"
            onClick={onClose}
            className="rounded-md px-3.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)]"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={parsed.items.length === 0}
            onClick={handleImport}
            className="btn-primary rounded-md px-3.5 py-1.5 text-xs font-semibold disabled:opacity-40"
          >
            Import ({parsed.items.length})
          </button>
        </div>
      </div>
    </div>
  );
}
