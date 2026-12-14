import { addDaysISO, getTodayISO } from '@/lib/utils';
import type { RoadmapCategory, SpacedRepetition, TaskItem } from '@/types/stepify';

export type ReviewRating = 'again' | 'hard' | 'good' | 'easy';

export interface DueReviewItem {
  roadmapId: string;
  roadmapTitle: string;
  task: TaskItem;
}

const RATING_TO_QUALITY: Record<ReviewRating, number> = {
  again: 1,
  hard: 3,
  good: 4,
  easy: 5,
};

/**
 * Pure SM-2 spaced repetition calculation.
 * - Default state: interval = 0, repetitions = 0, easeFactor = 2.5
 * - `again` (quality < 3): resets repetitions = 0, interval = 1
 * - `hard` / `good` / `easy`: advances repetitions and computes next interval & clamped easeFactor (>= 1.3)
 */
export function calculateSm2(
  current: SpacedRepetition | undefined,
  rating: ReviewRating,
  now: Date = new Date()
): SpacedRepetition {
  const prevInterval = current?.interval ?? 0;
  const prevReps = current?.repetitions ?? 0;
  const prevEase = current?.easeFactor ?? 2.5;

  const quality = RATING_TO_QUALITY[rating];

  let repetitions: number;
  let interval: number;

  if (quality < 3) {
    repetitions = 0;
    interval = 1;
  } else {
    repetitions = prevReps + 1;
    let baseInterval: number;
    if (repetitions === 1) {
      baseInterval = 1;
    } else if (repetitions === 2) {
      baseInterval = 6;
    } else {
      baseInterval = Math.round(prevInterval * prevEase);
    }

    if (rating === 'hard') {
      interval = Math.max(1, Math.round(baseInterval * 0.8));
    } else if (rating === 'easy') {
      interval = Math.max(1, Math.round(baseInterval * 1.3));
    } else {
      interval = Math.max(1, baseInterval);
    }
  }

  const rawEase = prevEase + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
  const easeFactor = Number(Math.max(1.3, rawEase).toFixed(2));
  const nextReviewDate = addDaysISO(now, interval);

  return {
    interval,
    repetitions,
    easeFactor,
    nextReviewDate,
  };
}

/**
 * Previews formatted next review intervals (`1d`, `6d`, etc.) for all 4 ratings.
 */
export function previewSm2Intervals(
  current?: SpacedRepetition,
  now: Date = new Date()
): Record<ReviewRating, string> {
  return {
    again: `${calculateSm2(current, 'again', now).interval}d`,
    hard: `${calculateSm2(current, 'hard', now).interval}d`,
    good: `${calculateSm2(current, 'good', now).interval}d`,
    easy: `${calculateSm2(current, 'easy', now).interval}d`,
  };
}

/**
 * Checks if a task is due for review today based on SM-2 `reviewData.nextReviewDate`
 * or legacy v1 `reviewDueAt`.
 */
export function isTaskDueForReview(task: TaskItem, today: Date = new Date()): boolean {
  const todayIso = getTodayISO(today);

  if (task.reviewData?.nextReviewDate) {
    return task.reviewData.nextReviewDate <= todayIso;
  }

  if (task.completed && task.reviewDueAt) {
    return task.reviewDueAt <= todayIso;
  }

  return false;
}

/**
 * Collects all tasks due for review across all roadmaps, ordered oldest-due first.
 */
export function getDueReviewItems(
  categories: RoadmapCategory[],
  today: Date = new Date()
): DueReviewItem[] {
  const items: DueReviewItem[] = [];

  for (const cat of categories) {
    for (const task of cat.tasks) {
      if (isTaskDueForReview(task, today)) {
        items.push({
          roadmapId: cat.id,
          roadmapTitle: cat.name,
          task,
        });
      }
    }
  }

  return items.sort((a, b) => {
    const dateA = a.task.reviewData?.nextReviewDate || a.task.reviewDueAt || '';
    const dateB = b.task.reviewData?.nextReviewDate || b.task.reviewDueAt || '';
    return dateA.localeCompare(dateB);
  });
}
