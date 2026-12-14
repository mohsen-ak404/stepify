'use client';

import confetti from 'canvas-confetti';
import {
  ArrowLeftRight,
  BarChart3,
  CalendarDays,
  Check,
  ChevronRight,
  Copy,
  GitBranch,
  Languages,
  ListTodo,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Pencil,
  Redo2,
  Share2,
  Sparkles,
  Undo2,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useStore } from 'zustand';
import { AiImportModal } from '@/components/AiImportModal';
import { AnalyticsDashboard } from '@/components/AnalyticsDashboard';
import { CategoryModal } from '@/components/CategoryModal';
import { CommandPalette } from '@/components/CommandPalette';
import { DailyPlannerView } from '@/components/DailyPlannerView';
import { FocusWidget } from '@/components/FocusWidget';
import { LanguageStudioView } from '@/components/LanguageStudioView';
import { ListView } from '@/components/ListView';
import { NodeDrawer } from '@/components/NodeDrawer';
import { RoadmapCanvas } from '@/components/RoadmapCanvas';
import { Sidebar } from '@/components/Sidebar';
import { TemplatesModal } from '@/components/TemplatesModal';
import { ToastContainer } from '@/components/ToastContainer';
import { WorkspaceLauncher } from '@/components/WorkspaceLauncher';
import {
  decodeRoadmapFromShareHash,
  encodeRoadmapToShareHash,
  exportRoadmapToMarkdown,
} from '@/lib/share';
import { useStepifyStore } from '@/store/useStepifyStore';
import type { RoadmapCategory, ViewMode } from '@/types/stepify';

