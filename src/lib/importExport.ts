import Papa from 'papaparse';
import { ACCENT_COLORS } from '@/data/templates';
import { validateRoadmapImport } from '@/lib/schemas';
import { generateId, normalizeUrl } from '@/lib/utils';
import type {
  Difficulty,
  Resource,
  RoadmapCategory,
  Subtask,
  TaskItem,
  TaskPriority,
  TaskStatus,
} from '@/types/stepify';

export type ParseRoadmapResult =
  | { ok: true; roadmap: RoadmapCategory; warnings: string[] }
  | { ok: false; error: string };

interface TabularRowCandidate {
  phase: string;
  title: string;
  description: string;
  difficulty: Difficulty;
  estimatedMinutes: number;
  priority: TaskPriority;
  status: TaskStatus;
  completed: boolean;
  resourceUrl: string;
  subtasks: Subtask[];
}

/* ==================== SHARED NORMALIZERS & DOWNLOADERS ==================== */

function stripUtf8Bom(text: string): string {
  return text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
}

function pickAccentColor(seed = 0): string {
  return ACCENT_COLORS[Math.abs(seed) % ACCENT_COLORS.length].hex;
}

function sanitizeFilename(rawName: string, ext: string): string {
  const cleaned = rawName
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\u0600-\u06FF_-]+/gi, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  return `${cleaned || 'stepify-roadmap'}.${ext}`;
}

function triggerDownload(blob: Blob, filename: string): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function parseDurationMinutes(raw: unknown): number {
  if (typeof raw === 'number' && Number.isFinite(raw) && raw > 0) {
    return Math.max(5, Math.min(600, Math.round(raw)));
  }
  const str = String(raw ?? '').trim().toLowerCase();
  if (!str) return 30;

  // Support "1h 30m" composite format
  const hmMatch = str.match(/(\d+(?:\.\d+)?)\s*h(?:ours?|rs?)?\s*(\d+)\s*m/i);
  if (hmMatch) {
    const hrs = parseFloat(hmMatch[1]);
    const mins = parseInt(hmMatch[2], 10);
    return Math.max(5, Math.min(600, Math.round(hrs * 60 + mins)));
  }

  const singleMatch = str.match(/(\d+(?:\.\d+)?)\s*(h|hr|hrs|hour|hours|m|min|mins|minute|minutes)?/i);
  if (!singleMatch) return 30;
  const val = parseFloat(singleMatch[1]);
  if (!Number.isFinite(val) || val <= 0) return 30;
  const unit = (singleMatch[2] || 'm').toLowerCase();
  const total = unit.startsWith('h') ? Math.round(val * 60) : Math.round(val);
  return Math.max(5, Math.min(600, total));
}

function normalizeDifficulty(raw: unknown): Difficulty {
  const val = String(raw ?? '').trim().toLowerCase();
  if (val === 'easy' || val === 'beginner' || val === 'basic' || val === '1') return 'easy';
  if (val === 'hard' || val === 'advanced' || val === 'expert' || val === '3') return 'hard';
  return 'medium';
}

function normalizePriority(raw: unknown): TaskPriority {
  const val = String(raw ?? '').trim().toLowerCase();
  if (val === 'high' || val === 'urgent' || val === 'p1' || val === 'critical') return 'high';
  if (val === 'low' || val === 'p3' || val === 'minor') return 'low';
  return 'medium';
}

function normalizeStatusAndCompleted(
  rawStatus: unknown,
  rawCompleted?: unknown
): { status: TaskStatus; completed: boolean } {
  const s = String(rawStatus ?? '').trim().toLowerCase();
  const c = String(rawCompleted ?? '').trim().toLowerCase();

  const truthy = new Set(['true', '1', 'yes', 'y', 'x', 'done', 'completed']);
  if (truthy.has(s) || truthy.has(c)) {
    return { status: 'completed', completed: true };
  }
  if (s === 'in_progress' || s === 'in progress' || s === 'doing' || s === 'active') {
    return { status: 'in_progress', completed: false };
  }
  if (s === 'needs_review' || s === 'needs review' || s === 'review') {
    return { status: 'needs_review', completed: false };
  }
  if (s === 'locked') {
    return { status: 'locked', completed: false };
  }
  return { status: 'pending', completed: false };
}

