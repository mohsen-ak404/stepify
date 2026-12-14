import { z } from 'zod';
import { checkTypedAnswer, normalizeAnswer } from '@/lib/arcade';
import {
  LanguageLevelSchema,
  VocabArticleSchema,
} from '@/lib/schemas';
import { generateId } from '@/lib/utils';
import type { LanguageLevel, TargetLanguage, VocabItem } from '@/types/stepify';

/* ==================== ZOD SCHEMAS ==================== */

const NullableStringOptional = z
  .string()
  .trim()
  .nullish()
  .transform((v) => (v && v.length > 0 ? v : undefined));

export const ExtractedVocabItemSchema = z.object({
  word: z.string().trim().min(1),
  article: VocabArticleSchema.nullish().transform((v) =>
    v === 'der' || v === 'die' || v === 'das' ? v : undefined
  ),
  meaning: z.string().trim().min(1),
  example: NullableStringOptional,
  collocations: z
    .array(z.string().trim().min(1))
    .nullish()
    .transform((arr) => (arr && arr.length > 0 ? arr.slice(0, 4) : undefined)),
  emoji: NullableStringOptional,
  level: LanguageLevelSchema.nullish().transform((v) => v ?? undefined),
});

export const ExtractedChapterSchema = z.object({
  chapterTitle: z.string().trim().min(1),
  vocabItems: z.array(ExtractedVocabItemSchema).min(1).max(20),
  grammarSummary: z
    .string()
    .trim()
    .nullish()
    .transform((v) => v ?? ''),
  readingPassage: z
    .string()
    .trim()
    .nullish()
    .transform((v) => v ?? ''),
});

export const DefinedWordSchema = z.object({
  word: z.string().trim().min(1),
  article: VocabArticleSchema.nullish().transform((v) =>
    v === 'der' || v === 'die' || v === 'das' ? v : undefined
  ),
  meaning: z.string().trim().min(1),
  example: NullableStringOptional,
  collocations: z
    .array(z.string().trim().min(1))
    .nullish()
    .transform((arr) => (arr && arr.length > 0 ? arr.slice(0, 4) : undefined)),
  emoji: NullableStringOptional,
});

export const ProductionEvaluationSchema = z.object({
  score: z.number().min(0).max(100),
  correctedText: z.string().trim().min(1),
  grammarNotes: z
    .array(z.string().trim().min(1))
    .nullish()
    .transform((arr) => arr ?? []),
  naturalnessTip: z
    .string()
    .trim()
    .nullish()
    .transform((v) => v ?? ''),
  usedTargetWords: z
    .array(z.string().trim().min(1))
    .nullish()
    .transform((arr) => arr ?? []),
});

export type ExtractedVocabPayload = z.infer<typeof ExtractedVocabItemSchema>;
export type ExtractedChapterPayload = z.infer<typeof ExtractedChapterSchema>;
export type DefinedWordPayload = z.infer<typeof DefinedWordSchema>;
export type ProductionEvaluationPayload = z.infer<typeof ProductionEvaluationSchema>;

/* ==================== PROMPT BUILDERS ==================== */

function languageName(lang: TargetLanguage): string {
  if (lang === 'de') return 'German';
  if (lang === 'en') return 'English';
  return 'the target language of the text';
}

