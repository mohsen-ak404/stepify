'use client';

import {
  AlertCircle,
  KeyRound,
  Loader2,
  RefreshCw,
  Sparkles,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { GeneratedRoadmapPayload } from '@/app/api/ai/route';
import { AiSettingsModal } from '@/components/AiSettingsModal';
import { ACCENT_COLORS } from '@/data/templates';
import {
  AI_CONFIG_CHANGE_EVENT,
  getAiConfig,
  hasAiKey,
} from '@/lib/aiConfig';
import { parseAIText } from '@/lib/parser';
import { validateRoadmapImport } from '@/lib/schemas';
import { generateId } from '@/lib/utils';
import { useStepifyStore } from '@/store/useStepifyStore';
import type { RoadmapCategory, Subtask, TaskItem } from '@/types/stepify';

interface AiImportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type ModalTab = 'paste' | 'generate';
type StudyLevel = 'Beginner' | 'Intermediate' | 'Advanced';
type DailyTime = '30m' | '1h' | '2h' | '3h+';
type Timeline = '2 weeks' | '1 month' | '3 months' | '6 months';
type OutputLanguage = 'English' | 'Persian (فارسی)';
type Intensity = 'Light' | 'Balanced' | 'Intensive';

const SAMPLE_AI_PLAN = `## Phase 1: TypeScript Foundations
- [ ] Set up tsconfig.json with strict compiler flags [Easy] (15m)
- [ ] Master primitive types, unions & type narrowing [Easy] (30m)
1. Compare Interfaces vs Type Aliases [Medium] (30m)

## Phase 2: Generics & Real-World Patterns
2) Build reusable Generic functions & constraints [Hard] (45m)
Step 5: Explore Utility Types (Partial, Pick, Omit, Record) [Medium] (35m)
* Type async Fetch API responses & error boundaries [Hard] (40m)`;

export function AiImportModal({ isOpen, onClose }: AiImportModalProps) {
  const [activeTab, setActiveTab] = useState<ModalTab>('paste');
  const [rawText, setRawText] = useState('');

  // Generate with AI state
  const [goal, setGoal] = useState('');
  const [level, setLevel] = useState<StudyLevel>('Beginner');
  const [dailyHours, setDailyHours] = useState<DailyTime>('1h');
  const [timeline, setTimeline] = useState<Timeline>('1 month');
  const [language, setLanguage] = useState<OutputLanguage>('English');
  const [intensity, setIntensity] = useState<Intensity>('Balanced');

  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);
  const [generated, setGenerated] = useState<GeneratedRoadmapPayload | null>(null);
  const [editableTitle, setEditableTitle] = useState('');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [aiConfigured, setAiConfigured] = useState(false);

  const categories = useStepifyStore((s) => s.categories);
  const activeCategoryId = useStepifyStore((s) => s.activeCategoryId);
  const createCategory = useStepifyStore((s) => s.createCategory);
  const importParsedTasks = useStepifyStore((s) => s.importParsedTasks);
  const pushToast = useStepifyStore((s) => s.pushToast);

  const activeCategory = categories.find((c) => c.id === activeCategoryId) || null;
  const parsed = useMemo(() => parseAIText(rawText), [rawText]);

  useEffect(() => {
    const sync = () => setAiConfigured(hasAiKey());
    sync();
    window.addEventListener(AI_CONFIG_CHANGE_EVENT, sync);
    return () => window.removeEventListener(AI_CONFIG_CHANGE_EVENT, sync);
  }, []);

  useEffect(() => {
    if (!isOpen) {
      setRawText('');
      setGenError(null);
      setGenerated(null);
      setEditableTitle('');
      setGenerating(false);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || settingsOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, settingsOpen, onClose]);

  if (!isOpen) return null;

  const handlePasteImport = () => {
    if (parsed.items.length === 0) return;
    let targetId = activeCategory?.id;
    if (!targetId) {
      targetId = createCategory('AI Study Roadmap', '#10B981');
    }
    const count = importParsedTasks(targetId, parsed.items);
    onClose();
    pushToast({
      message: `${count} ${count === 1 ? 'step' : 'steps'} imported`,
      type: 'success',
    });
  };

  const handleGenerate = async () => {
    if (!goal.trim()) {
      setGenError('Please describe your learning goal.');
      return;
    }

    setGenerating(true);
    setGenError(null);
    const cfg = getAiConfig();

    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'generate-roadmap',
          apiKey: cfg.apiKey,
          baseUrl: cfg.baseUrl,
          model: cfg.model,
          goal: goal.trim(),
          level,
          dailyHours,
          timeline,
          language,
          intensity,
        }),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        roadmap?: GeneratedRoadmapPayload;
        error?: string;
      };

      if (!res.ok || !data.ok || !data.roadmap) {
        setGenError(data.error || `Generation failed (HTTP ${res.status})`);
        return;
      }

      setGenerated(data.roadmap);
      setEditableTitle(data.roadmap.title);
    } catch {
      setGenError('Network error reaching /api/ai.');
    } finally {
      setGenerating(false);
    }
  };

  const handleImportGenerated = () => {
    if (!generated) return;
    const now = Date.now();
    const roadmapId = generateId('cat');

    // First pass: assign task IDs and build title -> ID lookup for prerequisiteTitles
    const titleToId = new Map<string, string>();
    const staged: Array<{
      id: string;
      phaseName: string;
      raw: GeneratedRoadmapPayload['phases'][number]['tasks'][number];
      index: number;
    }> = [];

    let idx = 0;
    for (const phase of generated.phases) {
      for (const task of phase.tasks) {
        const id = generateId('task');
        titleToId.set(task.title.trim().toLowerCase(), id);
        staged.push({ id, phaseName: phase.name, raw: task, index: idx++ });
      }
    }

    // Second pass: resolve prerequisiteTitles -> real task IDs
    const tasks: TaskItem[] = staged.map(({ id, phaseName, raw, index }) => {
      const prerequisiteIds = Array.from(
        new Set(
          (raw.prerequisiteTitles || [])
            .map((t) => titleToId.get(t.trim().toLowerCase()))
            .filter((pid): pid is string => Boolean(pid && pid !== id))
        )
      );

      const subtasks: Subtask[] = (raw.subtasks || []).map((st) => ({
        id: generateId('sub'),
        title: st,
        completed: false,
      }));

      return {
        id,
        title: raw.title,
        phase: phaseName,
        completed: false,
        status: 'pending',
        priority: raw.priority || 'medium',
        difficulty: raw.difficulty || 'medium',
        estimatedMinutes: raw.estimatedMinutes || 30,
        description: raw.description || undefined,
        note: raw.description || '',
        url: '',
        subtasks,
        prerequisiteIds,
        resources: [],
        completedAt: null,
        reviewIntervalDays: null,
        reviewDueAt: null,
        createdAt: now + index,
      };
    });

    const color = ACCENT_COLORS[categories.length % ACCENT_COLORS.length].hex;
    const newRoadmap: RoadmapCategory = {
      id: roadmapId,
      name: editableTitle.trim() || generated.title,
      color,
      description: generated.description || undefined,
      category: generated.category,
      viewMode: 'roadmap',
      collapsedPhases: [],
      tasks,
      createdAt: now,
      updatedAt: now,
    };

    const validated = validateRoadmapImport(newRoadmap);
    if (!validated.success) {
      setGenError(validated.errors?.[0] || 'Generated roadmap failed validation.');
      return;
    }

    useStepifyStore.setState((state) => ({
      categories: [...state.categories, newRoadmap],
      activeCategoryId: newRoadmap.id,
      viewMode: 'roadmap',
      selectedNodeId: null,
    }));

    onClose();
    pushToast({
      message: `Generated "${newRoadmap.name}" (${tasks.length} steps)`,
      type: 'success',
    });
  };

  const generatedTaskCount = generated
    ? generated.phases.reduce((sum, p) => sum + p.tasks.length, 0)
    : 0;

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
        style={{ backgroundColor: 'var(--bg-overlay)' }}
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
        role="dialog"
        aria-modal="true"
        aria-labelledby="ai-import-title"
      >
        <div
          className="flex max-h-[90vh] w-full max-w-[640px] flex-col overflow-hidden rounded-lg shadow-2xl"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          {/* Header + Segmented Tabs */}
          <div
            className="space-y-3 px-5 py-4"
            style={{ borderBottom: '1px solid var(--border-hairline)' }}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[var(--text-primary)]" />
                <div>
                  <h2 id="ai-import-title" className="text-sm font-semibold text-[var(--text-primary)]">
                    AI Roadmap Workspace
                  </h2>
                  <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                    {activeTab === 'paste' ? (
                      <>
                        Paste study text into{' '}
                        <strong className="font-medium text-[var(--text-primary)]" dir="auto">
                          {activeCategory?.name || 'AI Study Roadmap'}
                        </strong>
                        .
                      </>
                    ) : (
                      'Generate a structured, phased roadmap using your BYOK model.'
                    )}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="rounded-md p-1 text-[var(--text-muted)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div
              className="grid grid-cols-2 gap-1 rounded-md p-0.5"
              style={{
                backgroundColor: 'var(--bg-input)',
                border: '1px solid var(--border-hairline)',
              }}
              role="tablist"
            >
              {(
                [
                  { id: 'paste', label: 'Paste AI Text' },
                  { id: 'generate', label: 'Generate with AI' },
                ] as const
              ).map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveTab(tab.id)}
                    className="rounded-[4px] py-1.5 text-xs font-medium transition-colors"
                    style={{
                      backgroundColor: active ? 'var(--bg-surface-hover)' : 'transparent',
                      color: active ? 'var(--text-primary)' : 'var(--text-muted)',
                    }}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* TAB 1: PASTE AI TEXT (preserved intact) */}
          {activeTab === 'paste' && (
            <>
              <div className="flex-1 space-y-3 overflow-y-auto p-5">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="ai-plan-textarea"
                    className="text-xs font-medium text-[var(--text-secondary)]"
                  >
                    Raw Study Plan or Markdown List
                  </label>
                  <button
                    type="button"
                    onClick={() => setRawText(SAMPLE_AI_PLAN)}
                    className="text-xs text-[var(--text-secondary)] underline underline-offset-2 hover:text-[var(--text-primary)]"
                  >
                    Paste sample plan
                  </button>
                </div>

                <textarea
                  id="ai-plan-textarea"
                  dir="auto"
                  autoFocus
                  rows={8}
                  value={rawText}
                  onChange={(e) => setRawText(e.target.value)}
                  placeholder={`## Phase 1: Fundamentals\n- [ ] Variables, Scope & Closures\n1. Async/Await & Fetch API\n\n[Phase 2: Projects] Build an interactive app`}
                  className="w-full rounded-md p-3 text-[13px] leading-relaxed text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-subtle)] focus:outline-none"
                  style={{
                    backgroundColor: 'var(--bg-input)',
                    border: '1px solid var(--border-hairline)',
                  }}
                />

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-mono-num text-[var(--text-secondary)]">
                    {parsed.items.length} {parsed.items.length === 1 ? 'task' : 'tasks'} detected
                    {parsed.phases.length > 0 ? ` · ${parsed.phases.length} phases` : ''}
                  </span>
                  <span className="text-[11px] text-[var(--text-muted)]">
                    Supports ## headings &amp; [Phase ...] prefixes
                  </span>
                </div>

                {parsed.items.length > 0 && (
                  <div
                    className="max-h-36 space-y-1.5 overflow-y-auto rounded-md p-3"
                    style={{
                      backgroundColor: 'var(--bg-input)',
                      border: '1px solid var(--border-hairline)',
                    }}
                  >
                    {parsed.items.slice(0, 25).map((item, idx) => (
                      <div
                        key={idx}
                        dir="auto"
                        className="flex items-center justify-between gap-2 text-xs text-[var(--text-secondary)]"
                      >
                        <span className="truncate">
                          {item.phase ? (
                            <span className="font-mono-num mr-1.5 text-[11px] text-[var(--text-muted)]">
                              [{item.phase}]
                            </span>
                          ) : null}
                          {item.title}
                        </span>
                        <span className="font-mono-num shrink-0 text-[11px] text-[var(--text-muted)]">
                          {item.difficulty} · {item.estimatedMinutes}m
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div
                className="flex items-center justify-end gap-2 px-5 py-3"
                style={{ borderTop: '1px solid var(--border-hairline)' }}
              >
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-md px-3.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={parsed.items.length === 0}
                  onClick={handlePasteImport}
                  className="btn-primary rounded-md px-3.5 py-1.5 text-xs font-semibold disabled:opacity-40"
                >
                  Import ({parsed.items.length})
                </button>
              </div>
            </>
          )}

          {/* TAB 2: GENERATE WITH AI */}
          {activeTab === 'generate' && (
            <>
              <div className="flex-1 space-y-4 overflow-y-auto p-5">
                {!aiConfigured && (
                  <div
                    className="flex flex-wrap items-center justify-between gap-2 rounded-md px-3 py-2.5 text-xs"
                    style={{
                      backgroundColor: 'var(--bg-input)',
                      border: '1px solid var(--border-hairline)',
                    }}
                  >
                    <span className="text-[var(--text-secondary)]">
                      No local API key saved. Configure a provider key (or use server env key).
                    </span>
                    <button
                      type="button"
                      onClick={() => setSettingsOpen(true)}
                      className="inline-flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)]"
                      style={{ border: '1px solid var(--border-subtle)' }}
                    >
                      <KeyRound className="h-3 w-3" />
                      <span>AI Settings</span>
                    </button>
                  </div>
                )}

                {!generated ? (
                  <div className="space-y-3.5">
                    <div>
                      <label
                        htmlFor="ai-goal-input"
                        className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
                      >
                        Learning Goal
                      </label>
                      <textarea
                        id="ai-goal-input"
                        dir="auto"
                        rows={3}
                        value={goal}
                        onChange={(e) => setGoal(e.target.value)}
                        placeholder="e.g., Become a full-stack Next.js developer in 3 months"
                        className="w-full rounded-md p-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-subtle)] focus:outline-none"
                        style={{
                          backgroundColor: 'var(--bg-input)',
                          border: '1px solid var(--border-hairline)',
                        }}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                      <div>
                        <label className="mb-1 block text-[11px] font-medium text-[var(--text-muted)]">
                          Current Level
                        </label>
                        <select
                          value={level}
                          onChange={(e) => setLevel(e.target.value as StudyLevel)}
                          className="w-full rounded-md px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
                          style={{
                            backgroundColor: 'var(--bg-input)',
                            border: '1px solid var(--border-hairline)',
                          }}
                        >
                          <option value="Beginner">Beginner</option>
                          <option value="Intermediate">Intermediate</option>
                          <option value="Advanced">Advanced</option>
                        </select>
                      </div>

                      <div>
                        <label className="mb-1 block text-[11px] font-medium text-[var(--text-muted)]">
                          Daily Study Time
                        </label>
                        <select
                          value={dailyHours}
                          onChange={(e) => setDailyHours(e.target.value as DailyTime)}
                          className="w-full rounded-md px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
                          style={{
                            backgroundColor: 'var(--bg-input)',
                            border: '1px solid var(--border-hairline)',
                          }}
                        >
                          <option value="30m">30m</option>
                          <option value="1h">1h</option>
                          <option value="2h">2h</option>
                          <option value="3h+">3h+</option>
                        </select>
                      </div>

                      <div>
                        <label className="mb-1 block text-[11px] font-medium text-[var(--text-muted)]">
                          Target Timeline
                        </label>
                        <select
                          value={timeline}
                          onChange={(e) => setTimeline(e.target.value as Timeline)}
                          className="w-full rounded-md px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
                          style={{
                            backgroundColor: 'var(--bg-input)',
                            border: '1px solid var(--border-hairline)',
                          }}
                        >
                          <option value="2 weeks">2 weeks</option>
                          <option value="1 month">1 month</option>
                          <option value="3 months">3 months</option>
                          <option value="6 months">6 months</option>
                        </select>
                      </div>

                      <div>
                        <label className="mb-1 block text-[11px] font-medium text-[var(--text-muted)]">
                          Language
                        </label>
                        <select
                          value={language}
                          onChange={(e) => setLanguage(e.target.value as OutputLanguage)}
                          className="w-full rounded-md px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
                          style={{
                            backgroundColor: 'var(--bg-input)',
                            border: '1px solid var(--border-hairline)',
                          }}
                        >
                          <option value="English">English</option>
                          <option value="Persian (فارسی)">Persian (فارسی)</option>
                        </select>
                      </div>

                      <div>
                        <label className="mb-1 block text-[11px] font-medium text-[var(--text-muted)]">
                          Intensity
                        </label>
                        <select
                          value={intensity}
                          onChange={(e) => setIntensity(e.target.value as Intensity)}
                          className="w-full rounded-md px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
                          style={{
                            backgroundColor: 'var(--bg-input)',
                            border: '1px solid var(--border-hairline)',
                          }}
                        >
                          <option value="Light">Light</option>
                          <option value="Balanced">Balanced</option>
                          <option value="Intensive">Intensive</option>
                        </select>
                      </div>
                    </div>
                  </div>
                ) : (
                  /* Structured Preview */
                  <div className="space-y-3.5">
                    <div>
                      <label
                        htmlFor="generated-title-input"
                        className="mb-1 block text-[11px] font-medium text-[var(--text-muted)]"
                      >
                        Roadmap Title
                      </label>
                      <input
                        id="generated-title-input"
                        type="text"
                        dir="auto"
                        value={editableTitle}
                        onChange={(e) => setEditableTitle(e.target.value)}
                        className="w-full rounded-md px-3 py-1.5 text-sm font-semibold text-[var(--text-primary)] focus:border-[var(--border-subtle)] focus:outline-none"
                        style={{
                          backgroundColor: 'var(--bg-input)',
                          border: '1px solid var(--border-hairline)',
                        }}
                      />
                      {generated.description && (
                        <p className="mt-1.5 text-xs text-[var(--text-secondary)]" dir="auto">
                          {generated.description}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                      <span className="font-mono-num">
                        {generated.phases.length} phases · {generatedTaskCount} tasks
                      </span>
                      <span className="font-mono-num">{generated.category}</span>
                    </div>

                    <div
                      className="max-h-60 space-y-3 overflow-y-auto rounded-md p-3"
                      style={{
                        backgroundColor: 'var(--bg-input)',
                        border: '1px solid var(--border-hairline)',
                      }}
                    >
                      {generated.phases.map((phase, pIdx) => (
                        <div key={pIdx} className="space-y-1.5">
                          <div
                            className="text-xs font-semibold text-[var(--text-primary)]"
                            dir="auto"
                          >
                            {phase.name}
                          </div>
                          <ul className="space-y-1">
                            {phase.tasks.map((t, tIdx) => (
                              <li
                                key={tIdx}
                                className="flex items-center justify-between gap-2 rounded px-2 py-1 text-xs"
                                style={{ backgroundColor: 'var(--bg-surface)' }}
                              >
                                <span
                                  dir="auto"
                                  className="min-w-0 flex-1 truncate text-[var(--text-secondary)]"
                                >
                                  {t.title}
                                </span>
                                <span className="font-mono-num shrink-0 text-[11px] text-[var(--text-muted)]">
                                  {t.difficulty} · {t.duration || `${t.estimatedMinutes}m`}
                                  {t.subtasks.length > 0 ? ` · ${t.subtasks.length} sub` : ''}
                                </span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {genError && (
                  <div
                    className="flex items-start gap-2 rounded-md px-3 py-2 text-xs"
                    style={{
                      backgroundColor: 'var(--bg-input)',
                      border: '1px solid var(--border-hairline)',
                      color: 'var(--accent-rose)',
                    }}
                  >
                    <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span>{genError}</span>
                  </div>
                )}
              </div>

              <div
                className="flex items-center justify-between gap-2 px-5 py-3"
                style={{ borderTop: '1px solid var(--border-hairline)' }}
              >
                <div className="flex items-center gap-2">
                  {generated ? (
                    <>
                      <button
                        type="button"
                        disabled={generating}
                        onClick={() => setGenerated(null)}
                        className="rounded-md px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)]"
                      >
                        Edit Prompt
                      </button>
                      <button
                        type="button"
                        disabled={generating}
                        onClick={handleGenerate}
                        className="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] disabled:opacity-50"
                        style={{ border: '1px solid var(--border-hairline)' }}
                      >
                        <RefreshCw className={`h-3 w-3 ${generating ? 'animate-spin' : ''}`} />
                        <span>Regenerate</span>
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setSettingsOpen(true)}
                      className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs text-[var(--text-muted)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
                    >
                      <KeyRound className="h-3.5 w-3.5" />
                      <span>Configure Key</span>
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-md px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)]"
                  >
                    Cancel
                  </button>

                  {!generated ? (
                    <button
                      type="button"
                      disabled={generating || !goal.trim()}
                      onClick={handleGenerate}
                      className="btn-primary inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-semibold disabled:opacity-45"
                    >
                      {generating && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                      <span>{generating ? 'Generating...' : 'Generate Roadmap'}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleImportGenerated}
                      className="btn-primary rounded-md px-3.5 py-1.5 text-xs font-semibold"
                    >
                      Import Roadmap ({generatedTaskCount})
                    </button>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      <AiSettingsModal isOpen={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </>
  );
}