function toRoadmapCategory(
  validated: NonNullable<ReturnType<typeof validateRoadmapImport>['data']>
): RoadmapCategory {
  const now = Date.now();
  const tasks: TaskItem[] = validated.tasks.map((t, idx) => ({
    id: t.id,
    title: t.title,
    phase: t.phase,
    completed: t.completed,
    status: t.status,
    priority: t.priority,
    difficulty: t.difficulty,
    estimatedMinutes: t.estimatedMinutes,
    description: t.description,
    note: t.note,
    url: t.url,
    subtasks: t.subtasks,
    prerequisiteIds: t.prerequisiteIds,
    resources: t.resources,
    actualMinutes: t.actualMinutes,
    reviewData: t.reviewData,
    completedAt: t.completedAt,
    reviewIntervalDays: t.reviewIntervalDays,
    reviewDueAt: t.reviewDueAt,
    createdAt: t.createdAt ?? now + idx,
  }));

  return {
    id: validated.id,
    name: validated.name,
    color: validated.color,
    description: validated.description,
    category: validated.category,
    viewMode: validated.viewMode ?? 'roadmap',
    collapsedPhases: validated.collapsedPhases ?? [],
    tasks,
    createdAt: validated.createdAt ?? now,
    updatedAt: validated.updatedAt ?? now,
  };
}

function buildRoadmapFromTabularCandidates(
  candidates: TabularRowCandidate[],
  title: string,
  warnings: string[]
): ParseRoadmapResult {
  if (candidates.length === 0) {
    return {
      ok: false,
      error: 'No valid tasks were found in the file.',
    };
  }

  // Preserve phase ordering while grouping rows that share the same phase
  const groupedByPhase = new Map<string, TabularRowCandidate[]>();
  for (const row of candidates) {
    const phaseName = row.phase.trim() || 'Phase 1: Core Topics';
    const list = groupedByPhase.get(phaseName) || [];
    list.push({ ...row, phase: phaseName });
    groupedByPhase.set(phaseName, list);
  }

  const now = Date.now();
  const tasks: TaskItem[] = [];
  let order = 0;

  for (const [, phaseRows] of groupedByPhase.entries()) {
    for (const row of phaseRows) {
      const safeUrl = normalizeUrl(row.resourceUrl);
      if (row.resourceUrl.trim() && !safeUrl) {
        warnings.push(`Ignored invalid URL on "${row.title}".`);
      }

      const resources: Resource[] = safeUrl
        ? [
            {
              id: generateId('res'),
              title: 'Reference Link',
              url: safeUrl,
              type: 'website',
              completed: false,
              isFavorite: false,
            },
          ]
        : [];

      tasks.push({
        id: generateId('task'),
        title: row.title.slice(0, 240),
        phase: row.phase.slice(0, 100),
        completed: row.completed,
        status: row.status,
        priority: row.priority,
        difficulty: row.difficulty,
        estimatedMinutes: row.estimatedMinutes,
        description: row.description || undefined,
        note: row.description,
        url: safeUrl,
        subtasks: row.subtasks,
        prerequisiteIds: [],
        resources,
        completedAt: row.completed ? new Date().toISOString().slice(0, 10) : null,
        reviewIntervalDays: null,
        reviewDueAt: null,
        createdAt: now + order,
      });
      order += 1;
    }
  }

  const candidateRoadmap = {
    id: generateId('cat'),
    name: title.trim() || 'Imported Roadmap',
    color: pickAccentColor(tasks.length),
    viewMode: 'roadmap' as const,
    collapsedPhases: [],
    tasks,
    createdAt: now,
    updatedAt: now,
  };

  const validated = validateRoadmapImport(candidateRoadmap);
  if (!validated.success || !validated.data) {
    return {
      ok: false,
      error: validated.errors?.slice(0, 2).join('; ') || 'Imported roadmap failed Zod validation.',
    };
  }

  return {
    ok: true,
    roadmap: toRoadmapCategory(validated.data),
    warnings,
  };
}

