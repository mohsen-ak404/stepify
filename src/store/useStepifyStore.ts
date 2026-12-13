import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { STARTER_TEMPLATES } from '@/data/templates';
import { migrateTaskInlinePhase } from '@/lib/parser';
import { addDaysISO, generateId, getTodayISO } from '@/lib/utils';
import type {
  ActivityLog,
  Difficulty,
  FocusState,
  ReviewInterval,
  RoadmapCategory,
  RoadmapTemplate,
  TaskItem,
  ThemeMode,
  ToastMessage,
  ViewMode,
} from '@/types/stepify';

export interface StepifyPersistedData {
  categories: RoadmapCategory[];
  activeCategoryId: string | null;
  viewMode: ViewMode;
  theme: ThemeMode;
  activityLog: ActivityLog;
}

interface StepifyStore extends StepifyPersistedData {
  // Ephemeral UI state
  hasHydrated: boolean;
  selectedNodeId: string | null;
  focus: FocusState;
  toasts: ToastMessage[];

  setHasHydrated: (val: boolean) => void;
  setTheme: (theme: ThemeMode) => void;
  setViewMode: (mode: ViewMode) => void;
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

  // Task CRUD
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

  // Backup portability
  replaceAllData: (data: Partial<StepifyPersistedData>) => void;

  // Focus Timer
  startFocusForTask: (categoryId: string, taskId: string) => void;
  setFocusMode: (mode: 'focus' | 'break') => void;
  toggleFocusRunning: () => void;
  tickFocusTimer: () => boolean; // returns true if just hit 0
  resetFocusTimer: () => void;
  closeFocus: () => void;

  // Toasts
  pushToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
}

/**
 * Builds rich first-load seed data ("JavaScript 0 to 100") with 3 phases,
 * 3 completed tasks, 1 task due for review, and 14 days of realistic activity history
 * so both the React Flow Roadmap and Analytics Charts look alive immediately.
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
      idx === 0 ? addDaysISO(today, -2) : idx === 1 ? addDaysISO(today, -1) : idx === 2 ? todayIso : null;

    return {
      id: generateId('task'),
      title: t.title,
      phase: t.phase,
      completed: isCompleted,
      difficulty: t.difficulty,
      estimatedMinutes: t.estimatedMinutes,
      note: t.note || '',
      url: t.url || '',
      completedAt: completedDate,
      reviewIntervalDays: idx === 1 ? 3 : null,
      reviewDueAt: idx === 1 ? todayIso : null,
      createdAt: now - (jsTpl.tasks.length - idx) * 1000,
    };
  });

  // Realistic 14-day sample activity history so the AreaChart & Heatmap pop on first load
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
  };
}

const seed = createSeedData();

/**
 * Storage adapter abstraction: currently localStorage via Zustand persist,
 * structured so a future Supabase/REST sync provider can be plugged in cleanly.
 */
