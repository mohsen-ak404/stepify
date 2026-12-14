import type { z } from 'zod';
import type {
  ArcadeModeSchema,
  ArcadeStatsSchema,
  DifficultySchema,
  LanguageLevelSchema,
  LanguageMetaSchema,
  MistakeItemSchema,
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
  TargetLanguageSchema,
  TaskPrioritySchema,
  TaskSchema,
  TaskStatusSchema,
  ViewModeSchema,
  VocabArticleSchema,
  VocabItemSchema,
  WorkbookExerciseSchema,
  WorkbookExerciseTypeSchema,
  WorkbookSectionSchema,
  WorkspaceTypeSchema,
} from '@/lib/schemas';

/* ==================== INFERRED V2 PRIMITIVES & ENTITIES ==================== */

export type Difficulty = z.infer<typeof DifficultySchema>;

export type ViewMode = z.infer<typeof ViewModeSchema>;

export type WorkspaceType = z.infer<typeof WorkspaceTypeSchema>;

export type TargetLanguage = z.infer<typeof TargetLanguageSchema>;

export type LanguageLevel = z.infer<typeof LanguageLevelSchema>;

export type VocabArticle = z.infer<typeof VocabArticleSchema>;

export type ArcadeMode = z.infer<typeof ArcadeModeSchema>;

export interface MistakeItem {
  id: string;
  roadmapId: string;
  taskId: string;
  vocabId: string;
  word: string;
  article?: VocabArticle;
  meaning: string;
  targetLanguage: TargetLanguage;
  mode: ArcadeMode;
  missCount: number;
  lastMissedAt: string;
  resolved?: boolean;
}

export interface ArcadeStats {
  bestScore: number;
  bestCombo: number;
  gamesPlayed: number;
  totalCorrect: number;
}

export type _MistakeItemSchemaSync = z.infer<typeof MistakeItemSchema>;
export type _ArcadeStatsSchemaSync = z.infer<typeof ArcadeStatsSchema>;

export type ThemeMode = 'obsidian' | 'paper-light' | 'graphite';

export type ReviewInterval = z.infer<typeof ReviewIntervalSchema>;

export type TaskStatus = z.infer<typeof TaskStatusSchema>;

export type TaskPriority = z.infer<typeof TaskPrioritySchema>;

export type ResourceType = z.infer<typeof ResourceTypeSchema>;

export type RoadmapDomainCategory = z.infer<typeof RoadmapDomainCategorySchema>;

export type Subtask = z.infer<typeof SubtaskSchema>;

export type Resource = z.infer<typeof ResourceSchema>;

export type SpacedRepetition = z.infer<typeof SpacedRepetitionSchema>;

export type LanguageMeta = z.infer<typeof LanguageMetaSchema>;

export interface VocabItem {
  id: string;
  word: string;
  article?: VocabArticle;
  meaning: string;
  example?: string;
  collocations?: string[];
  emoji?: string;
  level?: LanguageLevel;
  mastered?: boolean;
}

export type _VocabItemSchemaSync = z.infer<typeof VocabItemSchema>;

export type WorkbookSection = z.infer<typeof WorkbookSectionSchema>;
export type WorkbookExerciseType = z.infer<typeof WorkbookExerciseTypeSchema>;

export interface WorkbookExercise {
  id: string;
  section: WorkbookSection;
  type: WorkbookExerciseType;
  prompt: string;
  options?: string[];
  answer: string;
  acceptedAnswers?: string[];
  explanation?: string;
}

export type _WorkbookExerciseSchemaSync = z.infer<typeof WorkbookExerciseSchema>;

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

  // Optional Stepify v3 language lesson extensions
  vocabItems?: VocabItem[];
  grammarSummary?: string;
  readingPassage?: string;
  workbookExercises?: WorkbookExercise[];
  lessonUrl?: string;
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

  // Optional Stepify v3 language studio extensions
  workspaceType?: WorkspaceType;
  languageMeta?: LanguageMeta;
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