/* ==================== IMPORTERS ==================== */

/**
 * Parses a single Stepify `RoadmapCategory` JSON object or a Stepify full-backup JSON
 * and validates it against the Zod `RoadmapSchema`.
 */
export function parseJsonRoadmap(text: string): ParseRoadmapResult {
  const cleanText = stripUtf8Bom(text).trim();
  if (!cleanText) {
    return { ok: false, error: 'JSON file is empty.' };
  }

  let raw: unknown;
  try {
    raw = JSON.parse(cleanText);
  } catch (err) {
    return {
      ok: false,
      error: `Invalid JSON syntax: ${err instanceof Error ? err.message : 'parse failed'}`,
    };
  }

  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ok: false, error: 'Expected a JSON object representing a roadmap or Stepify backup.' };
  }

  const warnings: string[] = [];
  const root = raw as Record<string, unknown>;
  let targetRaw: Record<string, unknown> | null = null;

  // Stepify full-backup shapes: { data: { categories: [...] } } or { categories: [...] }
  const backupData =
    root.data && typeof root.data === 'object' && !Array.isArray(root.data)
      ? (root.data as Record<string, unknown>)
      : root;

  if (Array.isArray(backupData.categories)) {
    const validObjects = backupData.categories.filter(
      (item): item is Record<string, unknown> => Boolean(item && typeof item === 'object')
    );
    if (validObjects.length === 0) {
      return { ok: false, error: 'Backup JSON contains no roadmaps.' };
    }
    const activeId =
      typeof backupData.activeCategoryId === 'string' ? backupData.activeCategoryId : null;
    const chosen =
      (activeId && validObjects.find((c) => c.id === activeId)) || validObjects[0];
    if (validObjects.length > 1) {
      const label = typeof chosen.name === 'string' ? chosen.name : 'first roadmap';
      warnings.push(
        `Backup contains ${validObjects.length} roadmaps; previewing "${label}". (Use sidebar Workspace Import to restore all roadmaps at once.)`
      );
    }
    targetRaw = chosen;
  } else if (root.roadmap && typeof root.roadmap === 'object' && !Array.isArray(root.roadmap)) {
    targetRaw = root.roadmap as Record<string, unknown>;
  } else {
    targetRaw = root;
  }

  // Assign fresh non-colliding IDs and remap prerequisiteIds cleanly before Zod validation
  const now = Date.now();
  const rawTasks = Array.isArray(targetRaw.tasks) ? targetRaw.tasks : [];
  const oldToNewTaskId = new Map<string, string>();

  const stagedTasks = rawTasks.map((item, idx) => {
    const tObj = item && typeof item === 'object' ? (item as Record<string, unknown>) : {};
    const oldId = typeof tObj.id === 'string' && tObj.id.trim() ? tObj.id.trim() : `legacy_${idx}`;
    const newId = generateId('task');
    oldToNewTaskId.set(oldId, newId);
    return { tObj, oldId, newId, idx };
  });

  const normalizedTasks = stagedTasks.map(({ tObj, newId, idx }) => {
    const rawPrereqs = Array.isArray(tObj.prerequisiteIds) ? tObj.prerequisiteIds : [];
    const prerequisiteIds = rawPrereqs
      .map((pid) => (typeof pid === 'string' ? oldToNewTaskId.get(pid) : undefined))
      .filter((pid): pid is string => Boolean(pid && pid !== newId));

    const completed = Boolean(tObj.completed ?? tObj.status === 'completed');
    const status =
      typeof tObj.status === 'string'
        ? tObj.status
        : completed
          ? 'completed'
          : 'pending';

    return {
      ...tObj,
      id: newId,
      completed,
      status,
      prerequisiteIds,
      createdAt: typeof tObj.createdAt === 'number' ? tObj.createdAt : now + idx,
    };
  });

  const normalizedCandidate = {
    ...targetRaw,
    id: generateId('cat'),
    name:
      (typeof targetRaw.name === 'string' && targetRaw.name.trim()) ||
      (typeof targetRaw.title === 'string' && targetRaw.title.trim()) ||
      '',
    tasks: normalizedTasks,
  };

  const validated = validateRoadmapImport(normalizedCandidate);
  if (!validated.success || !validated.data) {
    return {
      ok: false,
      error: validated.errors?.slice(0, 3).join('; ') || 'JSON does not match Stepify schema.',
    };
  }

  if (validated.data.tasks.length === 0) {
    warnings.push('Imported JSON roadmap contains 0 tasks.');
  }

  return {
    ok: true,
    roadmap: toRoadmapCategory(validated.data),
    warnings,
  };
}

