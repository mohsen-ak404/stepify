import type {
  ArcadeMode,
  MistakeItem,
  TargetLanguage,
  VocabArticle,
  VocabItem,
} from '@/types/stepify';

export interface VocabWithContext {
  roadmapId: string;
  taskId: string;
  chapterTitle: string;
  item: VocabItem;
}

export interface BilingualMeaningParts {
  raw: string;
  english?: string;
  persian?: string;
  isSplit: boolean;
}

export interface ArcadeQuestion {
  id: string;
  mode: ArcadeMode;
  roadmapId: string;
  taskId: string;
  vocabId: string;
  targetLanguage: TargetLanguage;
  word: string;
  article?: VocabArticle;
  meaning: string;
  emoji?: string;
  example?: string;
  letterSlots: string;
  spokenText: string;
  correctAnswer: string;
  contextKind?: 'article' | 'cloze';
  promptText?: string;
  options?: string[];
  correctOptionIndex?: number;
}

const FALLBACK_ENGLISH_DISTRACTORS = [
  'context',
  'summary',
  'process',
  'method',
  'detail',
  'factor',
];

const FALLBACK_GERMAN_DISTRACTORS = [
  'Fenster',
  'Wasser',
  'Bahnhof',
  'Lampe',
  'Kaffee',
  'Straße',
];

/**
 * Splits a bilingual string such as "میز / table, desk" or "desk — میز"
 * into clean `dir="ltr"` English and `dir="rtl"` Persian lines.
 */
export function splitBilingualMeaning(rawMeaning: string): BilingualMeaningParts {
  const raw = rawMeaning.trim();
  if (!raw) return { raw: '', isSplit: false };

  const segments = raw
    .split(/\s*(?:\/|—|–|\|)\s*/)
    .map((s) => s.trim())
    .filter(Boolean);

  if (segments.length < 2) {
    return { raw, isSplit: false };
  }

  const persianParts: string[] = [];
  const englishParts: string[] = [];

  for (const part of segments) {
    if (/[\u0600-\u06FF]/.test(part)) {
      persianParts.push(part);
    } else if (/[A-Za-z]/.test(part)) {
      englishParts.push(part);
    }
  }

  if (persianParts.length > 0 && englishParts.length > 0) {
    return {
      raw,
      english: englishParts.join(' · '),
      persian: persianParts.join(' · '),
      isSplit: true,
    };
  }

  return { raw, isSplit: false };
}

/**
 * Normalizes user-typed or target answers cleanly for case-insensitive matching.
 */
