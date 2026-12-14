'use client';

import {
  ArrowRight,
  Calendar,
  CalendarDays,
  Check,
  Clock,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getStudySessions } from '@/lib/db';
import {
  addDaysToIso,
  formatDayHeader,
  generateSuggestedSchedule,
  getUnlockedIncompleteTasks,
  getUpcomingDates,
  resolvePlannedBlocksForDates,
  toISODate,
  type ScheduledBlock,
} from '@/lib/planner';
import { type PlannedTaskEntry, useStepifyStore } from '@/store/useStepifyStore';
import type { TaskPriority } from '@/types/stepify';

const BUDGET_OPTIONS = [30, 60, 90, 120, 180] as const;

const PRIORITY_LABELS: Record<TaskPriority, string> = {
  high: 'HIGH',
  medium: 'MED',
  low: 'LOW',
};

export function DailyPlannerView() {
  const categories = useStepifyStore((s) => s.categories);
  const dailyGoalMinutes = useStepifyStore((s) => s.dailyGoalMinutes);
  const plannedTasksByDate = useStepifyStore((s) => s.plannedTasksByDate);

  const setDailyGoalMinutes = useStepifyStore((s) => s.setDailyGoalMinutes);
  const assignTaskToDate = useStepifyStore((s) => s.assignTaskToDate);
  const removeTaskFromDate = useStepifyStore((s) => s.removeTaskFromDate);
  const setPlannedTasksForDates = useStepifyStore((s) => s.setPlannedTasksForDates);
  const setTaskStatus = useStepifyStore((s) => s.setTaskStatus);
  const recordTaskReview = useStepifyStore((s) => s.recordTaskReview);
  const startFocusForTask = useStepifyStore((s) => s.startFocusForTask);
  const pushToast = useStepifyStore((s) => s.pushToast);

  const todayIso = toISODate(new Date());
  const weekDates = useMemo(() => getUpcomingDates(new Date(), 7), [todayIso]);

  const [plannerTab, setPlannerTab] = useState<'today' | 'week'>('today');
  const [selectedDate, setSelectedDate] = useState<string>(todayIso);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerQuery, setPickerQuery] = useState('');
  const [focusedTodayMinutes, setFocusedTodayMinutes] = useState<number>(0);

  const autoSeededRef = useRef(false);

  // Hydrate today's logged focus minutes from Dexie
  useEffect(() => {
    let active = true;
    const loadTodaySessions = async () => {
      const sessions = await getStudySessions();
      if (!active) return;
      const mins = sessions
        .filter((s) => s.mode === 'focus' && toISODate(new Date(s.endedAt)) === todayIso)
        .reduce((sum, s) => sum + s.durationMinutes, 0);
      setFocusedTodayMinutes(mins);
    };
    void loadTodaySessions();
    return () => {
      active = false;
    };
  }, [todayIso, categories]);

  const blocksByDate = useMemo(
    () => resolvePlannedBlocksForDates(categories, plannedTasksByDate, weekDates, new Date()),
    [categories, plannedTasksByDate, weekDates]
  );

  const runAutoGenerate = useCallback(
    (silent = false) => {
      const dates = getUpcomingDates(new Date(), 7);
      const currentResolved = resolvePlannedBlocksForDates(
        categories,
        plannedTasksByDate,
        dates,
        new Date()
      );

      const preservedByDate: Record<string, PlannedTaskEntry[]> = {};
      const reservedMinutesByDate: Record<string, number> = {};
      const excludeTaskKeys = new Set<string>();

      for (const date of dates) {
        const completedBlocks = (currentResolved[date] || []).filter((b) => b.completed);
        preservedByDate[date] = completedBlocks.map((b) => ({
          roadmapId: b.roadmapId,
          taskId: b.taskId,
        }));
        reservedMinutesByDate[date] = completedBlocks.reduce(
          (sum, b) => sum + b.estimatedMinutes,
          0
        );
        for (const b of completedBlocks) {
          excludeTaskKeys.add(`${b.roadmapId}::${b.taskId}`);
        }
      }

      const generated = generateSuggestedSchedule(categories, {
        dailyMinutes: dailyGoalMinutes,
        startDate: new Date(),
        days: 7,
        reservedMinutesByDate,
        excludeTaskKeys,
      });

      const mergedUpdates: Record<string, PlannedTaskEntry[]> = {};
      for (const date of dates) {
        mergedUpdates[date] = [...(preservedByDate[date] || [])];
      }
      for (const block of generated) {
        if (!mergedUpdates[block.date]) mergedUpdates[block.date] = [];
        mergedUpdates[block.date].push({
          roadmapId: block.roadmapId,
          taskId: block.taskId,
        });
      }

      setPlannedTasksForDates(mergedUpdates);

      if (!silent) {
        pushToast({
          message:
            generated.length > 0
              ? `Scheduled ${generated.length} study block${generated.length === 1 ? '' : 's'} across 7 days`
              : 'All unlocked tasks are already complete or scheduled.',
          type: 'success',
        });
      }
    },
    [categories, plannedTasksByDate, dailyGoalMinutes, setPlannedTasksForDates, pushToast]
  );

  // Auto-populate once on first visit when no manual/generated schedule exists yet
  useEffect(() => {
    if (autoSeededRef.current) return;
    if (Object.keys(plannedTasksByDate).length === 0 && categories.length > 0) {
      autoSeededRef.current = true;
      runAutoGenerate(true);
    } else {
      autoSeededRef.current = true;
    }
  }, [plannedTasksByDate, categories.length, runAutoGenerate]);

  const activeDayIso = weekDates.includes(selectedDate) ? selectedDate : todayIso;
  const activeDayHeader = formatDayHeader(activeDayIso);
  const activeDayBlocks = blocksByDate[activeDayIso] || [];

  const plannedMinutes = activeDayBlocks.reduce((sum, b) => sum + b.estimatedMinutes, 0);
  const completedBlocks = activeDayBlocks.filter((b) => b.completed).length;
  const completedMinutes = activeDayBlocks
    .filter((b) => b.completed)
    .reduce((sum, b) => sum + b.estimatedMinutes, 0);
  const budgetPct =
    dailyGoalMinutes > 0
      ? Math.min(100, Math.round((plannedMinutes / dailyGoalMinutes) * 100))
      : 0;

  const scheduledTodayTaskIds = useMemo(
    () => new Set(activeDayBlocks.map((b) => `${b.roadmapId}::${b.taskId}`)),
    [activeDayBlocks]
  );

  const unlockedTasks = useMemo(() => {
    const all = getUnlockedIncompleteTasks(categories);
    const q = pickerQuery.trim().toLowerCase();
    return all.filter((item) => {
      if (scheduledTodayTaskIds.has(`${item.roadmapId}::${item.task.id}`)) return false;
      if (!q) return true;
      return (
        item.task.title.toLowerCase().includes(q) ||
        item.roadmapTitle.toLowerCase().includes(q)
      );
    });
  }, [categories, scheduledTodayTaskIds, pickerQuery]);

  const handleToggleBlockComplete = (block: ScheduledBlock) => {
    if (block.type === 'review' && !block.completed) {
      recordTaskReview(block.roadmapId, block.taskId, 'good');
      pushToast({ message: 'Review logged! Next SM-2 interval scheduled.', type: 'success' });
      return;
    }
    setTaskStatus(
      block.roadmapId,
      block.taskId,
      block.completed ? 'pending' : 'completed'
    );
  };

  const handleMoveToNextDay = (block: ScheduledBlock) => {
    const nextIso = addDaysToIso(activeDayIso, 1);
    removeTaskFromDate(activeDayIso, block.taskId);
    assignTaskToDate(nextIso, block.roadmapId, block.taskId);
    const nextHeader = formatDayHeader(nextIso);
    pushToast({
      message: `Moved to ${nextHeader.label === 'Tomorrow' ? 'Tomorrow' : nextHeader.subLabel}`,
      type: 'info',
    });
  };

  return (
    <div className="space-y-6">
      {/* Planner Header & Controls */}
      <div
        className="flex flex-col gap-4 pb-5 lg:flex-row lg:items-center lg:justify-between"
        style={{ borderBottom: '1px solid var(--border-hairline)' }}
      >
        <div>
          <div className="flex items-center gap-2">
            <CalendarDays className="h-4 w-4 text-[var(--text-secondary)]" />
            <h1 className="text-lg font-semibold tracking-tight text-[var(--text-primary)]">
              Daily Learning Planner
            </h1>
          </div>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Prioritizes due SM-2 reviews, active steps, and unlocked tasks within your daily budget.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Today vs 7-Day Week Switcher */}
          <div
            className="inline-flex items-center rounded-lg p-0.5"
            style={{
              backgroundColor: 'var(--bg-sidebar)',
              border: '1px solid var(--border-hairline)',
            }}
            role="group"
            aria-label="Planner view mode"
          >
            <button
              type="button"
              onClick={() => {
                setSelectedDate(todayIso);
                setPlannerTab('today');
              }}
              className="rounded-md px-2.5 py-1 text-xs font-medium transition-colors"
              style={{
                backgroundColor: plannerTab === 'today' ? 'var(--bg-surface-hover)' : 'transparent',
                color: plannerTab === 'today' ? 'var(--text-primary)' : 'var(--text-muted)',
              }}
            >
              Today
            </button>
            <button
              type="button"
              onClick={() => setPlannerTab('week')}
              className="rounded-md px-2.5 py-1 text-xs font-medium transition-colors"
              style={{
                backgroundColor: plannerTab === 'week' ? 'var(--bg-surface-hover)' : 'transparent',
                color: plannerTab === 'week' ? 'var(--text-primary)' : 'var(--text-muted)',
              }}
            >
              7-Day Week
            </button>
          </div>

          {/* Daily Study Budget Selector */}
          <div
            className="inline-flex items-center rounded-lg p-0.5"
            style={{
              backgroundColor: 'var(--bg-sidebar)',
              border: '1px solid var(--border-hairline)',
            }}
            role="group"
            aria-label="Daily study budget"
          >
            <span className="hidden px-2 text-[11px] text-[var(--text-muted)] sm:inline">
              Budget
            </span>
            {BUDGET_OPTIONS.map((mins) => {
              const active = dailyGoalMinutes === mins;
              return (
                <button
                  key={mins}
                  type="button"
                  onClick={() => setDailyGoalMinutes(mins)}
                  className="font-mono-num rounded-md px-2 py-1 text-[11px] font-medium transition-colors"
                  style={{
                    backgroundColor: active ? 'var(--bg-surface-hover)' : 'transparent',
                    color: active ? 'var(--text-primary)' : 'var(--text-muted)',
                  }}
                >
                  {mins}m
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => runAutoGenerate(false)}
            className="btn-primary inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Auto-Generate Schedule</span>
          </button>
        </div>
      </div>

      {plannerTab === 'today' ? (
        <div className="space-y-5">
          {/* Day Summary & Budget Progress */}
          <div
            className="rounded-lg p-4"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-hairline)',
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                  {activeDayHeader.label}
                </h2>
                <span className="font-mono-num text-xs text-[var(--text-muted)]">
                  {activeDayHeader.subLabel}
                </span>
                {activeDayIso !== todayIso && (
                  <button
                    type="button"
                    onClick={() => setSelectedDate(todayIso)}
                    className="rounded px-2 py-0.5 text-[11px] font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
                    style={{ border: '1px solid var(--border-hairline)' }}
                  >
                    Back to Today
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-4 text-xs">
                {activeDayIso === todayIso && focusedTodayMinutes > 0 && (
                  <span className="font-mono-num inline-flex items-center gap-1 text-[var(--accent-emerald)]">
                    <Clock className="h-3 w-3" />
                    {focusedTodayMinutes}m focused today
                  </span>
                )}
                <span className="font-mono-num text-[var(--text-secondary)]">
                  <strong className="text-[var(--text-primary)]">{completedBlocks}</strong>/
                  {activeDayBlocks.length} blocks done
                </span>
                <span className="font-mono-num text-[var(--text-secondary)]">
                  <strong className="text-[var(--text-primary)]">{plannedMinutes}m</strong> /{' '}
                  {dailyGoalMinutes}m planned
                  {completedMinutes > 0 ? ` (${completedMinutes}m done)` : ''}
                </span>
              </div>
            </div>

            <div
              className="mt-3 h-1.5 w-full overflow-hidden rounded-full"
              style={{ backgroundColor: 'var(--bg-input)' }}
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={dailyGoalMinutes}
              aria-valuenow={plannedMinutes}
            >
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${budgetPct}%`,
                  backgroundColor:
                    plannedMinutes > dailyGoalMinutes
                      ? 'var(--accent-amber)'
                      : 'var(--text-primary)',
                }}
              />
            </div>
          </div>

          {/* Add Task to Day Picker */}
          <div
            className="rounded-lg p-3"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-hairline)',
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setPickerOpen((prev) => !prev)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>
                  {activeDayHeader.isToday
                    ? 'Add Task to Today'
                    : `Add Task to ${activeDayHeader.label}`}
                </span>
              </button>
              <span className="font-mono-num text-[11px] text-[var(--text-muted)]">
                {unlockedTasks.length} unlocked available
              </span>
            </div>

            {pickerOpen && (
              <div
                className="mt-3 space-y-2.5 pt-3"
                style={{ borderTop: '1px solid var(--border-hairline)' }}
              >
                <input
                  type="text"
                  value={pickerQuery}
                  onChange={(e) => setPickerQuery(e.target.value)}
                  placeholder="Search unlocked tasks or roadmaps..."
                  dir="auto"
                  className="w-full rounded-md px-3 py-1.5 text-xs text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)]"
                  style={{
                    backgroundColor: 'var(--bg-input)',
                    border: '1px solid var(--border-hairline)',
                  }}
                />

                {unlockedTasks.length === 0 ? (
                  <p className="py-2 text-center text-xs text-[var(--text-muted)]">
                    No matching unlocked tasks left to add for this day.
                  </p>
                ) : (
                  <div className="max-h-52 space-y-1 overflow-y-auto pr-1">
                    {unlockedTasks.slice(0, 20).map(({ roadmapId, roadmapTitle, task }) => (
                      <div
                        key={`${roadmapId}_${task.id}`}
                        className="flex items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-xs hover:bg-[var(--bg-surface-hover)]"
                      >
                        <div className="min-w-0 flex-1">
                          <p
                            dir="auto"
                            className="truncate font-medium text-[var(--text-primary)]"
                          >
                            {task.title}
                          </p>
                          <p className="truncate text-[11px] text-[var(--text-muted)]" dir="auto">
                            {roadmapTitle} ·{' '}
                            <span className="font-mono-num">
                              {task.estimatedMinutes > 0 ? task.estimatedMinutes : 30}m
                            </span>
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            assignTaskToDate(activeDayIso, roadmapId, task.id);
                            pushToast({
                              message: `Scheduled "${task.title}" for ${activeDayHeader.label}`,
                              type: 'success',
                            });
                          }}
                          className="shrink-0 rounded px-2 py-1 text-[11px] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-input)]"
                          style={{ border: '1px solid var(--border-hairline)' }}
                        >
                          Add
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Day Blocks List */}
          {activeDayBlocks.length === 0 ? (
            <div
              className="flex flex-col items-center justify-center rounded-lg px-6 py-12 text-center"
              style={{
                backgroundColor: 'var(--bg-surface)',
                border: '1px solid var(--border-hairline)',
              }}
            >
              <Calendar className="h-6 w-6 text-[var(--text-muted)]" />
              <p className="mt-3 text-sm font-medium text-[var(--text-primary)]">
                Nothing scheduled for {activeDayHeader.label}
              </p>
              <p className="mt-1 max-w-sm text-xs text-[var(--text-muted)]">
                Click &ldquo;Auto-Generate Schedule&rdquo; above or use &ldquo;Add Task&rdquo; to
                fill your study plan.
              </p>
            </div>
          ) : (
            <div
              className="rounded-lg"
              style={{
                backgroundColor: 'var(--bg-surface)',
                border: '1px solid var(--border-hairline)',
              }}
            >
              {activeDayBlocks.map((block, idx) => (
                <div
                  key={block.id}
                  className="group flex flex-col gap-3 px-4 py-3 transition-colors hover:bg-[var(--bg-surface-hover)] sm:flex-row sm:items-center sm:justify-between"
                  style={{
                    borderBottom:
                      idx < activeDayBlocks.length - 1
                        ? '1px solid var(--border-hairline)'
                        : undefined,
                  }}
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <button
                      type="button"
                      onClick={() => handleToggleBlockComplete(block)}
                      className="mt-0.5 grid h-4.5 w-4.5 shrink-0 place-items-center rounded-[4px] transition-colors"
                      style={{
                        backgroundColor: block.completed
                          ? 'var(--accent-emerald)'
                          : 'transparent',
                        border: block.completed
                          ? '1px solid var(--accent-emerald)'
                          : '1px solid var(--border-subtle)',
                        color: '#0A0A0A',
                      }}
                      aria-label={
                        block.completed
                          ? `Mark "${block.taskTitle}" incomplete`
                          : `Mark "${block.taskTitle}" complete`
                      }
                    >
                      {block.completed && <Check className="h-3 w-3 stroke-[3]" />}
                    </button>

                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          dir="auto"
                          className={`text-[13px] font-medium ${
                            block.completed
                              ? 'text-[var(--text-muted)] line-through'
                              : 'text-[var(--text-primary)]'
                          }`}
                        >
                          {block.taskTitle}
                        </span>

                        {block.type === 'review' && (
                          <span
                            className="font-mono-num inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-semibold tracking-wider text-[var(--accent-amber)]"
                            style={{ border: '1px solid var(--border-subtle)' }}
                          >
                            <RotateCcw className="h-2.5 w-2.5" />
                            REVIEW
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 text-[11px] text-[var(--text-muted)]">
                        <span dir="auto" className="truncate max-w-[200px]">
                          {block.roadmapTitle}
                        </span>
                        <span>·</span>
                        <span className="font-mono-num">{PRIORITY_LABELS[block.priority]}</span>
                        <span>·</span>
                        <span className="font-mono-num">{block.estimatedMinutes}m</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1 self-end sm:self-center">
                    <button
                      type="button"
                      onClick={() => startFocusForTask(block.roadmapId, block.taskId)}
                      className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-input)] hover:text-[var(--text-primary)]"
                      style={{ border: '1px solid var(--border-hairline)' }}
                      title="Start 25m Focus session"
                    >
                      <Play className="h-3 w-3" />
                      <span>Start Focus</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleMoveToNextDay(block)}
                      className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-input)] hover:text-[var(--text-primary)]"
                      style={{ border: '1px solid var(--border-hairline)' }}
                      title={
                        activeDayHeader.isToday ? 'Move to Tomorrow' : 'Move to Next Day'
                      }
                    >
                      <ArrowRight className="h-3 w-3" />
                      <span className="hidden sm:inline">
                        {activeDayHeader.isToday ? 'Tomorrow' : '+1d'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => removeTaskFromDate(activeDayIso, block.taskId)}
                      className="rounded-md p-1.5 text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-input)] hover:text-red-400"
                      title="Remove from day"
                      aria-label={`Remove "${block.taskTitle}" from schedule`}
                    >
                      {activeDayBlocks.length === 1 ? (
                        <X className="h-3.5 w-3.5" />
                      ) : (
                        <Trash2 className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        /* 7-Day Week Grid View */
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
          {weekDates.map((dateIso) => {
            const info = formatDayHeader(dateIso);
            const blocks = blocksByDate[dateIso] || [];
            const dayMins = blocks.reduce((sum, b) => sum + b.estimatedMinutes, 0);
            const doneCount = blocks.filter((b) => b.completed).length;
            const dayPct =
              dailyGoalMinutes > 0
                ? Math.min(100, Math.round((dayMins / dailyGoalMinutes) * 100))
                : 0;

            return (
              <button
                key={dateIso}
                type="button"
                onClick={() => {
                  setSelectedDate(dateIso);
                  setPlannerTab('today');
                }}
                className="flex min-h-[210px] flex-col rounded-lg p-3 text-left transition-colors hover:bg-[var(--bg-surface-hover)]"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  border: info.isToday
                    ? '1.5px solid var(--text-primary)'
                    : '1px solid var(--border-hairline)',
                }}
              >
                <div className="flex w-full items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-[var(--text-primary)]">
                      {info.isToday ? 'Today' : info.weekdayShort}
                    </p>
                    <p className="font-mono-num text-[11px] text-[var(--text-muted)]">
                      {info.subLabel.split(',')[0]}
                    </p>
                  </div>
                  <span className="font-mono-num text-[11px] text-[var(--text-secondary)]">
                    {dayMins}/{dailyGoalMinutes}m
                  </span>
                </div>

                <div
                  className="mt-2.5 h-1 w-full overflow-hidden rounded-full"
                  style={{ backgroundColor: 'var(--bg-input)' }}
                >
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${dayPct}%`,
                      backgroundColor:
                        dayMins > dailyGoalMinutes
                          ? 'var(--accent-amber)'
                          : 'var(--text-primary)',
                    }}
                  />
                </div>

                <div className="mt-3 flex-1 space-y-1.5">
                  {blocks.length === 0 ? (
                    <p className="pt-4 text-center text-[11px] text-[var(--text-muted)]">
                      Open day
                    </p>
                  ) : (
                    blocks.slice(0, 4).map((b) => (
                      <div
                        key={b.id}
                        className="rounded px-2 py-1 text-[11px]"
                        style={{
                          backgroundColor: 'var(--bg-input)',
                          border: '1px solid var(--border-hairline)',
                        }}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span
                            dir="auto"
                            className={`truncate font-medium ${
                              b.completed
                                ? 'text-[var(--text-muted)] line-through'
                                : 'text-[var(--text-primary)]'
                            }`}
                          >
                            {b.taskTitle}
                          </span>
                          <span className="font-mono-num shrink-0 text-[10px] text-[var(--text-muted)]">
                            {b.estimatedMinutes}m
                          </span>
                        </div>
                        {b.type === 'review' && (
                          <span className="font-mono-num mt-0.5 block text-[9px] uppercase tracking-wider text-[var(--accent-amber)]">
                            Review
                          </span>
                        )}
                      </div>
                    ))
                  )}

                  {blocks.length > 4 && (
                    <p className="font-mono-num px-1 text-[10px] text-[var(--text-muted)]">
                      +{blocks.length - 4} more
                    </p>
                  )}
                </div>

                <div
                  className="mt-2.5 flex w-full items-center justify-between pt-2 text-[10px] text-[var(--text-muted)]"
                  style={{ borderTop: '1px solid var(--border-hairline)' }}
                >
                  <span className="font-mono-num">
                    {doneCount}/{blocks.length} done
                  </span>
                  <span>Focus day →</span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