/**
 * Parses Markdown checklists (`# Title`, `## Phase`, `- [ ] Task (30m) [high]`, indented subtasks)
 * into a Zod-validated `RoadmapCategory`.
 */
export function parseMarkdownRoadmap(
  text: string,
  fallbackTitle = 'Imported Markdown Roadmap'
): ParseRoadmapResult {
  const cleanText = stripUtf8Bom(text);
  if (!cleanText.trim()) {
    return { ok: false, error: 'Markdown file is empty.' };
  }

  const lines = cleanText.split(/\r?\n/);
  const warnings: string[] = [];

  let roadmapTitle = '';
  let currentPhase = 'Phase 1: Core Topics';
  const groupedPhases = new Map<string, TabularRowCandidate[]>();
  let lastCandidate: TabularRowCandidate | null = null;

  for (const rawLine of lines) {
    if (!rawLine.trim()) continue;
    const trimmed = rawLine.trim();
    if (/^[-*_]{3,}$/.test(trimmed)) continue;

    // 1. Headings (# Title or ##/### Phase)
    const headingMatch = trimmed.match(/^(#{1,6})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const label = headingMatch[2].replace(/:+\s*$/, '').trim();
      if (!label) continue;

      if (level === 1 && !roadmapTitle) {
        roadmapTitle = label.slice(0, 120);
      } else {
        currentPhase = label.slice(0, 100);
        lastCandidate = null;
      }
      continue;
    }

    // 2. Indented subtasks or resource links attached to previous task
    const indentMatch = rawLine.match(/^([ \t]+)(.+)$/);
    const indentCols = indentMatch
      ? indentMatch[1].replace(/\t/g, '  ').length
      : 0;

    if (indentCols >= 2 && lastCandidate) {
      const subCheckbox = trimmed.match(/^[-*+•]\s*\[( |x|X)\]\s+(.+)$/);
      const subBullet = trimmed.match(/^[-*+•]\s+(.+)$/);
      const rawChild = subCheckbox ? subCheckbox[2].trim() : subBullet ? subBullet[1].trim() : '';

      if (rawChild) {
        // Check if indented bullet is an explicit resource link rather than a subtask
        const mdLinkMatch = rawChild.match(/^(?:(?:resource|link|docs)\s*:\s*)?\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/i);
        const labeledUrlMatch = rawChild.match(/^(?:resource|link|url|docs)\s*:\s*(https?:\/\/\S+)$/i);
        if (mdLinkMatch && !lastCandidate.resourceUrl) {
          lastCandidate.resourceUrl = mdLinkMatch[2];
          continue;
        }
        if (labeledUrlMatch && !lastCandidate.resourceUrl) {
          lastCandidate.resourceUrl = labeledUrlMatch[1];
          continue;
        }

        lastCandidate.subtasks.push({
          id: generateId('sub'),
          title: rawChild.slice(0, 200),
          completed: Boolean(subCheckbox && subCheckbox[1].toLowerCase() === 'x'),
        });
        continue;
      }
    }

    // 3. Top-level bullet / checkbox / numbered task line
    const checkboxMatch = trimmed.match(/^[-*+•]\s*\[( |x|X)\]\s+(.+)$/);
    const bulletMatch = trimmed.match(/^[-*+•]\s+(.+)$/);
    const numberedMatch = trimmed.match(/^\d+[.)]\s+(.+)$/);

    if (!checkboxMatch && !bulletMatch && !numberedMatch) continue;

    let rawTitle = (checkboxMatch ? checkboxMatch[2] : bulletMatch ? bulletMatch[1] : numberedMatch![1]).trim();
    const isCompleted = Boolean(checkboxMatch && checkboxMatch[1].toLowerCase() === 'x');

    let estimatedMinutes = 30;
    let priority: TaskPriority = 'medium';
    let difficulty: Difficulty = 'medium';
    let resourceUrl = '';

    // Extract optional markdown link if whole title or trailing link
    const fullLink = rawTitle.match(/^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/);
    if (fullLink) {
      rawTitle = fullLink[1].trim();
      resourceUrl = fullLink[2].trim();
    } else {
      const trailingLink = rawTitle.match(/\s*\[(?:link|resource|docs)\]\((https?:\/\/[^\s)]+)\)\s*$/i);
      if (trailingLink) {
        resourceUrl = trailingLink[1].trim();
        rawTitle = rawTitle.replace(trailingLink[0], '').trim();
      }
    }

    // Extract optional [high|medium|low] / (high|medium|low) priority tags
    const prioTag = rawTitle.match(/\s*[\[(]\s*(?:priority\s*:\s*)?(high|medium|low)\s*[\])]/i);
    if (prioTag) {
      priority = normalizePriority(prioTag[1]);
      rawTitle = rawTitle.replace(prioTag[0], '').trim();
    }

    // Extract optional [easy|medium|hard] / (easy|medium|hard) difficulty tags
    const diffTag = rawTitle.match(/\s*[\[(]\s*(easy|medium|hard)\s*[\])]/i);
    if (diffTag) {
      difficulty = normalizeDifficulty(diffTag[1]);
      rawTitle = rawTitle.replace(diffTag[0], '').trim();
    }

    // Extract optional duration tag e.g. (30m), [1h], (~45m)
    const durTag = rawTitle.match(/\s*[\[(~]\s*(\d+(?:\.\d+)?\s*(?:h|hr|hrs|m|min|mins))\s*[\])]/i);
    if (durTag) {
      estimatedMinutes = parseDurationMinutes(durTag[1]);
      rawTitle = rawTitle.replace(durTag[0], '').trim();
    }

    if (!rawTitle) continue;

    const candidate: TabularRowCandidate = {
      phase: currentPhase,
      title: rawTitle,
      description: '',
      difficulty,
      estimatedMinutes,
      priority,
      status: isCompleted ? 'completed' : 'pending',
      completed: isCompleted,
      resourceUrl,
      subtasks: [],
    };

    const existingList = groupedPhases.get(currentPhase) || [];
    existingList.push(candidate);
    groupedPhases.set(currentPhase, existingList);
    lastCandidate = candidate;
  }

  const flatCandidates: TabularRowCandidate[] = [];
  for (const list of groupedPhases.values()) {
    flatCandidates.push(...list);
  }

  if (flatCandidates.length === 0) {
    return {
      ok: false,
      error: 'No checklist tasks found. Use "## Phase Name" and "- [ ] Task title" lines.',
    };
  }

  return buildRoadmapFromTabularCandidates(
    flatCandidates,
    roadmapTitle || fallbackTitle,
    warnings
  );
}

