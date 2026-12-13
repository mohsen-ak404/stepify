export type Difficulty = 'easy' | 'medium' | 'hard';

export type ViewMode = 'roadmap' | 'list' | 'analytics';

export type ThemeMode = 'obsidian' | 'paper-light' | 'graphite';

export type ReviewInterval = 3 | 7;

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
}

export interface RoadmapCategory {
  id: string;
  name: string;
  color: string;
  viewMode?: ViewMode;
  collapsedPhases: string[];
  tasks: TaskItem[];
  createdAt: number;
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
