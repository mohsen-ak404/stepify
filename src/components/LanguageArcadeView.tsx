'use client';

import {
  ArrowRight,
  Award,
  BookOpen,
  Check,
  Eye,
  EyeOff,
  Flame,
  Gamepad2,
  Headphones,
  Heart,
  HelpCircle,
  Play,
  RotateCcw,
  Sparkles,
  Timer,
  Trophy,
  Volume2,
  X,
  Zap,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  buildArcadeRound,
  buildLetterSlots,
  checkTypedAnswer,
  getComboMultiplier,
  getNextHintIndex,
  scoreCorrectAnswer,
  splitBilingualMeaning,
  type ArcadeQuestion,
  type VocabWithContext,
} from '@/lib/arcade';
import { isSpeechSupported, speakText, stopSpeech } from '@/lib/speech';
import { useStepifyStore } from '@/store/useStepifyStore';
import type { ArcadeMode, RoadmapCategory, TaskItem } from '@/types/stepify';

export type ArcadeScope = 'chapter' | 'book' | 'mistakes';

interface LanguageArcadeViewProps {
  book: RoadmapCategory;
  activeChapter: TaskItem | null;
  playbackRate: 0.75 | 1;
  initialScope?: ArcadeScope;
  autoStartMistakes?: boolean;
  onAutoStartConsumed?: () => void;
}

interface RoundMissRecord {
  vocabId: string;
  word: string;
  article?: string;
  meaning: string;
  spokenText: string;
}

interface QuestionFeedback {
  isCorrect: boolean;
  pointsEarned: number;
  usedHint: boolean;
  reason?: string;
  correctDisplay: string;
}

const MODE_META: Array<{
  id: ArcadeMode;
  label: string;
  subtitle: string;
  Icon: typeof Sparkles;
}> = [
  {
    id: 'visual',
    label: 'Visual Snap-Type',
    subtitle: 'Recall spelling from emoji, letter slots & meaning',
    Icon: Sparkles,
  },
  {
    id: 'echo',
    label: 'Echo Dictation',
    subtitle: 'Audio-first listening & spelling with 0.75x replay',
    Icon: Headphones,
  },
  {
    id: 'context',
    label: 'Context Blitz',
    subtitle: '10s timed article & sentence fill-in-the-blank drills',
    Icon: Zap,
  },
];

const BLITZ_SECONDS = 10;
const MAX_HEARTS = 3;

function renderBidiMeaning(meaning: string, compact = false) {
  const parts = splitBilingualMeaning(meaning);
  if (!parts.isSplit) {
    return (
      <p dir="auto" className="text-xs leading-relaxed text-[var(--text-secondary)]">
        {parts.raw}
      </p>
    );
  }
  return (
    <div className={compact ? 'space-y-0.5' : 'space-y-1'}>
      <p dir="ltr" className="text-left text-xs leading-relaxed text-[var(--text-secondary)]">
        {parts.english}
      </p>
      <p dir="rtl" className="text-right text-xs leading-relaxed text-[var(--text-primary)]">
        {parts.persian}
      </p>
    </div>
  );
}

