'use client';

import {
  ArrowRight,
  BookOpen,
  CheckSquare,
  Compass,
  GitBranch,
  Languages,
  Plus,
  Sparkles,
} from 'lucide-react';
import { useState } from 'react';
import {
  EXITWEST_AEF_STARTER_BOOK,
  LANGUAGE_STARTER_BOOKS,
} from '@/lib/languageTemplates';
import { useStepifyStore } from '@/store/useStepifyStore';
import type { LanguageLevel, TargetLanguage } from '@/types/stepify';

interface WorkspaceLauncherProps {
  onOpenTemplates: () => void;
  onOpenAiImport: () => void;
}

const LEVELS: LanguageLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1'];

export function WorkspaceLauncher({
  onOpenTemplates,
  onOpenAiImport,
}: WorkspaceLauncherProps) {
  const categories = useStepifyStore((s) => s.categories);
  const setShowLauncher = useStepifyStore((s) => s.setShowLauncher);
  const setActiveCategory = useStepifyStore((s) => s.setActiveCategory);
  const createLanguageBook = useStepifyStore((s) => s.createLanguageBook);
  const pushToast = useStepifyStore((s) => s.pushToast);

  const [customOpen, setCustomOpen] = useState(false);
  const [customTitle, setCustomTitle] = useState('');
  const [customLang, setCustomLang] = useState<TargetLanguage>('en');
  const [customLevel, setCustomLevel] = useState<LanguageLevel>('A1');

  const coreStarterBooks = LANGUAGE_STARTER_BOOKS.filter(
    (b) => b.id !== EXITWEST_AEF_STARTER_BOOK.id
  );
  const exitwestExists = categories.some(
    (c) =>
      c.workspaceType === 'language' &&
      c.name.trim().toLowerCase() === EXITWEST_AEF_STARTER_BOOK.name.trim().toLowerCase()
  );
  const exitwestWordCount = EXITWEST_AEF_STARTER_BOOK.lessons.reduce(
    (sum, lesson) => sum + lesson.vocabItems.length,
    0
  );
  const exitwestWorkbookCount = EXITWEST_AEF_STARTER_BOOK.lessons.reduce(
    (sum, lesson) => sum + (lesson.workbookExercises?.length || 0),
    0
  );

  const handleOpenRoadmapWorkspace = () => {
    const firstSkillRoadmap = categories.find((c) => c.workspaceType !== 'language');
    if (firstSkillRoadmap) {
      setActiveCategory(firstSkillRoadmap.id);
    } else {
      setShowLauncher(false);
    }
  };

  const handleCreateCustomBook = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customTitle.trim();
    if (!trimmed) return;

    createLanguageBook({
      title: trimmed,
      targetLanguage: customLang,
      level: customLevel,
    });

    pushToast({
      message: `Created "${trimmed}" (${customLang.toUpperCase()} · ${customLevel})`,
      type: 'success',
    });
    setCustomTitle('');
    setCustomOpen(false);
  };

  return (
    <div
      className="min-h-screen w-full overflow-y-auto"
      style={{ backgroundColor: 'var(--bg-canvas)' }}
    >
      {/* Calm Monochrome Header */}
      <header
        className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-2 px-3.5 sm:px-6"
        style={{ borderBottom: '1px solid var(--border-hairline)' }}
      >
        <div className="flex items-center gap-2.5">
          <div className="btn-primary grid h-6 w-6 place-items-center rounded-md">
            <CheckSquare className="h-3.5 w-3.5" />
          </div>
          <span className="text-sm font-semibold tracking-tight text-[var(--text-primary)]">
            Stepify
          </span>
          <span
            className="font-mono-num rounded px-1.5 py-0.5 text-[10px] text-[var(--text-muted)]"
            style={{ border: '1px solid var(--border-hairline)' }}
          >
            v3
          </span>
        </div>

        <button
          type="button"
          onClick={() => setShowLauncher(false)}
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
          style={{ border: '1px solid var(--border-hairline)' }}
        >
          <span>Skip to Workspace</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </header>

      <main className="mx-auto max-w-5xl space-y-6 px-3.5 py-6 sm:space-y-8 sm:px-6 sm:py-10">
        {/* Intro */}
        <section className="max-w-2xl space-y-2">
          <h1 className="text-xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-[26px]">
            Choose your focus workspace
          </h1>
          <p className="text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
            Practice languages inside an offline vocabulary &amp; reading studio, or map out
            technical roadmaps with prerequisite tracking and daily study planning.
          </p>
        </section>

        {/* Two Primary Workspace Cards */}
        <section className="grid grid-cols-1 gap-4 sm:gap-5 lg:grid-cols-2">
          {/* Card 1: Language Studio */}
          <div
            className="flex flex-col justify-between gap-5 rounded-lg p-4 sm:p-5"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-hairline)',
            }}
          >
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div
                    className="grid h-8 w-8 place-items-center rounded-md text-[var(--text-primary)]"
                    style={{
                      backgroundColor: 'var(--bg-input)',
                      border: '1px solid var(--border-hairline)',
                    }}
                  >
                    <Languages className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                      Language Studio
                    </h2>
                    <p className="text-xs text-[var(--text-muted)]">
                      Offline starter books · pronunciation · Persian + English meanings
                    </p>
                  </div>
                </div>
              </div>

              {/* Featured Exitwest Course Track */}
              <div className="space-y-2">
                <p className="text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                  Featured Partner Course
                </p>
                <button
                  type="button"
                  onClick={() => {
                    createLanguageBook({ templateId: EXITWEST_AEF_STARTER_BOOK.id });
                    pushToast({
                      message: exitwestExists
                        ? `Switched to "${EXITWEST_AEF_STARTER_BOOK.name}"`
                        : `Opened "${EXITWEST_AEF_STARTER_BOOK.name}" in Language Studio`,
                      type: 'success',
                    });
                  }}
                  className="group flex min-h-[48px] w-full flex-col gap-2 rounded-lg px-3.5 py-3 text-left transition-colors hover:bg-[var(--bg-surface-hover)]"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    border: '1.5px solid var(--border-subtle)',
                  }}
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className="rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide"
                        style={{
                          backgroundColor: 'var(--btn-primary-bg)',
                          color: 'var(--btn-primary-text)',
                        }}
                      >
                        Exitwest Free Course
                      </span>
                      <span
                        className="font-mono-num rounded px-1.5 py-0.5 text-[10px] font-medium text-[var(--text-secondary)]"
                        style={{ border: '1px solid var(--border-hairline)' }}
                      >
                        SB + WB
                      </span>
                      {exitwestExists && (
                        <span className="font-mono-num text-[10px] text-[var(--accent-emerald)]">
                          Saved
                        </span>
                      )}
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <span className="font-mono-num text-[10px] font-medium text-[var(--text-secondary)]">
                        EN · A1
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 text-[var(--text-muted)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--text-primary)]" />
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-[var(--text-primary)]">
                      AEF Starter (3rd Ed.) · Files 1–12
                    </p>
                    <p className="font-mono-num mt-0.5 text-[11px] text-[var(--text-muted)]">
                      {EXITWEST_AEF_STARTER_BOOK.lessons.length} sections · {exitwestWordCount}{' '}
                      words · {exitwestWorkbookCount} workbook drills
                    </p>
                  </div>
                </button>
              </div>

              {/* 4 Offline Starter Books */}
              <div className="space-y-2">
                <p className="text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                  Offline Starter Books
                </p>
                <div className="space-y-1.5">
                  {coreStarterBooks.map((book) => {
                    const wordCount = book.lessons.reduce(
                      (sum, lesson) => sum + lesson.vocabItems.length,
                      0
                    );
                    const alreadyExists = categories.some(
                      (c) =>
                        c.workspaceType === 'language' &&
                        c.name.trim().toLowerCase() === book.name.trim().toLowerCase()
                    );
                    return (
                      <button
                        key={book.id}
                        type="button"
                        onClick={() => {
                          createLanguageBook({ templateId: book.id });
                          pushToast({
                            message: alreadyExists
                              ? `Switched to "${book.name}"`
                              : `Opened "${book.name}" in Language Studio`,
                            type: 'success',
                          });
                        }}
                        className="group flex min-h-[48px] w-full items-center justify-between gap-3 rounded-md px-3 py-2.5 text-left transition-colors hover:bg-[var(--bg-surface-hover)]"
                        style={{
                          backgroundColor: 'var(--bg-input)',
                          border: '1px solid var(--border-hairline)',
                        }}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span
                              className="h-2 w-2 shrink-0 rounded-full"
                              style={{ backgroundColor: book.color }}
                            />
                            <span className="truncate text-xs font-medium text-[var(--text-primary)]">
                              {book.name}
                            </span>
                            {alreadyExists && (
                              <span className="font-mono-num text-[10px] text-[var(--accent-emerald)]">
                                Saved
                              </span>
                            )}
                          </div>
                          <p className="font-mono-num mt-0.5 pl-4 text-[11px] text-[var(--text-muted)]">
                            {book.lessons.length} chapters · {wordCount} words
                          </p>
                        </div>

                        <div className="flex shrink-0 items-center gap-2">
                          <span
                            className="font-mono-num rounded px-1.5 py-0.5 text-[10px] font-medium text-[var(--text-secondary)]"
                            style={{ border: '1px solid var(--border-hairline)' }}
                          >
                            {book.languageMeta.targetLanguage.toUpperCase()} ·{' '}
                            {book.languageMeta.level}
                          </span>
                          <ArrowRight className="h-3.5 w-3.5 text-[var(--text-muted)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--text-primary)]" />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Custom Book Creator */}
            <div
              className="pt-3"
              style={{ borderTop: '1px solid var(--border-hairline)' }}
            >
              {!customOpen ? (
                <button
                  type="button"
                  onClick={() => setCustomOpen(true)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Create blank custom book</span>
                </button>
              ) : (
                <form onSubmit={handleCreateCustomBook} className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-medium text-[var(--text-muted)]">
                      New Custom Book
                    </span>
                    <button
                      type="button"
                      onClick={() => setCustomOpen(false)}
                      className="text-[11px] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    >
                      Cancel
                    </button>
                  </div>
                  <input
                    type="text"
                    value={customTitle}
                    onChange={(e) => setCustomTitle(e.target.value)}
                    placeholder="e.g. German B1 Vocabulary"
                    dir="auto"
                    required
                    className="w-full rounded-md px-3 py-1.5 text-xs text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)]"
                    style={{
                      backgroundColor: 'var(--bg-input)',
                      border: '1px solid var(--border-hairline)',
                    }}
                  />
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={customLang}
                      onChange={(e) => setCustomLang(e.target.value as TargetLanguage)}
                      aria-label="Target language"
                      className="rounded-md px-2.5 py-1.5 text-xs text-[var(--text-primary)] outline-none"
                      style={{
                        backgroundColor: 'var(--bg-input)',
                        border: '1px solid var(--border-hairline)',
                      }}
                    >
                      <option value="en">English (en)</option>
                      <option value="de">German (de)</option>
                      <option value="other">Other</option>
                    </select>

                    <select
                      value={customLevel}
                      onChange={(e) => setCustomLevel(e.target.value as LanguageLevel)}
                      aria-label="Language level"
                      className="font-mono-num rounded-md px-2.5 py-1.5 text-xs text-[var(--text-primary)] outline-none"
                      style={{
                        backgroundColor: 'var(--bg-input)',
                        border: '1px solid var(--border-hairline)',
                      }}
                    >
                      {LEVELS.map((lvl) => (
                        <option key={lvl} value={lvl}>
                          {lvl}
                        </option>
                      ))}
                    </select>

                    <button
                      type="submit"
                      className="btn-primary min-h-[40px] w-full rounded-md px-3 py-1.5 text-xs font-semibold sm:ml-auto sm:w-auto"
                    >
                      Create Book
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>

          {/* Card 2: Skill & Programming Roadmaps */}
          <div
            className="flex flex-col justify-between gap-5 rounded-lg p-4 sm:gap-6 sm:p-5"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-hairline)',
            }}
          >
            <div className="space-y-4">
              <div className="flex items-center gap-2.5">
                <div
                  className="grid h-8 w-8 place-items-center rounded-md text-[var(--text-primary)]"
                  style={{
                    backgroundColor: 'var(--bg-input)',
                    border: '1px solid var(--border-hairline)',
                  }}
                >
                  <GitBranch className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                    Skill &amp; Programming Roadmaps
                  </h2>
                  <p className="text-xs text-[var(--text-muted)]">
                    Visual node graph · AI study plan builder · Dexie analytics
                  </p>
                </div>
              </div>

              <div
                className="space-y-2.5 rounded-md p-3.5 text-xs text-[var(--text-secondary)]"
                style={{
                  backgroundColor: 'var(--bg-input)',
                  border: '1px solid var(--border-hairline)',
                }}
              >
                <p className="font-medium text-[var(--text-primary)]">
                  Built for structured engineering &amp; skill mastery
                </p>
                <ul className="space-y-1.5 text-[12px] text-[var(--text-secondary)]">
                  <li>· 3-column interactive React Flow roadmap with prerequisite locking</li>
                  <li>· Generate multi-phase paths or diagnostic quizzes via BYOK AI</li>
                  <li>· Daily study planner, Pomodoro focus timer &amp; CSV/MD/PDF I/O</li>
                </ul>
              </div>
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={handleOpenRoadmapWorkspace}
                className="btn-primary flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md px-4 py-2 text-xs font-semibold"
              >
                <span>Open Roadmap Workspace</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={onOpenTemplates}
                  className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-md px-3 py-2 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] sm:py-1.5"
                  style={{
                    backgroundColor: 'var(--bg-input)',
                    border: '1px solid var(--border-hairline)',
                  }}
                >
                  <Compass className="h-3.5 w-3.5" />
                  <span>Starter Templates</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenAiImport}
                  className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-md px-3 py-2 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] sm:py-1.5"
                  style={{
                    backgroundColor: 'var(--bg-input)',
                    border: '1px solid var(--border-hairline)',
                  }}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Import from AI</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Bottom Section: Continue Recent */}
        {categories.length > 0 && (
          <section
            className="space-y-3 pt-6"
            style={{ borderTop: '1px solid var(--border-hairline)' }}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
                Continue Recent
              </h2>
              <span className="font-mono-num text-[11px] text-[var(--text-muted)]">
                {categories.length} workspace{categories.length === 1 ? '' : 's'}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {categories.slice(0, 6).map((cat) => {
                const isLang = cat.workspaceType === 'language';
                const total = cat.tasks.length;
                const done = cat.tasks.filter((t) => t.completed).length;

                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setActiveCategory(cat.id)}
                    className="group flex min-h-[48px] items-center justify-between gap-3 rounded-lg p-3.5 text-left transition-colors hover:bg-[var(--bg-surface-hover)]"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      border: '1px solid var(--border-hairline)',
                    }}
                  >
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center gap-2">
                        <span
                          className="h-2 w-2 shrink-0 rounded-full"
                          style={{ backgroundColor: cat.color }}
                        />
                        <span
                          dir="auto"
                          className="truncate text-xs font-medium text-[var(--text-primary)]"
                        >
                          {cat.name}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 pl-4 text-[10px]">
                        <span
                          className="font-mono-num inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-medium text-[var(--text-secondary)]"
                          style={{ border: '1px solid var(--border-hairline)' }}
                        >
                          {isLang ? (
                            <BookOpen className="h-2.5 w-2.5" />
                          ) : (
                            <GitBranch className="h-2.5 w-2.5" />
                          )}
                          {isLang ? 'LANGUAGE' : 'ROADMAP'}
                        </span>
                        <span className="font-mono-num text-[var(--text-muted)]">
                          {done}/{total}
                        </span>
                      </div>
                    </div>

                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--text-primary)]" />
                  </button>
                );
              })}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
