'use client';

import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  Clock,
  ExternalLink,
  Play,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import { formatDomain, normalizeUrl } from '@/lib/utils';
import { useStepifyStore } from '@/store/useStepifyStore';
import type { Difficulty, ReviewInterval, RoadmapCategory } from '@/types/stepify';

interface NodeDrawerProps {
  category: RoadmapCategory;
}

export function NodeDrawer({ category }: NodeDrawerProps) {
  const selectedNodeId = useStepifyStore((s) => s.selectedNodeId);
  const setSelectedNodeId = useStepifyStore((s) => s.setSelectedNodeId);
  const updateTask = useStepifyStore((s) => s.updateTask);
  const toggleTask = useStepifyStore((s) => s.toggleTask);
  const deleteTask = useStepifyStore((s) => s.deleteTask);
  const scheduleReview = useStepifyStore((s) => s.scheduleReview);
  const startFocusForTask = useStepifyStore((s) => s.startFocusForTask);
  const pushToast = useStepifyStore((s) => s.pushToast);

  const task = category.tasks.find((t) => t.id === selectedNodeId) || null;
  const upNextId = category.tasks.find((t) => !t.completed)?.id || null;
  const validUrl = task ? normalizeUrl(task.url) : '';

  return (
    <AnimatePresence>
      {task && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedNodeId(null)}
            className="fixed inset-0 z-40 bg-black/40"
            aria-hidden="true"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 380, damping: 36 }}
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-[400px] flex-col shadow-2xl"
            style={{
              backgroundColor: 'var(--bg-sidebar)',
              borderLeft: '1px solid var(--border-hairline)',
            }}
            aria-label="Node Details Drawer"
          >
            {/* Header */}
            <div
              className="flex items-center justify-between gap-3 px-5 py-3.5"
              style={{ borderBottom: '1px solid var(--border-hairline)' }}
            >
              <div className="flex items-center gap-2.5">
                {task.completed ? (
                  <span className="font-mono-num text-[11px] font-medium uppercase tracking-wider text-[var(--accent-emerald)]">
                    Completed
                  </span>
                ) : task.id === upNextId ? (
                  <span className="font-mono-num text-[11px] font-semibold uppercase tracking-wider text-[var(--text-primary)]">
                    Next
                  </span>
                ) : (
                  <span className="font-mono-num text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                    Upcoming
                  </span>
                )}
                <span className="text-[var(--text-muted)]">·</span>
                <span className="font-mono-num flex items-center gap-1 text-xs text-[var(--text-muted)]">
                  <Clock className="h-3 w-3" />
                  {task.estimatedMinutes}m
                </span>
              </div>

              <button
                type="button"
                onClick={() => setSelectedNodeId(null)}
                className="rounded-md p-1 text-[var(--text-muted)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
                aria-label="Close drawer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 space-y-4 overflow-y-auto p-5">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                  Step Title
                </label>
                <input
                  type="text"
                  dir="auto"
                  value={task.title}
                  onChange={(e) =>
                    updateTask(category.id, task.id, { title: e.target.value })
                  }
                  className="w-full rounded-md px-3 py-2 text-sm font-medium text-[var(--text-primary)] focus:border-[var(--border-subtle)] focus:outline-none"
                  style={{
                    backgroundColor: 'var(--bg-input)',
                    border: '1px solid var(--border-hairline)',
                  }}
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                  Phase
                </label>
                <input
                  type="text"
                  dir="auto"
                  value={task.phase}
                  onChange={(e) =>
                    updateTask(category.id, task.id, { phase: e.target.value })
                  }
                  placeholder="e.g., Phase 1: Core Language"
                  className="w-full rounded-md px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-subtle)] focus:outline-none"
                  style={{
                    backgroundColor: 'var(--bg-input)',
                    border: '1px solid var(--border-hairline)',
                  }}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                    Difficulty
                  </label>
                  <select
                    value={task.difficulty}
                    onChange={(e) =>
                      updateTask(category.id, task.id, {
                        difficulty: e.target.value as Difficulty,
                      })
                    }
                    className="w-full rounded-md px-3 py-2 text-sm text-[var(--text-primary)] focus:outline-none"
                    style={{
                      backgroundColor: 'var(--bg-input)',
                      border: '1px solid var(--border-hairline)',
                    }}
                  >
                    <option value="easy">Easy (+20 XP)</option>
                    <option value="medium">Medium (+35 XP)</option>
                    <option value="hard">Hard (+60 XP)</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                    Minutes
                  </label>
                  <input
                    type="number"
                    min={5}
                    max={480}
                    value={task.estimatedMinutes}
                    onChange={(e) =>
                      updateTask(category.id, task.id, {
                        estimatedMinutes: Math.max(5, Number(e.target.value) || 30),
                      })
                    }
                    className="font-mono-num w-full rounded-md px-3 py-2 text-sm text-[var(--text-primary)] focus:outline-none"
                    style={{
                      backgroundColor: 'var(--bg-input)',
                      border: '1px solid var(--border-hairline)',
                    }}
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                  Study Notes
                </label>
                <textarea
                  dir="auto"
                  rows={4}
                  value={task.note}
                  onChange={(e) =>
                    updateTask(category.id, task.id, { note: e.target.value })
                  }
                  placeholder="Write takeaways, mental models, or code snippets..."
                  className="w-full rounded-md px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-subtle)] focus:outline-none"
                  style={{
                    backgroundColor: 'var(--bg-input)',
                    border: '1px solid var(--border-hairline)',
                  }}
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                  Resource URL
                </label>
                <div className="flex flex-col gap-2">
                  <input
                    type="url"
                    value={task.url}
                    onChange={(e) =>
                      updateTask(category.id, task.id, { url: e.target.value })
                    }
                    placeholder="https://developer.mozilla.org/..."
                    className="w-full rounded-md px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-subtle)] focus:outline-none"
                    style={{
                      backgroundColor: 'var(--bg-input)',
                      border: '1px solid var(--border-hairline)',
                    }}
                  />
                  {validUrl && (
                    <a
                      href={validUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex w-fit items-center gap-1.5 text-xs font-medium text-[var(--text-primary)] underline underline-offset-4 hover:text-[var(--accent-emerald)]"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      <span>Open {formatDomain(validUrl)}</span>
                    </a>
                  )}
                </div>
              </div>

              {/* Spaced Repetition Review Queue */}
              <div
                className="rounded-md p-3"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  border: '1px solid var(--border-hairline)',
                }}
              >
                <div className="mb-2 flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)]">
                    <RotateCcw className="h-3.5 w-3.5" />
                    Spaced Repetition
                  </span>
                  {task.reviewDueAt && (
                    <span className="font-mono-num text-[11px] text-[var(--text-muted)]">
                      Due {task.reviewDueAt}
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { label: 'Off', val: null },
                    { label: '3 Days', val: 3 as ReviewInterval },
                    { label: '7 Days', val: 7 as ReviewInterval },
                  ].map((opt) => {
                    const active = task.reviewIntervalDays === opt.val;
                    return (
                      <button
                        key={opt.label}
                        type="button"
                        onClick={() => {
                          scheduleReview(category.id, task.id, opt.val);
                          if (opt.val) {
                            pushToast({
                              message: `Added to Review Queue (${opt.val}d)`,
                              type: 'success',
                            });
                          }
                        }}
                        className="rounded py-1 text-xs font-medium transition-colors"
                        style={{
                          backgroundColor: active
                            ? 'var(--bg-surface-hover)'
                            : 'var(--bg-input)',
                          border: active
                            ? '1px solid var(--border-subtle)'
                            : '1px solid var(--border-hairline)',
                          color: active ? 'var(--text-primary)' : 'var(--text-muted)',
                        }}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div
              className="flex items-center justify-between gap-2 px-5 py-3"
              style={{ borderTop: '1px solid var(--border-hairline)' }}
            >
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    startFocusForTask(category.id, task.id);
                    setSelectedNodeId(null);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    border: '1px solid var(--border-hairline)',
                  }}
                >
                  <Play className="h-3 w-3" />
                  <span>Focus 25m</span>
                </button>

                <button
                  type="button"
                  onClick={() => deleteTask(category.id, task.id)}
                  className="rounded-md p-1.5 text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-surface-hover)] hover:text-red-400"
                  aria-label="Delete step"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => toggleTask(category.id, task.id)}
                className={
                  task.completed
                    ? 'inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-semibold text-[var(--accent-emerald)]'
                    : 'btn-primary inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-semibold'
                }
                style={
                  task.completed
                    ? {
                        backgroundColor: 'var(--bg-surface)',
                        border: '1px solid var(--border-subtle)',
                      }
                    : undefined
                }
              >
                <Check className="h-3.5 w-3.5" />
                <span>{task.completed ? 'Completed' : 'Mark Complete'}</span>
              </button>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
