import { temporal } from 'zundo';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { STARTER_TEMPLATES } from '@/data/templates';
import { calculateArcadeXp } from '@/lib/arcade';
import { dexieStorage } from '@/lib/db';
import {
  instantiateLanguageBookFromTemplate,
  LANGUAGE_STARTER_BOOKS,
} from '@/lib/languageTemplates';
import { migrateTaskInlinePhase } from '@/lib/parser';
import { calculateSm2, type ReviewRating } from '@/lib/sm2';
import { addDaysISO, generateId, getTodayISO } from '@/lib/utils';
import type {
  ActivityLog,
  ArcadeMode,
  ArcadeStats,
  Difficulty,
  FocusState,
  LanguageLevel,
  MistakeItem,
  Resource,
  ReviewInterval,
  RoadmapCategory,
  RoadmapTemplate,
  Subtask,
  TargetLanguage,
  TaskItem,
  TaskStatus,
  ThemeMode,
  ToastMessage,
  ViewMode,
  VocabArticle,
  VocabItem,
} from '@/types/stepify';

const LAUNCHER_DISMISSED_SESSION_KEY = 'stepify_launcher_dismissed_v3';
const SIDEBAR_COLLAPSED_STORAGE_KEY = 'stepify_sidebar_collapsed_v1';

function readSidebarCollapsedStorage(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(SIDEBAR_COLLAPSED_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

function writeSidebarCollapsedStorage(collapsed: boolean) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      SIDEBAR_COLLAPSED_STORAGE_KEY,
      collapsed ? 'true' : 'false'
    );
  } catch {
    // Ignore storage errors
  }
}

