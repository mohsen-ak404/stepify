'use client';

import {
  AlertCircle,
  BookCheck,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Lightbulb,
  RotateCcw,
  Sparkles,
  Volume2,
  XCircle,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { normalizeAnswer } from '@/lib/arcade';
import { isSpeechSupported, speakText } from '@/lib/speech';
import { useStepifyStore } from '@/store/useStepifyStore';
import type {
  TargetLanguage,
  VocabItem,
  WorkbookExercise,
  WorkbookSection,
} from '@/types/stepify';

interface WorkbookPracticeViewProps {
  bookId: string;
  chapterId: string;
  chapterTitle: string;
  targetLanguage: TargetLanguage;
  exercises: WorkbookExercise[];
  vocabItems?: VocabItem[];
}

const SECTION_ORDER: WorkbookSection[] = [
  'Grammar',
  'Vocabulary',
  'Pronunciation',
  'Practical English',
  'Words & Phrases',
  'Review',
];

function isExerciseCorrect(ex: WorkbookExercise, rawInput: string): boolean {
  const userNorm = normalizeAnswer(rawInput);
  if (!userNorm) return false;

  const accepted = new Set<string>([normalizeAnswer(ex.answer)]);
  if (ex.acceptedAnswers) {
    for (const alt of ex.acceptedAnswers) {
      const cleaned = normalizeAnswer(alt);
      if (cleaned) accepted.add(cleaned);
    }
  }
  return accepted.has(userNorm);
}

function splitExplanationBidi(text: string): { english: string; persian?: string } {
  const trimmed = text.trim();
  const idx = trimmed.lastIndexOf(' — ');
  if (idx === -1) {
    return { english: trimmed };
  }
  const left = trimmed.slice(0, idx).trim();
  const right = trimmed.slice(idx + 3).trim();
  if (/[\u0600-\u06FF]/.test(right)) {
    return { english: left, persian: right };
  }
  return { english: trimmed };
}

function buildPatternHint(answer: string): string {
  const clean = answer.trim();
  const chars = Array.from(clean);
  const hint = chars
    .map((ch, idx) => {
      if (idx === 0) return ch;
      if (ch === ' ' || ch === "'" || ch === '’' || ch === '-') return ch;
      return '_';
    })
    .join(' ');
  return `${hint} (${clean.length} chars)`;
}

function getEliminatedOption(ex: WorkbookExercise): string | null {
  if (ex.type !== 'multiple_choice' || !ex.options || ex.options.length < 3) return null;
  const answerNorm = normalizeAnswer(ex.answer);
  const wrong = ex.options.find((opt) => normalizeAnswer(opt) !== answerNorm);
  return wrong || null;
}

export function WorkbookPracticeView({
  bookId,
  chapterId,
  chapterTitle,
  targetLanguage,
  exercises,
  vocabItems = [],
}: WorkbookPracticeViewProps) {
  const recordMistake = useStepifyStore((s) => s.recordMistake);
  const scheduleTaskReview = useStepifyStore((s) => s.scheduleTaskReview);
  const setTaskStatus = useStepifyStore((s) => s.setTaskStatus);
  const pushToast = useStepifyStore((s) => s.pushToast);

  const [sectionFilter, setSectionFilter] = useState<'All' | WorkbookSection>('All');
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [checkedIds, setCheckedIds] = useState<Record<string, boolean>>({});
  const [hintsShown, setHintsShown] = useState<Record<string, boolean>>({});
  const [speechReady, setSpeechReady] = useState(false);

  useEffect(() => {
    setSpeechReady(isSpeechSupported());
  }, []);

  // Reset exercise state cleanly whenever switching chapters
  useEffect(() => {
    setSectionFilter('All');
    setAnswers({});
    setCheckedIds({});
    setHintsShown({});
  }, [chapterId]);

  const availableSections = useMemo(() => {
    const counts = new Map<WorkbookSection, number>();
    for (const ex of exercises) {
      counts.set(ex.section, (counts.get(ex.section) || 0) + 1);
    }
    return SECTION_ORDER.filter((sec) => (counts.get(sec) || 0) > 0).map((sec) => ({
      section: sec,
      count: counts.get(sec) || 0,
    }));
  }, [exercises]);

  const filteredExercises = useMemo(() => {
    if (sectionFilter === 'All') return exercises;
    return exercises.filter((ex) => ex.section === sectionFilter);
  }, [exercises, sectionFilter]);

  const stats = useMemo(() => {
    const total = exercises.length;
    let answered = 0;
    let checked = 0;
    let correct = 0;

    for (const ex of exercises) {
      const val = answers[ex.id] || '';
      if (val.trim()) answered += 1;
      if (checkedIds[ex.id]) {
        checked += 1;
        if (isExerciseCorrect(ex, val)) {
          correct += 1;
        }
      }
    }

    const scorePct = checked > 0 ? Math.round((correct / checked) * 100) : 0;
    const allChecked = total > 0 && checked === total;

    return { total, answered, checked, correct, scorePct, allChecked };
  }, [exercises, answers, checkedIds]);

  const syncMatchedVocabMistake = (ex: WorkbookExercise) => {
    const ansNorm = normalizeAnswer(ex.answer);
    const matchedVocab = vocabItems.find(
      (v) => normalizeAnswer(v.word) === ansNorm
    );
    if (!matchedVocab) return false;

    recordMistake({
      roadmapId: bookId,
      taskId: chapterId,
      vocabId: matchedVocab.id,
      word: matchedVocab.word,
      article: matchedVocab.article,
      meaning: matchedVocab.meaning,
      targetLanguage,
      mode: 'context',
    });
    return true;
  };

  const handleCheckSingle = (ex: WorkbookExercise) => {
    const val = answers[ex.id] || '';
    if (!val.trim()) return;

    setCheckedIds((prev) => ({ ...prev, [ex.id]: true }));
    if (!isExerciseCorrect(ex, val)) {
      syncMatchedVocabMistake(ex);
    }
  };

  const handleCheckAll = () => {
    if (filteredExercises.length === 0) return;

    const nextChecked: Record<string, boolean> = { ...checkedIds };
    let loggedVocabMistakes = 0;
    let wrongCount = 0;
    let rightCount = 0;

    for (const ex of filteredExercises) {
      nextChecked[ex.id] = true;
      const val = answers[ex.id] || '';
      if (isExerciseCorrect(ex, val)) {
        rightCount += 1;
      } else {
        wrongCount += 1;
        if (syncMatchedVocabMistake(ex)) {
          loggedVocabMistakes += 1;
        }
      }
    }

    setCheckedIds(nextChecked);

    if (wrongCount > 0) {
      scheduleTaskReview(bookId, chapterId, 0);
      pushToast({
        message:
          loggedVocabMistakes > 0
            ? `Scored ${rightCount}/${filteredExercises.length}. Queued chapter in SM-2 & synced ${loggedVocabMistakes} word${loggedVocabMistakes === 1 ? '' : 's'} to Mistake Bank.`
            : `Scored ${rightCount}/${filteredExercises.length}. Chapter added to SM-2 Due Review today.`,
        type: 'info',
      });
    } else {
      pushToast({
        message: `Perfect ${rightCount}/${filteredExercises.length} on Workbook drill!`,
        type: 'success',
      });
    }
  };

  const handleReset = () => {
    setAnswers({});
    setCheckedIds({});
    setHintsShown({});
  };

  if (exercises.length === 0) {
    return (
      <div
        className="flex flex-col items-center justify-center rounded-lg px-6 py-14 text-center"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-hairline)',
        }}
      >
        <ClipboardCheck className="h-6 w-6 text-[var(--text-muted)]" />
        <p className="mt-3 text-sm font-medium text-[var(--text-primary)]">
          No Workbook exercises attached to this chapter yet
        </p>
        <p className="mt-1 max-w-md text-xs leading-relaxed text-[var(--text-muted)]">
          Use Chapter Quiz or Arcade to test vocabulary, or open the Exitwest American English File
          Starter course for 190+ structured Student&apos;s Book &amp; Workbook exercises.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Top Toolbar: Section Filters + Score / Actions */}
      <div
        className="flex flex-col gap-3 rounded-lg p-3.5 sm:p-4"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-hairline)',
        }}
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <h3 className="text-xs font-semibold text-[var(--text-primary)]" dir="auto">
              Interactive Workbook Drills · {chapterTitle}
            </h3>
            <p className="font-mono-num mt-0.5 text-[11px] text-[var(--text-muted)]">
              {stats.answered}/{stats.total} answered ·{' '}
              {stats.checked > 0
                ? `Score: ${stats.correct}/${stats.checked} (${stats.scorePct}%)`
                : 'Press Enter or click Check All to grade with bilingual explanations'}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {stats.checked > 0 && (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] sm:flex-initial"
                style={{ border: '1px solid var(--border-hairline)' }}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Retry</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleCheckAll}
              className="btn-primary inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-semibold sm:flex-initial"
            >
              <BookCheck className="h-3.5 w-3.5" />
              <span>
                {sectionFilter === 'All' ? 'Check All' : `Check ${sectionFilter}`}
              </span>
            </button>
          </div>
        </div>

        {/* Section Filter Pills — Horizontally Scrollable on Mobile */}
        {availableSections.length > 1 && (
          <div className="flex items-center gap-1.5 overflow-x-auto pt-1 pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
            <button
              type="button"
              onClick={() => setSectionFilter('All')}
              className="min-h-[36px] shrink-0 whitespace-nowrap rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors"
              style={{
                backgroundColor:
                  sectionFilter === 'All' ? 'var(--bg-surface-hover)' : 'transparent',
                border:
                  sectionFilter === 'All'
                    ? '1px solid var(--border-subtle)'
                    : '1px solid var(--border-hairline)',
                color:
                  sectionFilter === 'All' ? 'var(--text-primary)' : 'var(--text-muted)',
              }}
            >
              All ({exercises.length})
            </button>

            {availableSections.map(({ section, count }) => {
              const active = sectionFilter === section;
              return (
                <button
                  key={section}
                  type="button"
                  onClick={() => setSectionFilter(section)}
                  className="min-h-[36px] shrink-0 whitespace-nowrap rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors"
                  style={{
                    backgroundColor: active ? 'var(--bg-surface-hover)' : 'transparent',
                    border: active
                      ? '1px solid var(--border-subtle)'
                      : '1px solid var(--border-hairline)',
                    color: active ? 'var(--text-primary)' : 'var(--text-muted)',
                  }}
                >
                  {section} ({count})
                </button>
              );
            })}
          </div>
        )}

        {/* Score Result & Study Actions Banner */}
        {stats.checked > 0 && (
          <div
            className="flex flex-col gap-2.5 rounded-md px-3.5 py-2.5 sm:flex-row sm:items-center sm:justify-between"
            style={{
              backgroundColor: 'var(--bg-canvas)',
              border: '1px solid var(--border-hairline)',
            }}
          >
            <div className="flex items-center gap-2 text-xs">
              {stats.scorePct >= 80 ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--accent-emerald)]" />
              ) : (
                <AlertCircle className="h-4 w-4 shrink-0 text-[var(--accent-amber)]" />
              )}
              <span className="font-medium text-[var(--text-primary)]">
                {stats.scorePct >= 80
                  ? `Strong score: ${stats.correct}/${stats.checked} (${stats.scorePct}%)`
                  : `Score: ${stats.correct}/${stats.checked} (${stats.scorePct}%) — review missed rules below`}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {stats.allChecked && stats.scorePct >= 80 ? (
                <button
                  type="button"
                  onClick={() => {
                    setTaskStatus(bookId, chapterId, 'completed');
                    pushToast({
                      message: `Marked "${chapterTitle}" completed!`,
                      type: 'success',
                    });
                  }}
                  className="inline-flex min-h-[38px] w-full items-center justify-center gap-1 rounded px-2.5 py-1.5 text-[11px] font-medium text-[var(--accent-emerald)] transition-colors hover:bg-[var(--bg-surface-hover)] sm:w-auto sm:py-1"
                  style={{ border: '1px solid var(--accent-emerald)' }}
                >
                  <Check className="h-3 w-3" />
                  <span>Mark Lesson Complete</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    scheduleTaskReview(bookId, chapterId, 0);
                    pushToast({
                      message: `"${chapterTitle}" queued in SM-2 Due Today`,
                      type: 'info',
                    });
                  }}
                  className="inline-flex min-h-[38px] w-full items-center justify-center gap-1 rounded px-2.5 py-1.5 text-[11px] font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] sm:w-auto sm:py-1"
                  style={{ border: '1px solid var(--border-hairline)' }}
                >
                  <Sparkles className="h-3 w-3" />
                  <span>Queue SM-2 Today</span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Exercise Cards */}
      <div className="space-y-3">
        {filteredExercises.map((ex, index) => {
          const value = answers[ex.id] || '';
          const isChecked = Boolean(checkedIds[ex.id]);
          const correct = isChecked && isExerciseCorrect(ex, value);
          const hintVisible = Boolean(hintsShown[ex.id]);
          const eliminated = ex.type === 'multiple_choice' ? getEliminatedOption(ex) : null;
          const explanation = ex.explanation ? splitExplanationBidi(ex.explanation) : null;

          return (
            <div
              key={ex.id}
              className="space-y-3 rounded-lg p-3.5 transition-colors sm:p-4"
              style={{
                backgroundColor: 'var(--bg-surface)',
                border: isChecked
                  ? correct
                    ? '1px solid var(--accent-emerald)'
                    : '1px solid var(--accent-rose)'
                  : '1px solid var(--border-hairline)',
              }}
            >
              {/* Meta Header */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono-num text-[11px] font-semibold text-[var(--text-muted)]">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span
                    className="rounded px-2 py-0.5 text-[10px] font-medium text-[var(--text-secondary)]"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      border: '1px solid var(--border-hairline)',
                    }}
                  >
                    {ex.section}
                  </span>
                  <span className="font-mono-num text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                    {ex.type.replace('_', ' ')}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {isChecked ? (
                    <span
                      className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-medium"
                      style={{
                        color: correct ? 'var(--accent-emerald)' : 'var(--accent-rose)',
                        backgroundColor: 'var(--bg-canvas)',
                        border: '1px solid var(--border-hairline)',
                      }}
                    >
                      {correct ? (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      ) : (
                        <XCircle className="h-3.5 w-3.5" />
                      )}
                      <span>{correct ? 'Correct' : 'Needs Review'}</span>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        setHintsShown((prev) => ({ ...prev, [ex.id]: !prev[ex.id] }))
                      }
                      className="inline-flex min-h-[34px] items-center gap-1 rounded px-2.5 py-1 text-[11px] text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
                      style={{ border: '1px solid var(--border-hairline)' }}
                    >
                      <Lightbulb className="h-3 w-3" />
                      <span>{hintVisible ? 'Hide Hint' : 'Hint'}</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Prompt */}
              <p
                dir="auto"
                className="text-sm font-medium leading-relaxed text-[var(--text-primary)]"
              >
                {ex.prompt}
              </p>

              {/* Optional Hint Box */}
              {hintVisible && !isChecked && (
                <p
                  className="font-mono-num rounded-md px-3 py-1.5 text-[11px] text-[var(--accent-amber)]"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    border: '1px solid var(--border-hairline)',
                  }}
                >
                  {ex.type === 'multiple_choice'
                    ? eliminated
                      ? `Hint: Eliminate "${eliminated}"`
                      : `Focus area: ${ex.section}`
                    : `Pattern hint: ${buildPatternHint(ex.answer)}`}
                </p>
              )}

              {/* Input Area */}
              {ex.type === 'multiple_choice' && ex.options ? (
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {ex.options.map((opt, optIdx) => {
                    const selected = value === opt;
                    const isRightOption =
                      normalizeAnswer(opt) === normalizeAnswer(ex.answer);
                    const letters = ['A', 'B', 'C', 'D'];

                    let borderStyle = '1px solid var(--border-hairline)';
                    let bgStyle = 'var(--bg-input)';

                    if (isChecked) {
                      if (isRightOption) {
                        borderStyle = '1px solid var(--accent-emerald)';
                        bgStyle = 'var(--bg-surface-hover)';
                      } else if (selected && !correct) {
                        borderStyle = '1px solid var(--accent-rose)';
                      }
                    } else if (selected) {
                      borderStyle = '1px solid var(--text-primary)';
                      bgStyle = 'var(--bg-surface-hover)';
                    }

                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          setAnswers((prev) => ({ ...prev, [ex.id]: opt }));
                          if (isChecked) {
                            setCheckedIds((prev) => {
                              const next = { ...prev };
                              delete next[ex.id];
                              return next;
                            });
                          }
                        }}
                        className="flex min-h-[44px] items-center gap-2.5 rounded-md px-3 py-2.5 text-left text-xs transition-colors hover:bg-[var(--bg-surface-hover)]"
                        style={{
                          backgroundColor: bgStyle,
                          border: borderStyle,
                          color: 'var(--text-primary)',
                        }}
                      >
                        <span
                          className="font-mono-num inline-flex h-5 w-5 shrink-0 items-center justify-center rounded text-[10px] font-semibold"
                          style={{
                            backgroundColor: selected
                              ? 'var(--btn-primary-bg)'
                              : 'var(--bg-canvas)',
                            color: selected
                              ? 'var(--btn-primary-text)'
                              : 'var(--text-muted)',
                            border: '1px solid var(--border-hairline)',
                          }}
                        >
                          {letters[optIdx] || optIdx + 1}
                        </span>
                        <span dir="auto" className="min-w-0 flex-1 leading-snug">
                          {opt}
                        </span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <input
                    type="text"
                    value={value}
                    onChange={(e) => {
                      const nextVal = e.target.value;
                      setAnswers((prev) => ({ ...prev, [ex.id]: nextVal }));
                      if (isChecked) {
                        setCheckedIds((prev) => {
                          const next = { ...prev };
                          delete next[ex.id];
                          return next;
                        });
                      }
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleCheckSingle(ex);
                      }
                    }}
                    placeholder="Type your answer..."
                    dir="auto"
                    className="font-mono-num min-h-[44px] min-w-0 flex-1 rounded-md px-3 py-2 text-base text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)] sm:min-h-[38px] sm:text-xs"
                    style={{
                      backgroundColor: 'var(--bg-input)',
                      border: '1px solid var(--border-hairline)',
                    }}
                  />

                  <button
                    type="button"
                    disabled={!value.trim()}
                    onClick={() => handleCheckSingle(ex)}
                    className="min-h-[44px] w-full rounded-md px-3 py-2 text-xs font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-surface-hover)] disabled:opacity-40 sm:min-h-[38px] sm:w-auto"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      border: '1px solid var(--border-hairline)',
                    }}
                  >
                    Check
                  </button>
                </div>
              )}

              {/* Answer + Bilingual Explanation Feedback */}
              {isChecked && (
                <div
                  className="space-y-2 rounded-md p-3"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    border: '1px solid var(--border-hairline)',
                  }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-xs">
                      <span className="text-[var(--text-muted)]">Answer: </span>
                      <span
                        dir="auto"
                        className="font-mono-num font-semibold text-[var(--text-primary)]"
                      >
                        {ex.answer}
                      </span>
                      {ex.acceptedAnswers && ex.acceptedAnswers.length > 1 && (
                        <span className="ml-2 text-[11px] text-[var(--text-muted)]">
                          (also:{' '}
                          {ex.acceptedAnswers
                            .filter((a) => normalizeAnswer(a) !== normalizeAnswer(ex.answer))
                            .join(', ')}
                          )
                        </span>
                      )}
                    </div>

                    {speechReady && (
                      <button
                        type="button"
                        onClick={() => speakText(ex.answer, targetLanguage, 1)}
                        className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
                        style={{ border: '1px solid var(--border-hairline)' }}
                      >
                        <Volume2 className="h-3 w-3" />
                        <span>Listen</span>
                      </button>
                    )}
                  </div>

                  {explanation && (
                    <div className="space-y-1 pt-0.5">
                      <p
                        dir="ltr"
                        className="text-left text-xs leading-relaxed text-[var(--text-secondary)]"
                      >
                        {explanation.english}
                      </p>
                      {explanation.persian && (
                        <p
                          dir="rtl"
                          className="text-right text-xs leading-relaxed text-[var(--text-primary)]"
                        >
                          {explanation.persian}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
