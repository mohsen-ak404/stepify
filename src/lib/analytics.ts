import { format, startOfDay, subDays } from 'date-fns';
import { addDaysToIso, toISODate } from '@/lib/planner';
import { getDueReviewItems } from '@/lib/sm2';
import type { QuizResult, RoadmapCategory, StudySession, TaskItem } from '@/types/stepify';

export interface QuizAttemptSummary {
  id: string;
  roadmapId: string;
  taskId: string;
  score: number;
  totalQuestions: number;
  percentage: number;
  passed: boolean;
  completedAt: number;
}

export interface QuizInsights {
  totalAttempts: number;
  uniqueTestedTasks: number;
  averageScorePct: number | null;
  masteryRatePct: number | null;
  recentAttempts: QuizAttemptSummary[];
}

export interface DailyStudyPoint {
  date: string; // YYYY-MM-DD
  label: string; // e.g. Dec 14
  minutes: number;
}

export interface StudyTimeInsights {
  totalLoggedMinutes: number;
  completedEstimatedMinutes: number;
  totalEstimatedMinutes: number;
  estimationAccuracyRatio: number | null;
  dailySeries: DailyStudyPoint[];
}

export interface Sm2HealthInsights {
  enrolledCount: number;
  dueTodayCount: number;
  upcoming7DaysCount: number;
  masteredCount: number;
  averageEaseFactor: number | null;
}

export interface RoadmapBreakdownRow {
  roadmapId: string;
  name: string;
  color: string;
  totalTasks: number;
  completedTasks: number;
  completionPct: number;
  quizAttempts: number;
  averageQuizScorePct: number | null;
  estimatedMinutes: number;
  completedEstimatedMinutes: number;
  loggedMinutes: number;
}

export interface PhaseBreakdownRow {
  phaseName: string;
  totalTasks: number;
  completedTasks: number;
  completionPct: number;
  quizAttempts: number;
  averageQuizScorePct: number | null;
  estimatedMinutes: number;
  loggedMinutes: number;
}

function isTaskDone(task: TaskItem): boolean {
  return Boolean(task.completed || task.status === 'completed');
}

function formatPct(score: number, totalQuestions: number): number {
  if (totalQuestions <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round((score / totalQuestions) * 100)));
}

/**
 * Computes quiz mastery metrics and newest-first recent attempts from Dexie `QuizResult[]`.
 */
export function computeQuizInsights(results: QuizResult[]): QuizInsights {
  if (results.length === 0) {
    return {
      totalAttempts: 0,
      uniqueTestedTasks: 0,
      averageScorePct: null,
      masteryRatePct: null,
      recentAttempts: [],
    };
  }

  const uniqueTaskKeys = new Set<string>();
  let pctSum = 0;
  let masteredCount = 0;

  const attempts: QuizAttemptSummary[] = results.map((r) => {
    uniqueTaskKeys.add(`${r.roadmapId}::${r.taskId}`);
    const percentage = formatPct(r.score, r.totalQuestions);
    const passed = percentage >= 80;
    pctSum += percentage;
    if (passed) masteredCount += 1;

    return {
      id: r.id,
      roadmapId: r.roadmapId,
      taskId: r.taskId,
      score: r.score,
      totalQuestions: r.totalQuestions,
      percentage,
      passed,
      completedAt: r.completedAt,
    };
  });

  attempts.sort((a, b) => b.completedAt - a.completedAt);

  return {
    totalAttempts: results.length,
    uniqueTestedTasks: uniqueTaskKeys.size,
    averageScorePct: Math.round(pctSum / results.length),
    masteryRatePct: Math.round((masteredCount / results.length) * 100),
    recentAttempts: attempts.slice(0, 5),
  };
}

/**
 * Aggregates logged focus minutes from `studySessions` and `task.actualMinutes`
 * without double-counting, computes completed task estimates & accuracy ratio,
 * and builds a 14-day daily study minutes series.
 */