export const useStepifyStore = create<StepifyStore>()(
  persist(
    (set, get) => ({
      ...seed,
      hasHydrated: false,
      selectedNodeId: null,
      focus: {
        taskId: null,
        categoryId: null,
        mode: 'focus',
        durationSec: 25 * 60,
        remainingSec: 25 * 60,
        isRunning: false,
      },
      toasts: [],

      setHasHydrated: (val) => set({ hasHydrated: val }),

      setTheme: (theme) => set({ theme }),

      setViewMode: (mode) =>
        set((state) => ({
          viewMode: mode,
          categories: state.categories.map((cat) =>
            cat.id === state.activeCategoryId ? { ...cat, viewMode: mode } : cat
          ),
        })),

      setActiveCategory: (categoryId) =>
        set({
          activeCategoryId: categoryId,
          selectedNodeId: null,
        }),

      setSelectedNodeId: (taskId) => set({ selectedNodeId: taskId }),

      createCategory: (name, color) => {
        const trimmed = name.trim();
        const id = generateId('cat');
        const newCat: RoadmapCategory = {
          id,
          name: trimmed || 'Untitled Roadmap',
          color,
          viewMode: get().viewMode,
          collapsedPhases: [],
          tasks: [],
          createdAt: Date.now(),
        };
        set((state) => ({
          categories: [...state.categories, newCat],
          activeCategoryId: id,
          selectedNodeId: null,
        }));
        return id;
      },

      updateCategory: (categoryId, name, color) => {
        const trimmed = name.trim();
        if (!trimmed) return;
        set((state) => ({
          categories: state.categories.map((cat) =>
            cat.id === categoryId ? { ...cat, name: trimmed, color } : cat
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
          viewMode: 'roadmap',
          collapsedPhases: [],
          tasks: template.tasks.map((t, idx) => ({
            id: generateId('task'),
            title: t.title,
            phase: t.phase,
            completed: false,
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
        };
        set((state) => ({
          categories: [...state.categories, newCat],
          activeCategoryId: id,
          viewMode: 'roadmap',
          selectedNodeId: null,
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
          tasks: payload.tasks.map((t, idx) => ({
            id: generateId('task'),
            title: String(t.t || 'Untitled Step').slice(0, 240),
            phase: typeof t.p === 'string' ? t.p : '',
            completed: Boolean(t.c),
            difficulty: t.d === 'easy' || t.d === 'hard' ? t.d : 'medium',
            estimatedMinutes: typeof t.m === 'number' && t.m > 0 ? t.m : 30,
            note: typeof t.n === 'string' ? t.n : '',
            url: typeof t.u === 'string' ? t.u : '',
            completedAt: t.c ? today : null,
            reviewIntervalDays: null,
            reviewDueAt: null,
            createdAt: now + idx,
          })),
          createdAt: now,
        };
        set((state) => ({
          categories: [...state.categories, newCat],
          activeCategoryId: id,
          viewMode: 'roadmap',
          selectedNodeId: null,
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
              difficulty: options?.difficulty || 'medium',
              estimatedMinutes: options?.estimatedMinutes || 30,
              note: '',
              url: '',
              completedAt: null,
              reviewIntervalDays: null,
              reviewDueAt: null,
              createdAt: Date.now(),
            };
            return { ...cat, tasks: [...cat.tasks, task] };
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
              difficulty: item.difficulty,
              estimatedMinutes: item.estimatedMinutes,
              note: '',
              url: '',
              completedAt: null,
              reviewIntervalDays: null,
              reviewDueAt: null,
              createdAt: now + idx,
            }));
            return { ...cat, tasks: [...cat.tasks, ...created] };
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
              tasks: cat.tasks.map((task) => {
                if (task.id !== taskId) return task;
                const nowCompleted = !task.completed;
                if (nowCompleted) {
                  nextLog[today] = (nextLog[today] || 0) + 1;
                  return {
                    ...task,
                    completed: true,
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
              tasks: cat.tasks.map((task) => (task.id === taskId ? { ...task, ...patch } : task)),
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
            c.id === categoryId ? { ...c, tasks: c.tasks.filter((t) => t.id !== taskId) } : c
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
            return { ...cat, tasks: list };
          }),
        })),

      scheduleReview: (categoryId, taskId, intervalDays) =>
        set((state) => ({
          categories: state.categories.map((cat) => {
            if (cat.id !== categoryId) return cat;
            return {
              ...cat,
              tasks: cat.tasks.map((t) => {
                if (t.id !== taskId) return t;
                return {
                  ...t,
                  reviewIntervalDays: intervalDays,
                  reviewDueAt: intervalDays ? addDaysISO(new Date(), intervalDays) : null,
                };
              }),
            };
          }),
        })),

      markReviewed: (categoryId, taskId) =>
        set((state) => ({
          categories: state.categories.map((cat) => {
            if (cat.id !== categoryId) return cat;
            return {
              ...cat,
              tasks: cat.tasks.map((t) => {
                if (t.id !== taskId) return t;
                const nextInterval = t.reviewIntervalDays || 3;
                return {
                  ...t,
                  reviewDueAt: addDaysISO(new Date(), nextInterval),
                };
              }),
            };
          }),
        })),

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
            selectedNodeId: null,
          };
        }),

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
      name: 'stepify_next_state_v1',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        categories: state.categories,
        activeCategoryId: state.activeCategoryId,
        viewMode: state.viewMode,
        theme: state.theme,
        activityLog: state.activityLog,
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

        // Migrate legacy theme names to new minimal monochrome themes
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
          theme: migratedTheme,
          categories: migratedCategories,
        };
      },
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