export function StepifyApp() {
  const [mounted, setMounted] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [templatesModalOpen, setTemplatesModalOpen] = useState(false);
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<RoadmapCategory | null>(null);
  const [cmdOpen, setCmdOpen] = useState(false);

  const [pendingShare, setPendingShare] = useState<Awaited<
    ReturnType<typeof decodeRoadmapFromShareHash>
  > | null>(null);

  const hasHydrated = useStepifyStore((s) => s.hasHydrated);
  const categories = useStepifyStore((s) => s.categories);
  const activeCategoryId = useStepifyStore((s) => s.activeCategoryId);
  const globalViewMode = useStepifyStore((s) => s.viewMode);
  const isPlannerView = useStepifyStore((s) => s.isPlannerView);
  const showLauncher = useStepifyStore((s) => s.showLauncher);
  const sidebarCollapsed = useStepifyStore((s) => Boolean(s.sidebarCollapsed));
  const theme = useStepifyStore((s) => s.theme);

  const setViewMode = useStepifyStore((s) => s.setViewMode);
  const setPlannerView = useStepifyStore((s) => s.setPlannerView);
  const setShowLauncher = useStepifyStore((s) => s.setShowLauncher);
  const toggleSidebar = useStepifyStore((s) => s.toggleSidebar);
  const importSharedRoadmap = useStepifyStore((s) => s.importSharedRoadmap);
  const pushToast = useStepifyStore((s) => s.pushToast);

  const canUndo = useStore(useStepifyStore.temporal, (s) => s.pastStates.length > 0);
  const canRedo = useStore(useStepifyStore.temporal, (s) => s.futureStates.length > 0);
  const undo = useStore(useStepifyStore.temporal, (s) => s.undo);
  const redo = useStore(useStepifyStore.temporal, (s) => s.redo);

  const activeCategory = categories.find((c) => c.id === activeCategoryId) || null;
  const isLanguageBook = activeCategory?.workspaceType === 'language';
  const currentView: ViewMode = activeCategory?.viewMode || globalViewMode || 'roadmap';

  const prevCompletionRef = useRef<{ catId: string | null; isComplete: boolean }>({
    catId: null,
    isComplete: false,
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme, mounted]);

  useEffect(() => {
    if (!mounted || !hasHydrated) return;
    const checkHash = async () => {
      if (window.location.hash.startsWith('#import=')) {
        const decoded = await decodeRoadmapFromShareHash(window.location.hash);
        if (decoded) {
          setPendingShare(decoded);
          setShowLauncher(false);
        }
      }
    };
    void checkHash();
  }, [mounted, hasHydrated, setShowLauncher]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((prev) => !prev);
        return;
      }

      if (!(e.ctrlKey || e.metaKey) || e.altKey) return;

      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      const key = e.key.toLowerCase();
      if (key === 'b' && !e.shiftKey) {
        if (!useStepifyStore.getState().showLauncher) {
          e.preventDefault();
          useStepifyStore.getState().toggleSidebar();
        }
        return;
      }
      if (key === 'z') {
        e.preventDefault();
        const temporal = useStepifyStore.temporal.getState();
        if (e.shiftKey) {
          if (temporal.futureStates.length > 0) temporal.redo();
        } else {
          if (temporal.pastStates.length > 0) temporal.undo();
        }
      } else if (key === 'y' && !e.shiftKey) {
        e.preventDefault();
        const temporal = useStepifyStore.temporal.getState();
        if (temporal.futureStates.length > 0) temporal.redo();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const totalTasks = activeCategory?.tasks.length || 0;
  const completedTasks = activeCategory?.tasks.filter((t) => t.completed).length || 0;
  const isAllComplete = totalTasks > 0 && completedTasks === totalTasks;

  useEffect(() => {
    if (!mounted || !hasHydrated || !activeCategory) return;
    const prev = prevCompletionRef.current;
    if (prev.catId === activeCategory.id && !prev.isComplete && isAllComplete) {
      confetti({
        particleCount: 65,
        spread: 65,
        origin: { y: 0.65 },
        colors: ['#10B981', '#EDEDED', '#F59E0B'],
      });
      pushToast({
        message: `Roadmap "${activeCategory.name}" 100% completed!`,
        type: 'success',
      });
    }
    prevCompletionRef.current = { catId: activeCategory.id, isComplete: isAllComplete };
  }, [activeCategory, isAllComplete, mounted, hasHydrated, pushToast]);

  const handleCopyMarkdown = async () => {
    if (!activeCategory) return;
    const md = exportRoadmapToMarkdown(activeCategory);
    try {
      await navigator.clipboard.writeText(md);
      pushToast({ message: 'Copied Markdown checklist', type: 'success' });
    } catch {
      pushToast({ message: 'Unable to copy to clipboard', type: 'error' });
    }
  };

  const handleCopyShareLink = async () => {
    if (!activeCategory) return;
    try {
      const hash = await encodeRoadmapToShareHash(activeCategory);
      const url = `${window.location.origin}${window.location.pathname}${hash}`;
      await navigator.clipboard.writeText(url);
      pushToast({ message: 'Shareable roadmap link copied', type: 'success' });
    } catch {
      pushToast({ message: 'Could not generate share link', type: 'error' });
    }
  };

  const clearUrlHash = () => {
    if (window.location.hash) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  };

  if (!mounted || !hasHydrated) {
    return (
      <div
        className="flex h-screen w-full items-center justify-center"
        style={{ backgroundColor: 'var(--bg-canvas)' }}
      >
        <div className="flex items-center gap-2.5 text-xs font-medium text-[var(--text-muted)]">
          <div className="h-4 w-4 animate-spin rounded-full border-2 border-[var(--text-primary)] border-t-transparent" />
          <span>Loading Stepify...</span>
        </div>
      </div>
    );
  }

  const pct = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  return (
    <>
      {showLauncher ? (
        <WorkspaceLauncher
          onOpenTemplates={() => setTemplatesModalOpen(true)}
          onOpenAiImport={() => setAiModalOpen(true)}
        />
      ) : (
        <div
          className="relative flex h-screen w-full overflow-hidden"
          style={{ backgroundColor: 'var(--bg-canvas)' }}
        >
      <Sidebar
        isOpen={sidebarOpen}
        onCloseMobile={() => setSidebarOpen(false)}
        onOpenCmdPalette={() => setCmdOpen(true)}
        onOpenTemplates={() => setTemplatesModalOpen(true)}
        onOpenNewCategory={() => {
          setEditingCategory(null);
          setCategoryModalOpen(true);
        }}
        onOpenEditCategory={(cat) => {
          setEditingCategory(cat);
          setCategoryModalOpen(true);
        }}
      />

      {/* Main Content — Flush Edge-to-Edge Architecture */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar — Contextual & Mobile Clean Single Row */}
        <header
          className="flex h-14 shrink-0 items-center justify-between gap-2 px-3 sm:px-5"
          style={{
            borderBottom: '1px solid var(--border-hairline)',
            backgroundColor: 'var(--bg-canvas)',
          }}
        >
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="grid h-9 w-9 shrink-0 place-items-center rounded-md text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] lg:hidden"
              aria-label="Open navigation menu"
            >
              <Menu className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={toggleSidebar}
              className="hidden h-8 w-8 shrink-0 place-items-center rounded-md text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] lg:grid"
              title={
                sidebarCollapsed ? 'Expand sidebar (Ctrl+B)' : 'Collapse sidebar (Ctrl+B)'
              }
              aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              aria-expanded={!sidebarCollapsed}
            >
              {sidebarCollapsed ? (
                <PanelLeftOpen className="h-4 w-4" />
              ) : (
                <PanelLeftClose className="h-4 w-4" />
              )}
            </button>

            <div className="flex min-w-0 items-center gap-1.5 text-xs">
              <span className="hidden text-[var(--text-muted)] md:inline">Stepify</span>
              <ChevronRight className="hidden h-3.5 w-3.5 shrink-0 text-[var(--text-muted)] md:inline" />
              <span className="truncate font-medium text-[var(--text-primary)]" dir="auto">
                {isPlannerView ? 'Daily Planner' : activeCategory?.name || 'Workspace'}
              </span>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {/* Segmented Workspace & Planner Switcher */}
            <div
              className="inline-flex items-center rounded-lg p-0.5"
              style={{
                backgroundColor: 'var(--bg-sidebar)',
                border: '1px solid var(--border-hairline)',
              }}
              role="group"
              aria-label="Workspace View Switcher"
            >
              {(
                isLanguageBook
                  ? ([
                      { id: 'roadmap', label: 'Studio', Icon: Languages },
                      { id: 'analytics', label: 'Analytics', Icon: BarChart3 },
                      { id: 'planner', label: 'Planner', Icon: CalendarDays },
                    ] as const)
                  : ([
                      { id: 'roadmap', label: 'Roadmap', Icon: GitBranch },
                      { id: 'list', label: 'List', Icon: ListTodo },
                      { id: 'analytics', label: 'Analytics', Icon: BarChart3 },
                      { id: 'planner', label: 'Planner', Icon: CalendarDays },
                    ] as const)
              ).map(({ id, label, Icon }) => {
                const active =
                  id === 'planner'
                    ? isPlannerView
                    : isLanguageBook && id === 'roadmap'
                      ? !isPlannerView && currentView !== 'analytics'
                      : !isPlannerView && currentView === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      if (id === 'planner') {
                        setPlannerView(true);
                      } else {
                        setViewMode(id);
                      }
                    }}
                    className="inline-flex min-h-[30px] items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium transition-colors sm:px-2.5"
                    style={{
                      backgroundColor: active ? 'var(--bg-surface-hover)' : 'transparent',
                      color: active ? 'var(--text-primary)' : 'var(--text-muted)',
                    }}
                    aria-pressed={active}
                    title={
                      id === 'planner'
                        ? 'Daily Planner'
                        : isLanguageBook && id === 'roadmap'
                          ? 'Language Studio'
                          : `${label} View`
                    }
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span className="hidden md:inline">{label}</span>
                  </button>
                );
              })}
            </div>

            {isLanguageBook ? (
              <button
                type="button"
                onClick={() => setShowLauncher(true)}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  border: '1px solid var(--border-hairline)',
                }}
                title="Switch Workspace Mode"
                aria-label="Switch Mode"
              >
                <ArrowLeftRight className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Switch Mode</span>
              </button>
            ) : !isPlannerView ? (
              <>
                {/* Undo / Redo Controls (Skill Roadmap Canvas / List only) */}
                <div
                  className="hidden items-center rounded-lg p-0.5 sm:inline-flex"
                  style={{
                    backgroundColor: 'var(--bg-sidebar)',
                    border: '1px solid var(--border-hairline)',
                  }}
                >
                  <button
                    type="button"
                    disabled={!canUndo}
                    onClick={() => undo()}
                    className="rounded-md p-1.5 text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] disabled:opacity-30 disabled:hover:bg-transparent"
                    title="Undo (Ctrl+Z)"
                    aria-label="Undo"
                  >
                    <Undo2 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={!canRedo}
                    onClick={() => redo()}
                    className="rounded-md p-1.5 text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] disabled:opacity-30 disabled:hover:bg-transparent"
                    title="Redo (Ctrl+Shift+Z)"
                    aria-label="Redo"
                  >
                    <Redo2 className="h-3.5 w-3.5" />
                  </button>
                </div>

                {activeCategory && (
                  <>
                    <button
                      type="button"
                      onClick={handleCopyMarkdown}
                      className="hidden rounded-md p-1.5 text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] lg:inline-flex"
                      style={{ border: '1px solid var(--border-hairline)' }}
                      title="Copy roadmap as Markdown checklist"
                      aria-label="Copy as Markdown"
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={handleCopyShareLink}
                      className="hidden rounded-md p-1.5 text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] sm:inline-flex"
                      style={{ border: '1px solid var(--border-hairline)' }}
                      title="Copy shareable roadmap link"
                      aria-label="Share roadmap link"
                    >
                      <Share2 className="h-3.5 w-3.5" />
                    </button>
                  </>
                )}

                <button
                  type="button"
                  onClick={() => setAiModalOpen(true)}
                  className="btn-primary inline-flex min-h-[34px] items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold sm:px-3"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Import from AI</span>
                  <span className="sm:hidden">AI</span>
                </button>
              </>
            ) : null}
          </div>
        </header>

        {/* Shared URL Import Banner */}
        {pendingShare && (
          <div
            className="flex flex-wrap items-center justify-between gap-3 px-5 py-2.5"
            style={{
              backgroundColor: 'var(--bg-sidebar)',
              borderBottom: '1px solid var(--border-hairline)',
            }}
          >
            <p className="text-xs font-medium text-[var(--text-primary)]" dir="auto">
              Shared Roadmap: <span className="font-semibold">&ldquo;{pendingShare.name}&rdquo;</span>{' '}
              <span className="font-mono-num text-[var(--text-muted)]">
                ({pendingShare.tasks.length} steps)
              </span>
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setPendingShare(null);
                  clearUrlHash();
                }}
                className="rounded-md px-2.5 py-1 text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                Dismiss
              </button>
              <button
                type="button"
                onClick={() => {
                  importSharedRoadmap(pendingShare);
                  pushToast({
                    message: `Imported shared roadmap "${pendingShare.name}"`,
                    type: 'success',
                  });
                  setPendingShare(null);
                  clearUrlHash();
                }}
                className="btn-primary inline-flex items-center gap-1 rounded-md px-3 py-1 text-xs font-semibold"
              >
                <Check className="h-3.5 w-3.5" />
                Import
              </button>
            </div>
          </div>
        )}

        {/* Active Roadmap Flush Sub-Header Strip */}
        {activeCategory && !isPlannerView && !isLanguageBook && (
          <div
            className="relative flex shrink-0 items-center justify-between gap-4 px-4 py-3 sm:px-5"
            style={{
              backgroundColor: 'var(--bg-canvas)',
              borderBottom: '1px solid var(--border-hairline)',
            }}
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: activeCategory.color }}
              />
              <h1
                dir="auto"
                className="truncate text-[15px] font-semibold tracking-tight text-[var(--text-primary)] sm:text-base"
              >
                {activeCategory.name}
              </h1>
              <button
                type="button"
                onClick={() => {
                  setEditingCategory(activeCategory);
                  setCategoryModalOpen(true);
                }}
                className="rounded p-1 text-[var(--text-muted)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
                aria-label="Edit roadmap name and color"
              >
                <Pencil className="h-3 w-3" />
              </button>
            </div>

            <div className="flex shrink-0 items-center gap-3">
              {isAllComplete && (
                <span className="font-mono-num text-[11px] font-medium uppercase tracking-wider text-[var(--accent-emerald)]">
                  Completed
                </span>
              )}
              <span className="font-mono-num text-xs text-[var(--text-muted)]">
                {completedTasks}/{totalTasks}
              </span>
              <span
                className="font-mono-num text-xs font-semibold"
                style={{
                  color: isAllComplete ? 'var(--accent-emerald)' : 'var(--text-primary)',
                }}
              >
                {pct}%
              </span>
            </div>

            {/* Razor-thin flush progress indicator along bottom border */}
            <div
              className="pointer-events-none absolute bottom-0 left-0 right-0 h-[2px] bg-transparent"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={pct}
            >
              <div
                className="h-full transition-all duration-300"
                style={{
                  width: `${pct}%`,
                  backgroundColor: isAllComplete
                    ? 'var(--accent-emerald)'
                    : 'var(--text-primary)',
                }}
              />
            </div>
          </div>
        )}

        {/* Workspace Area */}
        {isPlannerView ? (
          <main className="flex-1 overflow-y-auto px-4 py-6 pb-24 sm:px-6">
            <div className="mx-auto max-w-5xl">
              <DailyPlannerView />
            </div>
          </main>
        ) : !activeCategory ? (
          <main className="flex flex-1 items-center justify-center p-6">
            <div className="flex max-w-sm flex-col items-center gap-3 text-center">
              <Sparkles className="h-6 w-6 text-[var(--text-muted)]" />
              <h1 className="text-base font-semibold text-[var(--text-primary)]">
                Create your first roadmap
              </h1>
              <p className="text-xs text-[var(--text-secondary)]">
                Start from scratch, paste a study plan from Gemini/ChatGPT, or pick a template.
              </p>
              <div className="mt-2 flex flex-wrap justify-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setEditingCategory(null);
                    setCategoryModalOpen(true);
                  }}
                  className="btn-primary rounded-md px-3.5 py-1.5 text-xs font-semibold"
                >
                  New Roadmap
                </button>
                <button
                  type="button"
                  onClick={() => setTemplatesModalOpen(true)}
                  className="rounded-md px-3.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:border-[var(--border-subtle)] hover:text-[var(--text-primary)]"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    border: '1px solid var(--border-hairline)',
                  }}
                >
                  Browse Templates
                </button>
              </div>
            </div>
          </main>
        ) : isLanguageBook && currentView !== 'analytics' ? (
          <LanguageStudioView book={activeCategory} />
        ) : currentView === 'roadmap' ? (
          /* Full-Bleed Edge-to-Edge Roadmap Canvas */
          <main className="relative min-h-0 flex-1">
            <RoadmapCanvas
              category={activeCategory}
              onOpenAiImport={() => setAiModalOpen(true)}
            />
            <NodeDrawer category={activeCategory} />
          </main>
        ) : (
          <main className="flex-1 overflow-y-auto px-4 py-6 pb-24 sm:px-6">
            <div className="mx-auto max-w-5xl">
              {currentView === 'list' && (
                <ListView
                  category={activeCategory}
                  onOpenAiImport={() => setAiModalOpen(true)}
                />
              )}
              {currentView === 'analytics' && (
                <AnalyticsDashboard category={activeCategory} />
              )}
            </div>
          </main>
        )}
      </div>
        </div>
      )}

      {/* Global Widgets & Modals */}
      <FocusWidget />

      <AiImportModal isOpen={aiModalOpen} onClose={() => setAiModalOpen(false)} />

      <TemplatesModal
        isOpen={templatesModalOpen}
        onClose={() => setTemplatesModalOpen(false)}
      />

      <CategoryModal
        isOpen={categoryModalOpen}
        editingCategory={editingCategory}
        onClose={() => setCategoryModalOpen(false)}
      />

      <CommandPalette
        isOpen={cmdOpen}
        onClose={() => setCmdOpen(false)}
        onOpenAiImport={() => setAiModalOpen(true)}
        onOpenTemplates={() => setTemplatesModalOpen(true)}
        onOpenNewCategory={() => {
          setEditingCategory(null);
          setCategoryModalOpen(true);
        }}
      />

      <ToastContainer />
    </>
  );
}