export function computeStudyTimeInsights(
  categories: RoadmapCategory[],
  sessions: StudySession[],
  activeRoadmapId?: string,
  today: Date = new Date()
): StudyTimeInsights {
  const scopedCategories = activeRoadmapId
    ? categories.filter((c) => c.id === activeRoadmapId)
    : categories;

  const scopedFocusSessions = sessions.filter(
    (s) => s.mode === 'focus' && (!activeRoadmapId || s.roadmapId === activeRoadmapId)
  );

  // Sum session minutes keyed by (roadmapId::taskId) so we can reconcile with task.actualMinutes
  const sessionMinutesByTaskKey = new Map<string, number>();
  const knownTaskKeys = new Set<string>();

  for (const cat of scopedCategories) {
    for (const task of cat.tasks) {
      knownTaskKeys.add(`${cat.id}::${task.id}`);
    }
  }

  let unlinkedOrArchivedMinutes = 0;
  const dailyMinutesMap = new Map<string, number>();

  for (const session of scopedFocusSessions) {
    const mins = Math.max(0, Math.round(session.durationMinutes));
    const ts = session.endedAt || session.startedAt;
    if (Number.isFinite(ts) && ts > 0) {
      const dateKey = toISODate(new Date(ts));
      dailyMinutesMap.set(dateKey, (dailyMinutesMap.get(dateKey) || 0) + mins);
    }

    if (session.taskId) {
      const key = `${session.roadmapId}::${session.taskId}`;
      if (knownTaskKeys.has(key)) {
        sessionMinutesByTaskKey.set(key, (sessionMinutesByTaskKey.get(key) || 0) + mins);
      } else {
        unlinkedOrArchivedMinutes += mins;
      }
    } else {
      unlinkedOrArchivedMinutes += mins;
    }
  }

  let taskReconciledMinutes = 0;
  let completedEstimatedMinutes = 0;
  let totalEstimatedMinutes = 0;

  for (const cat of scopedCategories) {
    for (const task of cat.tasks) {
      const key = `${cat.id}::${task.id}`;
      const fromSessions = sessionMinutesByTaskKey.get(key) || 0;
      const fromTask = Math.max(0, Math.round(task.actualMinutes || 0));
      taskReconciledMinutes += Math.max(fromSessions, fromTask);

      const est = Math.max(0, Math.round(task.estimatedMinutes || 0));
      totalEstimatedMinutes += est;
      if (isTaskDone(task)) {
        completedEstimatedMinutes += est;
      }
    }
  }

  const totalLoggedMinutes = taskReconciledMinutes + unlinkedOrArchivedMinutes;
  const estimationAccuracyRatio =
    completedEstimatedMinutes > 0 && totalLoggedMinutes > 0
      ? Number((totalLoggedMinutes / completedEstimatedMinutes).toFixed(2))
      : null;

  const anchor = startOfDay(today);
  const dailySeries: DailyStudyPoint[] = [];
  for (let i = 13; i >= 0; i -= 1) {
    const dayDate = subDays(anchor, i);
    const iso = format(dayDate, 'yyyy-MM-dd');
    dailySeries.push({
      date: iso,
      label: format(dayDate, 'MMM d'),
      minutes: dailyMinutesMap.get(iso) || 0,
    });
  }

  return {
    totalLoggedMinutes,
    completedEstimatedMinutes,
    totalEstimatedMinutes,
    estimationAccuracyRatio,
    dailySeries,
  };
}

/**
 * Computes SM-2 spaced repetition health across the provided roadmaps.
 */
export function computeSm2Health(
  categories: RoadmapCategory[],
  today: Date = new Date()
): Sm2HealthInsights {
  const todayIso = toISODate(today);
  const next7Iso = addDaysToIso(todayIso, 7);
  const dueTodayCount = getDueReviewItems(categories, today).length;

  let enrolledCount = 0;
  let upcoming7DaysCount = 0;
  let masteredCount = 0;
  let easeSum = 0;

  for (const cat of categories) {
    for (const task of cat.tasks) {
      if (!task.reviewData) continue;
      enrolledCount += 1;
      easeSum += task.reviewData.easeFactor;

      if (task.reviewData.repetitions >= 3) {
        masteredCount += 1;
      }

      const nextDate = task.reviewData.nextReviewDate;
      if (nextDate && nextDate > todayIso && nextDate <= next7Iso) {
        upcoming7DaysCount += 1;
      }
    }
  }

  return {
    enrolledCount,
    dueTodayCount,
    upcoming7DaysCount,
    masteredCount,
    averageEaseFactor:
      enrolledCount > 0 ? Number((easeSum / enrolledCount).toFixed(2)) : null,
  };
}