/**
 * Shared tabular row mapper used by both CSV and XLSX importers.
 */
function parseTabularRows(
  rows: Array<Record<string, unknown>>,
  fallbackTitle: string,
  extraWarnings: string[] = []
): ParseRoadmapResult {
  const warnings = [...extraWarnings];
  const candidates: TabularRowCandidate[] = [];

  rows.forEach((rawRow, idx) => {
    const normalized: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(rawRow)) {
      const cleanKey = k.trim().toLowerCase().replace(/[\s_-]+/g, '');
      if (cleanKey) normalized[cleanKey] = v;
    }

    const pick = (...aliases: string[]): unknown => {
      for (const alias of aliases) {
        if (normalized[alias] !== undefined && String(normalized[alias]).trim() !== '') {
          return normalized[alias];
        }
      }
      return '';
    };

    const title = String(
      pick('title', 'task', 'step', 'name', 'topic', 'tasktitle', 'stepname')
    ).trim();

    if (!title) {
      warnings.push(`Skipped row ${idx + 2}: missing task title.`);
      return;
    }

    const phase = String(
      pick('phase', 'section', 'module', 'stage', 'week', 'group', 'category')
    ).trim() || 'Phase 1: Core Topics';

    const description = String(
      pick('description', 'desc', 'notes', 'note', 'details', 'summary')
    ).trim();

    const difficulty = normalizeDifficulty(pick('difficulty', 'level', 'complexity'));
    const estimatedMinutes = parseDurationMinutes(
      pick('duration', 'minutes', 'estimatedminutes', 'time', 'est', 'durationminutes')
    );
    const priority = normalizePriority(pick('priority', 'importance', 'urgency'));
    const { status, completed } = normalizeStatusAndCompleted(
      pick('status', 'state'),
      pick('completed', 'done', 'isdone', 'checked')
    );
    const resourceUrl = String(
      pick('resource', 'url', 'link', 'resourceurl', 'docs')
    ).trim();

    const rawSubtasks = String(pick('subtasks', 'subtask', 'checklist')).trim();
    const subtasks: Subtask[] = rawSubtasks
      ? rawSubtasks
          .split(/[;|]/)
          .map((s) => s.trim())
          .filter(Boolean)
          .map((subTitle) => ({
            id: generateId('sub'),
            title: subTitle.slice(0, 200),
            completed: false,
          }))
      : [];

    candidates.push({
      phase,
      title,
      description,
      difficulty,
      estimatedMinutes,
      priority,
      status,
      completed,
      resourceUrl,
      subtasks,
    });
  });

  if (candidates.length === 0) {
    return {
      ok: false,
      error: 'No valid rows found. Ensure your sheet includes a "title" or "task" column.',
    };
  }

  return buildRoadmapFromTabularCandidates(candidates, fallbackTitle, warnings);
}

