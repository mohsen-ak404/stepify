'use client';

import {
  Check,
  ExternalLink,
  Eye,
  RotateCcw,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  previewSm2Intervals,
  type DueReviewItem,
  type ReviewRating,
} from '@/lib/sm2';
import { formatDomain, normalizeUrl } from '@/lib/utils';
import { useStepifyStore } from '@/store/useStepifyStore';

interface ReviewSessionModalProps {
  isOpen: boolean;
  dueItems: DueReviewItem[];
  onClose: () => void;
}

const RATING_BUTTONS: Array<{
  id: ReviewRating;
  label: string;
  keyHint: string;
  accent?: string;
}> = [
  { id: 'again', label: 'Again', keyHint: '1', accent: 'var(--accent-rose)' },
  { id: 'hard', label: 'Hard', keyHint: '2', accent: 'var(--accent-amber)' },
  { id: 'good', label: 'Good', keyHint: '3', accent: 'var(--text-primary)' },
  { id: 'easy', label: 'Easy', keyHint: '4', accent: 'var(--accent-emerald)' },
];

export function ReviewSessionModal({
  isOpen,
  dueItems,
  onClose,
}: ReviewSessionModalProps) {
  // Snapshot queue when modal opens so rating cards doesn't shift array indices mid-session
  const [sessionItems, setSessionItems] = useState<DueReviewItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [ratingsLog, setRatingsLog] = useState<ReviewRating[]>([]);

  const recordTaskReview = useStepifyStore((s) => s.recordTaskReview);
  const pushToast = useStepifyStore((s) => s.pushToast);

  useEffect(() => {
    if (isOpen) {
      setSessionItems(dueItems);
      setCurrentIndex(0);
      setRevealed(false);
      setRatingsLog([]);
    }
    // Intentionally snapshot only when modal transitions open
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const isDone = sessionItems.length > 0 && currentIndex >= sessionItems.length;
  const currentItem = !isDone ? sessionItems[currentIndex] || null : null;

  const intervalPreviews = useMemo(
    () => previewSm2Intervals(currentItem?.task.reviewData),
    [currentItem]
  );

  const handleRate = (rating: ReviewRating) => {
    if (!currentItem) return;
    recordTaskReview(currentItem.roadmapId, currentItem.task.id, rating);
    setRatingsLog((prev) => [...prev, rating]);
    setRevealed(false);
    setCurrentIndex((i) => i + 1);
  };

  // Keyboard shortcuts: Space to reveal, 1-4 to rate, Escape to close
  useEffect(() => {
    if (!isOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }

      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return;
      }

      if (isDone || !currentItem) return;

      if (!revealed && (e.code === 'Space' || e.key === ' ')) {
        e.preventDefault();
        setRevealed(true);
        return;
      }

      if (revealed) {
        if (e.key === '1') {
          e.preventDefault();
          handleRate('again');
        } else if (e.key === '2') {
          e.preventDefault();
          handleRate('hard');
        } else if (e.key === '3') {
          e.preventDefault();
          handleRate('good');
        } else if (e.key === '4') {
          e.preventDefault();
          handleRate('easy');
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, revealed, isDone, currentItem, onClose]);

  if (!isOpen) return null;

  const counts = ratingsLog.reduce(
    (acc, r) => {
      acc[r] += 1;
      return acc;
    },
    { again: 0, hard: 0, good: 0, easy: 0 }
  );

  const retentionPct =
    ratingsLog.length > 0
      ? Math.round(((counts.good + counts.easy) / ratingsLog.length) * 100)
      : 0;

  return (
    <div
      className="fixed inset-0 z-[75] flex items-center justify-center p-4 backdrop-blur-sm"
      style={{ backgroundColor: 'var(--bg-overlay)' }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="review-session-title"
    >
      <div
        className="flex max-h-[90vh] w-full max-w-[580px] flex-col overflow-hidden rounded-lg shadow-2xl"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
        }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between gap-3 px-5 py-3.5"
          style={{ borderBottom: '1px solid var(--border-hairline)' }}
        >
          <div className="flex items-center gap-2">
            <RotateCcw className="h-4 w-4 text-[var(--text-primary)]" />
            <h2 id="review-session-title" className="text-sm font-semibold text-[var(--text-primary)]">
              Active Recall Review
            </h2>
            {sessionItems.length > 0 && !isDone && (
              <span className="font-mono-num text-xs text-[var(--text-muted)]">
                · {currentIndex + 1}/{sessionItems.length}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-[var(--text-muted)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
            aria-label="Close review session"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5">
          {sessionItems.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm font-medium text-[var(--text-primary)]">
                Nothing due for review right now
              </p>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                Enroll tasks from the Node Drawer or check back when intervals come due.
              </p>
            </div>
          ) : isDone ? (
            /* Session Complete Summary */
            <div className="space-y-4">
              <div
                className="flex items-center justify-between rounded-md p-4"
                style={{
                  backgroundColor: 'var(--bg-input)',
                  border: '1px solid var(--border-hairline)',
                }}
              >
                <div>
                  <span className="font-mono-num text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                    Session Complete
                  </span>
                  <div className="mt-1 flex items-baseline gap-2">
                    <span className="font-mono-num text-2xl font-semibold text-[var(--text-primary)]">
                      {ratingsLog.length}
                    </span>
                    <span className="text-xs text-[var(--text-secondary)]">
                      {ratingsLog.length === 1 ? 'card reviewed' : 'cards reviewed'}
                    </span>
                  </div>
                </div>

                <div className="text-right">
                  <span className="font-mono-num text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                    Retention (Good/Easy)
                  </span>
                  <p className="font-mono-num mt-1 text-xl font-semibold text-[var(--accent-emerald)]">
                    {retentionPct}%
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-2">
                {RATING_BUTTONS.map((btn) => (
                  <div
                    key={btn.id}
                    className="rounded-md p-2.5 text-center"
                    style={{
                      backgroundColor: 'var(--bg-input)',
                      border: '1px solid var(--border-hairline)',
                    }}
                  >
                    <div
                      className="font-mono-num text-lg font-semibold"
                      style={{ color: btn.accent || 'var(--text-primary)' }}
                    >
                      {counts[btn.id]}
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)]">{btn.label}</div>
                  </div>
                ))}
              </div>
            </div>
          ) : currentItem ? (
            /* Active Flashcard */
            <div className="space-y-4">
              {/* Progress Bar */}
              <div className="h-[2px] w-full overflow-hidden bg-[var(--border-hairline)]">
                <div
                  className="h-full transition-all duration-300"
                  style={{
                    width: `${((currentIndex + 1) / sessionItems.length) * 100}%`,
                    backgroundColor: 'var(--text-primary)',
                  }}
                />
              </div>

              {/* Card Front */}
              <div
                className="space-y-3 rounded-md p-4"
                style={{
                  backgroundColor: 'var(--bg-input)',
                  border: '1px solid var(--border-hairline)',
                }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--text-muted)]">
                  <span dir="auto" className="truncate font-mono-num">
                    {currentItem.roadmapTitle}
                    {currentItem.task.phase ? ` · ${currentItem.task.phase}` : ''}
                  </span>
                  <span className="font-mono-num capitalize">
                    {currentItem.task.difficulty}
                  </span>
                </div>

                <h3
                  dir="auto"
                  className="text-base font-semibold leading-snug text-[var(--text-primary)]"
                >
                  {currentItem.task.title}
                </h3>

                <div className="font-mono-num flex flex-wrap items-center gap-3 text-[11px] text-[var(--text-muted)]">
                  <span>Rep #{currentItem.task.reviewData?.repetitions ?? 0}</span>
                  <span>·</span>
                  <span>
                    Ease {(currentItem.task.reviewData?.easeFactor ?? 2.5).toFixed(2)}
                  </span>
                  <span>·</span>
                  <span>Interval {currentItem.task.reviewData?.interval ?? 0}d</span>
                </div>
              </div>

              {/* Card Back (Revealed Details) */}
              {revealed ? (
                <div
                  className="space-y-3 rounded-md p-4 text-xs"
                  style={{
                    backgroundColor: 'var(--bg-input)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  {currentItem.task.description && (
                    <div>
                      <span className="mb-1 block font-mono-num text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                        Summary
                      </span>
                      <p dir="auto" className="leading-relaxed text-[var(--text-primary)]">
                        {currentItem.task.description}
                      </p>
                    </div>
                  )}

                  {currentItem.task.note.trim() && (
                    <div>
                      <span className="mb-1 block font-mono-num text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                        Study Notes
                      </span>
                      <p
                        dir="auto"
                        className="whitespace-pre-wrap leading-relaxed text-[var(--text-secondary)]"
                      >
                        {currentItem.task.note}
                      </p>
                    </div>
                  )}

                  {(currentItem.task.subtasks?.length || 0) > 0 && (
                    <div>
                      <span className="mb-1 block font-mono-num text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                        Subtasks (
                        {currentItem.task.subtasks!.filter((s) => s.completed).length}/
                        {currentItem.task.subtasks!.length})
                      </span>
                      <ul className="space-y-1 text-[var(--text-secondary)]">
                        {currentItem.task.subtasks!.map((sub) => (
                          <li key={sub.id} dir="auto" className="flex items-center gap-1.5">
                            <span className="font-mono-num text-[var(--text-muted)]">
                              {sub.completed ? '[x]' : '[ ]'}
                            </span>
                            <span>{sub.title}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {((currentItem.task.resources?.length || 0) > 0 ||
                    Boolean(normalizeUrl(currentItem.task.url))) && (
                    <div>
                      <span className="mb-1 block font-mono-num text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                        Resources
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {currentItem.task.resources?.map((res) => {
                          const href = normalizeUrl(res.url);
                          if (!href) return null;
                          return (
                            <a
                              key={res.id}
                              href={href}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs text-[var(--text-primary)] underline underline-offset-4 hover:text-[var(--accent-emerald)]"
                              dir="auto"
                            >
                              <span>{res.title}</span>
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          );
                        })}
                        {normalizeUrl(currentItem.task.url) && (
                          <a
                            href={normalizeUrl(currentItem.task.url)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs text-[var(--text-primary)] underline underline-offset-4 hover:text-[var(--accent-emerald)]"
                          >
                            <span>{formatDomain(normalizeUrl(currentItem.task.url))}</span>
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                    </div>
                  )}

                  {!currentItem.task.description &&
                    !currentItem.task.note.trim() &&
                    !(currentItem.task.subtasks?.length) &&
                    !(currentItem.task.resources?.length) &&
                    !normalizeUrl(currentItem.task.url) && (
                      <p className="text-[var(--text-muted)]">
                        Recall the core concepts, edge cases, and practical usage for this topic, then rate your confidence below.
                      </p>
                    )}
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setRevealed(true)}
                  className="btn-primary flex w-full items-center justify-center gap-2 rounded-md py-2.5 text-xs font-semibold"
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>Show Answer / Notes</span>
                  <kbd className="font-mono-num ml-1 rounded border border-current/20 px-1.5 py-0.5 text-[10px] opacity-75">
                    Space
                  </kbd>
                </button>
              )}
            </div>
          ) : null}
        </div>

        {/* Footer */}
        <div
          className="px-5 py-3"
          style={{ borderTop: '1px solid var(--border-hairline)' }}
        >
          {isDone || sessionItems.length === 0 ? (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  if (ratingsLog.length > 0) {
                    pushToast({
                      message: `Reviewed ${ratingsLog.length} item(s)`,
                      type: 'success',
                    });
                  }
                  onClose();
                }}
                className="btn-primary inline-flex items-center gap-1.5 rounded-md px-4 py-1.5 text-xs font-semibold"
              >
                <Check className="h-3.5 w-3.5" />
                <span>Done</span>
              </button>
            </div>
          ) : revealed ? (
            <div className="grid grid-cols-4 gap-2">
              {RATING_BUTTONS.map((btn) => (
                <button
                  key={btn.id}
                  type="button"
                  onClick={() => handleRate(btn.id)}
                  className="flex flex-col items-center gap-0.5 rounded-md py-2 text-xs transition-colors hover:bg-[var(--bg-surface-hover)]"
                  style={{
                    backgroundColor: 'var(--bg-input)',
                    border: '1px solid var(--border-hairline)',
                  }}
                >
                  <span
                    className="font-semibold"
                    style={{ color: btn.accent || 'var(--text-primary)' }}
                  >
                    {btn.label}
                  </span>
                  <span className="font-mono-num text-[10.5px] text-[var(--text-muted)]">
                    {intervalPreviews[btn.id]} · [{btn.keyHint}]
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)]">
              <span>Press Space to reveal answer</span>
              <span>ESC to exit</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
