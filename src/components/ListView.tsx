'use client';

import {
  Check,
  ChevronDown,
  ExternalLink,
  FileText,
  GripVertical,
  Pencil,
  Play,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { groupTasksByPhase } from '@/lib/roadmapLayout';
import { formatDomain, normalizeUrl } from '@/lib/utils';
import { useStepifyStore } from '@/store/useStepifyStore';
import type { Difficulty, ReviewInterval, RoadmapCategory, TaskItem } from '@/types/stepify';

interface ListViewProps {
  category: RoadmapCategory;
  onOpenAiImport: () => void;
}

const DIFF_LABEL: Record<Difficulty, string> = {
  easy: 'Easy',
  medium: 'Medium',
  hard: 'Hard',
};

export function ListView({ category, onOpenAiImport }: ListViewProps) {
  const [quickTitle, setQuickTitle] = useState('');
  const [quickDiff, setQuickDiff] = useState<Difficulty>('medium');
  const [quickMins, setQuickMins] = useState<number>(30);

  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'completed'>('all');
  const [diffFilter, setDiffFilter] = useState<'all' | Difficulty>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState('');
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragTarget, setDragTarget] = useState<{ id: string; after: boolean } | null>(null);

  const focusTaskId = useStepifyStore((s) => s.focus.taskId);
  const addTask = useStepifyStore((s) => s.addTask);
  const toggleTask = useStepifyStore((s) => s.toggleTask);
  const updateTask = useStepifyStore((s) => s.updateTask);
  const deleteTask = useStepifyStore((s) => s.deleteTask);
  const reorderTasks = useStepifyStore((s) => s.reorderTasks);
  const togglePhaseCollapse = useStepifyStore((s) => s.togglePhaseCollapse);
  const startFocusForTask = useStepifyStore((s) => s.startFocusForTask);
  const scheduleReview = useStepifyStore((s) => s.scheduleReview);

  const total = category.tasks.length;
  const completedCount = category.tasks.filter((t) => t.completed).length;
  const activeCount = total - completedCount;

  const q = searchQuery.trim().toLowerCase();
  const visibleTasks = category.tasks.filter((task) => {
    if (statusFilter === 'active' && task.completed) return false;
    if (statusFilter === 'completed' && !task.completed) return false;
    if (diffFilter !== 'all' && task.difficulty !== diffFilter) return false;
    if (q) {
      const hay = `${task.title} ${task.phase} ${task.note} ${task.url}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const hasPhases = category.tasks.some((t) => Boolean(t.phase?.trim()));
  const buckets = hasPhases
    ? groupTasksByPhase(visibleTasks)
    : [{ phaseName: 'Tasks', tasks: visibleTasks }];

  const handleQuickAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTitle.trim()) return;
    addTask(category.id, quickTitle, {
      difficulty: quickDiff,
      estimatedMinutes: quickMins,
    });
    setQuickTitle('');
  };

  const toggleExpanded = (taskId: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(taskId)) next.delete(taskId);
      else next.add(taskId);
      return next;
    });
  };

  const startEdit = (task: TaskItem) => {
    setEditingId(task.id);
    setEditDraft(task.title);
  };

  const commitEdit = (task: TaskItem) => {
    const trimmed = editDraft.trim();
    if (trimmed && trimmed !== task.title) {
      updateTask(category.id, task.id, { title: trimmed });
    }
    setEditingId(null);
  };

  return (
    <div className="space-y-5">
      {/* Quick Add Bar */}
      <form onSubmit={handleQuickAdd} className="w-full">
        <div
          className="flex flex-wrap items-center gap-2 rounded-lg px-3 py-2 transition-colors focus-within:border-[var(--border-subtle)]"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-hairline)',
          }}
        >
          <Plus className="h-4 w-4 shrink-0 text-[var(--text-muted)]" />
          <input
            type="text"
            dir="auto"
            value={quickTitle}
            onChange={(e) => setQuickTitle(e.target.value)}
            placeholder="Add a learning step or task... (Press Enter)"
            className="min-w-[180px] flex-1 bg-transparent py-1 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
            maxLength={240}
          />

          <div className="flex items-center gap-1.5">
            <select
              aria-label="Task difficulty"
              value={quickDiff}
              onChange={(e) => setQuickDiff(e.target.value as Difficulty)}
              className="rounded-md px-2 py-1 text-xs font-medium focus:outline-none"
              style={{
                backgroundColor: 'var(--bg-input)',
                border: '1px solid var(--border-hairline)',
                color: 'var(--text-secondary)',
              }}
            >
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>

            <select
              aria-label="Estimated duration"
              value={quickMins}
              onChange={(e) => setQuickMins(Number(e.target.value))}
              className="font-mono-num rounded-md px-2 py-1 text-xs font-medium focus:outline-none"
              style={{
                backgroundColor: 'var(--bg-input)',
                border: '1px solid var(--border-hairline)',
                color: 'var(--text-secondary)',
              }}
            >
              <option value={15}>15m</option>
              <option value={30}>30m</option>
              <option value={45}>45m</option>
              <option value={60}>60m</option>
              <option value={90}>90m</option>
            </select>

            <button
              type="submit"
              className="btn-primary inline-flex items-center gap-1 rounded-md px-3 py-1 text-xs font-semibold"
            >
              <span>Add</span>
            </button>
          </div>
        </div>
      </form>

      {/* Filter & Search Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div
            className="inline-flex items-center gap-0.5 rounded-lg p-0.5"
            style={{
              backgroundColor: 'var(--bg-sidebar)',
              border: '1px solid var(--border-hairline)',
            }}
            role="tablist"
            aria-label="Filter by completion status"
          >
            {(
              [
                { id: 'all', label: 'All', count: total },
                { id: 'active', label: 'Active', count: activeCount },
                { id: 'completed', label: 'Completed', count: completedCount },
              ] as const
            ).map((pill) => {
              const active = statusFilter === pill.id;
              return (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => setStatusFilter(pill.id)}
                  className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors"
                  style={{
                    backgroundColor: active ? 'var(--bg-surface-hover)' : 'transparent',
                    color: active ? 'var(--text-primary)' : 'var(--text-muted)',
                  }}
                >
                  <span>{pill.label}</span>
                  <span className="font-mono-num text-[11px] text-[var(--text-muted)]">
                    {pill.count}
                  </span>
                </button>
              );
            })}
          </div>

          <div
            className="inline-flex items-center gap-0.5 rounded-lg p-0.5"
            style={{
              backgroundColor: 'var(--bg-sidebar)',
              border: '1px solid var(--border-hairline)',
            }}
          >
            {(['all', 'easy', 'medium', 'hard'] as const).map((d) => {
              const active = diffFilter === d;
              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDiffFilter(d)}
                  className="rounded-md px-2 py-1 text-[11.5px] font-medium capitalize transition-colors"
                  style={{
                    backgroundColor: active ? 'var(--bg-surface-hover)' : 'transparent',
                    color: active ? 'var(--text-primary)' : 'var(--text-muted)',
                  }}
                >
                  {d === 'all' ? 'All Levels' : d}
                </button>
              );
            })}
          </div>
        </div>

        <div className="relative min-w-[200px] flex-1 sm:max-w-[240px]">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            type="text"
            dir="auto"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search tasks..."
            className="w-full rounded-lg py-1.5 pl-8 pr-7 text-[13px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-subtle)] focus:outline-none"
            style={{
              backgroundColor: 'var(--bg-sidebar)',
              border: '1px solid var(--border-hairline)',
            }}
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              aria-label="Clear search"
            >
              <X className="h-3 w-3" />
            </button>
          )}
        </div>
      </div>

      {/* Empty State */}
      {visibleTasks.length === 0 ? (
        <div
          className="flex flex-col items-center gap-2.5 rounded-lg border border-dashed px-6 py-12 text-center"
          style={{
            borderColor: 'var(--border-hairline)',
            backgroundColor: 'var(--bg-surface)',
          }}
        >
          <p className="text-sm font-medium text-[var(--text-primary)]">
            {total > 0 ? 'No tasks match your filters' : 'This roadmap has no tasks yet'}
          </p>
          <p className="max-w-sm text-xs text-[var(--text-muted)]">
            {total > 0
              ? 'Try clearing your search or switching filter pills.'
              : 'Add your first task above or paste an AI study plan using Import from AI.'}
          </p>
          {total > 0 ? (
            <button
              type="button"
              onClick={() => {
                setStatusFilter('all');
                setDiffFilter('all');
                setSearchQuery('');
              }}
              className="mt-1 rounded-md px-3 py-1.5 text-xs font-medium text-[var(--text-primary)]"
              style={{
                backgroundColor: 'var(--bg-input)',
                border: '1px solid var(--border-hairline)',
              }}
            >
              Clear filters
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAiImport}
              className="btn-primary mt-1 rounded-md px-3.5 py-1.5 text-xs font-semibold"
            >
              Import from AI
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-5">
          {buckets.map((bucket) => {
            const isCollapsed = hasPhases && category.collapsedPhases.includes(bucket.phaseName);
            const allInPhase = hasPhases
              ? category.tasks.filter((t) => (t.phase.trim() || 'General') === bucket.phaseName)
              : category.tasks;
            const phaseDone = allInPhase.filter((t) => t.completed).length;
            const phaseTotal = allInPhase.length;
            const phasePct = phaseTotal > 0 ? Math.round((phaseDone / phaseTotal) * 100) : 0;

            return (
              <section key={bucket.phaseName} className="space-y-2">
                {hasPhases && (
                  <button
                    type="button"
                    onClick={() => togglePhaseCollapse(category.id, bucket.phaseName)}
                    className="flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 transition-colors hover:border-[var(--border-subtle)]"
                    style={{
                      backgroundColor: 'var(--bg-sidebar)',
                      border: '1px solid var(--border-hairline)',
                    }}
                    aria-expanded={!isCollapsed}
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <ChevronDown
                        className={`h-3.5 w-3.5 shrink-0 text-[var(--text-muted)] transition-transform ${
                          isCollapsed ? '-rotate-90' : ''
                        }`}
                      />
                      <span
                        className="truncate text-[13px] font-semibold text-[var(--text-primary)]"
                        dir="auto"
                      >
                        {bucket.phaseName}
                      </span>
                    </div>

                    <div className="flex shrink-0 items-center gap-3">
                      <div className="hidden h-[2px] w-20 overflow-hidden bg-[var(--border-hairline)] sm:block">
                        <div
                          className="h-full transition-all duration-300"
                          style={{
                            width: `${phasePct}%`,
                            backgroundColor:
                              phaseDone === phaseTotal && phaseTotal > 0
                                ? 'var(--accent-emerald)'
                                : 'var(--text-primary)',
                          }}
                        />
                      </div>
                      <span
                        className="font-mono-num text-[11px] font-medium"
                        style={{
                          color:
                            phaseDone === phaseTotal && phaseTotal > 0
                              ? 'var(--accent-emerald)'
                              : 'var(--text-muted)',
                        }}
                      >
                        {phaseDone}/{phaseTotal}
                      </span>
                    </div>
                  </button>
                )}

                {!isCollapsed && (
                  <ul className="space-y-1.5">
                    {bucket.tasks.map((task) => {
                      const isExpanded = expandedIds.has(task.id);
                      const isEditing = editingId === task.id;
                      const isFocusing = focusTaskId === task.id;
                      const validUrl = normalizeUrl(task.url);
                      const hasDetails = Boolean(
                        task.note.trim() || task.url.trim() || task.reviewIntervalDays
                      );
                      const isDragBefore =
                        dragTarget?.id === task.id && !dragTarget.after;
                      const isDragAfter =
                        dragTarget?.id === task.id && dragTarget.after;

                      return (
                        <li
                          key={task.id}
                          draggable={!isEditing}
                          onDragStart={(e) => {
                            if (isEditing) {
                              e.preventDefault();
                              return;
                            }
                            setDraggedId(task.id);
                            e.dataTransfer.effectAllowed = 'move';
                            e.dataTransfer.setData('text/plain', task.id);
                          }}
                          onDragEnd={() => {
                            setDraggedId(null);
                            setDragTarget(null);
                          }}
                          onDragOver={(e) => {
                            if (!draggedId || draggedId === task.id) return;
                            e.preventDefault();
                            const rect = e.currentTarget.getBoundingClientRect();
                            const after = e.clientY > rect.top + rect.height / 2;
                            setDragTarget({ id: task.id, after });
                          }}
                          onDrop={(e) => {
                            e.preventDefault();
                            const sourceId = draggedId || e.dataTransfer.getData('text/plain');
                            if (sourceId && sourceId !== task.id) {
                              const rect = e.currentTarget.getBoundingClientRect();
                              const after = e.clientY > rect.top + rect.height / 2;
                              reorderTasks(category.id, sourceId, task.id, after);
                            }
                            setDraggedId(null);
                            setDragTarget(null);
                          }}
                          className={`group relative rounded-lg transition-colors hover:border-[var(--border-subtle)] ${
                            draggedId === task.id ? 'opacity-45' : ''
                          } ${isDragBefore ? 'ring-1 ring-[var(--text-primary)]' : ''} ${
                            isDragAfter ? 'ring-1 ring-[var(--accent-emerald)]' : ''
                          }`}
                          style={{
                            backgroundColor: task.completed
                              ? 'var(--bg-sidebar)'
                              : 'var(--bg-surface)',
                            border: isFocusing
                              ? '1px solid var(--text-primary)'
                              : '1px solid var(--border-hairline)',
                          }}
                        >
                          <div className="flex items-center gap-2.5 px-3 py-2.5">
                            <span
                              className="cursor-grab text-[var(--text-muted)] opacity-30 transition-opacity group-hover:opacity-75"
                              aria-hidden="true"
                              title="Drag to reorder"
                            >
                              <GripVertical className="h-3.5 w-3.5" />
                            </span>

                            <button
                              type="button"
                              role="checkbox"
                              aria-checked={task.completed}
                              onClick={() => toggleTask(category.id, task.id)}
                              className="grid h-4.5 w-4.5 shrink-0 place-items-center rounded-[5px] transition-colors"
                              style={{
                                backgroundColor: task.completed
                                  ? 'var(--accent-emerald)'
                                  : 'transparent',
                                border: task.completed
                                  ? '1px solid var(--accent-emerald)'
                                  : '1px solid var(--border-subtle)',
                                color: '#0A0A0A',
                              }}
                              aria-label={
                                task.completed
                                  ? `Mark "${task.title}" incomplete`
                                  : `Mark "${task.title}" complete`
                              }
                            >
                              {task.completed && <Check className="h-3 w-3 stroke-[3]" />}
                            </button>

                            <div className="min-w-0 flex-1">
                              {isEditing ? (
                                <input
                                  type="text"
                                  dir="auto"
                                  autoFocus
                                  value={editDraft}
                                  onChange={(e) => setEditDraft(e.target.value)}
                                  onBlur={() => commitEdit(task)}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                      e.preventDefault();
                                      commitEdit(task);
                                    } else if (e.key === 'Escape') {
                                      e.preventDefault();
                                      setEditingId(null);
                                    }
                                  }}
                                  className="w-full rounded px-2 py-0.5 text-sm text-[var(--text-primary)] focus:outline-none"
                                  style={{
                                    backgroundColor: 'var(--bg-input)',
                                    border: '1px solid var(--border-subtle)',
                                  }}
                                />
                              ) : (
                                <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                                  <span
                                    dir="auto"
                                    onDoubleClick={() => startEdit(task)}
                                    title="Double-click to edit"
                                    className={`cursor-text text-[13.5px] font-medium transition-colors ${
                                      task.completed
                                        ? 'line-through text-[var(--text-muted)]'
                                        : 'text-[var(--text-primary)]'
                                    }`}
                                  >
                                    {task.title}
                                  </span>

                                  <div className="flex items-center gap-2.5">
                                    <span className="font-mono-num text-xs text-[var(--text-muted)]">
                                      {DIFF_LABEL[task.difficulty]} · {task.estimatedMinutes}m
                                    </span>

                                    {!isExpanded && validUrl && (
                                      <a
                                        href={validUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:underline"
                                      >
                                        <ExternalLink className="h-3 w-3" />
                                        <span>{formatDomain(validUrl)}</span>
                                      </a>
                                    )}

                                    {!isExpanded && task.note.trim() && (
                                      <FileText className="h-3 w-3 text-[var(--text-muted)]" />
                                    )}
                                  </div>
                                </div>
                              )}
                            </div>

                            <div className="flex shrink-0 items-center gap-0.5">
                              <button
                                type="button"
                                onClick={() => startFocusForTask(category.id, task.id)}
                                className={`rounded p-1.5 transition-opacity ${
                                  isFocusing
                                    ? 'text-[var(--accent-emerald)] opacity-100'
                                    : 'text-[var(--text-muted)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] md:opacity-0 md:group-hover:opacity-100'
                                }`}
                                title="Start Focus Timer (25:00)"
                                aria-label={`Start Focus mode for ${task.title}`}
                              >
                                <Play className="h-3.5 w-3.5" />
                              </button>

                              <button
                                type="button"
                                onClick={() => startEdit(task)}
                                className="rounded p-1.5 text-[var(--text-muted)] transition-opacity hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] md:opacity-0 md:group-hover:opacity-100"
                                title="Edit title"
                                aria-label={`Edit ${task.title}`}
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </button>

                              <button
                                type="button"
                                onClick={() => toggleExpanded(task.id)}
                                className="relative rounded p-1.5 text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
                                title="Notes, links & review settings"
                                aria-expanded={isExpanded}
                              >
                                <ChevronDown
                                  className={`h-3.5 w-3.5 transition-transform ${
                                    isExpanded ? 'rotate-180' : ''
                                  }`}
                                />
                                {hasDetails && (
                                  <span
                                    className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full"
                                    style={{ backgroundColor: 'var(--accent-emerald)' }}
                                  />
                                )}
                              </button>

                              <button
                                type="button"
                                onClick={() => deleteTask(category.id, task.id)}
                                className="rounded p-1.5 text-[var(--text-muted)] transition-opacity hover:bg-[var(--bg-surface-hover)] hover:text-red-400 md:opacity-0 md:group-hover:opacity-100"
                                title="Delete task"
                                aria-label={`Delete ${task.title}`}
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>

                          {/* Expandable Details */}
                          {isExpanded && (
                            <div
                              className="space-y-3 rounded-b-lg px-4 py-3.5 pl-10"
                              style={{
                                borderTop: '1px solid var(--border-hairline)',
                                backgroundColor: 'var(--bg-input)',
                              }}
                            >
                              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                                <div>
                                  <label className="mb-1 block text-[11px] font-medium text-[var(--text-muted)]">
                                    Phase
                                  </label>
                                  <input
                                    type="text"
                                    dir="auto"
                                    value={task.phase}
                                    onChange={(e) =>
                                      updateTask(category.id, task.id, { phase: e.target.value })
                                    }
                                    placeholder="e.g., Phase 1: Basics"
                                    className="w-full rounded-md px-2.5 py-1.5 text-xs text-[var(--text-primary)] focus:border-[var(--border-subtle)] focus:outline-none"
                                    style={{
                                      backgroundColor: 'var(--bg-surface)',
                                      border: '1px solid var(--border-hairline)',
                                    }}
                                  />
                                </div>

                                <div>
                                  <label className="mb-1 block text-[11px] font-medium text-[var(--text-muted)]">
                                    Difficulty &amp; Minutes
                                  </label>
                                  <div className="flex gap-1.5">
                                    <select
                                      value={task.difficulty}
                                      onChange={(e) =>
                                        updateTask(category.id, task.id, {
                                          difficulty: e.target.value as Difficulty,
                                        })
                                      }
                                      className="flex-1 rounded-md px-2 py-1.5 text-xs text-[var(--text-primary)]"
                                      style={{
                                        backgroundColor: 'var(--bg-surface)',
                                        border: '1px solid var(--border-hairline)',
                                      }}
                                    >
                                      <option value="easy">Easy</option>
                                      <option value="medium">Medium</option>
                                      <option value="hard">Hard</option>
                                    </select>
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
                                      className="font-mono-num w-16 rounded-md px-2 py-1.5 text-xs text-[var(--text-primary)]"
                                      style={{
                                        backgroundColor: 'var(--bg-surface)',
                                        border: '1px solid var(--border-hairline)',
                                      }}
                                      aria-label="Estimated minutes"
                                    />
                                  </div>
                                </div>

                                <div>
                                  <label className="mb-1 flex items-center gap-1 text-[11px] font-medium text-[var(--text-muted)]">
                                    <RotateCcw className="h-3 w-3" />
                                    Spaced Repetition
                                  </label>
                                  <select
                                    value={task.reviewIntervalDays ?? ''}
                                    onChange={(e) => {
                                      const val = e.target.value;
                                      scheduleReview(
                                        category.id,
                                        task.id,
                                        val ? (Number(val) as ReviewInterval) : null
                                      );
                                    }}
                                    className="w-full rounded-md px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
                                    style={{
                                      backgroundColor: 'var(--bg-surface)',
                                      border: '1px solid var(--border-hairline)',
                                    }}
                                  >
                                    <option value="">Off</option>
                                    <option value="3">Every 3 days</option>
                                    <option value="7">Every 7 days</option>
                                  </select>
                                </div>
                              </div>

                              <div>
                                <label className="mb-1 block text-[11px] font-medium text-[var(--text-muted)]">
                                  Notes
                                </label>
                                <textarea
                                  dir="auto"
                                  rows={2}
                                  value={task.note}
                                  onChange={(e) =>
                                    updateTask(category.id, task.id, { note: e.target.value })
                                  }
                                  placeholder="Study notes, key concepts, or reminders..."
                                  className="w-full rounded-md px-2.5 py-1.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-subtle)] focus:outline-none"
                                  style={{
                                    backgroundColor: 'var(--bg-surface)',
                                    border: '1px solid var(--border-hairline)',
                                  }}
                                />
                              </div>

                              <div>
                                <label className="mb-1 block text-[11px] font-medium text-[var(--text-muted)]">
                                  Resource URL
                                </label>
                                <div className="flex flex-wrap items-center gap-2">
                                  <input
                                    type="url"
                                    value={task.url}
                                    onChange={(e) =>
                                      updateTask(category.id, task.id, { url: e.target.value })
                                    }
                                    placeholder="https://developer.mozilla.org/..."
                                    className="min-w-[200px] flex-1 rounded-md px-2.5 py-1.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-subtle)] focus:outline-none"
                                    style={{
                                      backgroundColor: 'var(--bg-surface)',
                                      border: '1px solid var(--border-hairline)',
                                    }}
                                  />
                                  {validUrl && (
                                    <a
                                      href={validUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-primary)] underline underline-offset-4 hover:text-[var(--accent-emerald)]"
                                    >
                                      <ExternalLink className="h-3.5 w-3.5" />
                                      <span>Open {formatDomain(validUrl)}</span>
                                    </a>
                                  )}
                                </div>
                              </div>
                            </div>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
