import type { ActivityLog, TaskItem } from '@/types/stepify';

export function getTodayISO(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addDaysISO(baseDate: Date, deltaDays: number): string {
  const d = new Date(baseDate);
  d.setDate(d.getDate() + deltaDays);
  return getTodayISO(d);
}

export function generateId(prefix = 'id'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 9)}`;
}

export function normalizeUrl(rawUrl: string): string {
  if (!rawUrl || typeof rawUrl !== 'string') return '';
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.href;
    }
    return '';
  } catch {
    return '';
  }
}

export function formatDomain(urlString: string): string {
  try {
    return new URL(urlString).hostname.replace(/^www\./, '');
  } catch {
    return 'Resource';
  }
}

/**
 * Calculates consecutive daily streak ending today (or yesterday if today has 0 so far).
 */
export function calculateStreak(activityLog: ActivityLog): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const todayIso = getTodayISO(today);
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayIso = getTodayISO(yesterday);

  let cursor: Date | null = null;
  if ((activityLog[todayIso] || 0) > 0) {
    cursor = new Date(today);
  } else if ((activityLog[yesterdayIso] || 0) > 0) {
    cursor = new Date(yesterday);
  } else {
    return 0;
  }

  let streak = 0;
  while (true) {
    const iso = getTodayISO(cursor);
    if ((activityLog[iso] || 0) > 0) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

const LEVEL_TITLES = [
  'Explorer',
  'Apprentice',
  'Builder',
  'Practitioner',
  'Craftsman',
  'Specialist',
  'Engineer',
  'Strategist',
  'Master',
  'Architect',
];

/**
 * Computes total XP from completed tasks across all categories (Easy=20, Medium=35, Hard=60)
 * plus a small streak bonus, returning Level 1..10 and progress inside current level.
 */
export function calculateXpAndLevel(
  allTasks: TaskItem[],
  streak: number
): {
  xp: number;
  level: number;
  title: string;
  progressPercent: number;
  nextLevelXp: number;
} {
  let xp = streak * 15;
  for (const t of allTasks) {
    if (!t.completed) continue;
    if (t.difficulty === 'easy') xp += 20;
    else if (t.difficulty === 'hard') xp += 60;
    else xp += 35;
  }

  const XP_PER_LEVEL = 150;
  const rawLevel = Math.floor(xp / XP_PER_LEVEL) + 1;
  const level = Math.min(10, rawLevel);
  const title = LEVEL_TITLES[level - 1] || 'Architect';
  const levelFloor = (level - 1) * XP_PER_LEVEL;
  const nextLevelXp = level * XP_PER_LEVEL;
  const progressPercent =
    level === 10 ? 100 : Math.min(100, Math.round(((xp - levelFloor) / XP_PER_LEVEL) * 100));

  return { xp, level, title, progressPercent, nextLevelXp };
}

/**
 * Estimates completion date for remaining tasks in active roadmap
 * based on the user's 14-day average daily completion pace.
 */
export function estimateCompletionDate(
  remainingTasks: number,
  activityLog: ActivityLog
): string {
  if (remainingTasks <= 0) return 'Completed!';

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  let last14Total = 0;
  for (let i = 0; i < 14; i++) {
    const iso = addDaysISO(today, -i);
    last14Total += activityLog[iso] || 0;
  }

  const pacePerDay = last14Total / 14;
  if (pacePerDay <= 0.05) {
    return 'Need more activity';
  }

  const daysNeeded = Math.ceil(remainingTasks / pacePerDay);
  const target = new Date(today);
  target.setDate(today.getDate() + Math.min(daysNeeded, 3650));

  return target.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: target.getFullYear() !== today.getFullYear() ? 'numeric' : undefined,
  });
}
