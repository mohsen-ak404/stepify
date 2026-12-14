import { z } from 'zod';

/* ==================== ENUMS & PRIMITIVES ==================== */

export const TaskStatusSchema = z.enum([
  'locked',
  'pending',
  'in_progress',
  'completed',
  'needs_review',
]);

export const TaskPrioritySchema = z.enum(['low', 'medium', 'high']);

export const DifficultySchema = z.enum(['easy', 'medium', 'hard']);

export const ViewModeSchema = z.enum(['roadmap', 'list', 'analytics']);

export const WorkspaceTypeSchema = z.enum(['roadmap', 'language']);

export const TargetLanguageSchema = z.enum(['en', 'de', 'other']);

export const LanguageLevelSchema = z.enum(['A1', 'A2', 'B1', 'B2', 'C1']);

export const VocabArticleSchema = z.enum(['der', 'die', 'das', '']);

export const ArcadeModeSchema = z.enum(['visual', 'echo', 'context']);

export const MistakeItemSchema = z.object({
  id: z.string().min(1),
  roadmapId: z.string().min(1),
  taskId: z.string().min(1),
  vocabId: z.string().min(1),
  word: z.string().min(1),
  article: VocabArticleSchema.optional(),
  meaning: z.string().min(1),
  targetLanguage: TargetLanguageSchema,
  mode: ArcadeModeSchema,
  missCount: z.number().int().positive().default(1),
  lastMissedAt: z.string().min(1),
  resolved: z.boolean().optional(),
});

export const ArcadeStatsSchema = z.object({
  bestScore: z.number().nonnegative().default(0),
  bestCombo: z.number().nonnegative().default(0),
  gamesPlayed: z.number().int().nonnegative().default(0),
  totalCorrect: z.number().int().nonnegative().default(0),
});

export const ReviewIntervalSchema = z.union([z.literal(3), z.literal(7)]);

export const ResourceTypeSchema = z.enum([
  'youtube',
  'course',
  'article',
  'docs',
  'book',
  'github',
  'exercise',
  'website',
  'note',
]);

export const RoadmapDomainCategorySchema = z.union([
  z.enum([
    'Programming',
    'Languages',
    'Academic',
    'Career',
    'Business',
    'Personal',
    'Fitness',
    'Skills',
  ]),
  z.string().min(1),
]);

/* ==================== SUB-ENTITIES ==================== */

export const SubtaskSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  completed: z.boolean().default(false),
});

export const ResourceSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  url: z.string().default(''),
  type: ResourceTypeSchema.default('website'),
  completed: z.boolean().default(false),
  isFavorite: z.boolean().default(false),
  rating: z.number().min(1).max(5).optional(),
  notes: z.string().optional(),
});

export const SpacedRepetitionSchema = z.object({
  interval: z.number().nonnegative().default(0),
  repetitions: z.number().int().nonnegative().default(0),
  easeFactor: z.number().min(1.3).default(2.5),
  nextReviewDate: z.string().optional(),
});

export const VocabItemSchema = z.object({
  id: z.string().min(1),
  word: z.string().min(1),
  article: VocabArticleSchema.optional(),
  meaning: z.string().min(1),
  example: z.string().optional(),
  collocations: z.array(z.string()).optional(),
  emoji: z.string().optional(),
  level: LanguageLevelSchema.optional(),
  mastered: z.boolean().optional(),
});

export const LanguageMetaSchema = z.object({
  targetLanguage: TargetLanguageSchema,
  level: LanguageLevelSchema,
  bookTitle: z.string().optional(),
  description: z.string().optional(),
  partnerTag: z.string().optional(),
});

export const WorkbookSectionSchema = z.enum([
  'Grammar',
  'Vocabulary',
  'Pronunciation',
  'Practical English',
  'Words & Phrases',
  'Review',
]);

export const WorkbookExerciseTypeSchema = z.enum([
  'fill_blank',
  'multiple_choice',
  'transform',
]);

export const WorkbookExerciseSchema = z.object({
  id: z.string().min(1),
  section: WorkbookSectionSchema,
  type: WorkbookExerciseTypeSchema,
  prompt: z.string().min(1),
  options: z.array(z.string().min(1)).optional(),
  answer: z.string().min(1),
  acceptedAnswers: z.array(z.string()).optional(),
  explanation: z.string().optional(),
});

