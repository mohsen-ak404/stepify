import Dexie, { type EntityTable } from 'dexie';
import type { StateStorage } from 'zustand/middleware';
import type { QuizResult, StudySession } from '@/types/stepify';

export interface KVRecord {
  key: string;
  value: string;
}

export class StepifyDB extends Dexie {
  kv!: EntityTable<KVRecord, 'key'>;
  studySessions!: EntityTable<StudySession, 'id'>;
  quizResults!: EntityTable<QuizResult, 'id'>;

  constructor() {
    super('StepifyDB');
    this.version(1).stores({
      kv: 'key',
      studySessions: 'id, roadmapId, taskId, startedAt',
      quizResults: 'id, roadmapId, taskId, completedAt',
    });
  }
}

/**
 * SSR-safe singleton Dexie instance (only instantiated in the browser).
 */
export const db: StepifyDB | null =
  typeof window !== 'undefined' ? new StepifyDB() : null;

/**
 * Custom Zustand StateStorage adapter backed by IndexedDB (`db.kv`),
 * with automatic one-time migration from `window.localStorage` and safe
 * try/catch fallback for restricted browser contexts.
 */
export const dexieStorage: StateStorage = {
  getItem: async (name: string): Promise<string | null> => {
    if (typeof window === 'undefined') return null;

    if (!db) {
      try {
        return window.localStorage.getItem(name);
      } catch {
        return null;
      }
    }

    try {
      const existing = await db.kv.get(name);
      if (existing !== undefined) {
        return existing.value;
      }

      // Auto-migrate existing localStorage state on first v2 load
      const legacy = window.localStorage.getItem(name);
      if (legacy !== null) {
        await db.kv.put({ key: name, value: legacy });
        return legacy;
      }

      return null;
    } catch (err) {
      console.warn('[StepifyDB] getItem failed, falling back to localStorage:', err);
      try {
        return window.localStorage.getItem(name);
      } catch {
        return null;
      }
    }
  },

  setItem: async (name: string, value: string): Promise<void> => {
    if (typeof window === 'undefined') return;

    if (!db) {
      try {
        window.localStorage.setItem(name, value);
      } catch {
        // Ignore storage quota / privacy errors
      }
      return;
    }

    try {
      await db.kv.put({ key: name, value });
    } catch (err) {
      console.warn('[StepifyDB] setItem failed, falling back to localStorage:', err);
      try {
        window.localStorage.setItem(name, value);
      } catch {
        // Ignore storage quota / privacy errors
      }
    }
  },

  removeItem: async (name: string): Promise<void> => {
    if (typeof window === 'undefined') return;

    if (!db) {
      try {
        window.localStorage.removeItem(name);
      } catch {
        // Ignore errors
      }
      return;
    }

    try {
      await db.kv.delete(name);
    } catch (err) {
      console.warn('[StepifyDB] removeItem failed, falling back to localStorage:', err);
      try {
        window.localStorage.removeItem(name);
      } catch {
        // Ignore errors
      }
    }
  },
};

/* ==================== STUDY SESSIONS & QUIZ HELPERS ==================== */

export async function addStudySession(session: StudySession): Promise<void> {
  if (!db) return;
  try {
    await db.studySessions.put(session);
  } catch (err) {
    console.warn('[StepifyDB] Failed to save study session:', err);
  }
}

export async function getStudySessions(roadmapId?: string): Promise<StudySession[]> {
  if (!db) return [];
  try {
    if (roadmapId) {
      return await db.studySessions.where('roadmapId').equals(roadmapId).sortBy('startedAt');
    }
    return await db.studySessions.orderBy('startedAt').toArray();
  } catch (err) {
    console.warn('[StepifyDB] Failed to load study sessions:', err);
    return [];
  }
}

export async function getAllStudySessions(roadmapId?: string): Promise<StudySession[]> {
  return getStudySessions(roadmapId);
}

export async function addQuizResult(result: QuizResult): Promise<void> {
  if (!db) return;
  try {
    await db.quizResults.put(result);
  } catch (err) {
    console.warn('[StepifyDB] Failed to save quiz result:', err);
  }
}

export async function getAllQuizResults(roadmapId?: string): Promise<QuizResult[]> {
  return getQuizResults(roadmapId);
}

export async function getQuizResults(
  roadmapId?: string,
  taskId?: string
): Promise<QuizResult[]> {
  if (!db) return [];
  try {
    if (roadmapId && taskId) {
      const items = await db.quizResults.where('taskId').equals(taskId).toArray();
      return items
        .filter((item) => item.roadmapId === roadmapId)
        .sort((a, b) => a.completedAt - b.completedAt);
    }
    if (roadmapId) {
      return await db.quizResults.where('roadmapId').equals(roadmapId).sortBy('completedAt');
    }
    return await db.quizResults.orderBy('completedAt').toArray();
  } catch (err) {
    console.warn('[StepifyDB] Failed to load quiz results:', err);
    return [];
  }
}