/**
 * Parses CSV text via `papaparse` (`header: true, skipEmptyLines: true`)
 * into a Zod-validated v2 `RoadmapCategory`.
 */
export function parseCsvRoadmap(
  text: string,
  fallbackTitle = 'Imported CSV Roadmap'
): ParseRoadmapResult {
  const cleanText = stripUtf8Bom(text);
  if (!cleanText.trim()) {
    return { ok: false, error: 'CSV file is empty.' };
  }

  const result = Papa.parse<Record<string, unknown>>(cleanText, {
    header: true,
    skipEmptyLines: true,
  });

  const warnings: string[] = [];
  if (result.errors.length > 0) {
    if (result.data.length === 0) {
      return {
        ok: false,
        error: `CSV parse error: ${result.errors[0].message}`,
      };
    }
    warnings.push(`CSV warning: ${result.errors[0].message}`);
  }

  return parseTabularRows(result.data, fallbackTitle, warnings);
}

/**
 * Parses an `.xlsx` spreadsheet `ArrayBuffer` via dynamic `xlsx` import
 * and validates into a v2 `RoadmapCategory`.
 */
export async function parseXlsxRoadmap(
  buffer: ArrayBuffer,
  fallbackTitle = 'Imported Spreadsheet Roadmap'
): Promise<ParseRoadmapResult> {
  try {
    const XLSX = await import('xlsx');
    const workbook = XLSX.read(buffer, { type: 'array' });
    const firstSheetName = workbook.SheetNames[0];
    if (!firstSheetName) {
      return { ok: false, error: 'Workbook contains no worksheets.' };
    }

    const sheet = workbook.Sheets[firstSheetName];
    const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
      defval: '',
    });

    if (rows.length === 0) {
      return { ok: false, error: `Worksheet "${firstSheetName}" is empty.` };
    }

    const title =
      fallbackTitle !== 'Imported Spreadsheet Roadmap'
        ? fallbackTitle
        : firstSheetName && !/^sheet\s*1$/i.test(firstSheetName)
          ? firstSheetName
          : fallbackTitle;

    return parseTabularRows(rows, title);
  } catch (err) {
    return {
      ok: false,
      error: `Failed to read XLSX file: ${err instanceof Error ? err.message : 'invalid workbook'}`,
    };
  }
}