export function buildExtractChapterPrompts(params: {
  rawText: string;
  targetLanguage: TargetLanguage;
  level: LanguageLevel | string;
  bookTitle?: string;
}): { systemPrompt: string; userPrompt: string } {
  const langLabel = languageName(params.targetLanguage);
  const systemPrompt = [
    `You are an expert ${langLabel} language curriculum designer.`,
    'Analyze the chapter/book excerpt and extract structured study material.',
    'Return ONLY a single valid JSON object matching this exact schema—no markdown fences or commentary:',
    '{',
    '  "chapterTitle": string (concise lesson/chapter title),',
    '  "vocabItems": [',
    '    {',
    '      "word": string (lemma/term without article; e.g. "Tisch", "mitigate"),',
    `      "article": ${params.targetLanguage === 'de' ? '"der" | "die" | "das" | "" (REQUIRED accurate article for German nouns; "" for verbs/adjectives)' : '""'},`,
    '      "meaning": string (bilingual format "Persian translation / concise English gloss"),',
    '      "example": string (real sentence adapted or taken from the chapter containing the word),',
    '      "collocations": string[] (1-2 natural collocations),',
    '      "emoji": string (single representative emoji),',
    `      "level": "A1" | "A2" | "B1" | "B2" | "C1"`,
    '    }',
    '  ] (extract 8 to 14 key words),',
    '  "grammarSummary": string (2-4 concise grammar takeaways with clear examples; Persian or English explanation + target examples),',
    '  "readingPassage": string (clean, readable 1-3 paragraph excerpt from the provided text with line breaks stripped inside paragraphs)',
    '}',
  ].join('\n');

  const userPrompt = [
    params.bookTitle ? `Book Title: ${params.bookTitle}` : '',
    `Target Language: ${langLabel} (${params.targetLanguage})`,
    `Target Level: ${params.level}`,
    '--- CHAPTER TEXT ---',
    params.rawText.slice(0, 12000),
  ]
    .filter(Boolean)
    .join('\n');

  return { systemPrompt, userPrompt };
}

export function buildDefineWordPrompts(params: {
  word: string;
  contextSentence: string;
  targetLanguage: TargetLanguage;
}): { systemPrompt: string; userPrompt: string } {
  const langLabel = languageName(params.targetLanguage);
  const systemPrompt = [
    `You are an accurate ${langLabel} dictionary & bilingual tutor.`,
    'Return ONLY a single valid JSON object matching this exact schema—no markdown fences or commentary:',
    '{',
    '  "word": string (base dictionary form of the clicked word),',
    `  "article": ${params.targetLanguage === 'de' ? '"der" | "die" | "das" | "" (accurate article if German noun, else "")' : '""'},`,
    '  "meaning": string (bilingual format "Persian meaning / concise English meaning" fitting the context),',
    '  "example": string (short natural example sentence using the word),',
    '  "collocations": string[] (1-2 natural collocations),',
    '  "emoji": string (single matching emoji)',
    '}',
  ].join('\n');

  const userPrompt = [
    `Target Language: ${langLabel} (${params.targetLanguage})`,
    `Word: ${params.word}`,
    params.contextSentence ? `Context Sentence: "${params.contextSentence}"` : '',
  ]
    .filter(Boolean)
    .join('\n');

  return { systemPrompt, userPrompt };
}

export function buildEvaluateProductionPrompts(params: {
  userText: string;
  targetWords: string[];
  passageSummaryMode: boolean;
  targetLanguage: TargetLanguage;
  level: LanguageLevel | string;
}): { systemPrompt: string; userPrompt: string } {
  const langLabel = languageName(params.targetLanguage);
  const systemPrompt = [
    `You are a supportive ${langLabel} writing coach evaluating learner output at CEFR ${params.level}.`,
    'Return ONLY a single valid JSON object matching this exact schema:',
    '{',
    '  "score": number (integer 0 to 100 evaluating grammar, clarity & target word usage),',
    '  "correctedText": string (natural corrected version keeping the learner meaning intact),',
    '  "grammarNotes": string[] (1-3 specific, concise explanations of corrections or strengths),',
    '  "naturalnessTip": string (1 practical tip to sound more natural or idiomatic),',
    '  "usedTargetWords": string[] (which requested target words were used correctly)',
    '}',
  ].join('\n');

  const userPrompt = [
    `Target Language: ${langLabel} (${params.targetLanguage})`,
    `Level: ${params.level}`,
    `Mode: ${params.passageSummaryMode ? 'Feynman / Passage Summary in own words' : 'Sentence writing using target vocabulary'}`,
    params.targetWords.length > 0
      ? `Target Words: ${params.targetWords.join(', ')}`
      : '',
    `Learner Text: """${params.userText}"""`,
  ]
    .filter(Boolean)
    .join('\n');

  return { systemPrompt, userPrompt };
}

/* ==================== DETERMINISTIC OFFLINE FALLBACK ==================== */

/**
 * Creates a clean chapter payload offline without calling an AI model,
 * preserving a readable 1-3 paragraph excerpt for Interactive Read & manual vocab lookup.
 */
