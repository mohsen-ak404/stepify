'use client';

import {
  AlertTriangle,
  BookOpen,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  ExternalLink,
  FileUp,
  Gamepad2,
  GraduationCap,
  Layers,
  MoreHorizontal,
  PanelLeftClose,
  PanelLeftOpen,
  Play,
  Plus,
  RotateCcw,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { AiSettingsModal } from '@/components/AiSettingsModal';
import { ChapterImportModal } from '@/components/ChapterImportModal';
import { InteractiveReaderView } from '@/components/InteractiveReaderView';
import { type ArcadeScope, LanguageArcadeView } from '@/components/LanguageArcadeView';
import { QuizModal } from '@/components/QuizModal';
import { WorkbookPracticeView } from '@/components/WorkbookPracticeView';
import { splitBilingualMeaning } from '@/lib/arcade';
import { isSpeechSupported, speakText, stopSpeech } from '@/lib/speech';
import { useStepifyStore } from '@/store/useStepifyStore';
import type { RoadmapCategory, VocabArticle } from '@/types/stepify';

function VocabMeaningDisplay({ meaning }: { meaning: string }) {
  const parts = splitBilingualMeaning(meaning);
  if (!parts.isSplit) {
    return (
      <p dir="auto" className="text-xs leading-relaxed text-[var(--text-secondary)]">
        {parts.raw}
      </p>
    );
  }

  return (
    <div className="space-y-1">
      <p dir="ltr" className="text-left text-xs leading-relaxed text-[var(--text-secondary)]">
        {parts.english}
      </p>
      <p dir="rtl" className="text-right text-xs leading-relaxed text-[var(--text-primary)]">
        {parts.persian}
      </p>
    </div>
  );
}

interface LanguageStudioViewProps {
  book: RoadmapCategory;
}

const ARTICLE_OPTIONS: Array<{ value: VocabArticle; label: string }> = [
  { value: '', label: 'None' },
  { value: 'der', label: 'der' },
  { value: 'die', label: 'die' },
  { value: 'das', label: 'das' },
];

export function LanguageStudioView({ book }: LanguageStudioViewProps) {
  const addLanguageChapter = useStepifyStore((s) => s.addLanguageChapter);
  const addVocabItem = useStepifyStore((s) => s.addVocabItem);
  const toggleVocabMastered = useStepifyStore((s) => s.toggleVocabMastered);
  const deleteVocabItem = useStepifyStore((s) => s.deleteVocabItem);
  const scheduleTaskReview = useStepifyStore((s) => s.scheduleTaskReview);
  const sidebarCollapsed = useStepifyStore((s) => Boolean(s.sidebarCollapsed));
  const mistakeBank = useStepifyStore((s) => s.mistakeBank);
  const resolveMistake = useStepifyStore((s) => s.resolveMistake);
  const pushToast = useStepifyStore((s) => s.pushToast);

  const targetLang = book.languageMeta?.targetLanguage || 'en';
  const bookLevel = book.languageMeta?.level || 'A1';

  const [selectedChapterId, setSelectedChapterId] = useState<string>(
    book.tasks[0]?.id || ''
  );
  const [contentTab, setContentTab] = useState<
    'vocab' | 'grammar' | 'workbook' | 'arcade' | 'mistakes'
  >('vocab');
  const [chaptersOpenDesktop, setChaptersOpenDesktop] = useState(true);
  const [mobileChapterSheetOpen, setMobileChapterSheetOpen] = useState(false);
  const [chapterMoreOpen, setChapterMoreOpen] = useState(false);
  const moreMenuRef = useRef<HTMLDivElement>(null);
  const [arcadeInitialScope, setArcadeInitialScope] = useState<ArcadeScope>('book');
  const [autoStartMistakes, setAutoStartMistakes] = useState(false);
  const [playbackRate, setPlaybackRate] = useState<0.75 | 1>(1);
  const [speechSupported, setSpeechSupported] = useState(false);
  const [expandedCardIds, setExpandedCardIds] = useState<Record<string, boolean>>({});
  const [quizOpen, setQuizOpen] = useState(false);
  const [chapterImportOpen, setChapterImportOpen] = useState(false);
  const [aiSettingsOpen, setAiSettingsOpen] = useState(false);

  // Add Chapter inline state
  const [addChapterOpen, setAddChapterOpen] = useState(false);
  const [newChapterTitle, setNewChapterTitle] = useState('');
  const [newChapterPhase, setNewChapterPhase] = useState('');
  const [newChapterGrammar, setNewChapterGrammar] = useState('');
  const [newChapterPassage, setNewChapterPassage] = useState('');

  // Add Word inline state
  const [addWordOpen, setAddWordOpen] = useState(false);
  const [wordText, setWordText] = useState('');
  const [wordArticle, setWordArticle] = useState<VocabArticle>('');
  const [wordMeaning, setWordMeaning] = useState('');
  const [wordExample, setWordExample] = useState('');
  const [wordEmoji, setWordEmoji] = useState('');

  useEffect(() => {
    setSpeechSupported(isSpeechSupported());
    return () => {
      stopSpeech();
    };
  }, []);

  useEffect(() => {
    if (!chapterMoreOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target as Node)) {
        setChapterMoreOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setChapterMoreOpen(false);
    };
    window.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [chapterMoreOpen]);

  useEffect(() => {
    if (!mobileChapterSheetOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileChapterSheetOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileChapterSheetOpen]);

  useEffect(() => {
    if (!book.tasks.some((t) => t.id === selectedChapterId)) {
      setSelectedChapterId(book.tasks[0]?.id || '');
    }
  }, [book.id, book.tasks, selectedChapterId]);

  const activeChapterIndex = useMemo(() => {
    if (book.tasks.length === 0) return -1;
    const idx = book.tasks.findIndex((t) => t.id === selectedChapterId);
    return idx >= 0 ? idx : 0;
  }, [book.tasks, selectedChapterId]);

  const activeChapter =
    activeChapterIndex >= 0 ? book.tasks[activeChapterIndex] : null;
  const prevChapter = activeChapterIndex > 0 ? book.tasks[activeChapterIndex - 1] : null;
  const nextChapter =
    activeChapterIndex >= 0 && activeChapterIndex + 1 < book.tasks.length
      ? book.tasks[activeChapterIndex + 1]
      : null;

  // Overall vocabulary mastery stats across the entire book
  const bookStats = useMemo(() => {
    let totalWords = 0;
    let masteredWords = 0;
    for (const lesson of book.tasks) {
      const words = lesson.vocabItems || [];
      totalWords += words.length;
      masteredWords += words.filter((w) => w.mastered).length;
    }
    const pct = totalWords > 0 ? Math.round((masteredWords / totalWords) * 100) : 0;
    return { totalWords, masteredWords, pct };
  }, [book.tasks]);

  const activeVocab = activeChapter?.vocabItems || [];
  const activeMasteredCount = activeVocab.filter((v) => v.mastered).length;
  const activeWorkbook = activeChapter?.workbookExercises || [];

  const bookMistakes = useMemo(
    () =>
      mistakeBank
        .filter((m) => m.roadmapId === book.id && !m.resolved)
        .sort((a, b) => b.missCount - a.missCount),
    [mistakeBank, book.id]
  );

  const chapterQuizContext = useMemo(() => {
    if (!activeChapter) return '';
    const vocabList = (activeChapter.vocabItems || [])
      .slice(0, 12)
      .map((v) => `${v.article ? `${v.article} ` : ''}${v.word} (${v.meaning})`)
      .join(', ');
    return [
      activeChapter.grammarSummary || '',
      vocabList ? `Vocabulary: ${vocabList}` : '',
    ]
      .filter(Boolean)
      .join('\n\n');
  }, [activeChapter]);

  const handleSpeak = (text: string) => {
    const ok = speakText(text, targetLang, playbackRate);
    if (!ok) {
      pushToast({
        message: 'Speech playback is not supported in this browser.',
        type: 'info',
      });
    }
  };

  const handleCreateChapter = (e: React.FormEvent) => {
    e.preventDefault();
    const createdId = addLanguageChapter(book.id, {
      title: newChapterTitle,
      phase: newChapterPhase,
      grammarSummary: newChapterGrammar,
      readingPassage: newChapterPassage,
    });
    if (!createdId) return;

    setSelectedChapterId(createdId);
    setNewChapterTitle('');
    setNewChapterPhase('');
    setNewChapterGrammar('');
    setNewChapterPassage('');
    setAddChapterOpen(false);
    pushToast({ message: `Added chapter "${newChapterTitle.trim()}"`, type: 'success' });
  };

  const handleCreateWord = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeChapter) return;
    if (!wordText.trim() || !wordMeaning.trim()) return;

    addVocabItem(book.id, activeChapter.id, {
      word: wordText.trim(),
      article: targetLang === 'de' ? wordArticle : undefined,
      meaning: wordMeaning.trim(),
      example: wordExample.trim() || undefined,
      emoji: wordEmoji.trim() || undefined,
      level: bookLevel,
      mastered: false,
    });

    setWordText('');
    setWordArticle('');
    setWordMeaning('');
    setWordExample('');
    setWordEmoji('');
    setAddWordOpen(false);
    pushToast({ message: 'Word added to vocabulary deck', type: 'success' });
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {/* Studio Flush Header — 1 Calm Row */}
      <div
        className="flex items-center justify-between gap-3 px-3 py-2.5 sm:px-6"
        style={{
          backgroundColor: 'var(--bg-canvas)',
          borderBottom: '1px solid var(--border-hairline)',
        }}
      >
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <button
            type="button"
            onClick={() => setChaptersOpenDesktop((prev) => !prev)}
            className="hidden h-8 shrink-0 items-center gap-1.5 rounded-md px-2 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] lg:inline-flex"
            style={{ border: '1px solid var(--border-hairline)' }}
            title={chaptersOpenDesktop ? 'Hide chapters rail' : 'Show chapters rail'}
            aria-expanded={chaptersOpenDesktop}
          >
            {chaptersOpenDesktop ? (
              <PanelLeftClose className="h-3.5 w-3.5" />
            ) : (
              <PanelLeftOpen className="h-3.5 w-3.5" />
            )}
            <span className="font-mono-num text-[11px]">
              Chapters ({book.tasks.length})
            </span>
          </button>

          <span
            className="h-2.5 w-2.5 shrink-0 rounded-full"
            style={{ backgroundColor: book.color }}
          />
          <h1
            dir="auto"
            className="truncate text-sm font-semibold tracking-tight text-[var(--text-primary)] sm:text-base"
          >
            {book.name}
          </h1>
          <span
            className="font-mono-num shrink-0 rounded px-1.5 py-0.5 text-[10px] font-medium text-[var(--text-secondary)]"
            style={{ border: '1px solid var(--border-hairline)' }}
          >
            {targetLang.toUpperCase()} · {bookLevel}
          </span>
          {book.languageMeta?.partnerTag && (
            <span
              className="hidden shrink-0 rounded px-1.5 py-0.5 text-[10px] font-medium text-[var(--text-primary)] sm:inline-block"
              style={{
                backgroundColor: 'var(--bg-surface)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              {book.languageMeta.partnerTag}
            </span>
          )}
        </div>

        {/* Compact Overall Vocab Mastery */}
        <div className="flex shrink-0 items-center gap-2.5">
          <div className="hidden w-36 space-y-1 sm:block">
            <div className="flex items-center justify-between gap-2 text-[10px]">
              <span className="text-[var(--text-muted)]">Mastery</span>
              <span className="font-mono-num font-medium text-[var(--text-primary)]">
                {bookStats.masteredWords}/{bookStats.totalWords} ({bookStats.pct}%)
              </span>
            </div>
            <div
              className="h-1.5 w-full overflow-hidden rounded-full"
              style={{ backgroundColor: 'var(--bg-input)' }}
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={bookStats.pct}
            >
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${bookStats.pct}%`,
                  backgroundColor: 'var(--accent-emerald)',
                }}
              />
            </div>
          </div>
          <span className="font-mono-num text-[11px] font-medium text-[var(--text-secondary)] sm:hidden">
            {bookStats.masteredWords}/{bookStats.totalWords}
          </span>
        </div>
      </div>

      {/* Main Studio Body */}
      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        {/* Mobile Sticky Chapter Selector (< lg) */}
        <div
          className="sticky top-0 z-20 flex items-center gap-1.5 px-3 py-2 lg:hidden"
          style={{
            backgroundColor: 'var(--bg-sidebar)',
            borderBottom: '1px solid var(--border-hairline)',
          }}
        >
          <button
            type="button"
            disabled={!prevChapter}
            onClick={() => prevChapter && setSelectedChapterId(prevChapter.id)}
            className="grid min-h-[40px] min-w-[40px] shrink-0 place-items-center rounded-md text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] disabled:opacity-30"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-hairline)',
            }}
            aria-label="Previous chapter"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => setMobileChapterSheetOpen(true)}
            className="flex min-h-[40px] min-w-0 flex-1 items-center justify-between gap-2 rounded-md px-3 py-1.5 text-left transition-colors hover:bg-[var(--bg-surface-hover)]"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-hairline)',
            }}
            aria-label="Open chapter list"
          >
            <div className="min-w-0 flex-1">
              {activeChapter?.phase && (
                <span
                  dir="auto"
                  className="block truncate text-[10px] font-medium text-[var(--text-muted)]"
                >
                  {activeChapter.phase}
                </span>
              )}
              <span
                dir="auto"
                className="block truncate text-xs font-semibold text-[var(--text-primary)]"
              >
                {activeChapter
                  ? activeChapter.title
                  : `Select Chapter (${book.tasks.length})`}
              </span>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              {book.tasks.length > 0 && (
                <span className="font-mono-num text-[10px] text-[var(--text-muted)]">
                  {activeChapterIndex + 1}/{book.tasks.length}
                </span>
              )}
              <ChevronDown className="h-3.5 w-3.5 text-[var(--text-muted)]" />
            </div>
          </button>

          <button
            type="button"
            disabled={!nextChapter}
            onClick={() => nextChapter && setSelectedChapterId(nextChapter.id)}
            className="grid min-h-[40px] min-w-[40px] shrink-0 place-items-center rounded-md text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] disabled:opacity-30"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-hairline)',
            }}
            aria-label="Next chapter"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        {/* Desktop Collapsible Chapter Rail (lg+ only) */}
        {chaptersOpenDesktop && (
          <aside
            className="hidden shrink-0 overflow-y-auto p-3 lg:flex lg:w-[252px] lg:flex-col"
            style={{
              backgroundColor: 'var(--bg-sidebar)',
              borderRight: '1px solid var(--border-hairline)',
            }}
            aria-label="Book chapters"
          >
            <div className="mb-2 flex items-center justify-between px-1">
              <span className="text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                Chapters ({book.tasks.length})
              </span>
              <button
                type="button"
                onClick={() => setAddChapterOpen((prev) => !prev)}
                className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
              >
                <Plus className="h-3 w-3" />
                <span>Add</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setChapterImportOpen(true)}
              className="mb-3 flex w-full items-center justify-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-surface-hover)]"
              style={{
                backgroundColor: 'var(--bg-surface)',
                border: '1px solid var(--border-hairline)',
              }}
            >
              <FileUp className="h-3.5 w-3.5" />
              <span>Import Chapter (PDF / Text)</span>
            </button>

            {addChapterOpen && (
              <form
                onSubmit={handleCreateChapter}
                className="mb-3 space-y-2 rounded-md p-2.5"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  border: '1px solid var(--border-hairline)',
                }}
              >
                <input
                  type="text"
                  value={newChapterTitle}
                  onChange={(e) => setNewChapterTitle(e.target.value)}
                  placeholder="Lesson / chapter title..."
                  dir="auto"
                  required
                  className="w-full rounded px-2.5 py-1.5 text-xs text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)]"
                  style={{
                    backgroundColor: 'var(--bg-input)',
                    border: '1px solid var(--border-hairline)',
                  }}
                />
                <input
                  type="text"
                  value={newChapterPhase}
                  onChange={(e) => setNewChapterPhase(e.target.value)}
                  placeholder="Section label (optional)"
                  dir="auto"
                  className="w-full rounded px-2.5 py-1.5 text-xs text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)]"
                  style={{
                    backgroundColor: 'var(--bg-input)',
                    border: '1px solid var(--border-hairline)',
                  }}
                />
                <textarea
                  value={newChapterGrammar}
                  onChange={(e) => setNewChapterGrammar(e.target.value)}
                  placeholder="Brief grammar note (optional)"
                  rows={2}
                  dir="auto"
                  className="w-full resize-none rounded px-2.5 py-1.5 text-xs text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)]"
                  style={{
                    backgroundColor: 'var(--bg-input)',
                    border: '1px solid var(--border-hairline)',
                  }}
                />
                <textarea
                  value={newChapterPassage}
                  onChange={(e) => setNewChapterPassage(e.target.value)}
                  placeholder="Short reading passage (optional)"
                  rows={2}
                  dir="auto"
                  className="w-full resize-none rounded px-2.5 py-1.5 text-xs text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)]"
                  style={{
                    backgroundColor: 'var(--bg-input)',
                    border: '1px solid var(--border-hairline)',
                  }}
                />
                <div className="flex justify-end gap-1.5">
                  <button
                    type="button"
                    onClick={() => setAddChapterOpen(false)}
                    className="px-2 py-1 text-[11px] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn-primary rounded px-2.5 py-1 text-[11px] font-semibold"
                  >
                    Save
                  </button>
                </div>
              </form>
            )}

            <div className="flex flex-col gap-1">
              {book.tasks.map((chapter) => {
                const isSelected = activeChapter?.id === chapter.id;
                const words = chapter.vocabItems || [];
                const doneWords = words.filter((w) => w.mastered).length;
                const isComplete = words.length > 0 && doneWords === words.length;

                return (
                  <button
                    key={chapter.id}
                    type="button"
                    onClick={() => setSelectedChapterId(chapter.id)}
                    className="w-full rounded-md px-2.5 py-2 text-left transition-colors hover:bg-[var(--bg-surface-hover)]"
                    style={{
                      backgroundColor: isSelected ? 'var(--bg-surface-hover)' : 'transparent',
                      border: isSelected
                        ? '1px solid var(--border-subtle)'
                        : '1px solid transparent',
                    }}
                  >
                    {chapter.phase && (
                      <span
                        dir="auto"
                        className="block truncate text-[10px] font-medium text-[var(--text-muted)]"
                      >
                        {chapter.phase}
                      </span>
                    )}
                    <div className="mt-0.5 flex items-center justify-between gap-2">
                      <span
                        dir="auto"
                        className={`truncate text-xs ${
                          isSelected
                            ? 'font-semibold text-[var(--text-primary)]'
                            : 'font-medium text-[var(--text-secondary)]'
                        }`}
                      >
                        {chapter.title}
                      </span>
                      <span
                        className="font-mono-num shrink-0 text-[10px]"
                        style={{
                          color: isComplete ? 'var(--accent-emerald)' : 'var(--text-muted)',
                        }}
                      >
                        {doneWords}/{words.length}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>
        )}

        {/* Active Chapter Workspace */}
        <main className="min-h-0 flex-1 overflow-y-auto px-3 py-4 pb-24 sm:px-6 sm:py-5">
          {!activeChapter ? (
            <div className="mx-auto flex max-w-md flex-col items-center justify-center py-16 text-center">
              <BookOpen className="h-6 w-6 text-[var(--text-muted)]" />
              <p className="mt-3 text-sm font-medium text-[var(--text-primary)]">
                No chapters yet
              </p>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                Add or import a chapter to start practicing vocabulary, reading, and quizzes.
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <button
                  type="button"
                  onClick={() => setChapterImportOpen(true)}
                  className="btn-primary inline-flex min-h-[40px] items-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-semibold"
                >
                  <FileUp className="h-3.5 w-3.5" />
                  <span>Import Chapter</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="mx-auto max-w-5xl space-y-4 sm:space-y-5">
              {/* Chapter Header — Clean Prioritized Hierarchy */}
              <div
                className="flex flex-col gap-3 pb-3.5 sm:flex-row sm:items-center sm:justify-between"
                style={{ borderBottom: '1px solid var(--border-hairline)' }}
              >
                <div className="min-w-0">
                  {activeChapter.phase && (
                    <p
                      dir="auto"
                      className="text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]"
                    >
                      {activeChapter.phase}
                    </p>
                  )}
                  <h2
                    dir="auto"
                    className="mt-0.5 text-base font-semibold tracking-tight text-[var(--text-primary)] sm:text-lg"
                  >
                    {activeChapter.title}
                  </h2>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setQuizOpen(true)}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-surface-hover)]"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      border: '1px solid var(--border-hairline)',
                    }}
                  >
                    <GraduationCap className="h-3.5 w-3.5" />
                    <span>Chapter Quiz</span>
                  </button>

                  {/* Grouped Secondary Actions Dropdown */}
                  <div ref={moreMenuRef} className="relative">
                    <button
                      type="button"
                      onClick={() => setChapterMoreOpen((prev) => !prev)}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        border: '1px solid var(--border-hairline)',
                      }}
                      aria-expanded={chapterMoreOpen}
                      aria-label="Chapter study options"
                    >
                      <MoreHorizontal className="h-4 w-4" />
                      {playbackRate === 0.75 && (
                        <span className="font-mono-num text-[10px] text-[var(--text-primary)]">
                          0.75x
                        </span>
                      )}
                    </button>

                    {chapterMoreOpen && (
                      <div
                        className="absolute right-0 z-30 mt-1.5 w-56 space-y-1 rounded-lg p-1.5 shadow-xl"
                        style={{
                          backgroundColor: 'var(--bg-surface)',
                          border: '1px solid var(--border-subtle)',
                        }}
                      >
                        <div className="px-2 py-1">
                          <span className="block text-[10px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                            Audio Speed
                          </span>
                          <div
                            className="mt-1 grid grid-cols-2 gap-1 rounded-md p-0.5"
                            style={{
                              backgroundColor: 'var(--bg-input)',
                              border: '1px solid var(--border-hairline)',
                            }}
                          >
                            {([1, 0.75] as const).map((rate) => {
                              const active = playbackRate === rate;
                              return (
                                <button
                                  key={rate}
                                  type="button"
                                  onClick={() => setPlaybackRate(rate)}
                                  className="font-mono-num min-h-[30px] rounded py-1 text-[11px] font-medium"
                                  style={{
                                    backgroundColor: active
                                      ? 'var(--bg-surface-hover)'
                                      : 'transparent',
                                    color: active
                                      ? 'var(--text-primary)'
                                      : 'var(--text-muted)',
                                  }}
                                >
                                  {rate === 1 ? '1x Normal' : '0.75x Slow'}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            scheduleTaskReview(book.id, activeChapter.id, 1);
                            pushToast({
                              message: `Added "${activeChapter.title}" to SM-2 review queue (next: tomorrow)`,
                              type: 'success',
                            });
                            setChapterMoreOpen(false);
                          }}
                          className="flex min-h-[36px] w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-xs text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
                        >
                          <RotateCcw className="h-3.5 w-3.5 shrink-0" />
                          <span className="truncate">
                            {activeChapter.reviewData?.nextReviewDate
                              ? `SM-2 (${activeChapter.reviewData.nextReviewDate})`
                              : 'Add to SM-2 Review'}
                          </span>
                        </button>

                        {activeChapter.lessonUrl &&
                          (activeChapter.lessonUrl.startsWith('https://') ||
                            activeChapter.lessonUrl.startsWith('http://')) && (
                            <a
                              href={activeChapter.lessonUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={() => setChapterMoreOpen(false)}
                              className="flex min-h-[36px] w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-xs text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
                            >
                              <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                              <span>Watch Lesson</span>
                            </a>
                          )}

                        <button
                          type="button"
                          onClick={() => {
                            setChapterMoreOpen(false);
                            setChapterImportOpen(true);
                          }}
                          className="flex min-h-[36px] w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-xs text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
                        >
                          <FileUp className="h-3.5 w-3.5 shrink-0" />
                          <span>Import Chapter (PDF / Text)</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Horizontally Scrollable Studio Tabs */}
              <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                <div
                  className="-mx-3 flex items-center gap-1 overflow-x-auto px-3 pb-1 sm:mx-0 sm:px-0 sm:pb-0 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
                  role="tablist"
                >
                  <div
                    className="inline-flex shrink-0 items-center rounded-lg p-0.5"
                    style={{
                      backgroundColor: 'var(--bg-sidebar)',
                      border: '1px solid var(--border-hairline)',
                    }}
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={contentTab === 'vocab'}
                      onClick={() => setContentTab('vocab')}
                      className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors"
                      style={{
                        backgroundColor:
                          contentTab === 'vocab' ? 'var(--bg-surface-hover)' : 'transparent',
                        color:
                          contentTab === 'vocab'
                            ? 'var(--text-primary)'
                            : 'var(--text-muted)',
                      }}
                    >
                      <Layers className="h-3.5 w-3.5" />
                      <span>Vocabulary</span>
                      <span className="font-mono-num text-[10px] opacity-75">
                        ({activeMasteredCount}/{activeVocab.length})
                      </span>
                    </button>

                    <button
                      type="button"
                      role="tab"
                      aria-selected={contentTab === 'grammar'}
                      onClick={() => setContentTab('grammar')}
                      className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors"
                      style={{
                        backgroundColor:
                          contentTab === 'grammar' ? 'var(--bg-surface-hover)' : 'transparent',
                        color:
                          contentTab === 'grammar'
                            ? 'var(--text-primary)'
                            : 'var(--text-muted)',
                      }}
                    >
                      <BookOpen className="h-3.5 w-3.5" />
                      <span>Grammar &amp; Reading</span>
                    </button>

                    <button
                      type="button"
                      role="tab"
                      aria-selected={contentTab === 'workbook'}
                      onClick={() => setContentTab('workbook')}
                      className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors"
                      style={{
                        backgroundColor:
                          contentTab === 'workbook' ? 'var(--bg-surface-hover)' : 'transparent',
                        color:
                          contentTab === 'workbook'
                            ? 'var(--text-primary)'
                            : 'var(--text-muted)',
                      }}
                    >
                      <ClipboardCheck className="h-3.5 w-3.5" />
                      <span>Workbook</span>
                      {activeWorkbook.length > 0 && (
                        <span className="font-mono-num text-[10px] opacity-75">
                          ({activeWorkbook.length})
                        </span>
                      )}
                    </button>

                    <button
                      type="button"
                      role="tab"
                      aria-selected={contentTab === 'arcade'}
                      onClick={() => {
                        setArcadeInitialScope('book');
                        setAutoStartMistakes(false);
                        setContentTab('arcade');
                      }}
                      className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors"
                      style={{
                        backgroundColor:
                          contentTab === 'arcade' ? 'var(--bg-surface-hover)' : 'transparent',
                        color:
                          contentTab === 'arcade'
                            ? 'var(--text-primary)'
                            : 'var(--text-muted)',
                      }}
                    >
                      <Gamepad2 className="h-3.5 w-3.5" />
                      <span>Arcade</span>
                    </button>

                    <button
                      type="button"
                      role="tab"
                      aria-selected={contentTab === 'mistakes'}
                      onClick={() => setContentTab('mistakes')}
                      className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors"
                      style={{
                        backgroundColor:
                          contentTab === 'mistakes' ? 'var(--bg-surface-hover)' : 'transparent',
                        color:
                          contentTab === 'mistakes'
                            ? 'var(--text-primary)'
                            : 'var(--text-muted)',
                      }}
                    >
                      <AlertTriangle className="h-3.5 w-3.5" />
                      <span>Mistakes</span>
                      {bookMistakes.length > 0 && (
                        <span className="font-mono-num text-[10px] text-[var(--accent-amber)]">
                          ({bookMistakes.length})
                        </span>
                      )}
                    </button>
                  </div>
                </div>

                {contentTab === 'vocab' && (
                  <button
                    type="button"
                    onClick={() => setAddWordOpen((prev) => !prev)}
                    className="btn-primary inline-flex min-h-[40px] w-full shrink-0 items-center justify-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-semibold sm:min-h-[36px] sm:w-auto"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add Word</span>
                  </button>
                )}
              </div>

              {contentTab === 'vocab' ? (
                <div className="space-y-4">
                  {/* Inline + Add Word Form */}
                  {addWordOpen && (
                    <form
                      onSubmit={handleCreateWord}
                      className="space-y-3 rounded-lg p-4"
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        border: '1px solid var(--border-subtle)',
                      }}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-[var(--text-primary)]">
                          Add Vocabulary Word
                        </span>
                        <button
                          type="button"
                          onClick={() => setAddWordOpen(false)}
                          className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                        >
                          Cancel
                        </button>
                      </div>

                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-6">
                        {targetLang === 'de' && (
                          <select
                            value={wordArticle}
                            onChange={(e) => setWordArticle(e.target.value as VocabArticle)}
                            aria-label="German noun article"
                            className="rounded-md px-2.5 py-1.5 text-xs text-[var(--text-primary)] outline-none sm:col-span-1"
                            style={{
                              backgroundColor: 'var(--bg-input)',
                              border: '1px solid var(--border-hairline)',
                            }}
                          >
                            {ARTICLE_OPTIONS.map((opt) => (
                              <option key={opt.label} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        )}

                        <input
                          type="text"
                          value={wordText}
                          onChange={(e) => setWordText(e.target.value)}
                          placeholder="Word or phrase..."
                          dir="auto"
                          required
                          className={`min-h-[40px] rounded-md px-3 py-2 text-base text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)] sm:min-h-[36px] sm:py-1.5 sm:text-xs ${
                            targetLang === 'de' ? 'sm:col-span-2' : 'sm:col-span-3'
                          }`}
                          style={{
                            backgroundColor: 'var(--bg-input)',
                            border: '1px solid var(--border-hairline)',
                          }}
                        />

                        <input
                          type="text"
                          value={wordMeaning}
                          onChange={(e) => setWordMeaning(e.target.value)}
                          placeholder="Meaning (Persian / English)..."
                          dir="auto"
                          required
                          className="min-h-[40px] rounded-md px-3 py-2 text-base text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)] sm:col-span-2 sm:min-h-[36px] sm:py-1.5 sm:text-xs"
                          style={{
                            backgroundColor: 'var(--bg-input)',
                            border: '1px solid var(--border-hairline)',
                          }}
                        />

                        <input
                          type="text"
                          value={wordEmoji}
                          onChange={(e) => setWordEmoji(e.target.value)}
                          placeholder="Emoji"
                          maxLength={4}
                          className="min-h-[40px] rounded-md px-2.5 py-2 text-center text-base text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)] sm:col-span-1 sm:min-h-[36px] sm:py-1.5 sm:text-xs"
                          style={{
                            backgroundColor: 'var(--bg-input)',
                            border: '1px solid var(--border-hairline)',
                          }}
                        />
                      </div>

                      <div className="flex flex-col gap-2 sm:flex-row">
                        <input
                          type="text"
                          value={wordExample}
                          onChange={(e) => setWordExample(e.target.value)}
                          placeholder="Example sentence (optional)..."
                          dir="auto"
                          className="min-h-[40px] flex-1 rounded-md px-3 py-2 text-base text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)] sm:min-h-[36px] sm:py-1.5 sm:text-xs"
                          style={{
                            backgroundColor: 'var(--bg-input)',
                            border: '1px solid var(--border-hairline)',
                          }}
                        />
                        <button
                          type="submit"
                          className="btn-primary min-h-[40px] rounded-md px-4 py-2 text-xs font-semibold sm:min-h-[36px] sm:py-1.5"
                        >
                          Save Word
                        </button>
                      </div>
                    </form>
                  )}

                  {/* Vocab Cards Grid */}
                  {activeVocab.length === 0 ? (
                    <div
                      className="flex flex-col items-center justify-center rounded-lg px-6 py-12 text-center"
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        border: '1px solid var(--border-hairline)',
                      }}
                    >
                      <Layers className="h-5 w-5 text-[var(--text-muted)]" />
                      <p className="mt-2.5 text-xs font-medium text-[var(--text-primary)]">
                        No vocabulary words in this chapter yet
                      </p>
                      <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                        Click &ldquo;Add Word&rdquo; above to build your deck with meanings,
                        articles, and audio.
                      </p>
                    </div>
                  ) : (
                    <div
                      className={`grid grid-cols-1 gap-3 sm:grid-cols-2 ${
                        sidebarCollapsed || !chaptersOpenDesktop
                          ? 'lg:grid-cols-3'
                          : 'xl:grid-cols-3'
                      }`}
                    >
                      {activeVocab.map((item) => {
                        const expanded = Boolean(expandedCardIds[item.id]);
                        const hasDetails = Boolean(
                          item.example || (item.collocations && item.collocations.length > 0)
                        );
                        const spokenText = item.article
                          ? `${item.article} ${item.word}`
                          : item.word;

                        return (
                          <div
                            key={item.id}
                            className="group flex flex-col justify-between gap-3 rounded-lg p-4 transition-colors"
                            style={{
                              backgroundColor: 'var(--bg-surface)',
                              border: item.mastered
                                ? '1px solid var(--accent-emerald)'
                                : '1px solid var(--border-hairline)',
                            }}
                          >
                            <div className="space-y-2.5">
                              {/* Top Row: Emoji, Article, Word & Speaker */}
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                                  {item.emoji && (
                                    <span className="text-base leading-none" aria-hidden="true">
                                      {item.emoji}
                                    </span>
                                  )}
                                  {item.article && (
                                    <span
                                      className="font-mono-num rounded px-1.5 py-0.5 text-[10px] font-semibold text-[var(--text-secondary)]"
                                      style={{
                                        backgroundColor: 'var(--bg-input)',
                                        border: '1px solid var(--border-subtle)',
                                      }}
                                    >
                                      {item.article}
                                    </span>
                                  )}
                                  <h3
                                    dir="auto"
                                    className="truncate text-sm font-semibold text-[var(--text-primary)]"
                                  >
                                    {item.word}
                                  </h3>
                                </div>

                                <button
                                  type="button"
                                  onClick={() => handleSpeak(spokenText)}
                                  disabled={!speechSupported}
                                  className="grid min-h-[40px] min-w-[40px] shrink-0 place-items-center rounded-md text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] disabled:opacity-35"
                                  title={
                                    speechSupported
                                      ? `Pronounce (${playbackRate}x)`
                                      : 'Web Speech API unavailable'
                                  }
                                  aria-label={`Listen to ${spokenText}`}
                                >
                                  <Volume2 className="h-3.5 w-3.5" />
                                </button>
                              </div>

                              {/* BiDi-safe Meaning (English LTR + Persian RTL on separate lines) */}
                              <VocabMeaningDisplay meaning={item.meaning} />

                              {/* Optional Expandable Example & Collocations */}
                              {hasDetails && (
                                <div>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setExpandedCardIds((prev) => ({
                                        ...prev,
                                        [item.id]: !prev[item.id],
                                      }))
                                    }
                                    className="inline-flex min-h-[34px] items-center gap-1 text-[11px] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                                  >
                                    {expanded ? (
                                      <ChevronDown className="h-3 w-3" />
                                    ) : (
                                      <ChevronRight className="h-3 w-3" />
                                    )}
                                    <span>Examples &amp; usage</span>
                                  </button>

                                  {expanded && (
                                    <div
                                      className="mt-2 space-y-2 rounded-md p-2.5"
                                      style={{
                                        backgroundColor: 'var(--bg-input)',
                                        border: '1px solid var(--border-hairline)',
                                      }}
                                    >
                                      {item.example && (
                                        <div className="flex items-start justify-between gap-2">
                                          <p
                                            dir="auto"
                                            className="text-[11px] leading-relaxed text-[var(--text-primary)]"
                                          >
                                            {item.example}
                                          </p>
                                          <button
                                            type="button"
                                            onClick={() => handleSpeak(item.example!)}
                                            disabled={!speechSupported}
                                            className="shrink-0 rounded p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                                            title="Listen to example"
                                            aria-label="Listen to example sentence"
                                          >
                                            <Volume2 className="h-3 w-3" />
                                          </button>
                                        </div>
                                      )}

                                      {item.collocations && item.collocations.length > 0 && (
                                        <div className="flex flex-wrap gap-1">
                                          {item.collocations.map((col, idx) => (
                                            <span
                                              key={idx}
                                              dir="auto"
                                              className="rounded px-1.5 py-0.5 text-[10px] text-[var(--text-secondary)]"
                                              style={{
                                                border: '1px solid var(--border-hairline)',
                                              }}
                                            >
                                              {col}
                                            </span>
                                          ))}
                                        </div>
                                      )}
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>

                            {/* Card Footer: Mastered Toggle & Delete */}
                            <div
                              className="flex items-center justify-between gap-2 pt-2.5"
                              style={{ borderTop: '1px solid var(--border-hairline)' }}
                            >
                              <button
                                type="button"
                                onClick={() =>
                                  toggleVocabMastered(book.id, activeChapter.id, item.id)
                                }
                                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md px-3 py-1.5 text-[11px] font-medium transition-colors"
                                style={{
                                  backgroundColor: item.mastered
                                    ? 'var(--bg-input)'
                                    : 'transparent',
                                  border: item.mastered
                                    ? '1px solid var(--accent-emerald)'
                                    : '1px solid var(--border-hairline)',
                                  color: item.mastered
                                    ? 'var(--accent-emerald)'
                                    : 'var(--text-secondary)',
                                }}
                              >
                                <Check className="h-3.5 w-3.5" />
                                <span>{item.mastered ? 'Mastered' : 'Mark Mastered'}</span>
                              </button>

                              <div className="flex items-center gap-1.5">
                                {item.level && (
                                  <span className="font-mono-num text-[10px] text-[var(--text-muted)]">
                                    {item.level}
                                  </span>
                                )}
                                <button
                                  type="button"
                                  onClick={() =>
                                    deleteVocabItem(book.id, activeChapter.id, item.id)
                                  }
                                  className="grid min-h-[40px] min-w-[40px] place-items-center rounded text-[var(--text-muted)] opacity-75 transition-opacity hover:text-red-400 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100"
                                  aria-label={`Delete ${item.word}`}
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              ) : contentTab === 'workbook' ? (
                <WorkbookPracticeView
                  bookId={book.id}
                  chapterId={activeChapter.id}
                  chapterTitle={activeChapter.title}
                  targetLanguage={targetLang}
                  exercises={activeWorkbook}
                  vocabItems={activeVocab}
                />
              ) : contentTab === 'arcade' ? (
                <LanguageArcadeView
                  book={book}
                  activeChapter={activeChapter}
                  playbackRate={playbackRate}
                  initialScope={arcadeInitialScope}
                  autoStartMistakes={autoStartMistakes}
                  onAutoStartConsumed={() => setAutoStartMistakes(false)}
                />
              ) : contentTab === 'mistakes' ? (
                /* Mistake Bank Tab */
                <div className="space-y-4">
                  <div
                    className="flex flex-col gap-3 rounded-lg p-4 sm:flex-row sm:items-center sm:justify-between"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      border: '1px solid var(--border-hairline)',
                    }}
                  >
                    <div>
                      <h3 className="text-xs font-semibold text-[var(--text-primary)]">
                        Mistake Bank · Synced with SM-2 Queue
                      </h3>
                      <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                        Missed Arcade words are collected here and automatically queued in SM-2.
                        Answer them cleanly without hints in Arcade to mark them resolved.
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={bookMistakes.length === 0}
                      onClick={() => {
                        setArcadeInitialScope('mistakes');
                        setAutoStartMistakes(true);
                        setContentTab('arcade');
                      }}
                      className="btn-primary inline-flex min-h-[40px] w-full shrink-0 items-center justify-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-semibold disabled:opacity-40 sm:w-auto"
                    >
                      <Play className="h-3.5 w-3.5 fill-current" />
                      <span>Drill Weak Words in Arcade ({bookMistakes.length})</span>
                    </button>
                  </div>

                  {bookMistakes.length === 0 ? (
                    <div
                      className="flex flex-col items-center justify-center rounded-lg px-6 py-12 text-center"
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        border: '1px solid var(--border-hairline)',
                      }}
                    >
                      <Check className="h-5 w-5 text-[var(--accent-emerald)]" />
                      <p className="mt-2.5 text-xs font-medium text-[var(--text-primary)]">
                        Mistake Bank is clear
                      </p>
                      <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                        Play Visual Snap-Type, Echo Dictation, or Context Blitz in the Arcade tab
                        to surface weak words automatically.
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                      {bookMistakes.map((mistake) => {
                        const spoken = mistake.article
                          ? `${mistake.article} ${mistake.word}`
                          : mistake.word;
                        return (
                          <div
                            key={mistake.id}
                            className="flex flex-col justify-between gap-3 rounded-lg p-4"
                            style={{
                              backgroundColor: 'var(--bg-surface)',
                              border: '1px solid var(--border-hairline)',
                            }}
                          >
                            <div className="space-y-2">
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                                  {mistake.article && (
                                    <span
                                      className="font-mono-num rounded px-1.5 py-0.5 text-[10px] font-semibold text-[var(--text-secondary)]"
                                      style={{
                                        backgroundColor: 'var(--bg-input)',
                                        border: '1px solid var(--border-subtle)',
                                      }}
                                    >
                                      {mistake.article}
                                    </span>
                                  )}
                                  <span
                                    dir="auto"
                                    className="truncate text-sm font-semibold text-[var(--text-primary)]"
                                  >
                                    {mistake.word}
                                  </span>
                                </div>

                                <button
                                  type="button"
                                  disabled={!speechSupported}
                                  onClick={() => handleSpeak(spoken)}
                                  className="grid min-h-[40px] min-w-[40px] shrink-0 place-items-center rounded-md text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] disabled:opacity-35"
                                  aria-label={`Pronounce ${spoken}`}
                                >
                                  <Volume2 className="h-3.5 w-3.5" />
                                </button>
                              </div>

                              <VocabMeaningDisplay meaning={mistake.meaning} />
                            </div>

                            <div
                              className="flex items-center justify-between gap-2 pt-2.5 text-[11px]"
                              style={{ borderTop: '1px solid var(--border-hairline)' }}
                            >
                              <div className="font-mono-num flex items-center gap-2 text-[var(--text-muted)]">
                                <span className="text-[var(--accent-amber)]">
                                  {mistake.missCount} miss{mistake.missCount === 1 ? '' : 'es'}
                                </span>
                                <span>·</span>
                                <span className="uppercase">{mistake.mode}</span>
                              </div>

                              <button
                                type="button"
                                onClick={() => {
                                  resolveMistake(mistake.vocabId);
                                  pushToast({
                                    message: `Resolved "${mistake.word}"`,
                                    type: 'info',
                                  });
                                }}
                                className="min-h-[38px] rounded px-2.5 py-1 text-[11px] font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
                                style={{ border: '1px solid var(--border-hairline)' }}
                              >
                                Mark Resolved
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              ) : (
                /* Grammar & Reading Interactive Studio */
                <InteractiveReaderView
                  book={book}
                  chapter={activeChapter}
                  playbackRate={playbackRate}
                  onOpenAiSettings={() => setAiSettingsOpen(true)}
                />
              )}
            </div>
          )}
        </main>
      </div>

      {/* Mobile Chapter Picker Sheet (< lg) */}
      {mobileChapterSheetOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/65 backdrop-blur-[1px] lg:hidden"
          onClick={() => setMobileChapterSheetOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Choose chapter"
        >
          <div
            className="flex max-h-[82vh] w-full flex-col rounded-t-xl"
            style={{
              backgroundColor: 'var(--bg-sidebar)',
              borderTop: '1px solid var(--border-subtle)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="flex items-center justify-between px-4 py-3"
              style={{ borderBottom: '1px solid var(--border-hairline)' }}
            >
              <div>
                <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                  Chapters ({book.tasks.length})
                </h2>
                <p className="text-[11px] text-[var(--text-muted)]" dir="auto">
                  {book.name}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMobileChapterSheetOpen(false)}
                className="grid min-h-[40px] min-w-[40px] place-items-center rounded-md text-[var(--text-muted)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
                aria-label="Close chapters"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div
              className="flex items-center gap-2 px-4 py-2.5"
              style={{ borderBottom: '1px solid var(--border-hairline)' }}
            >
              <button
                type="button"
                onClick={() => {
                  setMobileChapterSheetOpen(false);
                  setChapterImportOpen(true);
                }}
                className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-md px-3 text-xs font-medium text-[var(--text-primary)]"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  border: '1px solid var(--border-hairline)',
                }}
              >
                <FileUp className="h-3.5 w-3.5" />
                <span>Import PDF / Text</span>
              </button>
              <button
                type="button"
                onClick={() => setAddChapterOpen((prev) => !prev)}
                className="btn-primary inline-flex min-h-[40px] items-center justify-center gap-1 rounded-md px-3 text-xs font-semibold"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Chapter</span>
              </button>
            </div>

            {addChapterOpen && (
              <form
                onSubmit={(e) => {
                  handleCreateChapter(e);
                  setMobileChapterSheetOpen(false);
                }}
                className="space-y-2 px-4 py-3"
                style={{ borderBottom: '1px solid var(--border-hairline)' }}
              >
                <input
                  type="text"
                  value={newChapterTitle}
                  onChange={(e) => setNewChapterTitle(e.target.value)}
                  placeholder="Lesson / chapter title..."
                  dir="auto"
                  required
                  className="min-h-[40px] w-full rounded px-3 py-2 text-xs text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)]"
                  style={{
                    backgroundColor: 'var(--bg-input)',
                    border: '1px solid var(--border-hairline)',
                  }}
                />
                <input
                  type="text"
                  value={newChapterPhase}
                  onChange={(e) => setNewChapterPhase(e.target.value)}
                  placeholder="Section label (optional)"
                  dir="auto"
                  className="min-h-[40px] w-full rounded px-3 py-2 text-xs text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)]"
                  style={{
                    backgroundColor: 'var(--bg-input)',
                    border: '1px solid var(--border-hairline)',
                  }}
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setAddChapterOpen(false)}
                    className="min-h-[36px] px-3 text-xs text-[var(--text-muted)]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn-primary min-h-[36px] rounded px-3.5 text-xs font-semibold"
                  >
                    Save Chapter
                  </button>
                </div>
              </form>
            )}

            <div className="flex-1 space-y-1 overflow-y-auto p-3">
              {book.tasks.map((chapter, idx) => {
                const isSelected = activeChapter?.id === chapter.id;
                const words = chapter.vocabItems || [];
                const doneWords = words.filter((w) => w.mastered).length;
                const isComplete = words.length > 0 && doneWords === words.length;

                return (
                  <button
                    key={chapter.id}
                    type="button"
                    onClick={() => {
                      setSelectedChapterId(chapter.id);
                      setMobileChapterSheetOpen(false);
                    }}
                    className="flex min-h-[44px] w-full items-center justify-between gap-3 rounded-md px-3 py-2 text-left transition-colors hover:bg-[var(--bg-surface-hover)]"
                    style={{
                      backgroundColor: isSelected ? 'var(--bg-surface-hover)' : 'transparent',
                      border: isSelected
                        ? '1px solid var(--border-subtle)'
                        : '1px solid transparent',
                    }}
                  >
                    <div className="min-w-0 flex-1">
                      {chapter.phase && (
                        <span
                          dir="auto"
                          className="block truncate text-[10px] font-medium text-[var(--text-muted)]"
                        >
                          {chapter.phase}
                        </span>
                      )}
                      <span
                        dir="auto"
                        className={`block truncate text-xs ${
                          isSelected
                            ? 'font-semibold text-[var(--text-primary)]'
                            : 'font-medium text-[var(--text-secondary)]'
                        }`}
                      >
                        {idx + 1}. {chapter.title}
                      </span>
                    </div>
                    <span
                      className="font-mono-num shrink-0 text-[11px]"
                      style={{
                        color: isComplete ? 'var(--accent-emerald)' : 'var(--text-muted)',
                      }}
                    >
                      {doneWords}/{words.length}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      <ChapterImportModal
        isOpen={chapterImportOpen}
        book={book}
        onClose={() => setChapterImportOpen(false)}
        onChapterAdded={(id) => {
          setSelectedChapterId(id);
          setContentTab('vocab');
        }}
      />

      <AiSettingsModal
        isOpen={aiSettingsOpen}
        onClose={() => setAiSettingsOpen(false)}
      />

      {activeChapter && (
        <QuizModal
          isOpen={quizOpen}
          onClose={() => setQuizOpen(false)}
          roadmapId={book.id}
          roadmapTitle={book.name}
          taskId={activeChapter.id}
          taskTitle={activeChapter.title}
          taskDescription={chapterQuizContext}
          difficulty={activeChapter.difficulty}
        />
      )}
    </div>
  );
}