/* ==================== CSV TEMPLATE & EXPORTERS ==================== */

export function downloadCsvTemplate(): void {
  const sampleRows = [
    {
      phase: 'Phase 1: Foundations',
      title: 'Learn Variables & Scope',
      description: 'Understand let, const, var, and lexical closures.',
      difficulty: 'easy',
      duration: '30m',
      priority: 'high',
      status: 'completed',
      resource: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Closures',
    },
    {
      phase: 'Phase 1: Foundations',
      title: 'Async/Await & Promises',
      description: 'Practice parallel requests with Promise.all and error handling.',
      difficulty: 'medium',
      duration: '45m',
      priority: 'medium',
      status: 'pending',
      resource: 'https://javascript.info/async-await',
    },
  ];

  const csv = `\uFEFF${Papa.unparse(sampleRows)}`;
  triggerDownload(new Blob([csv], { type: 'text/csv;charset=utf-8;' }), 'stepify-roadmap-template.csv');
}

export function exportRoadmapToJson(roadmap: RoadmapCategory): void {
  const payload = {
    ...roadmap,
    exportedAt: new Date().toISOString(),
  };
  const json = JSON.stringify(payload, null, 2);
  triggerDownload(
    new Blob([json], { type: 'application/json;charset=utf-8;' }),
    sanitizeFilename(roadmap.name, 'json')
  );
}

export function buildRoadmapMarkdown(roadmap: RoadmapCategory): string {
  const lines: string[] = [`# ${roadmap.name}`];
  if (roadmap.description?.trim()) {
    lines.push('', `> ${roadmap.description.trim()}`);
  }
  lines.push('');

  const phaseMap = new Map<string, TaskItem[]>();
  for (const task of roadmap.tasks) {
    const phase = task.phase.trim() || 'Phase 1: Core Topics';
    const list = phaseMap.get(phase) || [];
    list.push(task);
    phaseMap.set(phase, list);
  }

  for (const [phase, tasks] of phaseMap.entries()) {
    lines.push(`## ${phase}`);
    for (const task of tasks) {
      const check = task.completed ? 'x' : ' ';
      const prioTag = task.priority && task.priority !== 'medium' ? ` [${task.priority}]` : '';
      lines.push(
        `- [${check}] ${task.title} (${task.estimatedMinutes}m) [${task.difficulty}]${prioTag}`
      );

      if (task.subtasks && task.subtasks.length > 0) {
        for (const sub of task.subtasks) {
          lines.push(`  - [${sub.completed ? 'x' : ' '}] ${sub.title}`);
        }
      }

      if (task.url) {
        lines.push(`  - [Reference](${task.url})`);
      }
      if (task.resources && task.resources.length > 0) {
        for (const res of task.resources) {
          if (res.url && res.url !== task.url) {
            lines.push(`  - [${res.title}](${res.url})`);
          }
        }
      }
    }
    lines.push('');
  }

  return lines.join('\n').trimEnd() + '\n';
}

export function exportRoadmapToMarkdown(roadmap: RoadmapCategory): void {
  const md = buildRoadmapMarkdown(roadmap);
  triggerDownload(
    new Blob([md], { type: 'text/markdown;charset=utf-8;' }),
    sanitizeFilename(roadmap.name, 'md')
  );
}