export function buildOfflineChapterFallback(params: {
  rawText: string;
  chapterTitle?: string;
}): ExtractedChapterPayload {
  const cleaned = params.rawText.replace(/\r\n/g, '\n').trim();
  const paragraphs = cleaned
    .split(/\n{2,}/)
    .map((p) => p.replace(/\n+/g, ' ').replace(/\s+/g, ' ').trim())
    .filter(Boolean);

  const excerpt =
    paragraphs.slice(0, 3).join('\n\n').slice(0, 2400) ||
    cleaned.replace(/\s+/g, ' ').slice(0, 2400);

  const inferredTitle =
    params.chapterTitle?.trim() ||
    paragraphs[0]?.split(/[.!?]/)[0]?.slice(0, 60)?.trim() ||
    'Imported Reading Chapter';

  return {
    chapterTitle: inferredTitle,
    vocabItems: [],
    grammarSummary:
      'Imported directly without AI extraction. Click any unfamiliar word in Interactive Read to look it up or add words to your vocabulary deck.',
    readingPassage: excerpt,
  };
}

/**
 * Converts validated `ExtractedVocabPayload[]` into Stepify `VocabItem[]`.
 */
export function materializeExtractedVocab(
  items: ExtractedVocabPayload[],
  fallbackLevel: LanguageLevel = 'A2'
): VocabItem[] {
  return items.map((item) => ({
    id: generateId('voc'),
    word: item.word,
    article: item.article,
    meaning: item.meaning,
    example: item.example,
    collocations: item.collocations,
    emoji: item.emoji,
    level: item.level || fallbackLevel,
    mastered: false,
  }));
}

/* ==================== INTERACTIVE READER TOKENIZER ==================== */

export interface ReaderToken {
  id: string;
  text: string;
  isWord: boolean;
  cleanWord: string;
  sentenceContext: string;
  matchedVocab?: VocabItem;
}

const WORD_OR_OTHER_REGEX = /([A-Za-zÀ-ÖØ-öø-ÿß]+(?:['’-][A-Za-zÀ-ÖØ-öø-ÿß]+)*)|([^A-Za-zÀ-ÖØ-öø-ÿß]+)/g;

function normalizeVocabMatchKey(word: string): string {
  const base = word.replace(/\s*\([^)]*\)\s*$/, '');
  return normalizeAnswer(base);
}

/**
 * Splits `passage` into clickable word tokens paired with surrounding sentence context
 * and highlights any tokens matching `vocabItems`.
 */
export function tokenizePassage(
  passage: string,
  vocabItems: VocabItem[] = []
): ReaderToken[] {
  if (!passage) return [];

  const vocabLookup = new Map<string, VocabItem>();
  for (const v of vocabItems) {
    const key = normalizeVocabMatchKey(v.word);
    if (key) vocabLookup.set(key, v);
  }

  // Extract sentence spans so every word token knows its surrounding sentence
  const sentences = passage.match(/[^.!?\n]+(?:[.!?]+|$)/g) || [passage];
  const tokens: ReaderToken[] = [];
  let tokenIndex = 0;

  // Walk passage splitting on newlines cleanly while computing sentence context per sentence chunk
  for (const sentenceChunk of sentences) {
    const cleanContext = sentenceChunk.replace(/\s+/g, ' ').trim();
    WORD_OR_OTHER_REGEX.lastIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = WORD_OR_OTHER_REGEX.exec(sentenceChunk)) !== null) {
      const wordPart = match[1];
      const otherPart = match[2];

      if (wordPart) {
        const cleanWord = wordPart.trim();
        const matchedVocab = vocabLookup.get(normalizeAnswer(cleanWord));
        tokens.push({
          id: `tok_${tokenIndex}`,
          text: wordPart,
          isWord: true,
          cleanWord,
          sentenceContext: cleanContext,
          matchedVocab,
        });
      } else if (otherPart) {
        tokens.push({
          id: `tok_${tokenIndex}`,
          text: otherPart,
          isWord: false,
          cleanWord: '',
          sentenceContext: cleanContext,
        });
      }

      tokenIndex += 1;
    }
  }

  return tokens;
}

/* ==================== LISTENING CLOZE GENERATOR ==================== */

export interface ClozeBlank {
  blankId: string;
  answer: string;
  vocabItem?: VocabItem;
  index: number;
}

