'use client';

import { AnimatePresence, motion } from 'framer-motion';
import {
  Book,
  BookOpen,
  Brain,
  Check,
  Clock,
  Dumbbell,
  ExternalLink,
  FileText,
  Github,
  Globe,
  GraduationCap,
  ListChecks,
  Lock,
  Play,
  Plus,
  RotateCcw,
  Star,
  StickyNote,
  Trash2,
  X,
  Youtube,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { QuizModal } from '@/components/QuizModal';
import { ReviewSessionModal } from '@/components/ReviewSessionModal';
import { getQuizResults } from '@/lib/db';
import { formatDomain, normalizeUrl } from '@/lib/utils';
import { useStepifyStore } from '@/store/useStepifyStore';
import type {
  Difficulty,
  QuizResult,
  ResourceType,
  ReviewInterval,
  RoadmapCategory,
  TaskPriority,
  TaskStatus,
} from '@/types/stepify';

interface NodeDrawerProps {
  category: RoadmapCategory;
}

const STATUS_OPTIONS: Array<{ id: TaskStatus; label: string }> = [
  { id: 'pending', label: 'Pending' },
  { id: 'in_progress', label: 'In Progress' },
  { id: 'completed', label: 'Completed' },
  { id: 'needs_review', label: 'Review' },
];

const PRIORITY_OPTIONS: Array<{ id: TaskPriority; label: string }> = [
  { id: 'low', label: 'Low' },
  { id: 'medium', label: 'Medium' },
  { id: 'high', label: 'High' },
];

const RESOURCE_TYPES: Array<{ id: ResourceType; label: string }> = [
  { id: 'article', label: 'Article' },
  { id: 'docs', label: 'Docs' },
  { id: 'youtube', label: 'YouTube' },
  { id: 'course', label: 'Course' },
  { id: 'book', label: 'Book' },
  { id: 'github', label: 'GitHub' },
  { id: 'exercise', label: 'Exercise' },
  { id: 'website', label: 'Website' },
  { id: 'note', label: 'Note' },
];

function ResourceTypeIcon({ type }: { type: ResourceType }) {
  const cls = 'h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]';
  switch (type) {
    case 'youtube':
      return <Youtube className={cls} />;
    case 'course':
      return <GraduationCap className={cls} />;
    case 'article':
      return <FileText className={cls} />;
    case 'docs':
      return <BookOpen className={cls} />;
    case 'book':
      return <Book className={cls} />;
    case 'github':
      return <Github className={cls} />;
    case 'exercise':
      return <Dumbbell className={cls} />;
    case 'note':
      return <StickyNote className={cls} />;
    default:
      return <Globe className={cls} />;
  }
}

export function NodeDrawer({ category }: NodeDrawerProps) {
  const [subtaskDraft, setSubtaskDraft] = useState('');
  const [resTitle, setResTitle] = useState('');
  const [resUrl, setResUrl] = useState('');
  const [resType, setResType] = useState<ResourceType>('docs');
  const [prereqsOpen, setPrereqsOpen] = useState(false);
  const [quizOpen, setQuizOpen] = useState(false);
  const [reviewNowOpen, setReviewNowOpen] = useState(false);
  const [quizHistory, setQuizHistory] = useState<QuizResult[]>([]);
  const [quizRefreshKey, setQuizRefreshKey] = useState(0);

  const selectedNodeId = useStepifyStore((s) => s.selectedNodeId);
  const setSelectedNodeId = useStepifyStore((s) => s.setSelectedNodeId);
  const updateTask = useStepifyStore((s) => s.updateTask);
  const toggleTask = useStepifyStore((s) => s.toggleTask);
  const deleteTask = useStepifyStore((s) => s.deleteTask);
  const scheduleReview = useStepifyStore((s) => s.scheduleReview);
  const scheduleTaskReview = useStepifyStore((s) => s.scheduleTaskReview);
  const startFocusForTask = useStepifyStore((s) => s.startFocusForTask);
  const pushToast = useStepifyStore((s) => s.pushToast);

  // v2 actions
  const setTaskStatus = useStepifyStore((s) => s.setTaskStatus);
  const addSubtask = useStepifyStore((s) => s.addSubtask);
  const toggleSubtask = useStepifyStore((s) => s.toggleSubtask);
  const deleteSubtask = useStepifyStore((s) => s.deleteSubtask);
  const addResource = useStepifyStore((s) => s.addResource);
  const updateResource = useStepifyStore((s) => s.updateResource);
  const deleteResource = useStepifyStore((s) => s.deleteResource);
  const setTaskPrerequisites = useStepifyStore((s) => s.setTaskPrerequisites);
  const isTaskLocked = useStepifyStore((s) => s.isTaskLocked);

  const task = category.tasks.find((t) => t.id === selectedNodeId) || null;
  const upNextId = category.tasks.find((t) => !t.completed)?.id || null;
  const validUrl = task ? normalizeUrl(task.url) : '';
  const locked = task ? isTaskLocked(category.id, task.id) : false;

  useEffect(() => {
    let active = true;
    if (!task) {
      setQuizHistory([]);
      return;
    }
    void getQuizResults(category.id, task.id).then((results) => {
      if (active) setQuizHistory(results);
    });
    return () => {
      active = false;
    };
  }, [category.id, task?.id, quizRefreshKey]);

  const bestQuiz = quizHistory.reduce<{ pct: number; score: number; total: number } | null>(
    (best, attempt) => {
      const pct =
        attempt.totalQuestions > 0
          ? Math.round((attempt.score / attempt.totalQuestions) * 100)
          : 0;
      if (!best || pct > best.pct) {
        return { pct, score: attempt.score, total: attempt.totalQuestions };
      }
      return best;
    },
    null
  );

  const effectiveStatus: TaskStatus = task
    ? task.status || (task.completed ? 'completed' : 'pending')
    : 'pending';
  const effectivePriority: TaskPriority = task?.priority || 'medium';

  const subtasks = task?.subtasks || [];
  const subtasksDone = subtasks.filter((s) => s.completed).length;

  const resources = task?.resources || [];
  const prerequisiteIds = task?.prerequisiteIds || [];
  const otherTasks = task ? category.tasks.filter((t) => t.id !== task.id) : [];

  const incompletePrereqs = task
    ? category.tasks.filter(
        (t) => prerequisiteIds.includes(t.id) && !t.completed && t.status !== 'completed'
      )
    : [];

  const handleAddSubtask = () => {
    if (!task || !subtaskDraft.trim()) return;
    addSubtask(category.id, task.id, subtaskDraft);
    setSubtaskDraft('');
  };

  const handleAddResource = (e: React.FormEvent) => {
    e.preventDefault();
    if (!task || !resTitle.trim()) return;
    addResource(category.id, task.id, {
      title: resTitle,
      url: resUrl,
      type: resType,
    });
    setResTitle('');
    setResUrl('');
  };

  const togglePrereq = (prereqId: string) => {
    if (!task) return;
    const exists = prerequisiteIds.includes(prereqId);
    const next = exists
      ? prerequisiteIds.filter((id) => id !== prereqId)
      : [...prerequisiteIds, prereqId];
    setTaskPrerequisites(category.id, task.id, next);
  };

  return (
    <>
      <AnimatePresence>
        {task && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedNodeId(null)}
            className="fixed inset-0 z-40 bg-black/40"
            aria-hidden="true"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 380, damping: 36 }}
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-[430px] flex-col shadow-2xl"
            style={{
              backgroundColor: 'var(--bg-sidebar)',
              borderLeft: '1px solid var(--border-hairline)',
            }}
            aria-label="Node Details Drawer"
          >
            {/* Header */}
            <div
              className="flex items-center justify-between gap-3 px-5 py-3.5"
              style={{ borderBottom: '1px solid var(--border-hairline)' }}
            >
              <div className="flex items-center gap-2.5">
                {locked && !task.completed ? (
                  <span className="font-mono-num inline-flex items-center gap-1 text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                    <Lock className="h-3 w-3" />
                    Locked
                  </span>
                ) : task.completed ? (
                  <span className="font-mono-num text-[11px] font-medium uppercase tracking-wider text-[var(--accent-emerald)]">
                    Completed
                  </span>
                ) : effectiveStatus === 'needs_review' ? (
                  <span
                    className="font-mono-num text-[11px] font-semibold uppercase tracking-wider"
                    style={{ color: 'var(--accent-amber)' }}
                  >
                    Review
                  </span>
                ) : task.id === upNextId ? (
                  <span className="font-mono-num text-[11px] font-semibold uppercase tracking-wider text-[var(--text-primary)]">
                    Next
                  </span>
                ) : (
                  <span className="font-mono-num text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                    {effectiveStatus === 'in_progress' ? 'In Progress' : 'Upcoming'}
                  </span>
                )}
                <span className="text-[var(--text-muted)]">·</span>
                <span className="font-mono-num flex items-center gap-1 text-xs text-[var(--text-muted)]">
                  <Clock className="h-3 w-3" />
                  {task.estimatedMinutes}m
                </span>
              </div>

              <button
                type="button"
                onClick={() => setSelectedNodeId(null)}
                className="rounded-md p-1 text-[var(--text-muted)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
                aria-label="Close drawer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 space-y-4 overflow-y-auto p-5">
              {/* Locked Prerequisites Banner */}
              {locked && !task.completed && incompletePrereqs.length > 0 && (
                <div
                  className="flex items-start gap-2.5 rounded-md p-3 text-xs"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    border: '1px dashed var(--border-subtle)',
                  }}
                >
                  <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-[var(--text-primary)]">
                      Complete prerequisites first:
                    </p>
                    <ul className="mt-1 space-y-0.5 text-[11px] text-[var(--text-secondary)]">
                      {incompletePrereqs.map((p) => (
                        <li key={p.id} className="truncate" dir="auto">
                          · {p.title}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {/* Title */}
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                  Step Title
                </label>
                <input
                  type="text"
                  dir="auto"
                  value={task.title}
                  onChange={(e) => updateTask(category.id, task.id, { title: e.target.value })}
                  className="w-full rounded-md px-3 py-2 text-sm font-medium text-[var(--text-primary)] focus:border-[var(--border-subtle)] focus:outline-none"
                  style={{
                    backgroundColor: 'var(--bg-input)',
                    border: '1px solid var(--border-hairline)',
                  }}
                />
              </div>

              {/* Status & Priority Pills */}
              <div className="space-y-3">
                <div>
                  <span className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                    Status
                  </span>
                  <div className="grid grid-cols-4 gap-1">
                    {STATUS_OPTIONS.map((opt) => {
                      const active = effectiveStatus === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setTaskStatus(category.id, task.id, opt.id)}
                          className="rounded-md py-1.5 text-[11px] font-medium transition-colors"
                          style={{
                            backgroundColor: active
                              ? 'var(--bg-surface-hover)'
                              : 'var(--bg-input)',
                            border: active
                              ? '1px solid var(--border-subtle)'
                              : '1px solid var(--border-hairline)',
                            color:
                              active && opt.id === 'completed'
                                ? 'var(--accent-emerald)'
                                : active
                                  ? 'var(--text-primary)'
                                  : 'var(--text-muted)',
                          }}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <span className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                    Priority
                  </span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {PRIORITY_OPTIONS.map((opt) => {
                      const active = effectivePriority === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() =>
                            updateTask(category.id, task.id, { priority: opt.id })
                          }
                          className="rounded-md py-1 text-[11px] font-medium transition-colors"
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
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Phase, Difficulty & Minutes */}
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                  Phase
                </label>
                <input
                  type="text"
                  dir="auto"
                  value={task.phase}
                  onChange={(e) => updateTask(category.id, task.id, { phase: e.target.value })}
                  placeholder="e.g., Phase 1: Core Language"
                  className="w-full rounded-md px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-subtle)] focus:outline-none"
                  style={{
                    backgroundColor: 'var(--bg-input)',
                    border: '1px solid var(--border-hairline)',
                  }}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                    Difficulty
                  </label>
                  <select
                    value={task.difficulty}
                    onChange={(e) =>
                      updateTask(category.id, task.id, {
                        difficulty: e.target.value as Difficulty,
                      })
                    }
                    className="w-full rounded-md px-3 py-2 text-sm text-[var(--text-primary)] focus:outline-none"
                    style={{
                      backgroundColor: 'var(--bg-input)',
                      border: '1px solid var(--border-hairline)',
                    }}
                  >
                    <option value="easy">Easy (+20 XP)</option>
                    <option value="medium">Medium (+35 XP)</option>
                    <option value="hard">Hard (+60 XP)</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                    Minutes
                  </label>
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
                    className="font-mono-num w-full rounded-md px-3 py-2 text-sm text-[var(--text-primary)] focus:outline-none"
                    style={{
                      backgroundColor: 'var(--bg-input)',
                      border: '1px solid var(--border-hairline)',
                    }}
                  />
                </div>
              </div>

              {/* Subtasks Checklist */}
              <div
                className="rounded-md p-3"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  border: '1px solid var(--border-hairline)',
                }}
              >
                <div className="mb-2 flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)]">
                    <ListChecks className="h-3.5 w-3.5" />
                    Subtasks
                  </span>
                  <span className="font-mono-num text-[11px] text-[var(--text-muted)]">
                    {subtasksDone}/{subtasks.length}
                  </span>
                </div>

                {subtasks.length > 0 && (
                  <ul className="mb-2.5 space-y-1">
                    {subtasks.map((sub) => (
                      <li
                        key={sub.id}
                        className="group flex items-center gap-2 rounded px-1.5 py-1 hover:bg-[var(--bg-surface-hover)]"
                      >
                        <button
                          type="button"
                          role="checkbox"
                          aria-checked={sub.completed}
                          onClick={() => toggleSubtask(category.id, task.id, sub.id)}
                          className="grid h-4 w-4 shrink-0 place-items-center rounded-[4px]"
                          style={{
                            backgroundColor: sub.completed
                              ? 'var(--accent-emerald)'
                              : 'transparent',
                            border: sub.completed
                              ? '1px solid var(--accent-emerald)'
                              : '1px solid var(--border-subtle)',
                            color: '#0A0A0A',
                          }}
                        >
                          {sub.completed && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                        </button>
                        <span
                          dir="auto"
                          className={`min-w-0 flex-1 truncate text-xs ${
                            sub.completed
                              ? 'text-[var(--text-muted)] line-through'
                              : 'text-[var(--text-primary)]'
                          }`}
                        >
                          {sub.title}
                        </span>
                        <button
                          type="button"
                          onClick={() => deleteSubtask(category.id, task.id, sub.id)}
                          className="rounded p-0.5 text-[var(--text-muted)] opacity-0 transition-opacity hover:text-red-400 group-hover:opacity-100"
                          aria-label={`Delete subtask ${sub.title}`}
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}

                <div className="flex items-center gap-1.5">
                  <input
                    type="text"
                    dir="auto"
                    value={subtaskDraft}
                    onChange={(e) => setSubtaskDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddSubtask();
                      }
                    }}
                    placeholder="Add subtask (Enter)..."
                    className="min-w-0 flex-1 rounded px-2.5 py-1 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
                    style={{
                      backgroundColor: 'var(--bg-input)',
                      border: '1px solid var(--border-hairline)',
                    }}
                  />
                  <button
                    type="button"
                    onClick={handleAddSubtask}
                    disabled={!subtaskDraft.trim()}
                    className="rounded px-2 py-1 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] disabled:opacity-40"
                    style={{ border: '1px solid var(--border-hairline)' }}
                    aria-label="Add subtask"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Prerequisites Selector */}
              <div
                className="rounded-md p-3"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  border: '1px solid var(--border-hairline)',
                }}
              >
                <button
                  type="button"
                  onClick={() => setPrereqsOpen((v) => !v)}
                  className="flex w-full items-center justify-between text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  <span className="flex items-center gap-1.5">
                    <Lock className="h-3.5 w-3.5" />
                    Prerequisites
                  </span>
                  <span className="font-mono-num text-[11px] text-[var(--text-muted)]">
                    {prerequisiteIds.length} selected · {prereqsOpen ? 'Hide' : 'Edit'}
                  </span>
                </button>

                {prereqsOpen && (
                  <div className="mt-2.5 max-h-36 space-y-1 overflow-y-auto pt-2" style={{ borderTop: '1px solid var(--border-hairline)' }}>
                    {otherTasks.length === 0 ? (
                      <p className="text-[11px] text-[var(--text-muted)]">
                        No other tasks in this roadmap.
                      </p>
                    ) : (
                      otherTasks.map((other) => {
                        const checked = prerequisiteIds.includes(other.id);
                        return (
                          <label
                            key={other.id}
                            className="flex cursor-pointer items-center gap-2 rounded px-1.5 py-1 text-xs hover:bg-[var(--bg-surface-hover)]"
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => togglePrereq(other.id)}
                              className="h-3.5 w-3.5 accent-emerald-500"
                            />
                            <span
                              dir="auto"
                              className={`min-w-0 flex-1 truncate ${
                                other.completed
                                  ? 'text-[var(--text-muted)] line-through'
                                  : 'text-[var(--text-primary)]'
                              }`}
                            >
                              {other.title}
                            </span>
                          </label>
                        );
                      })
                    )}
                  </div>
                )}
              </div>

              {/* Learning Resources Manager */}
              <div
                className="rounded-md p-3"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  border: '1px solid var(--border-hairline)',
                }}
              >
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-medium text-[var(--text-secondary)]">
                    Learning Resources
                  </span>
                  <span className="font-mono-num text-[11px] text-[var(--text-muted)]">
                    {resources.length}
                  </span>
                </div>

                {resources.length > 0 && (
                  <ul className="mb-3 space-y-1.5">
                    {resources.map((res) => {
                      const resHref = normalizeUrl(res.url);
                      return (
                        <li
                          key={res.id}
                          className="group flex items-center gap-2 rounded px-2 py-1.5"
                          style={{
                            backgroundColor: 'var(--bg-input)',
                            border: '1px solid var(--border-hairline)',
                          }}
                        >
                          <button
                            type="button"
                            onClick={() =>
                              updateResource(category.id, task.id, res.id, {
                                completed: !res.completed,
                              })
                            }
                            className="grid h-3.5 w-3.5 shrink-0 place-items-center rounded-[3px]"
                            style={{
                              backgroundColor: res.completed
                                ? 'var(--accent-emerald)'
                                : 'transparent',
                              border: res.completed
                                ? '1px solid var(--accent-emerald)'
                                : '1px solid var(--border-subtle)',
                              color: '#0A0A0A',
                            }}
                            aria-label={`Toggle resource ${res.title} completed`}
                          >
                            {res.completed && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                          </button>

                          <ResourceTypeIcon type={res.type} />

                          <div className="min-w-0 flex-1">
                            {resHref ? (
                              <a
                                href={resHref}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={`inline-flex max-w-full items-center gap-1 truncate text-xs hover:underline ${
                                  res.completed
                                    ? 'text-[var(--text-muted)] line-through'
                                    : 'text-[var(--text-primary)]'
                                }`}
                                dir="auto"
                              >
                                <span className="truncate">{res.title}</span>
                                <ExternalLink className="h-2.5 w-2.5 shrink-0 text-[var(--text-muted)]" />
                              </a>
                            ) : (
                              <span
                                dir="auto"
                                className={`block truncate text-xs ${
                                  res.completed
                                    ? 'text-[var(--text-muted)] line-through'
                                    : 'text-[var(--text-primary)]'
                                }`}
                              >
                                {res.title}
                              </span>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              updateResource(category.id, task.id, res.id, {
                                isFavorite: !res.isFavorite,
                              })
                            }
                            className="rounded p-0.5 text-[var(--text-muted)] hover:text-amber-400"
                            aria-label="Toggle favorite resource"
                          >
                            <Star
                              className={`h-3 w-3 ${
                                res.isFavorite ? 'fill-amber-400 text-amber-400' : ''
                              }`}
                            />
                          </button>

                          <button
                            type="button"
                            onClick={() => deleteResource(category.id, task.id, res.id)}
                            className="rounded p-0.5 text-[var(--text-muted)] opacity-0 transition-opacity hover:text-red-400 group-hover:opacity-100"
                            aria-label={`Delete resource ${res.title}`}
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}

                <form onSubmit={handleAddResource} className="space-y-1.5">
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      dir="auto"
                      value={resTitle}
                      onChange={(e) => setResTitle(e.target.value)}
                      placeholder="Resource title..."
                      className="min-w-0 flex-1 rounded px-2.5 py-1 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
                      style={{
                        backgroundColor: 'var(--bg-input)',
                        border: '1px solid var(--border-hairline)',
                      }}
                    />
                    <select
                      value={resType}
                      onChange={(e) => setResType(e.target.value as ResourceType)}
                      aria-label="Resource type"
                      className="rounded px-2 py-1 text-xs text-[var(--text-secondary)] focus:outline-none"
                      style={{
                        backgroundColor: 'var(--bg-input)',
                        border: '1px solid var(--border-hairline)',
                      }}
                    >
                      {RESOURCE_TYPES.map((rt) => (
                        <option key={rt.id} value={rt.id}>
                          {rt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex gap-1.5">
                    <input
                      type="url"
                      value={resUrl}
                      onChange={(e) => setResUrl(e.target.value)}
                      placeholder="https://..."
                      className="min-w-0 flex-1 rounded px-2.5 py-1 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
                      style={{
                        backgroundColor: 'var(--bg-input)',
                        border: '1px solid var(--border-hairline)',
                      }}
                    />
                    <button
                      type="submit"
                      disabled={!resTitle.trim()}
                      className="rounded px-2.5 py-1 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] disabled:opacity-40"
                      style={{ border: '1px solid var(--border-hairline)' }}
                    >
                      Add
                    </button>
                  </div>
                </form>

                {/* Legacy v1 URL compatibility */}
                <div className="mt-3 pt-2.5" style={{ borderTop: '1px solid var(--border-hairline)' }}>
                  <label className="mb-1 block text-[11px] text-[var(--text-muted)]">
                    Quick Resource URL (v1)
                  </label>
                  <div className="flex flex-col gap-1.5">
                    <input
                      type="url"
                      value={task.url}
                      onChange={(e) =>
                        updateTask(category.id, task.id, { url: e.target.value })
                      }
                      placeholder="https://developer.mozilla.org/..."
                      className="w-full rounded px-2.5 py-1 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
                      style={{
                        backgroundColor: 'var(--bg-input)',
                        border: '1px solid var(--border-hairline)',
                      }}
                    />
                    {validUrl && (
                      <a
                        href={validUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex w-fit items-center gap-1.5 text-xs font-medium text-[var(--text-primary)] underline underline-offset-4 hover:text-[var(--accent-emerald)]"
                      >
                        <ExternalLink className="h-3 w-3" />
                        <span>Open {formatDomain(validUrl)}</span>
                      </a>
                    )}
                  </div>
                </div>
              </div>

              {/* Study Notes */}
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                  Study Notes
                </label>
                <textarea
                  dir="auto"
                  rows={3}
                  value={task.note}
                  onChange={(e) => updateTask(category.id, task.id, { note: e.target.value })}
                  placeholder="Write takeaways, mental models, or code snippets..."
                  className="w-full rounded-md px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-subtle)] focus:outline-none"
                  style={{
                    backgroundColor: 'var(--bg-input)',
                    border: '1px solid var(--border-hairline)',
                  }}
                />
              </div>

              {/* Knowledge Check (AI Quiz & Dexie History) */}
              <div
                className="rounded-md p-3"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  border: '1px solid var(--border-hairline)',
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)]">
                    <Brain className="h-3.5 w-3.5" />
                    Knowledge Check
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuizOpen(true)}
                    className="btn-primary rounded px-2.5 py-1 text-[11px] font-semibold"
                  >
                    Start Quiz
                  </button>
                </div>
                <p className="font-mono-num mt-2 text-[11px] text-[var(--text-muted)]">
                  {bestQuiz
                    ? `Best Score: ${bestQuiz.score}/${bestQuiz.total} (${bestQuiz.pct}%) · Attempts: ${quizHistory.length}`
                    : 'Not tested yet'}
                </p>
              </div>

              {/* SM-2 Spaced Repetition Queue */}
              <div
                className="rounded-md p-3"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  border: '1px solid var(--border-hairline)',
                }}
              >
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)]">
                    <RotateCcw className="h-3.5 w-3.5" />
                    Spaced Repetition (SM-2)
                  </span>

                  {task.reviewData || task.reviewDueAt ? (
                    <button
                      type="button"
                      onClick={() => setReviewNowOpen(true)}
                      className="btn-primary rounded px-2.5 py-1 text-[11px] font-semibold"
                    >
                      Review Now
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        scheduleTaskReview(category.id, task.id, 1);
                        pushToast({ message: 'Added to SM-2 Review Queue', type: 'success' });
                      }}
                      className="rounded px-2 py-1 text-[11px] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)]"
                      style={{ border: '1px solid var(--border-subtle)' }}
                    >
                      Add to SM-2 Queue
                    </button>
                  )}
                </div>

                {(task.reviewData || task.reviewDueAt) && (
                  <div className="font-mono-num mb-2.5 grid grid-cols-2 gap-1.5 rounded p-2 text-[11px] text-[var(--text-muted)]" style={{ backgroundColor: 'var(--bg-input)' }}>
                    <span>Next: {task.reviewData?.nextReviewDate || task.reviewDueAt}</span>
                    <span>Interval: {task.reviewData?.interval ?? task.reviewIntervalDays ?? 0}d</span>
                    <span>Ease: {(task.reviewData?.easeFactor ?? 2.5).toFixed(2)}</span>
                    <span>Reps: {task.reviewData?.repetitions ?? 0}</span>
                  </div>
                )}

                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { label: 'Off', val: null },
                    { label: '3 Days', val: 3 as ReviewInterval },
                    { label: '7 Days', val: 7 as ReviewInterval },
                  ].map((opt) => {
                    const active = task.reviewIntervalDays === opt.val;
                    return (
                      <button
                        key={opt.label}
                        type="button"
                        onClick={() => {
                          if (opt.val === null) {
                            scheduleReview(category.id, task.id, null);
                          } else {
                            scheduleTaskReview(category.id, task.id, opt.val);
                            pushToast({
                              message: `Scheduled review in ${opt.val}d`,
                              type: 'success',
                            });
                          }
                        }}
                        className="rounded py-1 text-xs font-medium transition-colors"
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
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div
              className="flex items-center justify-between gap-2 px-5 py-3"
              style={{ borderTop: '1px solid var(--border-hairline)' }}
            >
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    startFocusForTask(category.id, task.id);
                    setSelectedNodeId(null);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    border: '1px solid var(--border-hairline)',
                  }}
                >
                  <Play className="h-3 w-3" />
                  <span>Focus 25m</span>
                </button>

                <button
                  type="button"
                  onClick={() => deleteTask(category.id, task.id)}
                  className="rounded-md p-1.5 text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-surface-hover)] hover:text-red-400"
                  aria-label="Delete step"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => toggleTask(category.id, task.id)}
                className={
                  task.completed
                    ? 'inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-semibold text-[var(--accent-emerald)]'
                    : 'btn-primary inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-semibold'
                }
                style={
                  task.completed
                    ? {
                        backgroundColor: 'var(--bg-surface)',
                        border: '1px solid var(--border-subtle)',
                      }
                    : undefined
                }
              >
                <Check className="h-3.5 w-3.5" />
                <span>{task.completed ? 'Completed' : 'Mark Complete'}</span>
              </button>
            </div>
          </motion.aside>
        </>
        )}
      </AnimatePresence>

      {task && (
        <>
          <QuizModal
            isOpen={quizOpen}
            onClose={() => setQuizOpen(false)}
            roadmapId={category.id}
            roadmapTitle={category.name}
            taskId={task.id}
            taskTitle={task.title}
            taskDescription={task.description || task.note}
            difficulty={task.difficulty}
            onQuizSaved={() => setQuizRefreshKey((k) => k + 1)}
          />

          <ReviewSessionModal
            isOpen={reviewNowOpen}
            dueItems={[{ roadmapId: category.id, roadmapTitle: category.name, task }]}
            onClose={() => setReviewNowOpen(false)}
          />
        </>
      )}
    </>
  );
}
