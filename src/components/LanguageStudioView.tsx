'use client';

import {
  AlertTriangle,
  ArrowLeftRight,
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  ClipboardCheck,
  ExternalLink,
  FileUp,
  Gamepad2,
  GraduationCap,
  Layers,
  Play,
  Plus,
  RotateCcw,
  Trash2,
  Volume2,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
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
  const setShowLauncher = useStepifyStore((s) => s.setShowLauncher);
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
    if (!book.tasks.some((t) => t.id === selectedChapterId)) {
      setSelectedChapterId(book.tasks[0]?.id || '');
    }
  }, [book.id, book.tasks, selectedChapterId]);

  const activeChapter = useMemo(
    () => book.tasks.find((t) => t.id === selectedChapterId) || book.tasks[0] || null,
    [book.tasks, selectedChapterId]
  );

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
      {/* Studio Flush Header */}
      <div
        className="flex flex-col gap-3 px-4 py-3.5 sm:px-6 lg:flex-row lg:items-center lg:justify-between"
        style={{
          backgroundColor: 'var(--bg-canvas)',
          borderBottom: '1px solid var(--border-hairline)',
        }}
      >
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: book.color }}
            />
            <h1
              dir="auto"
              className="truncate text-base font-semibold tracking-tight text-[var(--text-primary)]"
            >
              {book.name}
            </h1>
            <span
              className="font-mono-num rounded px-1.5 py-0.5 text-[10px] font-medium text-[var(--text-secondary)]"
              style={{ border: '1px solid var(--border-hairline)' }}
            >
              {targetLang.toUpperCase()} · {bookLevel}
            </span>
            {book.languageMeta?.partnerTag && (
              <span
                className="rounded px-1.5 py-0.5 text-[10px] font-medium text-[var(--text-primary)]"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                {book.languageMeta.partnerTag}
              </span>
            )}
          </div>
          {book.languageMeta?.description && (
            <p dir="auto" className="truncate text-xs text-[var(--text-muted)]">
              {book.languageMeta.description}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Overall Vocab Mastery Bar */}
          <div className="min-w-[170px] space-y-1">
            <div className="flex items-center justify-between gap-3 text-[11px]">
              <span className="text-[var(--text-muted)]">Vocab Mastery</span>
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

          {/* Speech Rate Selector */}
          <div
            className="inline-flex items-center rounded-md p-0.5"
            style={{
              backgroundColor: 'var(--bg-sidebar)',
              border: '1px solid var(--border-hairline)',
            }}
            role="group"
            aria-label="Playback speed"
          >
            {([0.75, 1] as const).map((rate) => {
              const active = playbackRate === rate;
              return (
                <button
                  key={rate}
                  type="button"
                  onClick={() => setPlaybackRate(rate)}
                  className="font-mono-num rounded px-2 py-1 text-[11px] font-medium transition-colors"
                  style={{
                    backgroundColor: active ? 'var(--bg-surface-hover)' : 'transparent',
                    color: active ? 'var(--text-primary)' : 'var(--text-muted)',
                  }}
                >
                  {rate}x
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setShowLauncher(true)}
            className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-hairline)',
            }}
          >
            <ArrowLeftRight className="h-3.5 w-3.5" />
            <span>Switch Mode</span>
          </button>
        </div>
      </div>

      {/* Main Studio Body */}
      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        {/* Chapter List Sidebar / Top Strip */}
        <aside
          className="w-full shrink-0 overflow-y-auto p-3 lg:w-[270px]"
          style={{
            backgroundColor: 'var(--bg-sidebar)',
            borderBottom: '1px solid var(--border-hairline)',
            borderRight: '1px solid var(--border-hairline)',
          }}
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
              <span>Add Chapter</span>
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

          <div className="flex gap-1.5 overflow-x-auto pb-1 lg:flex-col lg:overflow-x-visible">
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
                  className="min-w-[200px] shrink-0 rounded-md px-3 py-2 text-left transition-colors hover:bg-[var(--bg-surface-hover)] lg:min-w-0 lg:w-full"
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

        {/* Active Chapter Workspace */}
        <main className="min-h-0 flex-1 overflow-y-auto px-4 py-5 pb-24 sm:px-6">
          {!activeChapter ? (
            <div className="mx-auto flex max-w-md flex-col items-center justify-center py-16 text-center">
              <BookOpen className="h-6 w-6 text-[var(--text-muted)]" />
              <p className="mt-3 text-sm font-medium text-[var(--text-primary)]">
                No chapters yet
              </p>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                Click &ldquo;Add Chapter&rdquo; to create your first vocabulary and reading lesson.
              </p>
            </div>
          ) : (
            <div className="mx-auto max-w-4xl space-y-5">
              {/* Chapter Header & v2 Study Integrations */}
              <div
                className="flex flex-col gap-3 pb-4 sm:flex-row sm:items-center sm:justify-between"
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
                    className="mt-0.5 text-lg font-semibold tracking-tight text-[var(--text-primary)]"
                  >
                    {activeChapter.title}
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {activeChapter.lessonUrl &&
                    (activeChapter.lessonUrl.startsWith('https://') ||
                      activeChapter.lessonUrl.startsWith('http://')) && (
                      <a
                        href={activeChapter.lessonUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-surface-hover)]"
                        style={{
                          backgroundColor: 'var(--bg-surface)',
                          border: '1px solid var(--border-hairline)',
                        }}
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        <span>Watch Lesson</span>
                      </a>
                    )}

                  <button
                    type="button"
                    onClick={() => setQuizOpen(true)}
                    className="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-surface-hover)]"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      border: '1px solid var(--border-hairline)',
                    }}
                  >
                    <GraduationCap className="h-3.5 w-3.5" />
                    <span>Chapter Quiz</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      scheduleTaskReview(book.id, activeChapter.id, 1);
                      pushToast({
                        message: `Added "${activeChapter.title}" to SM-2 review queue (next: tomorrow)`,
                        type: 'success',
                      });
                    }}
                    className="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      border: '1px solid var(--border-hairline)',
                    }}
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>
                      {activeChapter.reviewData?.nextReviewDate
                        ? `SM-2 (${activeChapter.reviewData.nextReviewDate})`
                        : 'Add to SM-2 Review'}
                    </span>
                  </button>
                </div>
              </div>

              {/* Layered Tabs: Vocabulary | Grammar & Reading | Arcade | Mistake Bank */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div
                  className="inline-flex flex-wrap rounded-lg p-0.5"
                  style={{
                    backgroundColor: 'var(--bg-sidebar)',
                    border: '1px solid var(--border-hairline)',
                  }}
                  role="tablist"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={contentTab === 'vocab'}
                    onClick={() => setContentTab('vocab')}
                    className="inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-medium transition-colors"
                    style={{
                      backgroundColor:
                        contentTab === 'vocab' ? 'var(--bg-surface-hover)' : 'transparent',
                      color:
                        contentTab === 'vocab' ? 'var(--text-primary)' : 'var(--text-muted)',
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
                    className="inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-medium transition-colors"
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
                    className="inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-medium transition-colors"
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
                    className="inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-medium transition-colors"
                    style={{
                      backgroundColor:
                        contentTab === 'arcade' ? 'var(--bg-surface-hover)' : 'transparent',
                      color:
                        contentTab === 'arcade' ? 'var(--text-primary)' : 'var(--text-muted)',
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
                    className="inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-medium transition-colors"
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
                    <span>Mistake Bank</span>
                    {bookMistakes.length > 0 && (
                      <span className="font-mono-num text-[10px] text-[var(--accent-amber)]">
                        ({bookMistakes.length})
                      </span>
                    )}
                  </button>
                </div>

                {contentTab === 'vocab' && (
                  <button
                    type="button"
                    onClick={() => setAddWordOpen((prev) => !prev)}
                    className="btn-primary inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold"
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
                          className={`rounded-md px-3 py-1.5 text-xs text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)] ${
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
                          className="rounded-md px-3 py-1.5 text-xs text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)] sm:col-span-2"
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
                          className="rounded-md px-2.5 py-1.5 text-center text-xs text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)] sm:col-span-1"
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
                          className="flex-1 rounded-md px-3 py-1.5 text-xs text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)]"
                          style={{
                            backgroundColor: 'var(--bg-input)',
                            border: '1px solid var(--border-hairline)',
                          }}
                        />
                        <button
                          type="submit"
                          className="btn-primary rounded-md px-4 py-1.5 text-xs font-semibold"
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
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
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
                                  className="shrink-0 rounded-md p-1.5 text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] disabled:opacity-35"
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
                                    className="inline-flex items-center gap-1 text-[11px] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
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
                                className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors"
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
                                <Check className="h-3 w-3" />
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
                                  className="rounded p-1 text-[var(--text-muted)] opacity-0 transition-opacity hover:text-red-400 group-hover:opacity-100 focus:opacity-100"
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
                      className="btn-primary inline-flex shrink-0 items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-semibold disabled:opacity-40"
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
                                  className="shrink-0 rounded-md p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] disabled:opacity-35"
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
                                className="rounded px-2 py-1 text-[11px] font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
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