/* ==================== CORE ENTITIES ==================== */

export const TaskSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  phase: z.string().default(''),
  completed: z.boolean().default(false),
  difficulty: DifficultySchema.default('medium'),
  estimatedMinutes: z.number().nonnegative().default(30),
  note: z.string().default(''),
  url: z.string().default(''),
  completedAt: z.string().nullable().default(null),
  reviewIntervalDays: ReviewIntervalSchema.nullable().default(null),
  reviewDueAt: z.string().nullable().default(null),
  createdAt: z.number().default(() => Date.now()),

  // Stepify v2 fields
  status: TaskStatusSchema.default('pending'),
  priority: TaskPrioritySchema.default('medium'),
  description: z.string().optional(),
  subtasks: z.array(SubtaskSchema).default([]),
  prerequisiteIds: z.array(z.string()).default([]),
  resources: z.array(ResourceSchema).default([]),
  actualMinutes: z.number().nonnegative().optional(),
  reviewData: SpacedRepetitionSchema.optional(),

  // Stepify v3 optional language extensions
  vocabItems: z.array(VocabItemSchema).optional(),
  grammarSummary: z.string().optional(),
  readingPassage: z.string().optional(),
  workbookExercises: z.array(WorkbookExerciseSchema).optional(),
  lessonUrl: z.string().optional(),
});

export const StudySessionSchema = z.object({
  id: z.string().min(1),
  roadmapId: z.string().min(1),
  taskId: z.string().min(1).optional(),
  startedAt: z.number(),
  endedAt: z.number(),
  durationMinutes: z.number().nonnegative(),
  mode: z.enum(['focus', 'break']),
});

export const QuizResultSchema = z.object({
  id: z.string().min(1),
  roadmapId: z.string().min(1),
  taskId: z.string().min(1),
  score: z.number().nonnegative(),
  totalQuestions: z.number().int().positive(),
  completedAt: z.number(),
});

/* ==================== AI QUIZ GENERATION SCHEMAS ==================== */

export const QuizQuestionTypeSchema = z.enum(['mcq', 'true_false', 'code_output']);

export const QuizQuestionSchema = z
  .object({
    id: z.string().min(1),
    type: QuizQuestionTypeSchema,
    question: z.string().min(1),
    codeSnippet: z.string().optional(),
    options: z.array(z.string().min(1)).min(2).max(6),
    correctIndex: z.number().int().nonnegative(),
    explanation: z.string().min(1),
    difficulty: DifficultySchema.default('medium'),
  })
  .refine((q) => q.correctIndex < q.options.length, {
    message: 'correctIndex must be within options bounds',
    path: ['correctIndex'],
  });

export const GeneratedQuizSchema = z.object({
  topic: z.string().min(1),
  questions: z.array(QuizQuestionSchema).min(1).max(10),
});

export type QuizQuestionType = z.infer<typeof QuizQuestionTypeSchema>;
export type QuizQuestion = z.infer<typeof QuizQuestionSchema>;
export type GeneratedQuiz = z.infer<typeof GeneratedQuizSchema>;

export const RoadmapSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  color: z.string().default('#6366F1'),
  viewMode: ViewModeSchema.optional(),
  collapsedPhases: z.array(z.string()).default([]),
  tasks: z.array(TaskSchema).default([]),
  createdAt: z.number().default(() => Date.now()),

  // Stepify v2 fields
  description: z.string().optional(),
  category: RoadmapDomainCategorySchema.optional(),
  updatedAt: z.number().optional(),

  // Stepify v3 optional language extensions
  workspaceType: WorkspaceTypeSchema.optional(),
  languageMeta: LanguageMetaSchema.optional(),
});

/* ==================== IMPORT VALIDATION ==================== */

export type ValidatedRoadmap = z.infer<typeof RoadmapSchema>;

export interface RoadmapImportValidation {
  success: boolean;
  data?: ValidatedRoadmap;
  errors?: string[];
}

export function validateRoadmapImport(data: unknown): RoadmapImportValidation {
  const result = RoadmapSchema.safeParse(data);
  if (result.success) {
    return { success: true, data: result.data };
  }

  const errors = result.error.issues.map((issue) => {
    const path = issue.path.length > 0 ? issue.path.join('.') : 'root';
    return `${path}: ${issue.message}`;
  });

  return { success: false, errors };
}
