import { addDays, format, isToday, isTomorrow, parseISO, startOfDay } from 'date-fns';
import { getDueReviewItems, isTaskDueForReview } from '@/lib/sm2';
import type { RoadmapCategory, TaskItem, TaskPriority } from '@/types/stepify';

export interface ScheduledBlock {
  id: string;
  date: string; // YYYY-MM-DD
  roadmapId: string;
  roadmapTitle: string;
  taskId: string;
  taskTitle: string;
  estimatedMinutes: number;
  type: 'task' | 'review';
  priority: TaskPriority;
  completed: boolean;
}

export interface GenerateScheduleOptions {
  dailyMinutes: number;
  startDate?: Date;
  days?: number;
  reservedMinutesByDate?: Record<string, number>;
  excludeTaskKeys?: Set<string>;
}

export interface DayHeaderInfo {
  dateIso: string;
  label: string;
  subLabel: string;
  weekdayShort: string;
  dayNumber: string;
  isToday: boolean;
}

export interface UnlockedTaskOption {
  roadmapId: string;
  roadmapTitle: string;
  roadmapColor: string;
  task: TaskItem;
}

const PRIORITY_RANK: Record<TaskPriority, number> = {
  high: 0,
  medium: 1,
  low: 2,
};

/**
 * Formats a Date into an ISO `YYYY-MM-DD` calendar key.
 */
export function toISODate(date: Date = new Date()): string {
  return format(startOfDay(date), 'yyyy-MM-dd');
}

/**
 * Adds `deltaDays` days to an ISO `YYYY-MM-DD` date key cleanly.
 */
export function addDaysToIso(dateIso: string, deltaDays: number): string {
  return format(addDays(parseISO(dateIso), deltaDays), 'yyyy-MM-dd');
}

/**
 * Returns `days` consecutive ISO date keys starting from `startDate`.
 */
export function getUpcomingDates(startDate: Date = new Date(), days = 7): string[] {
  const safeDays = Math.max(1, days);
  const start = startOfDay(startDate);
  const dates: string[] = [];
  for (let i = 0; i < safeDays; i += 1) {
    dates.push(format(addDays(start, i), 'yyyy-MM-dd'));
  }
  return dates;
}

/**
 * Formats human-readable headers for a `YYYY-MM-DD` planner bucket.
 */
export function formatDayHeader(dateIso: string): DayHeaderInfo {
  const parsed = parseISO(dateIso);
  const today = isToday(parsed);
  const label = today
    ? 'Today'
    : isTomorrow(parsed)
      ? 'Tomorrow'
      : format(parsed, 'EEEE');

  return {
    dateIso,
    label,
    subLabel: format(parsed, 'MMM d, yyyy'),
    weekdayShort: format(parsed, 'EEE'),
    dayNumber: format(parsed, 'd'),
    isToday: today,
  };
}

/**
 * Checks whether a task has any incomplete prerequisite within the same roadmap.
 */
export function isTaskLockedInCategory(
  task: TaskItem,
  taskMap: Map<string, TaskItem>
): boolean {
  if (!task.prerequisiteIds || task.prerequisiteIds.length === 0) return false;
  return task.prerequisiteIds.some((pid) => {
    const prereq = taskMap.get(pid);
    return Boolean(prereq && !prereq.completed && prereq.status !== 'completed');
  });
}

/**
 * Collects all unlocked, incomplete tasks across all roadmaps in roadmap order.
 */
export function getUnlockedIncompleteTasks(
  categories: RoadmapCategory[]
): UnlockedTaskOption[] {
  const result: UnlockedTaskOption[] = [];

  for (const cat of categories) {
    const taskMap = new Map(cat.tasks.map((t) => [t.id, t]));
    for (const task of cat.tasks) {
      if (task.completed || task.status === 'completed') continue;
      if (isTaskLockedInCategory(task, taskMap)) continue;
      result.push({
        roadmapId: cat.id,
        roadmapTitle: cat.name,
        roadmapColor: cat.color,
        task,
      });
    }
  }

  return result;
}

/**
 * Pure deterministic 7-day learning schedule generator:
 * 1. Schedules due SM-2 reviews first (15 mins default).
 * 2. Schedules unlocked incomplete tasks ordered by `in_progress` -> priority -> roadmap order.
 * 3. Packs items into daily buckets respecting `dailyMinutes` without mutating store state.
 */
