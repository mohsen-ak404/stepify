'use client';

import { format } from 'date-fns';
import {
  AlertTriangle,
  Award,
  Brain,
  CheckCircle2,
  Clock,
  ExternalLink,
  Flame,
  GraduationCap,
  RotateCcw,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { ActivityHeatmap } from '@/components/ActivityHeatmap';
import {
  computePhaseBreakdown,
  computeQuizInsights,
  computeRoadmapBreakdown,
  computeSm2Health,
  computeStudyTimeInsights,
} from '@/lib/analytics';
import { getAllQuizResults, getAllStudySessions } from '@/lib/db';
import {
  calculateStreak,
  calculateXpAndLevel,
  estimateCompletionDate,
} from '@/lib/utils';
import { useStepifyStore } from '@/store/useStepifyStore';
import type { QuizResult, RoadmapCategory, StudySession, TaskItem } from '@/types/stepify';

interface AnalyticsDashboardProps {
  category: RoadmapCategory;
}

function formatDurationCompact(minutes: number): string {
  if (minutes <= 0) return '0m';
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hrs === 0) return `${mins}m`;
  if (mins === 0) return `${hrs}h`;
  return `${hrs}h ${mins}m`;
}

export function AnalyticsDashboard({ category }: AnalyticsDashboardProps) {
  const categories = useStepifyStore((s) => s.categories);
  const activityLog = useStepifyStore((s) => s.activityLog);
  const setActiveCategory = useStepifyStore((s) => s.setActiveCategory);
  const setViewMode = useStepifyStore((s) => s.setViewMode);
  const setSelectedNodeId = useStepifyStore((s) => s.setSelectedNodeId);

  const [scope, setScope] = useState<'active' | 'all'>('active');
  const [quizResults, setQuizResults] = useState<QuizResult[]>([]);
  const [studySessions, setStudySessions] = useState<StudySession[]>([]);
  const [hoveredDay, setHoveredDay] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    const loadDexieMetrics = async () => {
      const [quizzes, sessions] = await Promise.all([
        getAllQuizResults(),
        getAllStudySessions(),
      ]);
      if (!mounted) return;
      setQuizResults(quizzes);
      setStudySessions(sessions);
    };
    void loadDexieMetrics();
    return () => {
      mounted = false;
    };
  }, [categories]);

  const scopedCategories = useMemo(
    () => (scope === 'active' ? [category] : categories),
    [scope, category, categories]
  );

  const scopedTasks = useMemo(
    () => scopedCategories.flatMap((c) => c.tasks),
    [scopedCategories]
  );

  const totalTasks = scopedTasks.length;
  const completedTasks = scopedTasks.filter(
    (t) => t.completed || t.status === 'completed'
  ).length;
  const remainingTasks = Math.max(0, totalTasks - completedTasks);
  const completionPct =
    totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const scopedQuizResults = useMemo(
    () =>
      scope === 'active'
        ? quizResults.filter((r) => r.roadmapId === category.id)
        : quizResults,
    [scope, quizResults, category.id]
  );

  const quizInsights = useMemo(
    () => computeQuizInsights(scopedQuizResults),
    [scopedQuizResults]
  );

  const studyTimeInsights = useMemo(
    () =>
      computeStudyTimeInsights(
        categories,
        studySessions,
        scope === 'active' ? category.id : undefined
      ),
    [categories, studySessions, scope, category.id]
  );

  const sm2Health = useMemo(
    () => computeSm2Health(scopedCategories),
    [scopedCategories]
  );

  const roadmapRows = useMemo(
    () => computeRoadmapBreakdown(categories, quizResults, studySessions),
    [categories, quizResults, studySessions]
  );

  const phaseRows = useMemo(
    () => computePhaseBreakdown(category, quizResults, studySessions),
    [category, quizResults, studySessions]
  );

  const allGlobalTasks = useMemo(
    () => categories.flatMap((c) => c.tasks),
    [categories]
  );
  const streak = useMemo(() => calculateStreak(activityLog), [activityLog]);
  const xpInfo = useMemo(
    () => calculateXpAndLevel(allGlobalTasks, streak),
    [allGlobalTasks, streak]
  );
  const etaText = useMemo(
    () => estimateCompletionDate(remainingTasks, activityLog),
    [remainingTasks, activityLog]
  );

  // Lookup table for resolving quiz task & roadmap labels cleanly
  const taskLookup = useMemo(() => {
    const map = new Map<string, { taskTitle: string; roadmapName: string }>();
    for (const cat of categories) {
      for (const t of cat.tasks) {
        map.set(`${cat.id}::${t.id}`, {
          taskTitle: t.title,
          roadmapName: cat.name,
        });
      }
    }
    return map;
  }, [categories]);

  const needsReviewItems = useMemo(() => {
    const items: Array<{ roadmapId: string; roadmapName: string; task: TaskItem }> = [];
    for (const cat of scopedCategories) {
      for (const task of cat.tasks) {
        if (task.status === 'needs_review') {
          items.push({ roadmapId: cat.id, roadmapName: cat.name, task });
        }
      }
    }
    return items;
  }, [scopedCategories]);

  const maxStudyMinutes = useMemo(() => {
    const peak = Math.max(...studyTimeInsights.dailySeries.map((d) => d.minutes), 0);
    return peak > 0 ? peak : 60;
  }, [studyTimeInsights.dailySeries]);

  const total14DayMinutes = useMemo(
    () => studyTimeInsights.dailySeries.reduce((sum, d) => sum + d.minutes, 0),
    [studyTimeInsights.dailySeries]
  );

  const activeHoveredPoint = useMemo(
    () =>
      hoveredDay
        ? studyTimeInsights.dailySeries.find((d) => d.date === hoveredDay) || null
        : null,
    [hoveredDay, studyTimeInsights.dailySeries]
  );

  const handleOpenTask = (roadmapId: string, taskId: string) => {
    setActiveCategory(roadmapId);
    setViewMode('roadmap');
    setSelectedNodeId(taskId);
  };

  return (
    <div className="space-y-5">
      {/* Header & Scope Filter */}
      <div
        className="flex flex-col gap-3 pb-4 sm:flex-row sm:items-center sm:justify-between"
        style={{ borderBottom: '1px solid var(--border-hairline)' }}
      >
        <div>
          <h2 className="text-base font-semibold tracking-tight text-[var(--text-primary)]">
            Learning Insights
          </h2>
          <p className="mt-0.5 text-xs text-[var(--text-muted)]">
            Real-time metrics across quizzes, focus timer sessions, and SM-2 spaced repetition.
          </p>
        </div>

        <div
          className="inline-flex self-start rounded-lg p-0.5 sm:self-auto"
          style={{
            backgroundColor: 'var(--bg-sidebar)',
            border: '1px solid var(--border-hairline)',
          }}
          role="group"
          aria-label="Analytics Scope"
        >
          <button
            type="button"
            onClick={() => setScope('active')}
            className="rounded-md px-3 py-1 text-xs font-medium transition-colors"
            style={{
              backgroundColor: scope === 'active' ? 'var(--bg-surface-hover)' : 'transparent',
              color: scope === 'active' ? 'var(--text-primary)' : 'var(--text-muted)',
            }}
            aria-pressed={scope === 'active'}
          >
            Active Roadmap
          </button>
          <button
            type="button"
            onClick={() => setScope('all')}
            className="rounded-md px-3 py-1 text-xs font-medium transition-colors"
            style={{
              backgroundColor: scope === 'all' ? 'var(--bg-surface-hover)' : 'transparent',
              color: scope === 'all' ? 'var(--text-primary)' : 'var(--text-muted)',
            }}
            aria-pressed={scope === 'all'}
          >
            All Roadmaps
          </button>
        </div>
      </div>

      {/* Top KPI Strip (4 Monochrome Cards) */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {/* 1. Completion */}
        <div
          className="rounded-lg p-4"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-hairline)',
          }}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[var(--text-muted)]">Completion</span>
            <CheckCircle2 className="h-3.5 w-3.5 text-[var(--accent-emerald)]" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono-num text-2xl font-semibold text-[var(--text-primary)]">
              {completionPct}%
            </span>
            <span className="font-mono-num text-xs text-[var(--text-muted)]">
              {completedTasks}/{totalTasks}
            </span>
          </div>
          <div className="mt-3 h-[2px] w-full overflow-hidden bg-[var(--border-hairline)]">
            <div
              className="h-full transition-all duration-300"
              style={{
                width: `${completionPct}%`,
                backgroundColor: 'var(--accent-emerald)',
              }}
            />
          </div>
        </div>

        {/* 2. Quiz Mastery */}
        <div
          className="rounded-lg p-4"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-hairline)',
          }}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[var(--text-muted)]">Quiz Mastery</span>
            <GraduationCap className="h-3.5 w-3.5 text-[var(--text-secondary)]" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono-num text-2xl font-semibold text-[var(--text-primary)]">
              {quizInsights.averageScorePct !== null
                ? `${quizInsights.averageScorePct}%`
                : 'No quizzes yet'}
            </span>
          </div>
          <p className="font-mono-num mt-2.5 text-[11px] text-[var(--text-muted)]">
            {quizInsights.totalAttempts > 0
              ? `${quizInsights.totalAttempts} attempt${quizInsights.totalAttempts === 1 ? '' : 's'} · ${quizInsights.masteryRatePct}% ≥80%`
              : 'Test any step via Node Drawer'}
          </p>
        </div>

        {/* 3. Focus Time */}
        <div
          className="rounded-lg p-4"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-hairline)',
          }}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[var(--text-muted)]">Focus Time</span>
            <Clock className="h-3.5 w-3.5 text-[var(--text-secondary)]" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono-num text-2xl font-semibold text-[var(--text-primary)]">
              {formatDurationCompact(studyTimeInsights.totalLoggedMinutes)}
            </span>
            <span className="font-mono-num text-xs text-[var(--text-muted)]">
              logged
            </span>
          </div>
          <p className="font-mono-num mt-2.5 text-[11px] text-[var(--text-muted)]">
            {studyTimeInsights.estimationAccuracyRatio !== null
              ? `${studyTimeInsights.estimationAccuracyRatio}x actual/est (${formatDurationCompact(studyTimeInsights.completedEstimatedMinutes)} est)`
              : `${formatDurationCompact(studyTimeInsights.completedEstimatedMinutes)} est completed`}
          </p>
        </div>

        {/* 4. SM-2 Retention */}
        <div
          className="rounded-lg p-4"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-hairline)',
          }}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[var(--text-muted)]">SM-2 Retention</span>
            <Brain className="h-3.5 w-3.5 text-[var(--text-secondary)]" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono-num text-2xl font-semibold text-[var(--text-primary)]">
              {sm2Health.dueTodayCount}
            </span>
            <span className="text-xs text-[var(--text-muted)]">due today</span>
          </div>
          <p className="font-mono-num mt-2.5 text-[11px] text-[var(--text-muted)]">
            {sm2Health.enrolledCount > 0
              ? `${sm2Health.masteredCount} mastered · ease ${sm2Health.averageEaseFactor?.toFixed(2)}`
              : 'No cards enrolled yet'}
          </p>
        </div>
      </div>

      {/* 14-Day Study Activity Pure Monochrome Bar Chart + Streak/Consistency */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div
          className="rounded-lg p-4 lg:col-span-2"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-hairline)',
          }}
        >
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
                14-Day Study Activity
              </h3>
              <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                {activeHoveredPoint
                  ? `${activeHoveredPoint.label} (${activeHoveredPoint.date}) · ${activeHoveredPoint.minutes}m focus`
                  : total14DayMinutes > 0
                    ? `${formatDurationCompact(total14DayMinutes)} focused in the last 14 days`
                    : 'No focus sessions recorded in the last 14 days'}
              </p>
            </div>
            <span className="font-mono-num text-[11px] text-[var(--text-muted)]">
              peak {formatDurationCompact(maxStudyMinutes)}
            </span>
          </div>

          <div
            className="relative flex h-40 items-end gap-1.5 pt-4"
            style={{ borderBottom: '1px solid var(--border-hairline)' }}
            role="img"
            aria-label="14-day focus study minutes bar chart"
          >
            {/* Subtle 50% reference hairline */}
            <div
              className="pointer-events-none absolute inset-x-0 top-1/2 border-t border-dashed"
              style={{ borderColor: 'var(--border-hairline)' }}
            />

            {studyTimeInsights.dailySeries.map((day) => {
              const heightPct =
                day.minutes > 0
                  ? Math.max(8, Math.round((day.minutes / maxStudyMinutes) * 100))
                  : 3;
              const isHovered = hoveredDay === day.date;

              return (
                <div
                  key={day.date}
                  onMouseEnter={() => setHoveredDay(day.date)}
                  onMouseLeave={() => setHoveredDay(null)}
                  className="group relative flex h-full flex-1 flex-col items-center justify-end pb-1"
                  title={`${day.label}: ${day.minutes}m`}
                >
                  <div
                    className="w-full max-w-[26px] rounded-t-[3px] transition-all duration-150"
                    style={{
                      height: `${heightPct}%`,
                      backgroundColor:
                        day.minutes === 0
                          ? 'var(--border-hairline)'
                          : isHovered
                            ? 'var(--text-primary)'
                            : 'var(--text-secondary)',
                      opacity: day.minutes === 0 ? 0.55 : 1,
                    }}
                  />
                </div>
              );
            })}
          </div>

          <div className="font-mono-num mt-2 flex items-center justify-between text-[10px] text-[var(--text-muted)]">
            <span>{studyTimeInsights.dailySeries[0]?.label}</span>
            <span>{studyTimeInsights.dailySeries[6]?.label}</span>
            <span>Today</span>
          </div>
        </div>

        {/* Preserved Streak, XP & SM-2 Queue Summary Card */}
        <div
          className="flex flex-col justify-between gap-4 rounded-lg p-4"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-hairline)',
          }}
        >
          <div className="space-y-3">
            <h3 className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
              Consistency &amp; Pace
            </h3>

            <div className="grid grid-cols-2 gap-2.5">
              <div
                className="rounded-md p-2.5"
                style={{
                  backgroundColor: 'var(--bg-input)',
                  border: '1px solid var(--border-hairline)',
                }}
              >
                <span className="flex items-center gap-1 text-[11px] text-[var(--text-muted)]">
                  <Flame className="h-3 w-3 text-amber-500" />
                  Streak
                </span>
                <p className="font-mono-num mt-1 text-base font-semibold text-[var(--text-primary)]">
                  {streak}d
                </p>
              </div>

              <div
                className="rounded-md p-2.5"
                style={{
                  backgroundColor: 'var(--bg-input)',
                  border: '1px solid var(--border-hairline)',
                }}
              >
                <span className="flex items-center gap-1 text-[11px] text-[var(--text-muted)]">
                  <Award className="h-3 w-3" />
                  Level
                </span>
                <p className="font-mono-num mt-1 text-base font-semibold text-[var(--text-primary)]">
                  Lv.{xpInfo.level}
                </p>
              </div>
            </div>

            <div
              className="space-y-1.5 rounded-md p-3 text-xs"
              style={{
                backgroundColor: 'var(--bg-input)',
                border: '1px solid var(--border-hairline)',
              }}
            >
              <div className="flex items-center justify-between">
                <span className="text-[var(--text-muted)]">Est. Finish</span>
                <span className="font-mono-num font-medium text-[var(--text-primary)]">
                  {etaText}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[var(--text-muted)]">SM-2 Enrolled</span>
                <span className="font-mono-num text-[var(--text-secondary)]">
                  {sm2Health.enrolledCount}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[var(--text-muted)]">Due Next 7d</span>
                <span className="font-mono-num text-[var(--text-secondary)]">
                  {sm2Health.upcoming7DaysCount}
                </span>
              </div>
            </div>
          </div>

          <p className="font-mono-num text-[11px] text-[var(--text-muted)]">
            {xpInfo.xp} total XP · {xpInfo.title}
          </p>
        </div>
      </div>

      {/* Knowledge Check & Needs Review Panel */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Recent Quiz Attempts */}
        <div
          className="rounded-lg p-4"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-hairline)',
          }}
        >
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
              Knowledge Check &amp; Recent Quizzes
            </h3>
            {quizInsights.totalAttempts > 0 && (
              <span className="font-mono-num text-[11px] text-[var(--text-muted)]">
                {quizInsights.uniqueTestedTasks} tested step
                {quizInsights.uniqueTestedTasks === 1 ? '' : 's'}
              </span>
            )}
          </div>

          {quizInsights.recentAttempts.length === 0 ? (
            <div
              className="flex h-36 flex-col items-center justify-center rounded-md px-4 text-center"
              style={{
                backgroundColor: 'var(--bg-input)',
                border: '1px solid var(--border-hairline)',
              }}
            >
              <GraduationCap className="h-5 w-5 text-[var(--text-muted)]" />
              <p className="mt-2 text-xs font-medium text-[var(--text-secondary)]">
                No quizzes completed yet
              </p>
              <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                Open any roadmap step and run Knowledge Check to track retention here.
              </p>
            </div>
          ) : (
            <div className="space-y-1.5">
              {quizInsights.recentAttempts.map((attempt) => {
                const info = taskLookup.get(`${attempt.roadmapId}::${attempt.taskId}`);
                const dateLabel = format(new Date(attempt.completedAt), 'MMM d');
                return (
                  <button
                    key={attempt.id}
                    type="button"
                    onClick={() => {
                      if (info) handleOpenTask(attempt.roadmapId, attempt.taskId);
                    }}
                    disabled={!info}
                    className="flex w-full items-center justify-between gap-3 rounded-md px-3 py-2 text-left transition-colors hover:bg-[var(--bg-surface-hover)] disabled:opacity-70"
                    style={{
                      backgroundColor: 'var(--bg-input)',
                      border: '1px solid var(--border-hairline)',
                    }}
                  >
                    <div className="min-w-0 flex-1">
                      <p dir="auto" className="truncate text-xs font-medium text-[var(--text-primary)]">
                        {info?.taskTitle || 'Archived Step'}
                      </p>
                      <p className="truncate text-[11px] text-[var(--text-muted)]" dir="auto">
                        {info?.roadmapName || 'Roadmap'} ·{' '}
                        <span className="font-mono-num">{dateLabel}</span>
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <span className="font-mono-num text-xs font-semibold text-[var(--text-primary)]">
                        {attempt.score}/{attempt.totalQuestions} ({attempt.percentage}%)
                      </span>
                      <span
                        className="font-mono-num rounded px-1.5 py-0.5 text-[10px] font-medium"
                        style={{
                          border: `1px solid ${
                            attempt.passed
                              ? 'var(--accent-emerald)'
                              : 'var(--accent-amber)'
                          }`,
                          color: attempt.passed
                            ? 'var(--accent-emerald)'
                            : 'var(--accent-amber)',
                        }}
                      >
                        {attempt.passed ? 'PASS' : 'REVIEW'}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Tasks Marked Needs Review */}
        <div
          className="rounded-lg p-4"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-hairline)',
          }}
        >
          <div className="mb-3 flex items-center justify-between">
            <h3 className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
              <RotateCcw className="h-3 w-3" />
              Needs Review
            </h3>
            <span className="font-mono-num text-[11px] text-[var(--text-muted)]">
              {needsReviewItems.length}
            </span>
          </div>

          {needsReviewItems.length === 0 ? (
            <div
              className="flex h-36 flex-col items-center justify-center rounded-md px-4 text-center"
              style={{
                backgroundColor: 'var(--bg-input)',
                border: '1px solid var(--border-hairline)',
              }}
            >
              <AlertTriangle className="h-5 w-5 text-[var(--text-muted)]" />
              <p className="mt-2 text-xs font-medium text-[var(--text-secondary)]">
                Zero steps flagged for review
              </p>
              <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                Steps marked &ldquo;Needs Review&rdquo; or missed in SM-2 will appear here.
              </p>
            </div>
          ) : (
            <div className="max-h-56 space-y-1.5 overflow-y-auto pr-1">
              {needsReviewItems.map(({ roadmapId, roadmapName, task }) => (
                <button
                  key={`${roadmapId}_${task.id}`}
                  type="button"
                  onClick={() => handleOpenTask(roadmapId, task.id)}
                  className="group flex w-full items-center justify-between gap-2 rounded-md px-3 py-2 text-left transition-colors hover:bg-[var(--bg-surface-hover)]"
                  style={{
                    backgroundColor: 'var(--bg-input)',
                    border: '1px solid var(--border-hairline)',
                  }}
                >
                  <div className="min-w-0 flex-1">
                    <p dir="auto" className="truncate text-xs font-medium text-[var(--text-primary)]">
                      {task.title}
                    </p>
                    <p className="truncate text-[11px] text-[var(--text-muted)]" dir="auto">
                      {roadmapName}
                      {task.phase ? ` · ${task.phase}` : ''}
                    </p>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1 text-[11px] text-[var(--text-muted)] group-hover:text-[var(--text-primary)]">
                    <span>Open</span>
                    <ExternalLink className="h-3 w-3" />
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Estimated vs Actual Time & Roadmap / Phase Breakdown Table */}
      <div
        className="rounded-lg p-4"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-hairline)',
        }}
      >
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
            {scope === 'all'
              ? 'Roadmap Breakdown · Progress, Quiz Avg & Focus Time'
              : `Phase Breakdown · ${category.name}`}
          </h3>
          <span className="font-mono-num text-[11px] text-[var(--text-muted)]">
            Est vs. Actual Focus
          </span>
        </div>

        {(scope === 'all' ? roadmapRows.length : phaseRows.length) === 0 ? (
          <p className="py-6 text-center text-xs text-[var(--text-muted)]">
            No items available yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr
                  className="text-[11px] text-[var(--text-muted)]"
                  style={{ borderBottom: '1px solid var(--border-hairline)' }}
                >
                  <th className="py-2 pr-4 font-medium">
                    {scope === 'all' ? 'Roadmap' : 'Phase'}
                  </th>
                  <th className="px-3 py-2 font-medium">Progress</th>
                  <th className="px-3 py-2 font-medium">Quiz Avg</th>
                  <th className="px-3 py-2 font-medium">Est. Time</th>
                  <th className="pl-3 py-2 text-right font-medium">Focus Time</th>
                </tr>
              </thead>
              <tbody>
                {scope === 'all'
                  ? roadmapRows.map((row) => (
                      <tr
                        key={row.roadmapId}
                        className="transition-colors hover:bg-[var(--bg-surface-hover)]"
                        style={{ borderBottom: '1px solid var(--border-hairline)' }}
                      >
                        <td className="py-2.5 pr-4">
                          <button
                            type="button"
                            onClick={() => {
                              setActiveCategory(row.roadmapId);
                              setScope('active');
                            }}
                            className="flex items-center gap-2 text-left font-medium text-[var(--text-primary)] hover:underline"
                            dir="auto"
                          >
                            <span
                              className="h-2 w-2 shrink-0 rounded-full"
                              style={{ backgroundColor: row.color }}
                            />
                            <span className="truncate max-w-[220px]">{row.name}</span>
                          </button>
                        </td>
                        <td className="font-mono-num px-3 py-2.5 text-[var(--text-secondary)]">
                          {row.completedTasks}/{row.totalTasks} ({row.completionPct}%)
                        </td>
                        <td className="font-mono-num px-3 py-2.5 text-[var(--text-secondary)]">
                          {row.averageQuizScorePct !== null
                            ? `${row.averageQuizScorePct}%`
                            : '—'}
                        </td>
                        <td className="font-mono-num px-3 py-2.5 text-[var(--text-muted)]">
                          {formatDurationCompact(row.estimatedMinutes)}
                        </td>
                        <td className="font-mono-num py-2.5 pl-3 text-right font-medium text-[var(--text-primary)]">
                          {formatDurationCompact(row.loggedMinutes)}
                        </td>
                      </tr>
                    ))
                  : phaseRows.map((row) => (
                      <tr
                        key={row.phaseName}
                        className="transition-colors hover:bg-[var(--bg-surface-hover)]"
                        style={{ borderBottom: '1px solid var(--border-hairline)' }}
                      >
                        <td
                          dir="auto"
                          className="max-w-[240px] truncate py-2.5 pr-4 font-medium text-[var(--text-primary)]"
                        >
                          {row.phaseName}
                        </td>
                        <td className="font-mono-num px-3 py-2.5 text-[var(--text-secondary)]">
                          {row.completedTasks}/{row.totalTasks} ({row.completionPct}%)
                        </td>
                        <td className="font-mono-num px-3 py-2.5 text-[var(--text-secondary)]">
                          {row.averageQuizScorePct !== null
                            ? `${row.averageQuizScorePct}%`
                            : '—'}
                        </td>
                        <td className="font-mono-num px-3 py-2.5 text-[var(--text-muted)]">
                          {formatDurationCompact(row.estimatedMinutes)}
                        </td>
                        <td className="font-mono-num py-2.5 pl-3 text-right font-medium text-[var(--text-primary)]">
                          {formatDurationCompact(row.loggedMinutes)}
                        </td>
                      </tr>
                    ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Preserved 12-Week Activity Heatmap */}
      <div
        className="rounded-lg p-4"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-hairline)',
        }}
      >
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
            12-Week Activity Heatmap
          </h3>
          <span className="font-mono-num text-xs text-[var(--text-muted)]">
            {Object.values(activityLog).reduce((a, b) => a + b, 0)} completions
          </span>
        </div>
        <ActivityHeatmap activityLog={activityLog} />
      </div>
    </div>
  );
}
