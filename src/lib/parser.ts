import type { Difficulty, TaskItem } from '@/types/stepify';

export interface ParsedTaskItem {
  title: string;
  phase: string;
  difficulty: Difficulty;
  estimatedMinutes: number;
}

export interface ParsedAIPlan {
  items: ParsedTaskItem[];
  phases: string[];
}

/**
 * Extracts an inline bracketed phase prefix such as:
 *   "[Phase 1: Basics] How JavaScript Works" -> { phase: "Phase 1: Basics", cleanTitle: "How JavaScript Works" }
 * Returns null if no inline phase prefix is present.
 */
export function extractInlineBracketPhase(
  rawTitle: string
): { phase: string; cleanTitle: string } | null {
  const trimmed = rawTitle.trim();
  const match = trimmed.match(/^\[([^\[\]]{2,80})\]\s+(.+)$/);
  if (!match) return null;
  const candidatePhase = match[1].trim();
  const cleanTitle = match[2].trim();
  // Guard against checkbox remnants
  if (!candidatePhase || /^[xX\s]?$/.test(candidatePhase) || !cleanTitle) {
    return null;
  }
  return { phase: candidatePhase, cleanTitle };
}

/**
 * Auto-migrates existing persisted tasks that still carry an inline "[Phase ...]"
 * prefix in `task.title` into `task.phase`.
 */
export function migrateTaskInlinePhase(task: TaskItem): TaskItem {
  const extracted = extractInlineBracketPhase(task.title);
  if (!extracted) return task;

  // Migrate when phase is empty or title explicitly uses Phase/Module/Section/Week/etc. or colon tag
  const looksLikePhaseTag =
    /^(?:phase|module|section|week|stage|part|unit|chapter)\b/i.test(extracted.phase) ||
    extracted.phase.includes(':');

  if (!task.phase.trim() || looksLikePhaseTag) {
    return {
      ...task,
      phase: extracted.phase,
      title: extracted.cleanTitle,
    };
  }
  return task;
}

/**
 * Infers difficulty & rough study duration from optional inline tags
 * like "(Easy)", "[Hard]", "~45m", "1h" or defaults cleanly.
 */
function extractMetadata(rawTitle: string): {
  cleanTitle: string;
  difficulty: Difficulty;
  estimatedMinutes: number;
} {
  let title = rawTitle;
  let difficulty: Difficulty = 'medium';
  let estimatedMinutes = 30;

  const diffMatch = title.match(/\b(easy|medium|hard)\b/i);
  if (diffMatch) {
    const found = diffMatch[1].toLowerCase() as Difficulty;
    const wrappedRegex = new RegExp(`\\s*[\\[(]\\s*${diffMatch[1]}\\s*[\\])]`, 'i');
    if (wrappedRegex.test(title)) {
      title = title.replace(wrappedRegex, '').trim();
    }
    difficulty = found;
  } else {
    if (/intro|basics|setup|install|overview|syntax|variables/i.test(title)) {
      difficulty = 'easy';
      estimatedMinutes = 20;
    } else if (
      /architecture|system|concurrency|optimization|compiler|generics|security/i.test(title)
    ) {
      difficulty = 'hard';
      estimatedMinutes = 45;
    }
  }

  const timeMatch = title.match(/\s*[\[(~]?\s*(\d{1,3})\s*(min|mins|m|hr|hrs|h)\s*[\])]?/i);
  if (timeMatch && /[\[(~]/.test(timeMatch[0])) {
    const val = parseInt(timeMatch[1], 10);
    const unit = timeMatch[2].toLowerCase();
    if (!Number.isNaN(val) && val > 0) {
      estimatedMinutes = unit.startsWith('h') ? val * 60 : val;
      title = title.replace(timeMatch[0], '').trim();
    }
  }

  return {
    cleanTitle: title.slice(0, 240),
    difficulty,
    estimatedMinutes,
  };
}

/**
 * Smart AI-Text-to-Roadmap parser.
 * Supports study plans copied from Gemini, ChatGPT, and Claude:
 * - Detects standalone phase headers: `## ...`, `### ...`, `[Phase 1: ...]`, `Phase 1: ...`
 * - Detects inline bracketed phase prefixes: `[Phase 1: Basics] Task Title` (strips prefix from title)
 * - Strips markdown bullets (`-`, `*`, `+`, `•`, `▪`, `▸`), checkboxes (`[]`, `[ ]`, `[x]`),
 *   numbering (`1.`, `2)`), and `Step N:` prefixes.
 */
export function parseAIText(rawText: string): ParsedAIPlan {
  if (!rawText || !rawText.trim()) {
    return { items: [], phases: [] };
  }

  const lines = rawText.split(/\r?\n/);
  const items: ParsedTaskItem[] = [];
  const phasesSet = new Set<string>();
  let currentPhase = '';

  for (const rawLine of lines) {
    let line = rawLine.trim();
    if (!line) continue;

    // Skip markdown dividers
    if (/^[-*_]{3,}$/.test(line)) continue;

    // 1. Markdown headings (#, ##, ###, etc.)
    if (/^#{1,6}\s+/.test(line)) {
      const header = line.replace(/^#{1,6}\s+/, '').replace(/:+\s*$/, '').trim();
      if (header) {
        currentPhase = header.slice(0, 80);
      }
      continue;
    }

    // 2. Standalone bracketed section headers like "[Phase 1: Basics]"
    const bracketHeader = line.match(/^\[([^\[\]]{2,80})\]\s*:?$/);
    if (bracketHeader && !/^[xX\s]?$/.test(bracketHeader[1])) {
      currentPhase = bracketHeader[1].trim();
      continue;
    }

    // 3. Standalone section headers: "Phase 1: ...", "Week 2 - ...", "Module 3: ..."
    if (/^(?:phase|module|section|week|stage|part)\s+\d+(?:\s*[:.\-–—]\s*.*)?$/i.test(line)) {
      const cleanPhase = line.replace(/:+\s*$/, '').trim();
      if (cleanPhase) {
        currentPhase = cleanPhase.slice(0, 80);
      }
      continue;
    }

    // 4. Task line cleanup: strip blockquotes, checkboxes, bullets, numbering, Step N:
    line = line.replace(/^>+\s*/, '').trim();

    let prev = '';
    do {
      prev = line;
      line = line.replace(/^\[\s*[xX]?\s*\]\s*/, '');
      line = line.replace(/^[-*+•·▪▸–—]\s*/, '');
      line = line.replace(/^\d{1,3}[.)]\s+/, '');
      line = line.replace(/^step\s+\d+\s*[:.\-–—]?\s+/i, '');
      line = line.trim();
    } while (line !== prev && line.length > 0);

    if (!line) continue;

    // 5. Extract inline bracketed phase prefix: "[Phase 1: Basics] How JavaScript Works..."
    let taskPhase = currentPhase;
    const inlineBracket = extractInlineBracketPhase(line);
    if (inlineBracket) {
      taskPhase = inlineBracket.phase.slice(0, 80);
      currentPhase = taskPhase;
      line = inlineBracket.cleanTitle;
    }

    if (line.length > 0) {
      const { cleanTitle, difficulty, estimatedMinutes } = extractMetadata(line);
      if (cleanTitle.length > 0) {
        if (taskPhase) phasesSet.add(taskPhase);
        items.push({
          title: cleanTitle,
          phase: taskPhase,
          difficulty,
          estimatedMinutes,
        });
      }
    }
  }

  return {
    items,
    phases: Array.from(phasesSet),
  };
}