export function generateSuggestedSchedule(
  categories: RoadmapCategory[],
  options: GenerateScheduleOptions
): ScheduledBlock[] {
  const days = Math.max(1, options.days ?? 7);
  const dailyMinutes = Math.max(15, options.dailyMinutes || 90);
  const start = startOfDay(options.startDate ?? new Date());
  const dates = getUpcomingDates(start, days);

  const dayUsedMinutes: Record<string, number> = {};
  for (const d of dates) {
    dayUsedMinutes[d] = Math.max(0, options.reservedMinutesByDate?.[d] ?? 0);
  }

  const seenKeys = new Set<string>(options.excludeTaskKeys ?? []);
  const queue: Array<Omit<ScheduledBlock, 'id' | 'date'>> = [];

  // 1. Due SM-2 reviews first (15m blocks)
  const dueReviews = getDueReviewItems(categories, start);
  for (const item of dueReviews) {
    const key = `${item.roadmapId}::${item.task.id}`;
    if (seenKeys.has(key)) continue;
    seenKeys.add(key);

    queue.push({
      roadmapId: item.roadmapId,
      roadmapTitle: item.roadmapTitle,
      taskId: item.task.id,
      taskTitle: item.task.title,
      estimatedMinutes: 15,
      type: 'review',
      priority: item.task.priority || 'medium',
      completed: false,
    });
  }

  // 2. Unlocked incomplete tasks sorted by in_progress -> priority -> roadmap order
  interface RankedTaskCandidate {
    catIdx: number;
    taskIdx: number;
    statusRank: number;
    priorityRank: number;
    block: Omit<ScheduledBlock, 'id' | 'date'>;
  }

  const taskCandidates: RankedTaskCandidate[] = [];

  categories.forEach((cat, catIdx) => {
    const taskMap = new Map(cat.tasks.map((t) => [t.id, t]));
    cat.tasks.forEach((task, taskIdx) => {
      if (task.completed || task.status === 'completed') return;
      if (isTaskLockedInCategory(task, taskMap)) return;

      const key = `${cat.id}::${task.id}`;
      if (seenKeys.has(key)) return;
      seenKeys.add(key);

      const priority: TaskPriority = task.priority || 'medium';
      const statusRank = task.status === 'in_progress' ? 0 : 1;

      taskCandidates.push({
        catIdx,
        taskIdx,
        statusRank,
        priorityRank: PRIORITY_RANK[priority],
        block: {
          roadmapId: cat.id,
          roadmapTitle: cat.name,
          taskId: task.id,
          taskTitle: task.title,
          estimatedMinutes: task.estimatedMinutes > 0 ? task.estimatedMinutes : 30,
          type: 'task',
          priority,
          completed: false,
        },
      });
    });
  });

  taskCandidates.sort((a, b) => {
    if (a.statusRank !== b.statusRank) return a.statusRank - b.statusRank;
    if (a.priorityRank !== b.priorityRank) return a.priorityRank - b.priorityRank;
    if (a.catIdx !== b.catIdx) return a.catIdx - b.catIdx;
    return a.taskIdx - b.taskIdx;
  });

  for (const item of taskCandidates) {
    queue.push(item.block);
  }

  // 3. Greedy earliest-day bin packing within budget (allows oversized single item on empty day)
  const scheduled: ScheduledBlock[] = [];

  for (const item of queue) {
    const targetDate = dates.find(
      (d) => dayUsedMinutes[d] + item.estimatedMinutes <= dailyMinutes || dayUsedMinutes[d] === 0
    );
    if (!targetDate) continue;

    dayUsedMinutes[targetDate] += item.estimatedMinutes;
    scheduled.push({
      id: `blk_${targetDate}_${item.roadmapId}_${item.taskId}`,
      date: targetDate,
      ...item,
    });
  }

  return scheduled;
}

/**
 * Hydrates persisted `{ roadmapId, taskId }` assignments into live `ScheduledBlock`s.
 */
export function resolvePlannedBlocksForDates(
  categories: RoadmapCategory[],
  plannedTasksByDate: Record<string, Array<{ roadmapId: string; taskId: string }>>,
  dates: string[],
  now: Date = new Date()
): Record<string, ScheduledBlock[]> {
  const categoryMap = new Map(categories.map((c) => [c.id, c]));
  const taskMapsByCategory = new Map(
    categories.map((c) => [c.id, new Map(c.tasks.map((t) => [t.id, t]))])
  );

  const byDate: Record<string, ScheduledBlock[]> = {};

  for (const date of dates) {
    const rawEntries = plannedTasksByDate[date] || [];
    const seen = new Set<string>();
    const blocks: ScheduledBlock[] = [];

    for (const entry of rawEntries) {
      const dedupeKey = `${entry.roadmapId}::${entry.taskId}`;
      if (seen.has(dedupeKey)) continue;

      const cat = categoryMap.get(entry.roadmapId);
      const task = taskMapsByCategory.get(entry.roadmapId)?.get(entry.taskId);
      if (!cat || !task) continue;
      seen.add(dedupeKey);

      const dueForReview = isTaskDueForReview(task, now);
      const isReviewEntry =
        dueForReview ||
        ((task.completed || task.status === 'completed') &&
          Boolean(task.reviewData?.nextReviewDate || task.reviewDueAt));

      const estimatedMinutes = isReviewEntry
        ? 15
        : task.estimatedMinutes > 0
          ? task.estimatedMinutes
          : 30;

      const blockCompleted = dueForReview
        ? false
        : Boolean(task.completed || task.status === 'completed');

      blocks.push({
        id: `blk_${date}_${entry.roadmapId}_${entry.taskId}`,
        date,
        roadmapId: cat.id,
        roadmapTitle: cat.name,
        taskId: task.id,
        taskTitle: task.title,
        estimatedMinutes,
        type: isReviewEntry ? 'review' : 'task',
        priority: task.priority || 'medium',
        completed: blockCompleted,
      });
    }

    byDate[date] = blocks;
  }

  return byDate;
}
