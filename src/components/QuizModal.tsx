'use client';

import {
  AlertCircle,
  Brain,
  Check,
  KeyRound,
  Loader2,
  RotateCcw,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { AiSettingsModal } from '@/components/AiSettingsModal';
import {
  AI_CONFIG_CHANGE_EVENT,
  getAiConfig,
  hasAiKey,
} from '@/lib/aiConfig';
import { addQuizResult } from '@/lib/db';
import type { GeneratedQuiz } from '@/lib/schemas';
import { generateId } from '@/lib/utils';
import { useStepifyStore } from '@/store/useStepifyStore';
import type { Difficulty } from '@/types/stepify';

interface QuizModalProps {
  isOpen: boolean;
  onClose: () => void;
  roadmapId: string;
  roadmapTitle: string;
  taskId: string;
  taskTitle: string;
  taskDescription?: string;
  difficulty?: Difficulty;
  onQuizSaved?: () => void;
}

type QuizPhase = 'setup' | 'loading' | 'active' | 'results';
type QuestionCountOption = 3 | 4 | 5;
type QuizLanguageOption = 'English' | 'Persian (فارسی)';

function detectInitialLanguage(text: string): QuizLanguageOption {
  return /[\u0600-\u06FF]/.test(text) ? 'Persian (فارسی)' : 'English';
}

export function QuizModal({
  isOpen,
  onClose,
  roadmapId,
  roadmapTitle,
  taskId,
  taskTitle,
  taskDescription,
  difficulty = 'medium',
  onQuizSaved,
}: QuizModalProps) {
  const [phase, setPhase] = useState<QuizPhase>('setup');
  const [questionCount, setQuestionCount] = useState<QuestionCountOption>(4);
  const [language, setLanguage] = useState<QuizLanguageOption>(() =>
    detectInitialLanguage(taskTitle)
  );
  const [error, setError] = useState<string | null>(null);
  const [quiz, setQuiz] = useState<GeneratedQuiz | null>(null);

  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [aiConfigured, setAiConfigured] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const savedAttemptRef = useRef(false);

  const setTaskStatus = useStepifyStore((s) => s.setTaskStatus);
  const pushToast = useStepifyStore((s) => s.pushToast);

  useEffect(() => {
    const sync = () => setAiConfigured(hasAiKey());
    sync();
    window.addEventListener(AI_CONFIG_CHANGE_EVENT, sync);
    return () => window.removeEventListener(AI_CONFIG_CHANGE_EVENT, sync);
  }, []);

  useEffect(() => {
    if (isOpen) {
      setPhase('setup');
      setError(null);
      setQuiz(null);
      setCurrentIdx(0);
      setAnswers({});
      setLanguage(detectInitialLanguage(taskTitle));
      savedAttemptRef.current = false;
    }
  }, [isOpen, taskId, taskTitle]);

  useEffect(() => {
    if (!isOpen || settingsOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, settingsOpen, onClose]);

  const startGeneration = async (countOverride?: QuestionCountOption) => {
    const countToUse = countOverride ?? questionCount;
    setPhase('loading');
    setError(null);
    setAnswers({});
    setCurrentIdx(0);
    savedAttemptRef.current = false;

    const cfg = getAiConfig();
    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'generate-quiz',
          apiKey: cfg.apiKey,
          baseUrl: cfg.baseUrl,
          model: cfg.model,
          roadmapTitle,
          taskTitle,
          taskDescription,
          difficulty,
          questionCount: countToUse,
          language,
        }),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        quiz?: GeneratedQuiz;
        error?: string;
      };

      if (!res.ok || !data.ok || !data.quiz) {
        setError(data.error || `Quiz generation failed (HTTP ${res.status})`);
        setPhase('setup');
        return;
      }

      setQuiz(data.quiz);
      setPhase('active');
    } catch {
      setError('Network error reaching /api/ai.');
      setPhase('setup');
    }
  };

  // Persist completed quiz attempt once when entering results phase
  useEffect(() => {
    if (phase !== 'results' || !quiz || savedAttemptRef.current) return;
    savedAttemptRef.current = true;

    const total = quiz.questions.length;
    const score = quiz.questions.reduce((acc, q, idx) => {
      return acc + (answers[idx] === q.correctIndex ? 1 : 0);
    }, 0);

    void addQuizResult({
      id: generateId('quiz'),
      roadmapId,
      taskId,
      score,
      totalQuestions: total,
      completedAt: Date.now(),
    }).then(() => {
      onQuizSaved?.();
    });
  }, [phase, quiz, answers, roadmapId, taskId, onQuizSaved]);

  if (!isOpen) return null;

  const currentQuestion = quiz ? quiz.questions[currentIdx] : null;
  const selectedOption =
    currentQuestion !== null && answers[currentIdx] !== undefined
      ? answers[currentIdx]
      : null;

  const totalQuestions = quiz?.questions.length || 0;
  const score = quiz
    ? quiz.questions.reduce((acc, q, idx) => acc + (answers[idx] === q.correctIndex ? 1 : 0), 0)
    : 0;
  const scorePct = totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0;

  const masteryLabel =
    scorePct >= 80 ? 'Mastered' : scorePct >= 60 ? 'Good' : 'Needs Review';

  const missedQuestions = quiz
    ? quiz.questions
        .map((q, idx) => ({ question: q, index: idx, chosen: answers[idx] }))
        .filter((item) => item.chosen !== item.question.correctIndex)
    : [];

  return (
    <>
      <div
        className="fixed inset-0 z-[70] flex items-center justify-center p-4 backdrop-blur-sm"
        style={{ backgroundColor: 'var(--bg-overlay)' }}
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
        role="dialog"
        aria-modal="true"
        aria-labelledby="quiz-modal-title"
      >
        <div
          className="flex max-h-[90vh] w-full max-w-[620px] flex-col overflow-hidden rounded-lg shadow-2xl"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          {/* Header */}
          <div
            className="flex items-start justify-between gap-3 px-5 py-4"
            style={{ borderBottom: '1px solid var(--border-hairline)' }}
          >
            <div className="flex min-w-0 items-start gap-2.5">
              <Brain className="mt-0.5 h-4 w-4 shrink-0 text-[var(--text-primary)]" />
              <div className="min-w-0">
                <h2 id="quiz-modal-title" className="text-sm font-semibold text-[var(--text-primary)]">
                  Knowledge Check
                </h2>
                <p
                  dir="auto"
                  className="mt-0.5 truncate text-xs text-[var(--text-muted)]"
                >
                  {taskTitle}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="rounded-md p-1 text-[var(--text-muted)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
              aria-label="Close quiz"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto p-5">
            {/* SETUP PHASE */}
            {phase === 'setup' && (
              <div className="space-y-4">
                {!aiConfigured && (
                  <div
                    className="flex flex-wrap items-center justify-between gap-2 rounded-md px-3 py-2.5 text-xs"
                    style={{
                      backgroundColor: 'var(--bg-input)',
                      border: '1px solid var(--border-hairline)',
                    }}
                  >
                    <span className="text-[var(--text-secondary)]">
                      No local API key saved. Configure AI Settings first (or use server env key).
                    </span>
                    <button
                      type="button"
                      onClick={() => setSettingsOpen(true)}
                      className="inline-flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)]"
                      style={{ border: '1px solid var(--border-subtle)' }}
                    >
                      <KeyRound className="h-3 w-3" />
                      <span>AI Settings</span>
                    </button>
                  </div>
                )}

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <span className="mb-2 block text-xs font-medium text-[var(--text-secondary)]">
                      Questions
                    </span>
                    <div className="grid grid-cols-3 gap-1.5">
                      {([3, 4, 5] as QuestionCountOption[]).map((cnt) => {
                        const active = questionCount === cnt;
                        return (
                          <button
                            key={cnt}
                            type="button"
                            onClick={() => setQuestionCount(cnt)}
                            className="font-mono-num rounded-md py-1.5 text-xs font-medium transition-colors"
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
                            {cnt}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <span className="mb-2 block text-xs font-medium text-[var(--text-secondary)]">
                      Language
                    </span>
                    <div className="grid grid-cols-2 gap-1.5">
                      {(['English', 'Persian (فارسی)'] as QuizLanguageOption[]).map((lang) => {
                        const active = language === lang;
                        return (
                          <button
                            key={lang}
                            type="button"
                            onClick={() => setLanguage(lang)}
                            className="rounded-md py-1.5 text-xs font-medium transition-colors"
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
                            {lang === 'English' ? 'English' : 'فارسی'}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {error && (
                  <div
                    className="flex items-start gap-2 rounded-md px-3 py-2 text-xs"
                    style={{
                      backgroundColor: 'var(--bg-input)',
                      border: '1px solid var(--border-hairline)',
                      color: 'var(--accent-rose)',
                    }}
                  >
                    <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}
              </div>
            )}

            {/* LOADING PHASE */}
            {phase === 'loading' && (
              <div className="flex flex-col items-center justify-center gap-3 py-12 text-center">
                <Loader2 className="h-5 w-5 animate-spin text-[var(--text-primary)]" />
                <div>
                  <p className="text-sm font-medium text-[var(--text-primary)]">
                    Generating quiz questions...
                  </p>
                  <p className="mt-1 text-xs text-[var(--text-muted)]">
                    Crafting {questionCount} diagnostic questions on this topic
                  </p>
                </div>
              </div>
            )}

            {/* ACTIVE QUESTION PHASE */}
            {phase === 'active' && quiz && currentQuestion && (
              <div className="space-y-4">
                {/* Progress & Counter */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono-num text-[var(--text-secondary)]">
                      Question {currentIdx + 1} of {totalQuestions}
                    </span>
                    <span className="font-mono-num uppercase text-[11px] text-[var(--text-muted)]">
                      {currentQuestion.type.replace('_', ' ')} · {currentQuestion.difficulty}
                    </span>
                  </div>
                  <div className="h-[2px] w-full overflow-hidden bg-[var(--border-hairline)]">
                    <div
                      className="h-full transition-all duration-300"
                      style={{
                        width: `${((currentIdx + 1) / totalQuestions) * 100}%`,
                        backgroundColor: 'var(--text-primary)',
                      }}
                    />
                  </div>
                </div>

                {/* Question Prompt */}
                <p
                  dir="auto"
                  className="text-[14px] font-medium leading-relaxed text-[var(--text-primary)]"
                >
                  {currentQuestion.question}
                </p>

                {/* Optional Code Snippet */}
                {currentQuestion.codeSnippet && (
                  <pre
                    dir="ltr"
                    className="font-mono-num overflow-x-auto rounded-md p-3 text-xs leading-relaxed text-[var(--text-primary)]"
                    style={{
                      backgroundColor: 'var(--bg-input)',
                      border: '1px solid var(--border-hairline)',
                    }}
                  >
                    <code>{currentQuestion.codeSnippet}</code>
                  </pre>
                )}

                {/* Options */}
                <div className="space-y-2">
                  {currentQuestion.options.map((option, optIdx) => {
                    const isAnswered = selectedOption !== null;
                    const isPicked = selectedOption === optIdx;
                    const isCorrect = optIdx === currentQuestion.correctIndex;

                    let borderColor = 'var(--border-hairline)';
                    let bgColor = 'var(--bg-input)';
                    let textColor = 'var(--text-primary)';

                    if (isAnswered) {
                      if (isCorrect) {
                        borderColor = 'var(--accent-emerald)';
                        bgColor = 'rgba(16, 185, 129, 0.1)';
                        textColor = 'var(--text-primary)';
                      } else if (isPicked) {
                        borderColor = 'var(--accent-rose)';
                        bgColor = 'rgba(239, 68, 68, 0.1)';
                        textColor = 'var(--text-primary)';
                      } else {
                        textColor = 'var(--text-muted)';
                      }
                    }

                    return (
                      <button
                        key={optIdx}
                        type="button"
                        disabled={isAnswered}
                        onClick={() =>
                          setAnswers((prev) => ({ ...prev, [currentIdx]: optIdx }))
                        }
                        className="flex w-full items-center justify-between gap-3 rounded-md px-3.5 py-2.5 text-left text-xs font-medium transition-colors disabled:cursor-default"
                        style={{
                          backgroundColor: bgColor,
                          border: `1px solid ${borderColor}`,
                          color: textColor,
                        }}
                      >
                        <span dir="auto" className="flex-1 leading-snug">
                          <span className="font-mono-num mr-2 text-[var(--text-muted)]">
                            {String.fromCharCode(65 + optIdx)}.
                          </span>
                          {option}
                        </span>
                        {isAnswered && isCorrect && (
                          <Check className="h-3.5 w-3.5 shrink-0 text-[var(--accent-emerald)]" />
                        )}
                        {isAnswered && isPicked && !isCorrect && (
                          <X className="h-3.5 w-3.5 shrink-0 text-[var(--accent-rose)]" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Instant Explanation */}
                {selectedOption !== null && (
                  <div
                    className="rounded-md p-3 text-xs leading-relaxed"
                    style={{
                      backgroundColor: 'var(--bg-input)',
                      border: '1px solid var(--border-hairline)',
                    }}
                  >
                    <p
                      className="mb-1 font-semibold"
                      style={{
                        color:
                          selectedOption === currentQuestion.correctIndex
                            ? 'var(--accent-emerald)'
                            : 'var(--accent-rose)',
                      }}
                    >
                      {selectedOption === currentQuestion.correctIndex
                        ? 'Correct'
                        : 'Incorrect'}
                    </p>
                    <p dir="auto" className="text-[var(--text-secondary)]">
                      {currentQuestion.explanation}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* RESULTS SUMMARY PHASE */}
            {phase === 'results' && quiz && (
              <div className="space-y-4">
                <div
                  className="flex items-center justify-between gap-4 rounded-md p-4"
                  style={{
                    backgroundColor: 'var(--bg-input)',
                    border: '1px solid var(--border-hairline)',
                  }}
                >
                  <div>
                    <span className="font-mono-num text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                      Final Score
                    </span>
                    <div className="mt-1 flex items-baseline gap-2">
                      <span className="font-mono-num text-2xl font-semibold text-[var(--text-primary)]">
                        {score}/{totalQuestions}
                      </span>
                      <span className="font-mono-num text-sm text-[var(--text-secondary)]">
                        ({scorePct}%)
                      </span>
                    </div>
                  </div>

                  <span
                    className="font-mono-num rounded-md px-2.5 py-1 text-xs font-semibold"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      border: '1px solid var(--border-subtle)',
                      color:
                        scorePct >= 80
                          ? 'var(--accent-emerald)'
                          : scorePct >= 60
                            ? 'var(--text-primary)'
                            : 'var(--accent-amber)',
                    }}
                  >
                    {masteryLabel}
                  </span>
                </div>

                {scorePct < 70 && (
                  <div
                    className="flex flex-wrap items-center justify-between gap-2 rounded-md px-3.5 py-2.5 text-xs"
                    style={{
                      backgroundColor: 'var(--bg-input)',
                      border: '1px solid var(--border-hairline)',
                    }}
                  >
                    <span className="text-[var(--text-secondary)]">
                      Score below 70%. Flag this topic for another pass?
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setTaskStatus(roadmapId, taskId, 'needs_review');
                        pushToast({ message: 'Marked as Needs Review', type: 'info' });
                      }}
                      className="rounded px-2.5 py-1 text-xs font-medium text-[var(--accent-amber)] hover:bg-[var(--bg-surface-hover)]"
                      style={{ border: '1px solid var(--border-subtle)' }}
                    >
                      Mark as Needs Review
                    </button>
                  </div>
                )}

                {missedQuestions.length > 0 ? (
                  <div className="space-y-2">
                    <h3 className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
                      Incorrect Answer Review ({missedQuestions.length})
                    </h3>
                    <div className="max-h-56 space-y-2 overflow-y-auto">
                      {missedQuestions.map(({ question, index, chosen }) => (
                        <div
                          key={question.id}
                          className="space-y-1.5 rounded-md p-3 text-xs"
                          style={{
                            backgroundColor: 'var(--bg-input)',
                            border: '1px solid var(--border-hairline)',
                          }}
                        >
                          <p dir="auto" className="font-medium text-[var(--text-primary)]">
                            {index + 1}. {question.question}
                          </p>
                          <p dir="auto" className="text-[11px] text-[var(--accent-rose)]">
                            Your answer: {question.options[chosen] ?? 'Skipped'}
                          </p>
                          <p dir="auto" className="text-[11px] text-[var(--accent-emerald)]">
                            Correct: {question.options[question.correctIndex]}
                          </p>
                          <p dir="auto" className="text-[11px] text-[var(--text-secondary)]">
                            {question.explanation}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <p className="text-center text-xs text-[var(--accent-emerald)]">
                    Perfect score — every question answered correctly.
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Footer */}
          <div
            className="flex items-center justify-between gap-2 px-5 py-3"
            style={{ borderTop: '1px solid var(--border-hairline)' }}
          >
            {phase === 'setup' && (
              <>
                <button
                  type="button"
                  onClick={() => setSettingsOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs text-[var(--text-muted)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
                >
                  <KeyRound className="h-3.5 w-3.5" />
                  <span>AI Settings</span>
                </button>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-md px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)]"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => void startGeneration()}
                    className="btn-primary rounded-md px-3.5 py-1.5 text-xs font-semibold"
                  >
                    Start Quiz
                  </button>
                </div>
              </>
            )}

            {phase === 'loading' && (
              <div className="ml-auto">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-md px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)]"
                >
                  Cancel
                </button>
              </div>
            )}

            {phase === 'active' && quiz && (
              <>
                <button
                  type="button"
                  onClick={() => void startGeneration()}
                  className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs text-[var(--text-muted)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Regenerate</span>
                </button>
                <button
                  type="button"
                  disabled={selectedOption === null}
                  onClick={() => {
                    if (currentIdx + 1 < totalQuestions) {
                      setCurrentIdx((i) => i + 1);
                    } else {
                      setPhase('results');
                    }
                  }}
                  className="btn-primary rounded-md px-3.5 py-1.5 text-xs font-semibold disabled:opacity-40"
                >
                  {currentIdx + 1 < totalQuestions ? 'Next Question' : 'View Results'}
                </button>
              </>
            )}

            {phase === 'results' && (
              <>
                <button
                  type="button"
                  onClick={() => setPhase('setup')}
                  className="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
                  style={{ border: '1px solid var(--border-hairline)' }}
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Retake / New Quiz</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="btn-primary rounded-md px-3.5 py-1.5 text-xs font-semibold"
                >
                  Done
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      <AiSettingsModal isOpen={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </>
  );
}