export function LanguageArcadeView({
  book,
  activeChapter,
  playbackRate,
  initialScope = 'book',
  autoStartMistakes = false,
  onAutoStartConsumed,
}: LanguageArcadeViewProps) {
  const mistakeBank = useStepifyStore((s) => s.mistakeBank);
  const arcadeStats = useStepifyStore((s) => s.arcadeStats);
  const arcadeXp = useStepifyStore((s) => s.arcadeXp);
  const recordMistake = useStepifyStore((s) => s.recordMistake);
  const resolveMistake = useStepifyStore((s) => s.resolveMistake);
  const recordArcadeResult = useStepifyStore((s) => s.recordArcadeResult);

  const targetLang = book.languageMeta?.targetLanguage || 'en';
  const [speechSupported, setSpeechSupported] = useState(false);

  const [mode, setMode] = useState<ArcadeMode>('visual');
  const [scope, setScope] = useState<ArcadeScope>(initialScope);
  const [phase, setPhase] = useState<'setup' | 'playing' | 'summary'>('setup');

  // Active round state
  const [questions, setQuestions] = useState<ArcadeQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [hearts, setHearts] = useState(MAX_HEARTS);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);

  // Per-question interaction state
  const [typedInput, setTypedInput] = useState('');
  const [revealedHintIndices, setRevealedHintIndices] = useState<number[]>([]);
  const [usedHint, setUsedHint] = useState(false);
  const [showMeaning, setShowMeaning] = useState(true);
  const [timeLeft, setTimeLeft] = useState(BLITZ_SECONDS);
  const [feedback, setFeedback] = useState<QuestionFeedback | null>(null);
  const [missedWords, setMissedWords] = useState<RoundMissRecord[]>([]);
  const [earnedXp, setEarnedXp] = useState(0);

  const inputRef = useRef<HTMLInputElement>(null);
  const resultRecordedRef = useRef(false);

  useEffect(() => {
    setSpeechSupported(isSpeechSupported());
    return () => stopSpeech();
  }, []);

  // Build chapter & book vocab pools
  const chapterPool = useMemo<VocabWithContext[]>(() => {
    if (!activeChapter?.vocabItems) return [];
    return activeChapter.vocabItems.map((item) => ({
      roadmapId: book.id,
      taskId: activeChapter.id,
      chapterTitle: activeChapter.title,
      item,
    }));
  }, [book.id, activeChapter]);

  const bookPool = useMemo<VocabWithContext[]>(() => {
    const all: VocabWithContext[] = [];
    for (const lesson of book.tasks) {
      for (const item of lesson.vocabItems || []) {
        all.push({
          roadmapId: book.id,
          taskId: lesson.id,
          chapterTitle: lesson.title,
          item,
        });
      }
    }
    return all;
  }, [book.id, book.tasks]);

  const bookUnresolvedMistakes = useMemo(
    () => mistakeBank.filter((m) => m.roadmapId === book.id && !m.resolved),
    [mistakeBank, book.id]
  );

  const mistakePool = useMemo<VocabWithContext[]>(() => {
    const unresolvedIds = new Set(bookUnresolvedMistakes.map((m) => m.vocabId));
    const matched = bookPool.filter((entry) => unresolvedIds.has(entry.item.id));
    if (matched.length > 0) return matched;

    // Fallback to stored mistake snapshots if source vocab card was deleted
    return bookUnresolvedMistakes.map((m) => ({
      roadmapId: m.roadmapId,
      taskId: m.taskId,
      chapterTitle: 'Mistake Bank',
      item: {
        id: m.vocabId,
        word: m.word,
        article: m.article,
        meaning: m.meaning,
        mastered: false,
      },
    }));
  }, [bookPool, bookUnresolvedMistakes]);

  const activePool = useMemo(() => {
    if (scope === 'chapter') return chapterPool;
    if (scope === 'mistakes') return mistakePool;
    return bookPool;
  }, [scope, chapterPool, mistakePool, bookPool]);

  const currentQuestion = questions[currentIdx] || null;

  const startRound = useCallback(
    (overrideScope?: ArcadeScope, overrideMode?: ArcadeMode) => {
      const targetScope = overrideScope ?? scope;
      const targetMode = overrideMode ?? mode;
      const pool =
        targetScope === 'chapter'
          ? chapterPool
          : targetScope === 'mistakes'
            ? mistakePool
            : bookPool;

      const built = buildArcadeRound({
        vocabPool: pool,
        mode: targetMode,
        language: targetLang,
        mistakes: bookUnresolvedMistakes,
        count: 8,
      });

      if (built.length === 0) return;

      setScope(targetScope);
      setMode(targetMode);
      setQuestions(built);
      setCurrentIdx(0);
      setHearts(MAX_HEARTS);
      setScore(0);
      setCombo(0);
      setMaxCombo(0);
      setCorrectCount(0);
      setAnsweredCount(0);
      setTypedInput('');
      setRevealedHintIndices([]);
      setUsedHint(false);
      setTimeLeft(BLITZ_SECONDS);
      setFeedback(null);
      setMissedWords([]);
      setEarnedXp(0);
      resultRecordedRef.current = false;
      setPhase('playing');
    },
    [scope, mode, chapterPool, mistakePool, bookPool, targetLang, bookUnresolvedMistakes]
  );

  // Trigger mistake drill cleanly once when initiated from Mistake Bank tab
  useEffect(() => {
    if (autoStartMistakes && mistakePool.length > 0) {
      startRound('mistakes');
      onAutoStartConsumed?.();
    }
  }, [autoStartMistakes, mistakePool.length, startRound, onAutoStartConsumed]);

  // Auto-speak audio in Echo Dictation & focus text input cleanly
  useEffect(() => {
    if (phase !== 'playing' || !currentQuestion || feedback !== null) return;

    if (currentQuestion.mode === 'echo') {
      speakText(currentQuestion.spokenText, targetLang, playbackRate);
    }
    if (currentQuestion.mode !== 'context') {
      const id = setTimeout(() => inputRef.current?.focus(), 40);
      return () => clearTimeout(id);
    }
  }, [phase, currentIdx, currentQuestion, feedback, targetLang, playbackRate]);

  const finalizeRound = useCallback(
    (finalScore: number, finalMaxCombo: number, finalCorrect: number) => {
      stopSpeech();
      if (!resultRecordedRef.current) {
        resultRecordedRef.current = true;
        const xp = recordArcadeResult({
          score: finalScore,
          maxCombo: finalMaxCombo,
          correctCount: finalCorrect,
        });
        setEarnedXp(xp);
      }
      setPhase('summary');
    },
    [recordArcadeResult]
  );

  const registerAnswerOutcome = useCallback(
    (isCorrect: boolean, reason?: string) => {
      if (!currentQuestion || feedback !== null) return;

      const correctDisplay =
        currentQuestion.mode === 'context' && currentQuestion.contextKind === 'article'
          ? `${currentQuestion.article} ${currentQuestion.word}`
          : currentQuestion.article
            ? `${currentQuestion.article} ${currentQuestion.word}`
            : currentQuestion.word;

      setAnsweredCount((prev) => prev + 1);

      if (isCorrect) {
        const result = scoreCorrectAnswer(combo, usedHint);
        const nextScore = score + result.points;
        const nextMaxCombo = Math.max(maxCombo, result.nextCombo);
        const nextCorrect = correctCount + 1;

        setScore(nextScore);
        setCombo(result.nextCombo);
        setMaxCombo(nextMaxCombo);
        setCorrectCount(nextCorrect);

        if (!usedHint) {
          resolveMistake(currentQuestion.vocabId);
        }

        setFeedback({
          isCorrect: true,
          pointsEarned: result.points,
          usedHint,
          reason,
          correctDisplay,
        });
      } else {
        setHearts((prev) => Math.max(0, prev - 1));
        setCombo(0);

        recordMistake({
          roadmapId: currentQuestion.roadmapId,
          taskId: currentQuestion.taskId,
          vocabId: currentQuestion.vocabId,
          word: currentQuestion.word,
          article: currentQuestion.article,
          meaning: currentQuestion.meaning,
          targetLanguage: currentQuestion.targetLanguage,
          mode: currentQuestion.mode,
        });

        setMissedWords((prev) =>
          prev.some((m) => m.vocabId === currentQuestion.vocabId)
            ? prev
            : [
                ...prev,
                {
                  vocabId: currentQuestion.vocabId,
                  word: currentQuestion.word,
                  article: currentQuestion.article,
                  meaning: currentQuestion.meaning,
                  spokenText: currentQuestion.spokenText,
                },
              ]
        );

        setFeedback({
          isCorrect: false,
          pointsEarned: 0,
          usedHint,
          reason,
          correctDisplay,
        });
      }
    },
    [
      currentQuestion,
      feedback,
      combo,
      usedHint,
      score,
      maxCombo,
      correctCount,
      resolveMistake,
      recordMistake,
    ]
  );

  // 10-second per-question countdown timer for Context Blitz
  useEffect(() => {
    if (
      phase !== 'playing' ||
      !currentQuestion ||
      currentQuestion.mode !== 'context' ||
      feedback !== null
    ) {
      return;
    }

    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          registerAnswerOutcome(false, 'Time ran out (10s limit)');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [phase, currentQuestion, feedback, registerAnswerOutcome]);

  const advanceQuestion = useCallback(() => {
    if (phase !== 'playing') return;
    if (hearts <= 0 || currentIdx + 1 >= questions.length) {
      finalizeRound(score, maxCombo, correctCount);
      return;
    }

    setCurrentIdx((prev) => prev + 1);
    setTypedInput('');
    setRevealedHintIndices([]);
    setUsedHint(false);
    setTimeLeft(BLITZ_SECONDS);
    setFeedback(null);
  }, [
    phase,
    hearts,
    currentIdx,
    questions.length,
    finalizeRound,
    score,
    maxCombo,
    correctCount,
  ]);

  const triggerHint = useCallback(() => {
    if (!currentQuestion || feedback !== null) return;
    setUsedHint(true);

    if (currentQuestion.mode === 'visual') {
      const nextIdx = getNextHintIndex(currentQuestion.word, revealedHintIndices);
      if (nextIdx !== null) {
        setRevealedHintIndices((prev) => [...prev, nextIdx]);
      } else {
        speakText(currentQuestion.spokenText, targetLang, 0.75);
      }
    } else if (currentQuestion.mode === 'echo') {
      speakText(currentQuestion.spokenText, targetLang, 0.75);
    }
  }, [currentQuestion, feedback, revealedHintIndices, targetLang]);

  // Global keyboard shortcuts inside Arena
  useEffect(() => {
    if (phase !== 'playing' || !currentQuestion) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Tab' && feedback === null && currentQuestion.mode !== 'context') {
        e.preventDefault();
        triggerHint();
        return;
      }

      if (feedback !== null && e.key === 'Enter') {
        e.preventDefault();
        advanceQuestion();
        return;
      }

      const target = e.target as HTMLElement | null;
      const inInput =
        target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA');

      if (!inInput && currentQuestion.mode === 'echo' && e.key.toLowerCase() === 'r') {
        e.preventDefault();
        speakText(currentQuestion.spokenText, targetLang, playbackRate);
        return;
      }

      if (
        currentQuestion.mode === 'context' &&
        feedback === null &&
        currentQuestion.options
      ) {
        if (e.key === '1' || e.key === '2' || e.key === '3') {
          const optIdx = Number(e.key) - 1;
          if (optIdx >= 0 && optIdx < currentQuestion.options.length) {
            e.preventDefault();
            registerAnswerOutcome(optIdx === currentQuestion.correctOptionIndex);
          }
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    phase,
    currentQuestion,
    feedback,
    triggerHint,
    advanceQuestion,
    registerAnswerOutcome,
    targetLang,
    playbackRate,
  ]);

  const handleTypedSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentQuestion || feedback !== null || !typedInput.trim()) return;
    const isRight = checkTypedAnswer(
      typedInput,
      currentQuestion.word,
      currentQuestion.article
    );
    registerAnswerOutcome(isRight);
  };

  /* ==================== SETUP SCREEN ==================== */
  if (phase === 'setup') {
    return (
      <div className="space-y-5">
        {/* Personal Arcade Stats Strip */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { label: 'Best Score', value: String(arcadeStats.bestScore), Icon: Trophy },
            { label: 'Best Combo', value: `x${arcadeStats.bestCombo}`, Icon: Flame },
            { label: 'Games Played', value: String(arcadeStats.gamesPlayed), Icon: Gamepad2 },
            { label: 'Arcade XP', value: `${arcadeXp} XP`, Icon: Award },
          ].map(({ label, value, Icon }) => (
            <div
              key={label}
              className="rounded-lg p-3.5"
              style={{
                backgroundColor: 'var(--bg-surface)',
                border: '1px solid var(--border-hairline)',
              }}
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-medium text-[var(--text-muted)]">
                  {label}
                </span>
                <Icon className="h-3.5 w-3.5 text-[var(--text-muted)]" />
              </div>
              <p className="font-mono-num mt-1.5 text-lg font-semibold text-[var(--text-primary)]">
                {value}
              </p>
            </div>
          ))}
        </div>

        {/* Mode Selection */}
        <div className="space-y-2">
          <p className="text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
            Choose Game Mode
          </p>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {MODE_META.map(({ id, label, subtitle, Icon }) => {
              const active = mode === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setMode(id)}
                  className="flex flex-col items-start gap-2 rounded-lg p-4 text-left transition-colors hover:bg-[var(--bg-surface-hover)]"
                  style={{
                    backgroundColor: active ? 'var(--bg-surface-hover)' : 'var(--bg-surface)',
                    border: active
                      ? '1.5px solid var(--text-primary)'
                      : '1px solid var(--border-hairline)',
                  }}
                >
                  <Icon className="h-4 w-4 text-[var(--text-primary)]" />
                  <div>
                    <p className="text-xs font-semibold text-[var(--text-primary)]">{label}</p>
                    <p className="mt-1 text-[11px] leading-relaxed text-[var(--text-muted)]">
                      {subtitle}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Scope Selection & Start */}
        <div
          className="flex flex-col gap-4 rounded-lg p-4 sm:flex-row sm:items-center sm:justify-between"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-hairline)',
          }}
        >
          <div className="space-y-1.5">
            <span className="block text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
              Word Pool Scope
            </span>
            <div
              className="grid w-full grid-cols-3 gap-0.5 rounded-md p-0.5 sm:inline-flex sm:w-auto"
              style={{
                backgroundColor: 'var(--bg-input)',
                border: '1px solid var(--border-hairline)',
              }}
              role="group"
              aria-label="Arcade word scope"
            >
              {(
                [
                  { id: 'chapter', label: `Chapter (${chapterPool.length})` },
                  { id: 'book', label: `Book (${bookPool.length})` },
                  { id: 'mistakes', label: `Mistakes (${mistakePool.length})` },
                ] as const
              ).map((opt) => {
                const active = scope === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setScope(opt.id)}
                    className="font-mono-num min-h-[38px] rounded px-2 py-1.5 text-[11px] font-medium transition-colors sm:px-2.5"
                    style={{
                      backgroundColor: active ? 'var(--bg-surface-hover)' : 'transparent',
                      color: active ? 'var(--text-primary)' : 'var(--text-muted)',
                    }}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            disabled={activePool.length === 0}
            onClick={() => startRound()}
            className="btn-primary inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md px-4 py-2 text-xs font-semibold disabled:opacity-40 sm:w-auto"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            <span>Start Round ({Math.min(8, activePool.length)} words)</span>
          </button>
        </div>

        {activePool.length === 0 && (
          <p className="text-center text-xs text-[var(--text-muted)]">
            {scope === 'mistakes'
              ? 'No unresolved mistakes in this book yet! Practice Chapter or Whole Book to test yourself.'
              : 'Add vocabulary words first before launching Arcade drills.'}
          </p>
        )}
      </div>
    );
  }

  /* ==================== ROUND SUMMARY ==================== */
  if (phase === 'summary') {
    const accuracy =
      answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 0;
    const survived = hearts > 0;

    return (
      <div
        className="mx-auto max-w-2xl space-y-5 rounded-lg p-4 sm:p-6"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
        }}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="font-mono-num text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
              {survived ? 'Round Complete' : 'Out of Hearts'}
            </span>
            <h3 className="mt-1 text-lg font-semibold text-[var(--text-primary)]">
              {accuracy >= 80
                ? 'Sharp recall!'
                : missedWords.length > 0
                  ? 'Weak spots synced to Mistake Bank & SM-2'
                  : 'Good warmup session'}
            </h3>
          </div>
          <span
            className="font-mono-num rounded-md px-2.5 py-1 text-xs font-semibold text-[var(--accent-emerald)]"
            style={{ border: '1px solid var(--border-hairline)' }}
          >
            +{earnedXp} XP
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          {[
            { label: 'Final Score', value: String(score) },
            { label: 'Accuracy', value: `${accuracy}%` },
            { label: 'Max Combo', value: `x${Math.max(1, getComboMultiplier(maxCombo))} (${maxCombo})` },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-md p-2.5 sm:p-3"
              style={{
                backgroundColor: 'var(--bg-input)',
                border: '1px solid var(--border-hairline)',
              }}
            >
              <span className="block truncate text-[10px] text-[var(--text-muted)] sm:text-[11px]">
                {stat.label}
              </span>
              <p className="font-mono-num mt-1 truncate text-sm font-semibold text-[var(--text-primary)] sm:text-base">
                {stat.value}
              </p>
            </div>
          ))}
        </div>

        {missedWords.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-medium text-[var(--text-secondary)]">
              Missed Words ({missedWords.length}) — prioritized in Mistake Bank &amp; SM-2
            </p>
            <div className="space-y-1.5">
              {missedWords.map((m) => (
                <div
                  key={m.vocabId}
                  className="flex items-center justify-between gap-3 rounded-md px-3 py-2"
                  style={{
                    backgroundColor: 'var(--bg-input)',
                    border: '1px solid var(--border-hairline)',
                  }}
                >
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <p className="text-xs font-semibold text-[var(--text-primary)]" dir="auto">
                      {m.article ? `${m.article} ${m.word}` : m.word}
                    </p>
                    {renderBidiMeaning(m.meaning, true)}
                  </div>
                  <button
                    type="button"
                    disabled={!speechSupported}
                    onClick={() => speakText(m.spokenText, targetLang, playbackRate)}
                    className="shrink-0 rounded p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] disabled:opacity-35"
                    aria-label={`Pronounce ${m.word}`}
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            onClick={() => setPhase('setup')}
            className="min-h-[44px] w-full rounded-md px-3 py-2 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] sm:w-auto sm:py-1.5"
            style={{ border: '1px solid var(--border-hairline)' }}
          >
            Change Mode
          </button>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            {bookUnresolvedMistakes.length > 0 && (
              <button
                type="button"
                onClick={() => startRound('mistakes')}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-md px-3 py-2 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] sm:w-auto sm:py-1.5"
                style={{ border: '1px solid var(--border-subtle)' }}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Practice Mistakes ({bookUnresolvedMistakes.length})</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => startRound()}
              className="btn-primary inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-semibold sm:w-auto sm:py-1.5"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              <span>Play Again</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* ==================== ACTIVE ARENA ==================== */
  if (!currentQuestion) return null;

  const multiplier = getComboMultiplier(combo);
  const progressPct =
    questions.length > 0 ? Math.round(((currentIdx + 1) / questions.length) * 100) : 0;
  const letterSlotsDisplay = buildLetterSlots(currentQuestion.word, revealedHintIndices);

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      {/* Arena HUD — Single Calm Line */}
      <div
        className="flex flex-nowrap items-center justify-between gap-2 rounded-lg px-3 py-2 sm:px-4 sm:py-2.5"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-hairline)',
        }}
      >
        <div className="flex shrink-0 items-center gap-1.5" aria-label={`${hearts} hearts remaining`}>
          {[0, 1, 2].map((idx) => (
            <Heart
              key={idx}
              className={`h-4 w-4 ${
                idx < hearts
                  ? 'fill-[var(--accent-rose)] text-[var(--accent-rose)]'
                  : 'text-[var(--border-subtle)]'
              }`}
            />
          ))}
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <span className="font-mono-num text-xs text-[var(--text-muted)]">
            {currentIdx + 1}/{questions.length}
          </span>
          {combo >= 2 && (
            <span
              className="font-mono-num rounded px-1.5 py-0.5 text-[11px] font-semibold text-[var(--accent-amber)]"
              style={{ border: '1px solid var(--border-subtle)' }}
            >
              x{multiplier} ({combo})
            </span>
          )}
          <span className="font-mono-num text-xs font-semibold text-[var(--text-primary)]">
            {score} pts
          </span>
          <button
            type="button"
            onClick={() => {
              stopSpeech();
              setPhase('setup');
            }}
            className="grid min-h-[36px] min-w-[36px] place-items-center rounded text-[var(--text-muted)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
            title="Exit round"
            aria-label="Exit round"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Main Arena Card */}
      <div
        className="space-y-4 rounded-lg p-4 transition-colors sm:space-y-5 sm:p-6"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: feedback
            ? `1.5px solid ${
                feedback.isCorrect ? 'var(--accent-emerald)' : 'var(--accent-rose)'
              }`
            : '1px solid var(--border-subtle)',
        }}
      >
        {/* Question Progress Line */}
        <div
          className="h-[2px] w-full overflow-hidden rounded-full"
          style={{ backgroundColor: 'var(--bg-input)' }}
        >
          <div
            className="h-full transition-all duration-200"
            style={{ width: `${progressPct}%`, backgroundColor: 'var(--text-primary)' }}
          />
        </div>

        {/* MODE 1: VISUAL SNAP-TYPE */}
        {currentQuestion.mode === 'visual' && (
          <div className="space-y-5 text-center">
            <div className="flex items-center justify-between">
              <span className="font-mono-num text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                Visual Snap-Type
              </span>
              <button
                type="button"
                onClick={() => setShowMeaning((prev) => !prev)}
                className="inline-flex items-center gap-1 text-[11px] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                {showMeaning ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                <span>{showMeaning ? 'Hide Meaning' : 'Show Meaning'}</span>
              </button>
            </div>

            <div className="py-2">
              {currentQuestion.emoji ? (
                <span className="text-5xl leading-none" aria-hidden="true">
                  {currentQuestion.emoji}
                </span>
              ) : (
                <div
                  className="mx-auto grid h-14 w-14 place-items-center rounded-lg"
                  style={{
                    backgroundColor: 'var(--bg-input)',
                    border: '1px solid var(--border-hairline)',
                  }}
                >
                  <BookOpen className="h-6 w-6 text-[var(--text-secondary)]" />
                </div>
              )}
            </div>

            <p className="font-mono-num break-words text-base font-semibold tracking-[0.12em] text-[var(--text-primary)] sm:text-lg sm:tracking-[0.2em]">
              {letterSlotsDisplay}
            </p>

            {showMeaning && (
              <div
                className="mx-auto max-w-md rounded-md px-3.5 py-2.5"
                style={{
                  backgroundColor: 'var(--bg-input)',
                  border: '1px solid var(--border-hairline)',
                }}
              >
                {renderBidiMeaning(currentQuestion.meaning)}
              </div>
            )}

            <form onSubmit={handleTypedSubmit} className="space-y-3">
              <input
                ref={inputRef}
                type="text"
                value={typedInput}
                disabled={feedback !== null}
                onChange={(e) => setTypedInput(e.target.value)}
                placeholder={
                  currentQuestion.article
                    ? 'Type word (or article + word)...'
                    : 'Type the word...'
                }
                dir="auto"
                autoComplete="off"
                className="min-h-[44px] w-full rounded-md px-3.5 py-2.5 text-center text-base font-medium text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)] disabled:opacity-60 sm:text-sm"
                style={{
                  backgroundColor: 'var(--bg-input)',
                  border: '1px solid var(--border-hairline)',
                }}
              />

              {feedback === null && (
                <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <button
                    type="button"
                    onClick={triggerHint}
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-md px-3 py-2 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] sm:w-auto sm:py-1.5"
                    style={{ border: '1px solid var(--border-hairline)' }}
                  >
                    <HelpCircle className="h-3.5 w-3.5" />
                    <span>Hint (Tab) · 50% pts</span>
                  </button>

                  <button
                    type="submit"
                    disabled={!typedInput.trim()}
                    className="btn-primary min-h-[44px] w-full rounded-md px-4 py-2 text-xs font-semibold disabled:opacity-40 sm:w-auto sm:py-1.5"
                  >
                    Check Answer (Enter)
                  </button>
                </div>
              )}
            </form>
          </div>
        )}

        {/* MODE 2: ECHO DICTATION */}
        {currentQuestion.mode === 'echo' && (
          <div className="space-y-5 text-center">
            <div className="flex items-center justify-between">
              <span className="font-mono-num text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                Echo Dictation
              </span>
              <span className="font-mono-num text-[11px] text-[var(--text-muted)]">
                Listen &amp; spell
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 py-2 sm:flex sm:flex-wrap sm:items-center sm:justify-center sm:py-3">
              <button
                type="button"
                disabled={!speechSupported}
                onClick={() => speakText(currentQuestion.spokenText, targetLang, 1)}
                className="btn-primary inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md px-3 py-2 text-xs font-semibold disabled:opacity-40 sm:px-4"
              >
                <Volume2 className="h-4 w-4 shrink-0" />
                <span>Play 1x (R)</span>
              </button>

              <button
                type="button"
                disabled={!speechSupported}
                onClick={() => speakText(currentQuestion.spokenText, targetLang, 0.75)}
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-md px-3 py-2 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] disabled:opacity-40 sm:px-3.5"
                style={{
                  backgroundColor: 'var(--bg-input)',
                  border: '1px solid var(--border-hairline)',
                }}
              >
                <Volume2 className="h-3.5 w-3.5 shrink-0" />
                <span>Slow 0.75x</span>
              </button>
            </div>

            {!speechSupported && (
              <p className="text-[11px] text-[var(--accent-amber)]">
                Web Speech audio is unavailable here — use letter slots hint: {letterSlotsDisplay}
              </p>
            )}

            <form onSubmit={handleTypedSubmit} className="space-y-3">
              <input
                ref={inputRef}
                type="text"
                value={typedInput}
                disabled={feedback !== null}
                onChange={(e) => setTypedInput(e.target.value)}
                placeholder="Type what you hear..."
                dir="auto"
                autoComplete="off"
                className="min-h-[44px] w-full rounded-md px-3.5 py-2.5 text-center text-base font-medium text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)] disabled:opacity-60 sm:text-sm"
                style={{
                  backgroundColor: 'var(--bg-input)',
                  border: '1px solid var(--border-hairline)',
                }}
              />

              {feedback === null && (
                <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <button
                    type="button"
                    onClick={triggerHint}
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-md px-3 py-2 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] sm:w-auto sm:py-1.5"
                    style={{ border: '1px solid var(--border-hairline)' }}
                  >
                    <HelpCircle className="h-3.5 w-3.5" />
                    <span>Slow Hint (Tab)</span>
                  </button>

                  <button
                    type="submit"
                    disabled={!typedInput.trim()}
                    className="btn-primary min-h-[44px] w-full rounded-md px-4 py-2 text-xs font-semibold disabled:opacity-40 sm:w-auto sm:py-1.5"
                  >
                    Submit (Enter)
                  </button>
                </div>
              )}
            </form>
          </div>
        )}

        {/* MODE 3: CONTEXT BLITZ */}
        {currentQuestion.mode === 'context' && (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <span className="font-mono-num text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                {currentQuestion.contextKind === 'article'
                  ? 'Article Blitz (der / die / das)'
                  : 'Sentence Cloze Blitz'}
              </span>
              <span
                className="font-mono-num inline-flex items-center gap-1 text-xs font-semibold"
                style={{
                  color: timeLeft <= 3 ? 'var(--accent-rose)' : 'var(--text-primary)',
                }}
              >
                <Timer className="h-3.5 w-3.5" />
                {timeLeft}s
              </span>
            </div>

            <div
              className="rounded-lg p-4 text-center sm:p-5"
              style={{
                backgroundColor: 'var(--bg-input)',
                border: '1px solid var(--border-hairline)',
              }}
            >
              <p
                dir="auto"
                className="text-base font-semibold leading-relaxed text-[var(--text-primary)]"
              >
                {currentQuestion.promptText}
              </p>

              {currentQuestion.contextKind === 'article' && (
                <div className="mx-auto mt-3 max-w-sm">
                  {renderBidiMeaning(currentQuestion.meaning, true)}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {(currentQuestion.options || []).map((option, idx) => {
                const isSelectedCorrect =
                  feedback !== null && idx === currentQuestion.correctOptionIndex;
                return (
                  <button
                    key={`${option}_${idx}`}
                    type="button"
                    disabled={feedback !== null}
                    onClick={() =>
                      registerAnswerOutcome(idx === currentQuestion.correctOptionIndex)
                    }
                    className="flex min-h-[44px] items-center justify-between gap-2 rounded-md px-3.5 py-2.5 text-left text-xs font-medium transition-colors hover:bg-[var(--bg-surface-hover)] disabled:cursor-default"
                    style={{
                      backgroundColor: isSelectedCorrect
                        ? 'var(--bg-surface-hover)'
                        : 'var(--bg-input)',
                      border: isSelectedCorrect
                        ? '1.5px solid var(--accent-emerald)'
                        : '1px solid var(--border-hairline)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    <span dir="auto" className="truncate font-semibold">
                      {option}
                    </span>
                    <kbd className="font-mono-num shrink-0 rounded px-1.5 py-0.5 text-[10px] text-[var(--text-muted)]">
                      {idx + 1}
                    </kbd>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Post-Submission Instant Feedback */}
        {feedback !== null && (
          <div
            className="space-y-3 rounded-md p-3.5"
            style={{
              backgroundColor: 'var(--bg-input)',
              border: '1px solid var(--border-hairline)',
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {feedback.isCorrect ? (
                  <Check className="h-4 w-4 text-[var(--accent-emerald)]" />
                ) : (
                  <X className="h-4 w-4 text-[var(--accent-rose)]" />
                )}
                <span className="text-xs font-semibold text-[var(--text-primary)]">
                  {feedback.isCorrect
                    ? `Correct! +${feedback.pointsEarned} pts${feedback.usedHint ? ' (hint used)' : ''}`
                    : feedback.reason || 'Not quite — added to Mistake Bank'}
                </span>
              </div>

              <button
                type="button"
                disabled={!speechSupported}
                onClick={() => speakText(currentQuestion.spokenText, targetLang, playbackRate)}
                className="inline-flex items-center gap-1 text-[11px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] disabled:opacity-40"
              >
                <Volume2 className="h-3.5 w-3.5" />
                <span>Listen</span>
              </button>
            </div>

            <div className="space-y-1">
              <p className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
                <span>Answer:</span>
                {currentQuestion.emoji && (
                  <span aria-hidden="true">{currentQuestion.emoji}</span>
                )}
                <strong className="text-[var(--text-primary)]" dir="auto">
                  {feedback.correctDisplay}
                </strong>
              </p>
              {renderBidiMeaning(currentQuestion.meaning, true)}
              {currentQuestion.example && (
                <p dir="auto" className="pt-1 text-[11px] italic text-[var(--text-muted)]">
                  &ldquo;{currentQuestion.example}&rdquo;
                </p>
              )}
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={advanceQuestion}
                className="btn-primary inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-semibold sm:w-auto sm:py-1.5"
              >
                <span>
                  {hearts <= 0 || currentIdx + 1 >= questions.length
                    ? 'Finish Round'
                    : 'Next (Enter)'}
                </span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
