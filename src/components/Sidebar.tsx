'use client';

import {
  ArrowLeftRight,
  CalendarDays,
  CheckSquare,
  Compass,
  Download,
  Flame,
  Home,
  KeyRound,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { AiSettingsModal } from '@/components/AiSettingsModal';
import { ImportExportModal } from '@/components/ImportExportModal';
import { ReviewSessionModal } from '@/components/ReviewSessionModal';
import { AI_CONFIG_CHANGE_EVENT, hasAiKey } from '@/lib/aiConfig';
import { getDueReviewItems } from '@/lib/sm2';
import { calculateStreak, getTodayISO } from '@/lib/utils';
import { useStepifyStore } from '@/store/useStepifyStore';
import type { RoadmapCategory, ThemeMode } from '@/types/stepify';

interface SidebarProps {
  isOpen: boolean;
  onCloseMobile: () => void;
  onOpenCmdPalette: () => void;
  onOpenTemplates: () => void;
  onOpenNewCategory: () => void;
  onOpenEditCategory: (category: RoadmapCategory) => void;
}

const THEME_OPTIONS: Array<{ id: ThemeMode; label: string }> = [
  { id: 'obsidian', label: 'Obsidian' },
  { id: 'paper-light', label: 'Paper' },
  { id: 'graphite', label: 'Graphite' },
];

export function Sidebar({
  isOpen,
  onCloseMobile,
  onOpenCmdPalette,
  onOpenTemplates,
  onOpenNewCategory,
  onOpenEditCategory,
}: SidebarProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [aiSettingsOpen, setAiSettingsOpen] = useState(false);
  const [importExportOpen, setImportExportOpen] = useState(false);
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [aiConfigured, setAiConfigured] = useState(false);

  useEffect(() => {
    const syncKey = () => setAiConfigured(hasAiKey());
    syncKey();
    window.addEventListener(AI_CONFIG_CHANGE_EVENT, syncKey);
    return () => window.removeEventListener(AI_CONFIG_CHANGE_EVENT, syncKey);
  }, []);

  const categories = useStepifyStore((s) => s.categories);
  const activeCategoryId = useStepifyStore((s) => s.activeCategoryId);
  const isPlannerView = useStepifyStore((s) => s.isPlannerView);
  const theme = useStepifyStore((s) => s.theme);
  const activityLog = useStepifyStore((s) => s.activityLog);
  const viewMode = useStepifyStore((s) => s.viewMode);

  const setActiveCategory = useStepifyStore((s) => s.setActiveCategory);
  const setPlannerView = useStepifyStore((s) => s.setPlannerView);
  const setShowLauncher = useStepifyStore((s) => s.setShowLauncher);
  const deleteCategory = useStepifyStore((s) => s.deleteCategory);
  const setTheme = useStepifyStore((s) => s.setTheme);
  const markReviewed = useStepifyStore((s) => s.markReviewed);
  const setSelectedNodeId = useStepifyStore((s) => s.setSelectedNodeId);
  const replaceAllData = useStepifyStore((s) => s.replaceAllData);
  const pushToast = useStepifyStore((s) => s.pushToast);

  const streak = calculateStreak(activityLog);
  const dueReviews = getDueReviewItems(categories);

  const handleExportJson = () => {
    const state = useStepifyStore.getState();
    const payload = {
      app: 'Stepify',
      schemaVersion: 3,
      exportedAt: new Date().toISOString(),
      data: {
        categories: state.categories,
        activeCategoryId: state.activeCategoryId,
        viewMode: state.viewMode,
        theme: state.theme,
        activityLog: state.activityLog,
        dailyGoalMinutes: state.dailyGoalMinutes,
        plannedTasksByDate: state.plannedTasksByDate,
      },
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `stepify-backup-${getTodayISO()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    pushToast({ message: 'Backup exported', type: 'success' });
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      const candidate = parsed?.data ? parsed.data : parsed;
      if (!candidate || !Array.isArray(candidate.categories)) {
        throw new Error('Invalid Stepify JSON backup.');
      }
      replaceAllData(candidate);
      pushToast({
        message: `Imported ${candidate.categories.length} roadmap(s)`,
        type: 'success',
      });
    } catch (err) {
      pushToast({
        message: err instanceof Error ? err.message : 'Failed to import JSON',
        type: 'error',
      });
    }
  };

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/60 md:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-[256px] shrink-0 flex-col transition-transform duration-200 md:static md:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        style={{
          backgroundColor: 'var(--bg-sidebar)',
          borderRight: '1px solid var(--border-hairline)',
        }}
        aria-label="Roadmaps Sidebar"
      >
        {/* Brand Header */}
        <div
          className="flex h-13 items-center justify-between px-4"
          style={{ borderBottom: '1px solid var(--border-hairline)' }}
        >
          <div className="flex items-center gap-2.5">
            <div className="btn-primary grid h-6 w-6 place-items-center rounded-md">
              <CheckSquare className="h-3.5 w-3.5" />
            </div>
            <span className="text-[14px] font-semibold tracking-tight text-[var(--text-primary)]">
              Stepify
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <span
              className="font-mono-num inline-flex items-center gap-1 text-[11px] text-[var(--text-muted)]"
              title="Current daily learning streak"
            >
              <Flame className="h-3 w-3 text-amber-500" />
              {streak}d
            </span>

            <button
              type="button"
              onClick={onCloseMobile}
              className="rounded-md p-1 text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] md:hidden"
              aria-label="Close menu"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Command Palette Trigger */}
        <div className="px-3 pt-3 pb-1">
          <button
            type="button"
            onClick={onOpenCmdPalette}
            className="flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-xs transition-colors hover:border-[var(--border-subtle)]"
            style={{
              backgroundColor: 'var(--bg-input)',
              border: '1px solid var(--border-hairline)',
              color: 'var(--text-muted)',
            }}
          >
            <span className="flex items-center gap-2">
              <Search className="h-3.5 w-3.5" />
              <span>Quick Jump</span>
            </span>
            <kbd className="font-mono-num text-[10px] text-[var(--text-muted)]">
              ⌘K
            </kbd>
          </button>
        </div>

        {/* Launcher & Daily Planner Navigation */}
        <div className="space-y-0.5 px-2 pt-2">
          <button
            type="button"
            onClick={() => {
              setShowLauncher(true);
              onCloseMobile();
            }}
            className="flex w-full items-center gap-2.5 rounded-md px-2.5 py-1.5 text-[13px] text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
          >
            <Home className="h-3.5 w-3.5 shrink-0" />
            <span>Home / Switch Mode</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setPlannerView(true);
              onCloseMobile();
            }}
            className="flex w-full items-center gap-2.5 rounded-md px-2.5 py-1.5 text-[13px] transition-colors hover:bg-[var(--bg-surface-hover)]"
            style={{
              backgroundColor: isPlannerView ? 'var(--bg-surface-hover)' : undefined,
              color: isPlannerView ? 'var(--text-primary)' : 'var(--text-secondary)',
              fontWeight: isPlannerView ? 500 : 400,
            }}
            aria-current={isPlannerView ? 'page' : undefined}
          >
            <CalendarDays className="h-3.5 w-3.5 shrink-0" />
            <span>Daily Planner</span>
          </button>
        </div>

        {/* Roadmaps Header */}
        <div className="flex items-center justify-between px-4 pt-3.5 pb-1.5">
          <span className="text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
            Roadmaps
          </span>
          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onClick={() => {
                onOpenTemplates();
                onCloseMobile();
              }}
              className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-[11px] font-medium text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
              title="Explore starter roadmaps"
            >
              <Compass className="h-3 w-3" />
              <span>Templates</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onOpenNewCategory();
                onCloseMobile();
              }}
              className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-[11px] font-medium text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
              title="Create new roadmap"
            >
              <Plus className="h-3 w-3" />
              <span>New</span>
            </button>
          </div>
        </div>

        {/* Borderless Minimal Roadmap Rows */}
        <nav className="flex-1 space-y-0.5 overflow-y-auto px-2 py-1" aria-label="Roadmaps">
          {categories.length === 0 ? (
            <p className="px-3 py-6 text-center text-xs text-[var(--text-muted)]">
              No roadmaps yet.
            </p>
          ) : (
            categories.map((cat) => {
              const total = cat.tasks.length;
              const done = cat.tasks.filter((t) => t.completed).length;
              const isActive = !isPlannerView && cat.id === activeCategoryId;
              const isAllDone = total > 0 && done === total;

              return (
                <div
                  key={cat.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => {
                    setActiveCategory(cat.id);
                    onCloseMobile();
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setActiveCategory(cat.id);
                      onCloseMobile();
                    }
                  }}
                  className="group flex cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-1.5 text-[13px] transition-colors hover:bg-[var(--bg-surface-hover)]"
                  style={{
                    backgroundColor: isActive ? 'var(--bg-surface-hover)' : undefined,
                    color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                  }}
                >
                  <span
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{ backgroundColor: cat.color }}
                  />
                  <span
                    className={`flex-1 truncate ${isActive ? 'font-medium' : 'font-normal'}`}
                    dir="auto"
                  >
                    {cat.name}
                  </span>
                  {cat.workspaceType === 'language' && (
                    <span
                      className="font-mono-num shrink-0 rounded px-1 py-0.5 text-[9px] font-medium uppercase text-[var(--text-muted)]"
                      style={{ border: '1px solid var(--border-hairline)' }}
                    >
                      {cat.languageMeta?.targetLanguage || 'lang'}
                    </span>
                  )}
                  <span
                    className="font-mono-num shrink-0 text-[11px]"
                    style={{
                      color: isAllDone ? 'var(--accent-emerald)' : 'var(--text-muted)',
                    }}
                  >
                    {done}/{total}
                  </span>

                  <div className="flex items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenEditCategory(cat);
                      }}
                      className="rounded p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                      aria-label={`Rename ${cat.name}`}
                    >
                      <Pencil className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteCategory(cat.id);
                      }}
                      className="rounded p-1 text-[var(--text-muted)] hover:text-red-400"
                      aria-label={`Delete ${cat.name}`}
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              );
            })
          )}

          {/* Due for Review Queue (SM-2) */}
          {dueReviews.length > 0 && (
            <div className="mt-4 pt-3" style={{ borderTop: '1px solid var(--border-hairline)' }}>
              <div className="mb-2 flex items-center justify-between px-2">
                <span className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                  <RotateCcw className="h-3 w-3" />
                  Due for Review
                </span>
                <span className="font-mono-num text-[11px] text-[var(--text-muted)]">
                  {dueReviews.length}
                </span>
              </div>

              <button
                type="button"
                onClick={() => {
                  setReviewModalOpen(true);
                  onCloseMobile();
                }}
                className="btn-primary mb-2 flex w-full items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-semibold"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Start Review ({dueReviews.length})</span>
              </button>

              <div className="space-y-0.5">
                {dueReviews.slice(0, 4).map(({ roadmapId, task }) => (
                  <div
                    key={task.id}
                    className="flex items-center justify-between gap-2 rounded-md px-2 py-1 text-xs hover:bg-[var(--bg-surface-hover)]"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setActiveCategory(roadmapId);
                        if (viewMode === 'roadmap') {
                          setSelectedNodeId(task.id);
                        }
                        onCloseMobile();
                      }}
                      className="min-w-0 flex-1 truncate text-left text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                      dir="auto"
                    >
                      {task.title}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        markReviewed(roadmapId, task.id);
                        pushToast({ message: 'Reviewed! Next review scheduled.', type: 'success' });
                      }}
                      className="shrink-0 text-[11px] font-medium text-[var(--accent-emerald)] hover:underline"
                    >
                      Done
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </nav>

        {/* Theme Switcher, AI Settings & Backup Footer */}
        <div
          className="space-y-2.5 p-3"
          style={{ borderTop: '1px solid var(--border-hairline)' }}
        >
          <button
            type="button"
            onClick={() => {
              setImportExportOpen(true);
              onCloseMobile();
            }}
            className="flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors hover:border-[var(--border-subtle)]"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-hairline)',
              color: 'var(--text-secondary)',
            }}
          >
            <span className="flex items-center gap-2">
              <ArrowLeftRight className="h-3.5 w-3.5" />
              <span>Import / Export</span>
            </span>
            <span className="font-mono-num text-[10px] text-[var(--text-muted)]">
              MD · CSV · PDF
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setAiSettingsOpen(true);
              onCloseMobile();
            }}
            className="flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors hover:border-[var(--border-subtle)]"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-hairline)',
              color: 'var(--text-secondary)',
            }}
          >
            <span className="flex items-center gap-2">
              <KeyRound className="h-3.5 w-3.5" />
              <span>AI Settings</span>
            </span>
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{
                backgroundColor: aiConfigured
                  ? 'var(--accent-emerald)'
                  : 'var(--text-muted)',
              }}
              title={aiConfigured ? 'API key configured' : 'No local API key configured'}
            />
          </button>

          <div
            className="grid grid-cols-3 gap-0.5 rounded-md p-0.5"
            style={{
              backgroundColor: 'var(--bg-input)',
              border: '1px solid var(--border-hairline)',
            }}
            role="group"
            aria-label="Theme switcher"
          >
            {THEME_OPTIONS.map((opt) => {
              const active = theme === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setTheme(opt.id)}
                  className="rounded-[5px] py-1 text-[11px] font-medium transition-colors"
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

          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={handleExportJson}
              className="flex items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-medium transition-colors hover:border-[var(--border-subtle)]"
              style={{
                backgroundColor: 'var(--bg-surface)',
                border: '1px solid var(--border-hairline)',
                color: 'var(--text-secondary)',
              }}
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export</span>
            </button>
            <button
              type="button"
              onClick={() => {
                if (fileInputRef.current) {
                  fileInputRef.current.value = '';
                  fileInputRef.current.click();
                }
              }}
              className="flex items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-medium transition-colors hover:border-[var(--border-subtle)]"
              style={{
                backgroundColor: 'var(--bg-surface)',
                border: '1px solid var(--border-hairline)',
                color: 'var(--text-secondary)',
              }}
            >
              <Upload className="h-3.5 w-3.5" />
              <span>Import</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleImportFile}
              className="hidden"
            />
          </div>
        </div>
      </aside>

      <ImportExportModal
        isOpen={importExportOpen}
        onClose={() => setImportExportOpen(false)}
      />

      <AiSettingsModal
        isOpen={aiSettingsOpen}
        onClose={() => setAiSettingsOpen(false)}
      />

      <ReviewSessionModal
        isOpen={reviewModalOpen}
        dueItems={dueReviews}
        onClose={() => setReviewModalOpen(false)}
      />
    </>
  );
}