export function normalizeAnswer(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[’‘`]/g, "'")
    .replace(/\s+/g, ' ')
    .replace(/[.,!?;:]+$/, '')
    .trim();
}

/**
 * Checks whether typed `input` matches `targetWord` (plus optional parenthetical alias
 * such as `"nitpick (nit)"` or German `article + word` such as `"der Tisch"`).
 */
export function checkTypedAnswer(
  input: string,
  targetWord: string,
  article?: VocabArticle
): boolean {
  const userClean = normalizeAnswer(input);
  if (!userClean) return false;

  const accepted = new Set<string>();
  const fullNormalized = normalizeAnswer(targetWord);
  accepted.add(fullNormalized);

  // Support optional parenthetical aliases e.g. "nitpick (nit)" -> "nitpick" or "nit"
  const parenMatch = targetWord.match(/^(.+?)\s*\(([^)]+)\)\s*$/);
  const baseWord = parenMatch ? normalizeAnswer(parenMatch[1]) : fullNormalized;
  if (parenMatch) {
    accepted.add(baseWord);
    accepted.add(normalizeAnswer(parenMatch[2]));
  }

  if (article && (article === 'der' || article === 'die' || article === 'das')) {
    accepted.add(`${article} ${fullNormalized}`);
    accepted.add(`${article} ${baseWord}`);
  }

  return accepted.has(userClean);
}

/**
 * Returns the combo multiplier tier: x1 (<3), x2 (3+), x3 (6+), x5 (10+).
 */
export function getComboMultiplier(combo: number): 1 | 2 | 3 | 5 {
  if (combo >= 10) return 5;
  if (combo >= 6) return 3;
  if (combo >= 3) return 2;
  return 1;
}

/**
 * Computes combo progression and points awarded for a correct Arcade answer.
 */
export function scoreCorrectAnswer(
  prevCombo: number,
  usedHint = false
): { nextCombo: number; multiplier: 1 | 2 | 3 | 5; points: number } {
  const nextCombo = prevCombo + 1;
  const multiplier = getComboMultiplier(nextCombo);
  const rawPoints = 10 * multiplier;
  const points = usedHint ? Math.floor(rawPoints / 2) : rawPoints;
  return { nextCombo, multiplier, points };
}

/**
 * Computes proportional XP earned from an Arcade round.
 */
export function calculateArcadeXp(score: number, correctCount: number): number {
  if (correctCount <= 0 && score <= 0) return 0;
  return Math.max(5, Math.round(score / 4) + correctCount * 3);
}

/**
 * Builds visual underscore letter slots (`_ _ _ _ _`) with optional revealed letter indices.
 */
export function buildLetterSlots(word: string, revealedIndices: number[] = []): string {
  const revealedSet = new Set(revealedIndices);
  const chars = Array.from(word.trim());
  return chars
    .map((ch, idx) => {
      if (ch === ' ') return ' ';
      if (!/[A-Za-z0-9\u00C0-\u024F\u0600-\u06FF]/.test(ch)) return ch;
      return revealedSet.has(idx) ? ch : '_';
    })
    .join(' ');
}

/**
 * Finds the next unrevealed character index for the Visual Snap-Type Tab Hint.
 */
export function getNextHintIndex(word: string, revealedIndices: number[]): number | null {
  const revealed = new Set(revealedIndices);
  const chars = Array.from(word.trim());
  for (let i = 0; i < chars.length; i += 1) {
    if (
      !revealed.has(i) &&
      /[A-Za-z0-9\u00C0-\u024F\u0600-\u06FF]/.test(chars[i])
    ) {
      return i;
    }
  }
  return null;
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Replaces occurrences of `targetWord` inside `sentence` with `_____` without leaking answers.
 */
export function maskWordInSentence(
  sentence: string,
  targetWord: string
): { masked: string; didMatch: boolean } {
  const cleanSentence = sentence.trim();
  if (!cleanSentence) return { masked: '', didMatch: false };

  const candidates = [targetWord.trim()];
  const parenMatch = targetWord.match(/^(.+?)\s*\(([^)]+)\)\s*$/);
  if (parenMatch) {
    candidates.push(parenMatch[1].trim(), parenMatch[2].trim());
  }

  for (const candidate of candidates) {
    if (!candidate) continue;
    const regex = new RegExp(`\\b${escapeRegExp(candidate)}\\b`, 'gi');
    if (regex.test(cleanSentence)) {
      return {
        masked: cleanSentence.replace(regex, '_____'),
        didMatch: true,
      };
    }
  }

  return { masked: cleanSentence, didMatch: false };
}

function shuffleItems<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function pickWordDistractors(
  targetWord: string,
  pool: VocabWithContext[],
  language: TargetLanguage
): string[] {
  const targetClean = normalizeAnswer(targetWord);
  const poolCandidates = pool
    .map((entry) => entry.item.word.trim())
    .filter((w) => w && normalizeAnswer(w) !== targetClean);

  const unique = Array.from(new Set(poolCandidates));
  const picked = shuffleItems(unique).slice(0, 2);

  if (picked.length < 2) {
    const fallbacks =
      language === 'de' ? FALLBACK_GERMAN_DISTRACTORS : FALLBACK_ENGLISH_DISTRACTORS;
    for (const fb of fallbacks) {
      if (picked.length >= 2) break;
      if (normalizeAnswer(fb) !== targetClean && !picked.includes(fb)) {
        picked.push(fb);
      }
    }
  }

  return picked;
}

/**
 * Deterministic-capable round builder across Visual Snap-Type, Echo Dictation,
 * and Context Blitz (supporting German `der`/`die`/`das` article blitz & sentence cloze).
 * Unresolved `MistakeItem` words are always prioritized first.
 */
export function buildArcadeRound(params: {
  vocabPool: VocabWithContext[];
  mode: ArcadeMode;
  language: TargetLanguage;
  mistakes?: MistakeItem[];
  count?: number;
  shuffle?: boolean;
}): ArcadeQuestion[] {
  const {
    vocabPool,
    mode,
    language,
    mistakes = [],
    count = 8,
    shuffle = true,
  } = params;

  if (vocabPool.length === 0) return [];

  // Deduplicate vocab entries cleanly by vocab ID
  const seenIds = new Set<string>();
  const uniquePool: VocabWithContext[] = [];
  for (const entry of vocabPool) {
    if (!entry.item.id || seenIds.has(entry.item.id)) continue;
    seenIds.add(entry.item.id);
    uniquePool.push(entry);
  }

  const mistakeMap = new Map<string, number>();
  for (const m of mistakes) {
    if (!m.resolved) {
      mistakeMap.set(m.vocabId, m.missCount);
    }
  }

  const weakItems: VocabWithContext[] = [];
  const unmasteredItems: VocabWithContext[] = [];
  const masteredItems: VocabWithContext[] = [];

  for (const entry of uniquePool) {
    if (mistakeMap.has(entry.item.id)) {
      weakItems.push(entry);
    } else if (!entry.item.mastered) {
      unmasteredItems.push(entry);
    } else {
      masteredItems.push(entry);
    }
  }

  // Highest missCount first for weak words
  weakItems.sort(
    (a, b) => (mistakeMap.get(b.item.id) || 0) - (mistakeMap.get(a.item.id) || 0)
  );

  const orderedPool = [
    ...weakItems,
    ...(shuffle ? shuffleItems(unmasteredItems) : unmasteredItems),
    ...(shuffle ? shuffleItems(masteredItems) : masteredItems),
  ];

  const targetCount = Math.max(1, Math.min(count, orderedPool.length));
  const selected = orderedPool.slice(0, targetCount);

  return selected.map((entry, idx) => {
    const { item, roadmapId, taskId } = entry;
    const spokenText = item.article ? `${item.article} ${item.word}` : item.word;
    const letterSlots = buildLetterSlots(item.word);

    if (mode !== 'context') {
      return {
        id: `arc_${mode}_${item.id}_${idx}`,
        mode,
        roadmapId,
        taskId,
        vocabId: item.id,
        targetLanguage: language,
        word: item.word,
        article: item.article,
        meaning: item.meaning,
        emoji: item.emoji,
        example: item.example,
        letterSlots,
        spokenText,
        correctAnswer: item.word,
      };
    }

    // Mode 3: Context Blitz (Article Blitz + Sentence Fill-in-the-Blank)
    const hasGermanArticle =
      language === 'de' &&
      (item.article === 'der' || item.article === 'die' || item.article === 'das');
    const clozeAttempt = item.example
      ? maskWordInSentence(item.example, item.word)
      : { masked: '', didMatch: false };

    // For German nouns with articles, mix Article Blitz and Sentence Cloze evenly
    const useArticleBlitz = hasGermanArticle && (idx % 2 === 0 || !clozeAttempt.didMatch);

    if (useArticleBlitz && item.article) {
      const articleOptions = ['der', 'die', 'das'];
      return {
        id: `arc_ctx_${item.id}_${idx}`,
        mode: 'context',
        roadmapId,
        taskId,
        vocabId: item.id,
        targetLanguage: language,
        word: item.word,
        article: item.article,
        meaning: item.meaning,
        emoji: item.emoji,
        example: item.example,
        letterSlots,
        spokenText,
        contextKind: 'article',
        promptText: `___ ${item.word}`,
        options: articleOptions,
        correctAnswer: item.article,
        correctOptionIndex: articleOptions.indexOf(item.article),
      };
    }

    const meaningParts = splitBilingualMeaning(item.meaning);
    const promptText = clozeAttempt.didMatch
      ? clozeAttempt.masked
      : `Choose the matching term: "${meaningParts.english || meaningParts.raw}"`;

    const distractors = pickWordDistractors(item.word, uniquePool, language);
    const rawOptions = [item.word, ...distractors];
    const options = shuffle ? shuffleItems(rawOptions) : rawOptions;

    return {
      id: `arc_ctx_${item.id}_${idx}`,
      mode: 'context',
      roadmapId,
      taskId,
      vocabId: item.id,
      targetLanguage: language,
      word: item.word,
      article: item.article,
      meaning: item.meaning,
      emoji: item.emoji,
      example: item.example,
      letterSlots,
      spokenText,
      contextKind: 'cloze',
      promptText,
      options,
      correctAnswer: item.word,
      correctOptionIndex: options.indexOf(item.word),
    };
  });
}