/**
 * Computes per-roadmap completion, quiz average, and logged focus time breakdown.
 */
export function computeRoadmapBreakdown(
  categories: RoadmapCategory[],
  results: QuizResult[],
  sessions: StudySession[] = []
): RoadmapBreakdownRow[] {
  const quizByRoadmap = new Map<string, QuizResult[]>();
  for (const r of results) {
    const list = quizByRoadmap.get(r.roadmapId) || [];
    list.push(r);
    quizByRoadmap.set(r.roadmapId, list);
  }

  const sessionsByRoadmap = new Map<string, StudySession[]>();
  for (const s of sessions) {
    const list = sessionsByRoadmap.get(s.roadmapId) || [];
    list.push(s);
    sessionsByRoadmap.set(s.roadmapId, list);
  }

  return categories.map((cat) => {
    const totalTasks = cat.tasks.length;
    const completedTasks = cat.tasks.filter(isTaskDone).length;
    const completionPct = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    const quizList = quizByRoadmap.get(cat.id) || [];
    const quizInsights = computeQuizInsights(quizList);

    const timeInsights = computeStudyTimeInsights(
      [cat],
      sessionsByRoadmap.get(cat.id) || [],
      cat.id
    );

    return {
      roadmapId: cat.id,
      name: cat.name,
      color: cat.color,
      totalTasks,
      completedTasks,
      completionPct,
      quizAttempts: quizInsights.totalAttempts,
      averageQuizScorePct: quizInsights.averageScorePct,
      estimatedMinutes: timeInsights.totalEstimatedMinutes,
      completedEstimatedMinutes: timeInsights.completedEstimatedMinutes,
      loggedMinutes: timeInsights.totalLoggedMinutes,
    };
  });
}

/**
 * Computes per-phase completion, quiz average, estimated minutes, and focus minutes for a single roadmap.
 */
export function computePhaseBreakdown(
  roadmap: RoadmapCategory,
  results: QuizResult[],
  sessions: StudySession[] = []
): PhaseBreakdownRow[] {
  const phaseMap = new Map<string, TaskItem[]>();
  for (const task of roadmap.tasks) {
    const phaseName = task.phase.trim() || 'Core Topics';
    const list = phaseMap.get(phaseName) || [];
    list.push(task);
    phaseMap.set(phaseName, list);
  }

  const sessionMinutesByTask = new Map<string, number>();
  for (const s of sessions) {
    if (s.mode === 'focus' && s.roadmapId === roadmap.id && s.taskId) {
      sessionMinutesByTask.set(
        s.taskId,
        (sessionMinutesByTask.get(s.taskId) || 0) + Math.max(0, Math.round(s.durationMinutes))
      );
    }
  }

  const quizByTask = new Map<string, QuizResult[]>();
  for (const r of results) {
    if (r.roadmapId !== roadmap.id) continue;
    const list = quizByTask.get(r.taskId) || [];
    list.push(r);
    quizByTask.set(r.taskId, list);
  }

  const rows: PhaseBreakdownRow[] = [];
  for (const [phaseName, tasks] of phaseMap.entries()) {
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(isTaskDone).length;
    const completionPct = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    let estimatedMinutes = 0;
    let loggedMinutes = 0;
    const phaseQuizzes: QuizResult[] = [];

    for (const task of tasks) {
      estimatedMinutes += Math.max(0, Math.round(task.estimatedMinutes || 0));
      loggedMinutes += Math.max(
        sessionMinutesByTask.get(task.id) || 0,
        Math.max(0, Math.round(task.actualMinutes || 0))
      );
      const qList = quizByTask.get(task.id);
      if (qList) phaseQuizzes.push(...qList);
    }

    const quizInsights = computeQuizInsights(phaseQuizzes);

    rows.push({
      phaseName,
      totalTasks,
      completedTasks,
      completionPct,
      quizAttempts: quizInsights.totalAttempts,
      averageQuizScorePct: quizInsights.averageScorePct,
      estimatedMinutes,
      loggedMinutes,
    });
  }

  return rows;
}