function isLauncherDismissedInSession(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.sessionStorage.getItem(LAUNCHER_DISMISSED_SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

function writeLauncherDismissedInSession(dismissed: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    if (dismissed) {
      window.sessionStorage.setItem(LAUNCHER_DISMISSED_SESSION_KEY, '1');
    } else {
      window.sessionStorage.removeItem(LAUNCHER_DISMISSED_SESSION_KEY);
    }
  } catch {
    // Ignore storage access errors in restricted environments
  }
}

export interface PlannedTaskEntry {
  roadmapId: string;
  taskId: string;
}

export interface StepifyPersistedData {
  categories: RoadmapCategory[];
  activeCategoryId: string | null;
  viewMode: ViewMode;
  theme: ThemeMode;
  activityLog: ActivityLog;
  dailyGoalMinutes: number;
  plannedTasksByDate: Record<string, PlannedTaskEntry[]>;
  mistakeBank: MistakeItem[];
  arcadeStats: ArcadeStats;
  arcadeXp: number;
  sidebarCollapsed?: boolean;
}

export type StepifyTemporalSnapshot = Pick<
  StepifyPersistedData,
  'categories' | 'activeCategoryId' | 'activityLog'
>;

export type NewResourceInput = {
  id?: string;
  title: string;
  url: string;
  type?: Resource['type'];
  completed?: boolean;
  isFavorite?: boolean;
  rating?: number;
  notes?: string;
};

interface StepifyStore extends StepifyPersistedData {
  // Ephemeral UI state
  hasHydrated: boolean;
  _hasHydrated: boolean;
  selectedNodeId: string | null;
  isPlannerView: boolean;
  showLauncher: boolean;
  focus: FocusState;
  toasts: ToastMessage[];

  setHasHydrated: (val: boolean) => void;
  setTheme: (theme: ThemeMode) => void;
  setViewMode: (mode: ViewMode) => void;
  setPlannerView: (open: boolean) => void;
  setShowLauncher: (show: boolean) => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  toggleSidebar: () => void;
  setActiveCategory: (categoryId: string) => void;
  setSelectedNodeId: (taskId: string | null) => void;

  // Category CRUD
  createCategory: (name: string, color: string) => string;
  updateCategory: (categoryId: string, name: string, color: string) => void;
  deleteCategory: (categoryId: string) => void;
  togglePhaseCollapse: (categoryId: string, phaseName: string) => void;
  importTemplate: (template: RoadmapTemplate) => string;
  importSharedRoadmap: (payload: {
    name: string;
    color: string;
    tasks: Array<{
      t: string;
      p?: string;
      d?: Difficulty;
      m?: number;
      n?: string;
      u?: string;
      c?: boolean;
    }>;
  }) => string;

  // Task CRUD (v1 + backward-compatible)
  addTask: (
    categoryId: string,
    title: string,
    options?: {
      phase?: string;
      difficulty?: Difficulty;
      estimatedMinutes?: number;
    }
  ) => void;
  importParsedTasks: (
    categoryId: string,
    items: Array<{
      title: string;
      phase: string;
      difficulty: Difficulty;
      estimatedMinutes: number;
    }>
  ) => number;
  toggleTask: (categoryId: string, taskId: string) => void;
  updateTask: (categoryId: string, taskId: string, patch: Partial<TaskItem>) => void;
  deleteTask: (categoryId: string, taskId: string) => void;
  reorderTasks: (categoryId: string, sourceId: string, targetId: string, insertAfter: boolean) => void;
  scheduleReview: (categoryId: string, taskId: string, intervalDays: ReviewInterval | null) => void;
  markReviewed: (categoryId: string, taskId: string) => void;

  // Stepify v2 task actions
  setTaskStatus: (roadmapId: string, taskId: string, status: TaskStatus) => void;
  addSubtask: (roadmapId: string, taskId: string, title: string) => void;
  toggleSubtask: (roadmapId: string, taskId: string, subtaskId: string) => void;
  deleteSubtask: (roadmapId: string, taskId: string, subtaskId: string) => void;
  addResource: (roadmapId: string, taskId: string, resource: NewResourceInput) => void;
  updateResource: (
    roadmapId: string,
    taskId: string,
    resourceId: string,
    patch: Partial<Resource>
  ) => void;
  deleteResource: (roadmapId: string, taskId: string, resourceId: string) => void;
  setTaskPrerequisites: (roadmapId: string, taskId: string, prerequisiteIds: string[]) => void;
  isTaskLocked: (roadmapId: string, taskId: string) => boolean;
  recordTaskReview: (roadmapId: string, taskId: string, rating: ReviewRating) => void;
  scheduleTaskReview: (roadmapId: string, taskId: string, daysFromNow?: number) => void;

  // Backup portability
  replaceAllData: (data: Partial<StepifyPersistedData>) => void;

  // Daily Planner & Focus Time Tracking
  setDailyGoalMinutes: (minutes: number) => void;
  assignTaskToDate: (date: string, roadmapId: string, taskId: string) => void;
  removeTaskFromDate: (date: string, taskId: string) => void;
  setPlannedTasksForDates: (updates: Record<string, PlannedTaskEntry[]>) => void;
  logTaskMinutes: (roadmapId: string, taskId: string, minutes: number) => void;

  // Stepify v3 Language Studio actions
  createLanguageBook: (input: {
    templateId?: string;
    title?: string;
    targetLanguage?: TargetLanguage;
    level?: LanguageLevel;
    description?: string;
    color?: string;
  }) => string;
  addLanguageChapter: (
    bookId: string,
    input: {
      phase?: string;
      title: string;
      grammarSummary?: string;
      readingPassage?: string;
    }
  ) => string | null;
  addExtractedChapter: (
    bookId: string,
    input: {
      chapterTitle: string;
      phase?: string;
      vocabItems: VocabItem[];
      grammarSummary?: string;
      readingPassage?: string;
    }
  ) => string | null;
  addVocabItem: (
    bookId: string,
    chapterTaskId: string,
    item: Omit<VocabItem, 'id'> & { id?: string }
  ) => void;
  toggleVocabMastered: (bookId: string, chapterTaskId: string, vocabId: string) => void;
  deleteVocabItem: (bookId: string, chapterTaskId: string, vocabId: string) => void;

  // Stepify v3 Phase 2 Arcade & Mistake Bank actions
  recordMistake: (input: {
    roadmapId: string;
    taskId: string;
    vocabId: string;
    word: string;
    article?: VocabArticle;
    meaning: string;
    targetLanguage: TargetLanguage;
    mode: ArcadeMode;
  }) => void;
  resolveMistake: (vocabId: string) => void;
  recordArcadeResult: (result: {
    score: number;
    maxCombo: number;
    correctCount: number;
  }) => number;

  // Focus Timer
  startFocusForTask: (categoryId: string, taskId: string) => void;
  setFocusMode: (mode: 'focus' | 'break') => void;
  toggleFocusRunning: () => void;
  tickFocusTimer: () => boolean;
  resetFocusTimer: () => void;
  closeFocus: () => void;

  // Toasts
  pushToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
}

/**
 * Checks whether adding `candidatePrereqId` as a prerequisite of `taskId`
 * would introduce a direct or transitive cycle.
 */
function wouldCreatePrerequisiteCycle(
  tasks: TaskItem[],
  taskId: string,
  candidatePrereqId: string
): boolean {
  if (candidatePrereqId === taskId) return true;
  const taskMap = new Map(tasks.map((t) => [t.id, t]));
  const visited = new Set<string>();
  const stack = [candidatePrereqId];

  while (stack.length > 0) {
    const currentId = stack.pop()!;
    if (currentId === taskId) return true;
    if (visited.has(currentId)) continue;
    visited.add(currentId);

    const current = taskMap.get(currentId);
    if (!current?.prerequisiteIds) continue;
    for (const nextPrereq of current.prerequisiteIds) {
      if (!visited.has(nextPrereq)) {
        stack.push(nextPrereq);
      }
    }
  }

  return false;
}

/**
 * Builds rich first-load seed data ("JavaScript 0 to 100") with 3 phases,
 * 3 completed tasks, 1 task due for review, and 14 days of realistic activity history.
 */
function createSeedData(): StepifyPersistedData {
  const jsTpl = STARTER_TEMPLATES[0];
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayIso = getTodayISO(today);
  const now = Date.now();
  const catId = generateId('cat');

  const tasks: TaskItem[] = jsTpl.tasks.map((t, idx) => {
    const isCompleted = idx < 3;
    const completedDate =
      idx === 0
        ? addDaysISO(today, -2)
        : idx === 1
          ? addDaysISO(today, -1)
          : idx === 2
            ? todayIso
            : null;

    return {
      id: generateId('task'),
      title: t.title,
      phase: t.phase,
      completed: isCompleted,
      status: isCompleted ? 'completed' : 'pending',
      difficulty: t.difficulty,
      estimatedMinutes: t.estimatedMinutes,
      note: t.note || '',
      url: t.url || '',
      completedAt: completedDate,
      reviewIntervalDays: idx === 1 ? 3 : null,
      reviewDueAt: idx === 1 ? todayIso : null,
      reviewData:
        idx === 1
          ? {
              interval: 3,
              repetitions: 1,
              easeFactor: 2.5,
              nextReviewDate: todayIso,
            }
          : undefined,
      createdAt: now - (jsTpl.tasks.length - idx) * 1000,
    };
  });

  const sampleActivity: ActivityLog = {
    [addDaysISO(today, -12)]: 1,
    [addDaysISO(today, -10)]: 2,
    [addDaysISO(today, -8)]: 1,
    [addDaysISO(today, -6)]: 3,
    [addDaysISO(today, -4)]: 2,
    [addDaysISO(today, -3)]: 1,
    [addDaysISO(today, -2)]: 2,
    [addDaysISO(today, -1)]: 3,
    [todayIso]: 2,
  };

  return {
    categories: [
      {
        id: catId,
        name: jsTpl.name,
        color: jsTpl.color,
        viewMode: 'roadmap',
        collapsedPhases: [],
        tasks,
        createdAt: now,
      },
    ],
    activeCategoryId: catId,
    viewMode: 'roadmap',
    theme: 'obsidian',
    activityLog: sampleActivity,
    dailyGoalMinutes: 90,
    plannedTasksByDate: {},
    mistakeBank: [],
    arcadeStats: {
      bestScore: 0,
      bestCombo: 0,
      gamesPlayed: 0,
      totalCorrect: 0,
    },
    arcadeXp: 0,
    sidebarCollapsed: false,
  };
}

const seed = createSeedData();

/**
 * Storage adapter abstraction: IndexedDB via Dexie (`dexieStorage`) with
 * Zundo temporal undo/redo (`limit: 50`) tracking roadmap & task data only.
 */
export const useStepifyStore = create<StepifyStore>()(
  persist(
    temporal(
      (set, get) => ({
        ...seed,
        hasHydrated: false,
        _hasHydrated: false,
        selectedNodeId: null,
        isPlannerView: false,
        showLauncher: true,
        focus: {
          taskId: null,
          categoryId: null,
          mode: 'focus',
          durationSec: 25 * 60,
          remainingSec: 25 * 60,
          isRunning: false,
        },
        toasts: [],

        setHasHydrated: (val) => set({ hasHydrated: val, _hasHydrated: val }),

        setTheme: (theme) => set({ theme }),

        setViewMode: (mode) => {
          writeLauncherDismissedInSession(true);
          set((state) => ({
            viewMode: mode,
            isPlannerView: false,
            showLauncher: false,
            categories: state.categories.map((cat) =>
              cat.id === state.activeCategoryId ? { ...cat, viewMode: mode } : cat
            ),
          }));
        },

        setPlannerView: (open) => {
          writeLauncherDismissedInSession(true);
          set({ isPlannerView: open, showLauncher: false });
        },

        setShowLauncher: (show) => {
          writeLauncherDismissedInSession(!show);
          set({ showLauncher: show });
        },

        setSidebarCollapsed: (collapsed) => {
          writeSidebarCollapsedStorage(collapsed);
          set({ sidebarCollapsed: collapsed });
        },

        toggleSidebar: () => {
          set((state) => {
            const next = !state.sidebarCollapsed;
            writeSidebarCollapsedStorage(next);
            return { sidebarCollapsed: next };
          });
        },

        setActiveCategory: (categoryId) => {
          writeLauncherDismissedInSession(true);
          set({
            activeCategoryId: categoryId,
            selectedNodeId: null,
            isPlannerView: false,
            showLauncher: false,
          });
        },

        setSelectedNodeId: (taskId) => set({ selectedNodeId: taskId }),

        createCategory: (name, color) => {
          const trimmed = name.trim();
          const id = generateId('cat');
          const now = Date.now();
          const newCat: RoadmapCategory = {
            id,
            name: trimmed || 'Untitled Roadmap',
            color,
            viewMode: get().viewMode,
            collapsedPhases: [],
            tasks: [],
            createdAt: now,
            updatedAt: now,
          };
          writeLauncherDismissedInSession(true);
          set((state) => ({
            categories: [...state.categories, newCat],
            activeCategoryId: id,
            selectedNodeId: null,
            isPlannerView: false,
            showLauncher: false,
          }));
          return id;
        },

        updateCategory: (categoryId, name, color) => {
          const trimmed = name.trim();
          if (!trimmed) return;
          set((state) => ({
            categories: state.categories.map((cat) =>
              cat.id === categoryId
                ? { ...cat, name: trimmed, color, updatedAt: Date.now() }
                : cat
            ),
          }));
        },

        deleteCategory: (categoryId) => {
          const state = get();
          const index = state.categories.findIndex((c) => c.id === categoryId);
          if (index === -1) return;
          const removed = state.categories[index];
          const prevActive = state.activeCategoryId;

          const nextCategories = state.categories.filter((c) => c.id !== categoryId);
          let nextActive = prevActive;
          if (prevActive === categoryId) {
            nextActive = nextCategories[index]?.id || nextCategories[index - 1]?.id || null;
          }

          set({
            categories: nextCategories,
            activeCategoryId: nextActive,
            selectedNodeId: null,
          });

          get().pushToast({
            message: `Deleted "${removed.name}"`,
            type: 'info',
            undoLabel: 'Undo',
            onUndo: () => {
              set((curr) => {
                const restored = [...curr.categories];
                restored.splice(Math.min(index, restored.length), 0, removed);
                return {
                  categories: restored,
                  activeCategoryId: removed.id,
                };
              });
            },
          });
        },

        togglePhaseCollapse: (categoryId, phaseName) =>
          set((state) => ({
            categories: state.categories.map((cat) => {
              if (cat.id !== categoryId) return cat;
              const exists = cat.collapsedPhases.includes(phaseName);
              return {
                ...cat,
                collapsedPhases: exists
                  ? cat.collapsedPhases.filter((p) => p !== phaseName)
                  : [...cat.collapsedPhases, phaseName],
              };
            }),
          })),

        importTemplate: (template) => {
          const id = generateId('cat');
          const now = Date.now();
          const newCat: RoadmapCategory = {
            id,
            name: template.name,
            color: template.color,
            description: template.description,
            viewMode: 'roadmap',
            collapsedPhases: [],
            tasks: template.tasks.map((t, idx) => ({
              id: generateId('task'),
              title: t.title,
              phase: t.phase,
              completed: false,
              status: 'pending',
              difficulty: t.difficulty,
              estimatedMinutes: t.estimatedMinutes,
              note: t.note || '',
              url: t.url || '',
              completedAt: null,
              reviewIntervalDays: null,
              reviewDueAt: null,
              createdAt: now + idx,
            })),
            createdAt: now,
            updatedAt: now,
          };
          writeLauncherDismissedInSession(true);
          set((state) => ({
            categories: [...state.categories, newCat],
            activeCategoryId: id,
            viewMode: 'roadmap',
            selectedNodeId: null,
            isPlannerView: false,
            showLauncher: false,
          }));
          return id;
        },

        importSharedRoadmap: (payload) => {
          const id = generateId('cat');
          const now = Date.now();
          const today = getTodayISO();
          const newCat: RoadmapCategory = {
            id,
            name: payload.name.trim() || 'Shared Roadmap',
            color: payload.color || '#6366F1',
            viewMode: 'roadmap',
            collapsedPhases: [],
            tasks: payload.tasks.map((t, idx) => {
              const completed = Boolean(t.c);
              return {
                id: generateId('task'),
                title: String(t.t || 'Untitled Step').slice(0, 240),
                phase: typeof t.p === 'string' ? t.p : '',
                completed,
                status: completed ? 'completed' : 'pending',
                difficulty: t.d === 'easy' || t.d === 'hard' ? t.d : 'medium',
                estimatedMinutes: typeof t.m === 'number' && t.m > 0 ? t.m : 30,
                note: typeof t.n === 'string' ? t.n : '',
                url: typeof t.u === 'string' ? t.u : '',
                completedAt: completed ? today : null,
                reviewIntervalDays: null,
                reviewDueAt: null,
                createdAt: now + idx,
              };
            }),
            createdAt: now,
            updatedAt: now,
          };
          writeLauncherDismissedInSession(true);
          set((state) => ({
            categories: [...state.categories, newCat],
            activeCategoryId: id,
            viewMode: 'roadmap',
            selectedNodeId: null,
            isPlannerView: false,
            showLauncher: false,
          }));
          return id;
        },

        addTask: (categoryId, title, options) => {
          const trimmed = title.trim();
          if (!trimmed) return;
          set((state) => ({
            categories: state.categories.map((cat) => {
              if (cat.id !== categoryId) return cat;
              const lastPhaseTask = [...cat.tasks].reverse().find((t) => t.phase.trim());
              const phase =
                options?.phase !== undefined
                  ? options.phase.trim()
                  : lastPhaseTask
                    ? lastPhaseTask.phase
                    : '';

              const task: TaskItem = {
                id: generateId('task'),
                title: trimmed,
                phase,
                completed: false,
                status: 'pending',
                difficulty: options?.difficulty || 'medium',
                estimatedMinutes: options?.estimatedMinutes || 30,
                note: '',
                url: '',
                completedAt: null,
                reviewIntervalDays: null,
                reviewDueAt: null,
                createdAt: Date.now(),
              };
              return { ...cat, tasks: [...cat.tasks, task], updatedAt: Date.now() };
            }),
          }));
        },

        importParsedTasks: (categoryId, items) => {
          if (items.length === 0) return 0;
          const now = Date.now();
          set((state) => ({
            categories: state.categories.map((cat) => {
              if (cat.id !== categoryId) return cat;
              const created: TaskItem[] = items.map((item, idx) => ({
                id: generateId('task'),
                title: item.title,
                phase: item.phase,
                completed: false,
                status: 'pending',
                difficulty: item.difficulty,
                estimatedMinutes: item.estimatedMinutes,
                note: '',
                url: '',
                completedAt: null,
                reviewIntervalDays: null,
                reviewDueAt: null,
                createdAt: now + idx,
              }));
              return { ...cat, tasks: [...cat.tasks, ...created], updatedAt: now };
            }),
          }));
          return items.length;
        },

        toggleTask: (categoryId, taskId) => {
          const today = getTodayISO();
          set((state) => {
            const nextLog = { ...state.activityLog };
            const nextCategories = state.categories.map((cat) => {
              if (cat.id !== categoryId) return cat;
              return {
                ...cat,
                updatedAt: Date.now(),
                tasks: cat.tasks.map((task) => {
                  if (task.id !== taskId) return task;
                  const nowCompleted = !task.completed;
                  if (nowCompleted) {
                    nextLog[today] = (nextLog[today] || 0) + 1;
                    return {
                      ...task,
                      completed: true,
                      status: 'completed' as TaskStatus,
                      completedAt: today,
                      reviewDueAt: task.reviewIntervalDays
                        ? addDaysISO(new Date(), task.reviewIntervalDays)
                        : task.reviewDueAt,
                    };
                  } else {
                    if (task.completedAt && nextLog[task.completedAt]) {
                      nextLog[task.completedAt] = Math.max(0, nextLog[task.completedAt] - 1);
                      if (nextLog[task.completedAt] === 0) delete nextLog[task.completedAt];
                    }
                    return {
                      ...task,
                      completed: false,
                      status: 'pending' as TaskStatus,
                      completedAt: null,
                    };
                  }
                }),
              };
            });
            return { categories: nextCategories, activityLog: nextLog };
          });
        },

        updateTask: (categoryId, taskId, patch) =>
          set((state) => ({
            categories: state.categories.map((cat) => {
              if (cat.id !== categoryId) return cat;
              return {
                ...cat,
                updatedAt: Date.now(),
                tasks: cat.tasks.map((task) => {
                  if (task.id !== taskId) return task;
                  const nextCompleted =
                    patch.status !== undefined
                      ? patch.status === 'completed'
                      : patch.completed !== undefined
                        ? patch.completed
                        : task.completed;
                  const nextStatus =
                    patch.status !== undefined
                      ? patch.status
                      : patch.completed !== undefined
                        ? patch.completed
                          ? ('completed' as TaskStatus)
                          : ('pending' as TaskStatus)
                        : task.status;

                  return {
                    ...task,
                    ...patch,
                    completed: nextCompleted,
                    status: nextStatus,
                  };
                }),
              };
            }),
          })),

        deleteTask: (categoryId, taskId) => {
          const state = get();
          const cat = state.categories.find((c) => c.id === categoryId);
          if (!cat) return;
          const index = cat.tasks.findIndex((t) => t.id === taskId);
          if (index === -1) return;
          const removed = cat.tasks[index];

          set((curr) => ({
            categories: curr.categories.map((c) =>
              c.id === categoryId
                ? {
                    ...c,
                    updatedAt: Date.now(),
                    tasks: c.tasks
                      .filter((t) => t.id !== taskId)
                      .map((t) =>
                        t.prerequisiteIds?.includes(taskId)
                          ? {
                              ...t,
                              prerequisiteIds: t.prerequisiteIds.filter((id) => id !== taskId),
                            }
                          : t
                      ),
                  }
                : c
            ),
            selectedNodeId: curr.selectedNodeId === taskId ? null : curr.selectedNodeId,
            focus:
              curr.focus.taskId === taskId
                ? { ...curr.focus, taskId: null, categoryId: null, isRunning: false }
                : curr.focus,
          }));

          get().pushToast({
            message: 'Item deleted',
            type: 'info',
            undoLabel: 'Undo',
            onUndo: () => {
              set((curr) => ({
                categories: curr.categories.map((c) => {
                  if (c.id !== categoryId) return c;
                  const next = [...c.tasks];
                  next.splice(Math.min(index, next.length), 0, removed);
                  return { ...c, tasks: next };
                }),
              }));
            },
          });
        },

        reorderTasks: (categoryId, sourceId, targetId, insertAfter) =>
          set((state) => ({
            categories: state.categories.map((cat) => {
              if (cat.id !== categoryId) return cat;
              const list = [...cat.tasks];
              const fromIdx = list.findIndex((t) => t.id === sourceId);
              if (fromIdx === -1) return cat;
              const [moved] = list.splice(fromIdx, 1);
              let toIdx = list.findIndex((t) => t.id === targetId);
              if (toIdx === -1) {
                list.push(moved);
              } else {
                if (insertAfter) toIdx += 1;
                list.splice(toIdx, 0, moved);
              }
              return { ...cat, tasks: list, updatedAt: Date.now() };
            }),
          })),

        scheduleReview: (categoryId, taskId, intervalDays) =>
          set((state) => ({
            categories: state.categories.map((cat) => {
              if (cat.id !== categoryId) return cat;
              return {
                ...cat,
                updatedAt: Date.now(),
                tasks: cat.tasks.map((t) => {
                  if (t.id !== taskId) return t;
                  const nextDate = intervalDays ? addDaysISO(new Date(), intervalDays) : null;
                  return {
                    ...t,
                    reviewIntervalDays: intervalDays,
                    reviewDueAt: nextDate,
                    reviewData: intervalDays
                      ? {
                          interval: intervalDays,
                          repetitions: t.reviewData?.repetitions ?? 0,
                          easeFactor: t.reviewData?.easeFactor ?? 2.5,
                          nextReviewDate: nextDate!,
                        }
                      : undefined,
                  };
                }),
              };
            }),
          })),

        markReviewed: (categoryId, taskId) => {
          get().recordTaskReview(categoryId, taskId, 'good');
        },

        recordTaskReview: (roadmapId, taskId, rating) => {
          const today = getTodayISO();
          set((state) => {
            const nextLog = { ...state.activityLog };
            nextLog[today] = (nextLog[today] || 0) + 1;

            const nextCategories = state.categories.map((cat) => {
              if (cat.id !== roadmapId) return cat;
              return {
                ...cat,
                updatedAt: Date.now(),
                tasks: cat.tasks.map((task) => {
                  if (task.id !== taskId) return task;
                  const nextReviewData = calculateSm2(task.reviewData, rating);
                  let nextStatus = task.status || (task.completed ? 'completed' : 'pending');
                  let nextCompleted = task.completed;
                  let nextCompletedAt = task.completedAt;

                  if (rating === 'again') {
                    nextStatus = 'needs_review';
                  } else if (nextStatus === 'needs_review') {
                    nextStatus = 'completed';
                    nextCompleted = true;
                    nextCompletedAt = task.completedAt || today;
                  }

                  return {
                    ...task,
                    status: nextStatus,
                    completed: nextCompleted,
                    completedAt: nextCompletedAt,
                    reviewData: nextReviewData,
                    reviewDueAt: nextReviewData.nextReviewDate ?? null,
                  };
                }),
              };
            });

            return { categories: nextCategories, activityLog: nextLog };
          });
        },

        scheduleTaskReview: (roadmapId, taskId, daysFromNow = 1) => {
          const safeDays = Math.max(0, Math.round(daysFromNow));
          const nextDate = addDaysISO(new Date(), safeDays);
          set((state) => ({
            categories: state.categories.map((cat) => {
              if (cat.id !== roadmapId) return cat;
              return {
                ...cat,
                updatedAt: Date.now(),
                tasks: cat.tasks.map((t) => {
                  if (t.id !== taskId) return t;
                  return {
                    ...t,
                    reviewIntervalDays:
                      safeDays === 3 || safeDays === 7 ? safeDays : t.reviewIntervalDays,
                    reviewDueAt: nextDate,
                    reviewData: {
                      interval: safeDays,
                      repetitions: t.reviewData?.repetitions ?? 0,
                      easeFactor: t.reviewData?.easeFactor ?? 2.5,
                      nextReviewDate: nextDate,
                    },
                  };
                }),
              };
            }),
          }));
        },

        /* ==================== V2 TASK ACTIONS ==================== */

        setTaskStatus: (roadmapId, taskId, status) => {
          const today = getTodayISO();
          set((state) => {
            const nextLog = { ...state.activityLog };
            const nextCategories = state.categories.map((cat) => {
              if (cat.id !== roadmapId) return cat;
              return {
                ...cat,
                updatedAt: Date.now(),
                tasks: cat.tasks.map((task) => {
                  if (task.id !== taskId) return task;
                  const wasCompleted = task.completed;
                  const nowCompleted = status === 'completed';

                  if (!wasCompleted && nowCompleted) {
                    nextLog[today] = (nextLog[today] || 0) + 1;
                    return {
                      ...task,
                      status,
                      completed: true,
                      completedAt: today,
                      reviewDueAt: task.reviewIntervalDays
                        ? addDaysISO(new Date(), task.reviewIntervalDays)
                        : task.reviewDueAt,
                    };
                  }

                  if (wasCompleted && !nowCompleted) {
                    if (task.completedAt && nextLog[task.completedAt]) {
                      nextLog[task.completedAt] = Math.max(0, nextLog[task.completedAt] - 1);
                      if (nextLog[task.completedAt] === 0) delete nextLog[task.completedAt];
                    }
                    return {
                      ...task,
                      status,
                      completed: false,
                      completedAt: null,
                    };
                  }

                  return {
                    ...task,
                    status,
                    completed: nowCompleted,
                  };
                }),
              };
            });
            return { categories: nextCategories, activityLog: nextLog };
          });
        },

        addSubtask: (roadmapId, taskId, title) => {
          const trimmed = title.trim();
          if (!trimmed) return;
          const newSubtask: Subtask = {
            id: generateId('sub'),
            title: trimmed,
            completed: false,
          };
          set((state) => ({
            categories: state.categories.map((cat) =>
              cat.id !== roadmapId
                ? cat
                : {
                    ...cat,
                    updatedAt: Date.now(),
                    tasks: cat.tasks.map((t) =>
                      t.id !== taskId
                        ? t
                        : { ...t, subtasks: [...(t.subtasks || []), newSubtask] }
                    ),
                  }
            ),
          }));
        },

        toggleSubtask: (roadmapId, taskId, subtaskId) =>
          set((state) => ({
            categories: state.categories.map((cat) =>
              cat.id !== roadmapId
                ? cat
                : {
                    ...cat,
                    updatedAt: Date.now(),
                    tasks: cat.tasks.map((t) =>
                      t.id !== taskId
                        ? t
                        : {
                            ...t,
                            subtasks: (t.subtasks || []).map((sub) =>
                              sub.id === subtaskId ? { ...sub, completed: !sub.completed } : sub
                            ),
                          }
                    ),
                  }
            ),
          })),

        deleteSubtask: (roadmapId, taskId, subtaskId) =>
          set((state) => ({
            categories: state.categories.map((cat) =>
              cat.id !== roadmapId
                ? cat
                : {
                    ...cat,
                    updatedAt: Date.now(),
                    tasks: cat.tasks.map((t) =>
                      t.id !== taskId
                        ? t
                        : {
                            ...t,
                            subtasks: (t.subtasks || []).filter((sub) => sub.id !== subtaskId),
                          }
                    ),
                  }
            ),
          })),

        addResource: (roadmapId, taskId, resource) => {
          const trimmedTitle = resource.title.trim();
          if (!trimmedTitle) return;
          const newRes: Resource = {
            id: resource.id || generateId('res'),
            title: trimmedTitle,
            url: resource.url.trim(),
            type: resource.type || 'website',
            completed: Boolean(resource.completed),
            isFavorite: Boolean(resource.isFavorite),
            rating: resource.rating,
            notes: resource.notes,
          };
          set((state) => ({
            categories: state.categories.map((cat) =>
              cat.id !== roadmapId
                ? cat
                : {
                    ...cat,
                    updatedAt: Date.now(),
                    tasks: cat.tasks.map((t) =>
                      t.id !== taskId
                        ? t
                        : { ...t, resources: [...(t.resources || []), newRes] }
                    ),
                  }
            ),
          }));
        },

        updateResource: (roadmapId, taskId, resourceId, patch) =>
          set((state) => ({
            categories: state.categories.map((cat) =>
              cat.id !== roadmapId
                ? cat
                : {
                    ...cat,
                    updatedAt: Date.now(),
                    tasks: cat.tasks.map((t) =>
                      t.id !== taskId
                        ? t
                        : {
                            ...t,
                            resources: (t.resources || []).map((res) =>
                              res.id === resourceId ? { ...res, ...patch } : res
                            ),
                          }
                    ),
                  }
            ),
          })),

        deleteResource: (roadmapId, taskId, resourceId) =>
          set((state) => ({
            categories: state.categories.map((cat) =>
              cat.id !== roadmapId
                ? cat
                : {
                    ...cat,
                    updatedAt: Date.now(),
                    tasks: cat.tasks.map((t) =>
                      t.id !== taskId
                        ? t
                        : {
                            ...t,
                            resources: (t.resources || []).filter((res) => res.id !== resourceId),
                          }
                    ),
                  }
            ),
          })),

        setTaskPrerequisites: (roadmapId, taskId, prerequisiteIds) =>
          set((state) => ({
            categories: state.categories.map((cat) => {
              if (cat.id !== roadmapId) return cat;
              const validIds = new Set(cat.tasks.map((t) => t.id));
              const deduped = Array.from(new Set(prerequisiteIds));

              const safePrereqs = deduped.filter(
                (pid) =>
                  pid !== taskId &&
                  validIds.has(pid) &&
                  !wouldCreatePrerequisiteCycle(cat.tasks, taskId, pid)
              );

              return {
                ...cat,
                updatedAt: Date.now(),
                tasks: cat.tasks.map((t) =>
                  t.id === taskId ? { ...t, prerequisiteIds: safePrereqs } : t
                ),
              };
            }),
          })),

        isTaskLocked: (roadmapId, taskId) => {
          const cat = get().categories.find((c) => c.id === roadmapId);
          if (!cat) return false;
          const task = cat.tasks.find((t) => t.id === taskId);
          if (!task?.prerequisiteIds || task.prerequisiteIds.length === 0) return false;

          const taskMap = new Map(cat.tasks.map((t) => [t.id, t]));
          return task.prerequisiteIds.some((pid) => {
            const prereq = taskMap.get(pid);
            return Boolean(prereq && !prereq.completed && prereq.status !== 'completed');
          });
        },

        replaceAllData: (data) =>
          set((state) => {
            const rawCategories = Array.isArray(data.categories) ? data.categories : state.categories;
            const categories = rawCategories.map((cat) => ({
              ...cat,
              collapsedPhases: Array.isArray(cat.collapsedPhases) ? cat.collapsedPhases : [],
              tasks: Array.isArray(cat.tasks) ? cat.tasks.map(migrateTaskInlinePhase) : [],
            }));
            const activeCategoryId =
              data.activeCategoryId && categories.some((c) => c.id === data.activeCategoryId)
                ? data.activeCategoryId
                : categories[0]?.id || null;
            return {
              categories,
              activeCategoryId,
              viewMode: data.viewMode || state.viewMode,
              theme: data.theme || state.theme,
              activityLog: data.activityLog || state.activityLog,
              dailyGoalMinutes:
                typeof data.dailyGoalMinutes === 'number' && data.dailyGoalMinutes > 0
                  ? data.dailyGoalMinutes
                  : state.dailyGoalMinutes,
              plannedTasksByDate:
                data.plannedTasksByDate && typeof data.plannedTasksByDate === 'object'
                  ? data.plannedTasksByDate
                  : state.plannedTasksByDate,
              mistakeBank: Array.isArray(data.mistakeBank)
                ? data.mistakeBank
                : state.mistakeBank,
              arcadeStats: data.arcadeStats || state.arcadeStats,
              arcadeXp:
                typeof data.arcadeXp === 'number' ? data.arcadeXp : state.arcadeXp,
              selectedNodeId: null,
            };
          }),

        /* ==================== DAILY PLANNER & STUDY TIME ==================== */

        setDailyGoalMinutes: (minutes) => {
          const safe = Math.max(15, Math.min(720, Math.round(minutes || 90)));
          set({ dailyGoalMinutes: safe });
        },

        assignTaskToDate: (date, roadmapId, taskId) =>
          set((state) => {
            const existing = state.plannedTasksByDate[date] || [];
            if (existing.some((e) => e.roadmapId === roadmapId && e.taskId === taskId)) {
              return state;
            }
            return {
              plannedTasksByDate: {
                ...state.plannedTasksByDate,
                [date]: [...existing, { roadmapId, taskId }],
              },
            };
          }),

        removeTaskFromDate: (date, taskId) =>
          set((state) => {
            const existing = state.plannedTasksByDate[date];
            if (!existing) return state;
            return {
              plannedTasksByDate: {
                ...state.plannedTasksByDate,
                [date]: existing.filter((e) => e.taskId !== taskId),
              },
            };
          }),

        setPlannedTasksForDates: (updates) =>
          set((state) => ({
            plannedTasksByDate: {
              ...state.plannedTasksByDate,
              ...updates,
            },
          })),

        logTaskMinutes: (roadmapId, taskId, minutes) => {
          const safeMinutes = Math.max(0, Math.round(minutes));
          if (safeMinutes <= 0) return;
          const today = getTodayISO();

          set((state) => {
            const nextLog = { ...state.activityLog };
            nextLog[today] = (nextLog[today] || 0) + 1;

            const nextCategories = state.categories.map((cat) => {
              if (cat.id !== roadmapId) return cat;
              return {
                ...cat,
                updatedAt: Date.now(),
                tasks: cat.tasks.map((t) =>
                  t.id === taskId
                    ? { ...t, actualMinutes: (t.actualMinutes || 0) + safeMinutes }
                    : t
                ),
              };
            });

            return {
              categories: nextCategories,
              activityLog: nextLog,
            };
          });
        },

        /* ==================== V3 LANGUAGE STUDIO ACTIONS ==================== */

        createLanguageBook: (input) => {
          writeLauncherDismissedInSession(true);

          if (input.templateId) {
            const tpl = LANGUAGE_STARTER_BOOKS.find((b) => b.id === input.templateId);
            if (tpl) {
              const existingBook = get().categories.find(
                (cat) =>
                  cat.workspaceType === 'language' &&
                  cat.name.trim().toLowerCase() === tpl.name.trim().toLowerCase()
              );
              if (existingBook) {
                set({
                  activeCategoryId: existingBook.id,
                  selectedNodeId: null,
                  isPlannerView: false,
                  showLauncher: false,
                });
                return existingBook.id;
              }

              const book = instantiateLanguageBookFromTemplate(tpl);
              set((state) => ({
                categories: [...state.categories, book],
                activeCategoryId: book.id,
                selectedNodeId: null,
                isPlannerView: false,
                showLauncher: false,
              }));
              return book.id;
            }
          }

          const targetLanguage: TargetLanguage = input.targetLanguage || 'en';
          const level: LanguageLevel = input.level || 'A1';
          const title = input.title?.trim() || `${targetLanguage.toUpperCase()} Study Book (${level})`;
          const now = Date.now();
          const bookId = generateId('cat');
          const firstChapterId = generateId('task');

          const defaultLesson: TaskItem = {
            id: firstChapterId,
            title: 'Core Vocabulary',
            phase: 'Chapter 1: Foundations',
            completed: false,
            status: 'pending',
            priority: 'medium',
            difficulty: 'easy',
            estimatedMinutes: 20,
            note: '',
            url: '',
            subtasks: [],
            prerequisiteIds: [],
            resources: [],
            completedAt: null,
            reviewIntervalDays: null,
            reviewDueAt: null,
            createdAt: now,
            vocabItems: [],
            grammarSummary: '',
            readingPassage: '',
          };

          const customBook: RoadmapCategory = {
            id: bookId,
            name: title,
            color: input.color || '#F59E0B',
            description: input.description?.trim() || undefined,
            category: 'Languages',
            viewMode: 'roadmap',
            collapsedPhases: [],
            tasks: [defaultLesson],
            createdAt: now,
            updatedAt: now,
            workspaceType: 'language',
            languageMeta: {
              targetLanguage,
              level,
              bookTitle: title,
              description: input.description?.trim() || undefined,
            },
          };

          set((state) => ({
            categories: [...state.categories, customBook],
            activeCategoryId: bookId,
            selectedNodeId: null,
            isPlannerView: false,
            showLauncher: false,
          }));

          return bookId;
        },

        addLanguageChapter: (bookId, input) => {
          return get().addExtractedChapter(bookId, {
            chapterTitle: input.title,
            phase: input.phase,
            vocabItems: [],
            grammarSummary: input.grammarSummary,
            readingPassage: input.readingPassage,
          });
        },

        addExtractedChapter: (bookId, input) => {
          const title = input.chapterTitle.trim();
          if (!title) return null;
          const chapterId = generateId('task');
          const now = Date.now();

          set((state) => ({
            categories: state.categories.map((cat) => {
              if (cat.id !== bookId) return cat;
              const phaseLabel =
                input.phase?.trim() || `Chapter ${cat.tasks.length + 1}: ${title}`;

              const newChapter: TaskItem = {
                id: chapterId,
                title,
                phase: phaseLabel,
                completed: false,
                status: 'pending',
                priority: 'medium',
                difficulty: 'medium',
                estimatedMinutes: Math.max(15, Math.min(60, input.vocabItems.length * 3 || 20)),
                note: input.grammarSummary?.trim() || '',
                url: '',
                description: input.grammarSummary?.trim() || undefined,
                subtasks: [],
                prerequisiteIds: [],
                resources: [],
                completedAt: null,
                reviewIntervalDays: null,
                reviewDueAt: null,
                createdAt: now,
                vocabItems: input.vocabItems,
                grammarSummary: input.grammarSummary?.trim() || undefined,
                readingPassage: input.readingPassage?.trim() || undefined,
              };

              return {
                ...cat,
                updatedAt: now,
                tasks: [...cat.tasks, newChapter],
              };
            }),
          }));

          return chapterId;
        },

        addVocabItem: (bookId, chapterTaskId, item) => {
          const word = item.word.trim();
          const meaning = item.meaning.trim();
          if (!word || !meaning) return;

          const newItem: VocabItem = {
            id: item.id || generateId('voc'),
            word,
            article: item.article || undefined,
            meaning,
            example: item.example?.trim() || undefined,
            collocations:
              item.collocations && item.collocations.length > 0
                ? item.collocations
                : undefined,
            emoji: item.emoji?.trim() || undefined,
            level: item.level,
            mastered: Boolean(item.mastered),
          };

          set((state) => ({
            categories: state.categories.map((cat) => {
              if (cat.id !== bookId) return cat;
              return {
                ...cat,
                updatedAt: Date.now(),
                tasks: cat.tasks.map((task) => {
                  if (task.id !== chapterTaskId) return task;
                  const nextVocab = [...(task.vocabItems || []), newItem];
                  return {
                    ...task,
                    vocabItems: nextVocab,
                    completed: false,
                    status: task.completed ? 'in_progress' : task.status || 'pending',
                    completedAt: task.completed ? null : task.completedAt,
                  };
                }),
              };
            }),
          }));
        },

        toggleVocabMastered: (bookId, chapterTaskId, vocabId) => {
          const today = getTodayISO();
          set((state) => {
            const nextLog = { ...state.activityLog };

            const nextCategories = state.categories.map((cat) => {
              if (cat.id !== bookId) return cat;
              return {
                ...cat,
                updatedAt: Date.now(),
                tasks: cat.tasks.map((task) => {
                  if (task.id !== chapterTaskId) return task;
                  const nextVocab = (task.vocabItems || []).map((v) =>
                    v.id === vocabId ? { ...v, mastered: !v.mastered } : v
                  );
                  const hasVocab = nextVocab.length > 0;
                  const allMastered = hasVocab && nextVocab.every((v) => Boolean(v.mastered));
                  const anyMastered = nextVocab.some((v) => Boolean(v.mastered));
                  const wasCompleted = task.completed;

                  if (!wasCompleted && allMastered) {
                    nextLog[today] = (nextLog[today] || 0) + 1;
                    return {
                      ...task,
                      vocabItems: nextVocab,
                      completed: true,
                      status: 'completed' as TaskStatus,
                      completedAt: today,
                    };
                  }

                  if (wasCompleted && !allMastered) {
                    if (task.completedAt && nextLog[task.completedAt]) {
                      nextLog[task.completedAt] = Math.max(0, nextLog[task.completedAt] - 1);
                      if (nextLog[task.completedAt] === 0) delete nextLog[task.completedAt];
                    }
                    return {
                      ...task,
                      vocabItems: nextVocab,
                      completed: false,
                      status: (anyMastered ? 'in_progress' : 'pending') as TaskStatus,
                      completedAt: null,
                    };
                  }

                  return {
                    ...task,
                    vocabItems: nextVocab,
                    status: (anyMastered && task.status === 'pending'
                      ? 'in_progress'
                      : task.status) as TaskStatus,
                  };
                }),
              };
            });

            return { categories: nextCategories, activityLog: nextLog };
          });
        },

        deleteVocabItem: (bookId, chapterTaskId, vocabId) =>
          set((state) => ({
            categories: state.categories.map((cat) => {
              if (cat.id !== bookId) return cat;
              return {
                ...cat,
                updatedAt: Date.now(),
                tasks: cat.tasks.map((task) =>
                  task.id !== chapterTaskId
                    ? task
                    : {
                        ...task,
                        vocabItems: (task.vocabItems || []).filter((v) => v.id !== vocabId),
                      }
                ),
              };
            }),
          })),

        /* ==================== V3 ARCADE & MISTAKE BANK ==================== */

        recordMistake: (input) => {
          const todayIso = getTodayISO();
          const nowIso = new Date().toISOString();

          set((state) => {
            const existingIdx = state.mistakeBank.findIndex(
              (m) => m.vocabId === input.vocabId
            );

            let nextMistakes: MistakeItem[];
            if (existingIdx !== -1) {
              nextMistakes = state.mistakeBank.map((m, idx) =>
                idx === existingIdx
                  ? {
                      ...m,
                      word: input.word,
                      article: input.article,
                      meaning: input.meaning,
                      mode: input.mode,
                      missCount: m.missCount + 1,
                      lastMissedAt: nowIso,
                      resolved: false,
                    }
                  : m
              );
            } else {
              const entry: MistakeItem = {
                id: generateId('err'),
                roadmapId: input.roadmapId,
                taskId: input.taskId,
                vocabId: input.vocabId,
                word: input.word,
                article: input.article,
                meaning: input.meaning,
                targetLanguage: input.targetLanguage,
                mode: input.mode,
                missCount: 1,
                lastMissedAt: nowIso,
                resolved: false,
              };
              nextMistakes = [entry, ...state.mistakeBank];
            }

            // Ensure parent lesson/task enters today's SM-2 Due for Review queue automatically
            const nextCategories = state.categories.map((cat) => {
              if (cat.id !== input.roadmapId) return cat;
              return {
                ...cat,
                updatedAt: Date.now(),
                tasks: cat.tasks.map((task) => {
                  if (task.id !== input.taskId) return task;
                  const prevEase = task.reviewData?.easeFactor ?? 2.5;
                  return {
                    ...task,
                    reviewDueAt: todayIso,
                    reviewData: {
                      interval: task.reviewData?.interval ?? 1,
                      repetitions: 0,
                      easeFactor: Math.max(1.3, Number((prevEase - 0.15).toFixed(2))),
                      nextReviewDate: todayIso,
                    },
                  };
                }),
              };
            });

            return {
              mistakeBank: nextMistakes,
              categories: nextCategories,
            };
          });
        },

        resolveMistake: (vocabId) =>
          set((state) => ({
            mistakeBank: state.mistakeBank.map((m) =>
              m.vocabId === vocabId ? { ...m, resolved: true } : m
            ),
          })),

        recordArcadeResult: ({ score, maxCombo, correctCount }) => {
          const safeScore = Math.max(0, Math.round(score));
          const safeCombo = Math.max(0, Math.round(maxCombo));
          const safeCorrect = Math.max(0, Math.round(correctCount));
          const earnedXp = calculateArcadeXp(safeScore, safeCorrect);
          const todayIso = getTodayISO();

          set((state) => {
            const nextLog = { ...state.activityLog };
            if (safeCorrect > 0) {
              nextLog[todayIso] =
                (nextLog[todayIso] || 0) + Math.max(1, Math.min(3, Math.ceil(safeCorrect / 4)));
            }

            return {
              arcadeStats: {
                bestScore: Math.max(state.arcadeStats.bestScore, safeScore),
                bestCombo: Math.max(state.arcadeStats.bestCombo, safeCombo),
                gamesPlayed: state.arcadeStats.gamesPlayed + 1,
                totalCorrect: state.arcadeStats.totalCorrect + safeCorrect,
              },
              arcadeXp: state.arcadeXp + earnedXp,
              activityLog: nextLog,
            };
          });

          return earnedXp;
        },

        startFocusForTask: (categoryId, taskId) =>
          set({
            focus: {
              categoryId,
              taskId,
              mode: 'focus',
              durationSec: 25 * 60,
              remainingSec: 25 * 60,
              isRunning: true,
            },
          }),

        setFocusMode: (mode) =>
          set((state) => {
            const dur = mode === 'break' ? 5 * 60 : 25 * 60;
            return {
              focus: {
                ...state.focus,
                mode,
                durationSec: dur,
                remainingSec: dur,
                isRunning: false,
              },
            };
          }),

        toggleFocusRunning: () =>
          set((state) => {
            const nextRemaining =
              state.focus.remainingSec <= 0 ? state.focus.durationSec : state.focus.remainingSec;
            return {
              focus: {
                ...state.focus,
                remainingSec: nextRemaining,
                isRunning: !state.focus.isRunning,
              },
            };
          }),

        tickFocusTimer: () => {
          const curr = get().focus;
          if (!curr.isRunning) return false;
          if (curr.remainingSec > 1) {
            set({ focus: { ...curr, remainingSec: curr.remainingSec - 1 } });
            return false;
          }
          set({ focus: { ...curr, remainingSec: 0, isRunning: false } });
          return true;
        },

        resetFocusTimer: () =>
          set((state) => ({
            focus: {
              ...state.focus,
              remainingSec: state.focus.durationSec,
              isRunning: false,
            },
          })),

        closeFocus: () =>
          set({
            focus: {
              taskId: null,
              categoryId: null,
              mode: 'focus',
              durationSec: 25 * 60,
              remainingSec: 25 * 60,
              isRunning: false,
            },
          }),

        pushToast: (toast) => {
          const id = generateId('toast');
          set((state) => ({
            toasts: [...state.toasts, { ...toast, id }],
          }));
          setTimeout(() => {
            get().dismissToast(id);
          }, 4500);
        },

        dismissToast: (id) =>
          set((state) => ({
            toasts: state.toasts.filter((t) => t.id !== id),
          })),
      }),
      {
        limit: 50,
        partialize: (state): StepifyTemporalSnapshot => ({
          categories: state.categories,
          activeCategoryId: state.activeCategoryId,
          activityLog: state.activityLog,
        }),
        equality: (past, current) =>
          past.categories === current.categories &&
          past.activeCategoryId === current.activeCategoryId &&
          past.activityLog === current.activityLog,
      }
    ),
    {
      name: 'stepify_next_state_v1',
      storage: createJSONStorage(() => dexieStorage),
      partialize: (state) => ({
        categories: state.categories,
        activeCategoryId: state.activeCategoryId,
        viewMode: state.viewMode,
        theme: state.theme,
        activityLog: state.activityLog,
        dailyGoalMinutes: state.dailyGoalMinutes,
        plannedTasksByDate: state.plannedTasksByDate,
        mistakeBank: state.mistakeBank,
        arcadeStats: state.arcadeStats,
        arcadeXp: state.arcadeXp,
        sidebarCollapsed: Boolean(state.sidebarCollapsed),
      }),
      merge: (persistedState, currentState) => {
        const persisted = (persistedState || {}) as Partial<StepifyPersistedData>;
        const rawCats = Array.isArray(persisted.categories)
          ? persisted.categories
          : currentState.categories;

        const migratedCategories = rawCats.map((cat) => ({
          ...cat,
          collapsedPhases: Array.isArray(cat.collapsedPhases) ? cat.collapsedPhases : [],
          tasks: Array.isArray(cat.tasks) ? cat.tasks.map(migrateTaskInlinePhase) : [],
        }));

        const dailyGoalMinutes =
          typeof persisted.dailyGoalMinutes === 'number' && persisted.dailyGoalMinutes > 0
            ? persisted.dailyGoalMinutes
            : currentState.dailyGoalMinutes;

        const plannedTasksByDate =
          persisted.plannedTasksByDate &&
          typeof persisted.plannedTasksByDate === 'object' &&
          !Array.isArray(persisted.plannedTasksByDate)
            ? persisted.plannedTasksByDate
            : currentState.plannedTasksByDate;

        const mistakeBank = Array.isArray(persisted.mistakeBank)
          ? persisted.mistakeBank
          : currentState.mistakeBank;

        const arcadeStats =
          persisted.arcadeStats && typeof persisted.arcadeStats === 'object'
            ? {
                bestScore: Number(persisted.arcadeStats.bestScore) || 0,
                bestCombo: Number(persisted.arcadeStats.bestCombo) || 0,
                gamesPlayed: Number(persisted.arcadeStats.gamesPlayed) || 0,
                totalCorrect: Number(persisted.arcadeStats.totalCorrect) || 0,
              }
            : currentState.arcadeStats;

        const arcadeXp =
          typeof persisted.arcadeXp === 'number' && Number.isFinite(persisted.arcadeXp)
            ? persisted.arcadeXp
            : currentState.arcadeXp;

        const sidebarCollapsed =
          typeof persisted.sidebarCollapsed === 'boolean'
            ? persisted.sidebarCollapsed
            : readSidebarCollapsedStorage();

        const rawTheme = persisted.theme as string | undefined;
        let migratedTheme = currentState.theme;
        if (rawTheme === 'obsidian' || rawTheme === 'paper-light' || rawTheme === 'graphite') {
          migratedTheme = rawTheme;
        } else if (rawTheme === 'clean-light') {
          migratedTheme = 'paper-light';
        } else if (rawTheme === 'emerald-matrix') {
          migratedTheme = 'graphite';
        } else if (rawTheme === 'linear-dark') {
          migratedTheme = 'obsidian';
        }

        return {
          ...currentState,
          ...persisted,
          dailyGoalMinutes,
          plannedTasksByDate,
          mistakeBank,
          arcadeStats,
          arcadeXp,
          sidebarCollapsed,
          theme: migratedTheme,
          categories: migratedCategories,
        };
      },
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.setHasHydrated(true);
          if (isLauncherDismissedInSession()) {
            state.setShowLauncher(false);
          }
        }
        queueMicrotask(() => {
          useStepifyStore.temporal.getState().clear();
        });
      },
    }
  )
);
