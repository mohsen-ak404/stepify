import type { z } from 'zod';
import type {
  DifficultySchema,
  QuizResultSchema,
  ResourceSchema,
  ResourceTypeSchema,
  ReviewIntervalSchema,
  RoadmapDomainCategorySchema,
  RoadmapImportValidation,
  RoadmapSchema,
  SpacedRepetitionSchema,
  StudySessionSchema,
  SubtaskSchema,
  TaskPrioritySchema,
  TaskSchema,
  TaskStatusSchema,
  ViewModeSchema,
} from '@/lib/schemas';

/* ==================== INFERRED V2 PRIMITIVES & ENTITIES ==================== */

export type Difficulty = z.infer<typeof DifficultySchema>;

export type ViewMode = z.infer<typeof ViewModeSchema>;

export type ThemeMode = 'obsidian' | 'paper-light' | 'graphite';

export type ReviewInterval = z.infer<typeof ReviewIntervalSchema>;

export type TaskStatus = z.infer<typeof TaskStatusSchema>;

export type TaskPriority = z.infer<typeof TaskPrioritySchema>;

export type ResourceType = z.infer<typeof ResourceTypeSchema>;

export type RoadmapDomainCategory = z.infer<typeof RoadmapDomainCategorySchema>;

export type Subtask = z.infer<typeof SubtaskSchema>;

export type Resource = z.infer<typeof ResourceSchema>;

export type SpacedRepetition = z.infer<typeof SpacedRepetitionSchema>;

export type StudySession = z.infer<typeof StudySessionSchema>;

export type QuizResult = z.infer<typeof QuizResultSchema>;

export type TaskItemV2 = z.infer<typeof TaskSchema>;

export type RoadmapCategoryV2 = z.infer<typeof RoadmapSchema>;

export type { RoadmapImportValidation };

/* ==================== BACKWARD-COMPATIBLE CORE INTERFACES ==================== */

export interface TaskItem {
  id: string;
  title: string;
  phase: string;
  completed: boolean;
  difficulty: Difficulty;
  estimatedMinutes: number;
  note: string;
  url: string;
  completedAt: string | null;
  reviewIntervalDays: ReviewInterval | null;
  reviewDueAt: string | null;
  createdAt: number;

  // Optional Stepify v2 extensions
  status?: TaskStatus;
  priority?: TaskPriority;
  description?: string;
  subtasks?: Subtask[];
  prerequisiteIds?: string[];
  resources?: Resource[];
  actualMinutes?: number;
  reviewData?: SpacedRepetition;
}

export interface RoadmapCategory {
  id: string;
  name: string;
  color: string;
  viewMode?: ViewMode;
  collapsedPhases: string[];
  tasks: TaskItem[];
  createdAt: number;

  // Optional Stepify v2 extensions
  description?: string;
  category?: RoadmapDomainCategory;
  updatedAt?: number;
}

export type ActivityLog = Record<string, number>;

export interface FocusState {
  taskId: string | null;
  categoryId: string | null;
  mode: 'focus' | 'break';
  durationSec: number;
  remainingSec: number;
  isRunning: boolean;
}

export interface TemplateTaskSeed {
  title: string;
  phase: string;
  difficulty: Difficulty;
  estimatedMinutes: number;
  note?: string;
  url?: string;
}

export interface RoadmapTemplate {
  id: string;
  name: string;
  color: string;
  description: string;
  tasks: TemplateTaskSeed[];
}

export interface ToastMessage {
  id: string;
  message: string;
  type: 'info' | 'success' | 'error';
  undoLabel?: string;
  onUndo?: () => void;
}