export function exportRoadmapToCsv(roadmap: RoadmapCategory): void {
  const rows = roadmap.tasks.map((t) => ({
    phase: t.phase || 'Core',
    title: t.title,
    description: t.description || t.note || '',
    difficulty: t.difficulty,
    duration: `${t.estimatedMinutes}m`,
    minutes: t.estimatedMinutes,
    priority: t.priority || 'medium',
    status: t.status || (t.completed ? 'completed' : 'pending'),
    completed: t.completed ? 'true' : 'false',
    actualMinutes: t.actualMinutes ?? 0,
    subtasks: (t.subtasks || []).map((s) => s.title).join('; '),
    resource: t.url || t.resources?.[0]?.url || '',
  }));

  const csv = `\uFEFF${Papa.unparse(rows)}`;
  triggerDownload(
    new Blob([csv], { type: 'text/csv;charset=utf-8;' }),
    sanitizeFilename(roadmap.name, 'csv')
  );
}

export async function exportRoadmapToPdf(roadmap: RoadmapCategory): Promise<void> {
  if (typeof window === 'undefined') return;
  const { jsPDF } = await import('jspdf');

  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 16;
  const contentWidth = pageWidth - margin * 2;
  let y = 18;

  const ensureSpace = (neededMm: number) => {
    if (y + neededMm > pageHeight - 16) {
      doc.addPage();
      y = 18;
    }
  };

  const totalTasks = roadmap.tasks.length;
  const doneTasks = roadmap.tasks.filter((t) => t.completed || t.status === 'completed').length;
  const pct = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;
  const totalMinutes = roadmap.tasks.reduce((sum, t) => sum + (t.estimatedMinutes || 0), 0);

  // Header
  doc.setTextColor(15, 15, 18);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  const titleLines = doc.splitTextToSize(roadmap.name, contentWidth);
  doc.text(titleLines, margin, y);
  y += titleLines.length * 7;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(100, 100, 110);
  doc.text(
    `Progress: ${doneTasks}/${totalTasks} (${pct}%)   |   Est. Total: ${totalMinutes} mins`,
    margin,
    y + 1
  );
  y += 6;

  if (roadmap.description?.trim()) {
    const descLines = doc.splitTextToSize(roadmap.description.trim(), contentWidth);
    doc.text(descLines, margin, y);
    y += descLines.length * 4.5 + 2;
  }

  doc.setDrawColor(210, 210, 215);
  doc.line(margin, y, pageWidth - margin, y);
  y += 7;

  // Group tasks by phase
  const phaseMap = new Map<string, TaskItem[]>();
  for (const task of roadmap.tasks) {
    const phase = task.phase.trim() || 'Core Topics';
    const list = phaseMap.get(phase) || [];
    list.push(task);
    phaseMap.set(phase, list);
  }

  for (const [phase, tasks] of phaseMap.entries()) {
    const phaseDone = tasks.filter((t) => t.completed || t.status === 'completed').length;
    ensureSpace(14);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(20, 20, 24);
    doc.text(`${phase} (${phaseDone}/${tasks.length})`, margin, y);
    y += 5.5;

    for (const task of tasks) {
      const done = task.completed || task.status === 'completed';
      const prefix = done ? '[x]' : '[ ]';
      const statusLabel =
        task.status && task.status !== 'pending' && task.status !== 'completed'
          ? ` · ${task.status.replace('_', ' ')}`
          : '';
      const meta = `${task.difficulty} · ${task.estimatedMinutes}m · ${task.priority || 'medium'} priority${statusLabel}`;

      const taskLines = doc.splitTextToSize(`${prefix} ${task.title}`, contentWidth - 4);
      ensureSpace(taskLines.length * 4.6 + 6);

      doc.setFont('helvetica', done ? 'normal' : 'bold');
      doc.setFontSize(9.8);
      doc.setTextColor(done ? 115 : 24, done ? 115 : 24, done ? 120 : 28);
      doc.text(taskLines, margin + 2, y);
      y += taskLines.length * 4.5;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.2);
      doc.setTextColor(120, 120, 130);
      doc.text(meta, margin + 8, y);
      y += 5.2;
    }

    y += 3;
  }

  doc.save(sanitizeFilename(roadmap.name, 'pdf'));
}