export type ClozeSegment =
  | { kind: 'text'; text: string }
  | { kind: 'blank'; blankId: string; answer: string; vocabItem?: VocabItem; index: number };

const STOPWORDS = new Set([
  'the', 'and', 'for', 'with', 'that', 'this', 'from', 'have', 'your', 'into',
  'when', 'they', 'them', 'what', 'which', 'were', 'there', 'their', 'about',
  'der', 'die', 'das', 'den', 'dem', 'des', 'ein', 'eine', 'einen', 'einem',
  'und', 'oder', 'aber', 'weil', 'dass', 'mit', 'für', 'auf', 'aus', 'von',
  'ist', 'sind', 'sehr', 'nicht', 'auch', 'mein', 'meine', 'mein', 'mein',
]);

/**
 * Deterministically creates a Listening Cloze exercise hiding 5-7 target words
 * (preferring `vocabItems` appearing inside the passage, supplemented cleanly if needed).
 */
export function buildListeningCloze(
  passage: string,
  vocabItems: VocabItem[] = [],
  maxBlanks = 6
): { segments: ClozeSegment[]; blanks: ClozeBlank[] } {
  const tokens = tokenizePassage(passage, vocabItems);
  if (tokens.length === 0) return { segments: [], blanks: [] };

  const targetCap = Math.max(1, Math.min(7, maxBlanks));
  const selectedTokenIds = new Set<string>();
  const usedLowerWords = new Set<string>();

  // Tier 1: tokens matching chapter vocabulary
  for (const tok of tokens) {
    if (selectedTokenIds.size >= targetCap) break;
    if (!tok.isWord || !tok.matchedVocab) continue;
    const key = tok.cleanWord.toLowerCase();
    if (usedLowerWords.has(key)) continue;
    selectedTokenIds.add(tok.id);
    usedLowerWords.add(key);
  }

  // Tier 2: supplement up to min(5, available) with content words if fewer than 5 vocab tokens matched
  const minDesired = Math.min(5, targetCap);
  if (selectedTokenIds.size < minDesired) {
    for (const tok of tokens) {
      if (selectedTokenIds.size >= minDesired) break;
      if (!tok.isWord) continue;
      const key = tok.cleanWord.toLowerCase();
      if (key.length < 4 || STOPWORDS.has(key) || usedLowerWords.has(key)) continue;
      selectedTokenIds.add(tok.id);
      usedLowerWords.add(key);
    }
  }

  const blanks: ClozeBlank[] = [];
  const segments: ClozeSegment[] = [];
  let textBuffer = '';

  for (const tok of tokens) {
    if (selectedTokenIds.has(tok.id)) {
      if (textBuffer) {
        segments.push({ kind: 'text', text: textBuffer });
        textBuffer = '';
      }
      const blankIndex = blanks.length;
      const blankId = `blank_${blankIndex}`;
      const blank: ClozeBlank = {
        blankId,
        answer: tok.cleanWord,
        vocabItem: tok.matchedVocab,
        index: blankIndex,
      };
      blanks.push(blank);
      segments.push({ kind: 'blank', ...blank });
    } else {
      textBuffer += tok.text;
    }
  }

  if (textBuffer) {
    segments.push({ kind: 'text', text: textBuffer });
  }

  return { segments, blanks };
}

/**
 * Evaluates user entries against Listening Cloze blanks cleanly.
 */
export function evaluateListeningCloze(
  blanks: ClozeBlank[],
  inputs: Record<string, string>
): {
  correctCount: number;
  totalCount: number;
  percentage: number;
  results: Record<string, boolean>;
  missedBlanks: ClozeBlank[];
} {
  const results: Record<string, boolean> = {};
  const missedBlanks: ClozeBlank[] = [];
  let correctCount = 0;

  for (const blank of blanks) {
    const rawUser = inputs[blank.blankId] || '';
    const isOk = checkTypedAnswer(rawUser, blank.answer, blank.vocabItem?.article);
    results[blank.blankId] = isOk;
    if (isOk) {
      correctCount += 1;
    } else {
      missedBlanks.push(blank);
    }
  }

  const totalCount = blanks.length;
  const percentage = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;

  return { correctCount, totalCount, percentage, results, missedBlanks };
}
