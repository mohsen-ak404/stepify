import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import {
  buildDefineWordPrompts,
  buildEvaluateProductionPrompts,
  buildExtractChapterPrompts,
  DefinedWordSchema,
  ExtractedChapterSchema,
  ProductionEvaluationSchema,
} from '@/lib/chapterExtractor';
import {
  DifficultySchema,
  GeneratedQuizSchema,
  RoadmapDomainCategorySchema,
  TargetLanguageSchema,
  TaskPrioritySchema,
} from '@/lib/schemas';

/* ==================== ZOD SCHEMAS FOR AI OUTPUT ==================== */

const GeneratedTaskSchema = z.object({
  title: z.string().trim().min(1),
  description: z.string().trim().default(''),
  difficulty: z
    .string()
    .transform((v) => v.trim().toLowerCase())
    .pipe(DifficultySchema)
    .catch('medium'),
  duration: z.string().trim().default('30m'),
  estimatedMinutes: z.coerce.number().finite().positive().max(600).default(30),
  priority: z
    .string()
    .transform((v) => v.trim().toLowerCase())
    .pipe(TaskPrioritySchema)
    .catch('medium'),
  subtasks: z
    .array(z.string().trim().min(1))
    .default([])
    .transform((arr) => arr.slice(0, 8)),
  prerequisiteTitles: z.array(z.string().trim().min(1)).optional(),
});

const GeneratedPhaseSchema = z.object({
  name: z.string().trim().min(1),
  tasks: z.array(GeneratedTaskSchema).min(1),
});

const GeneratedRoadmapSchema = z.object({
  title: z.string().trim().min(1),
  description: z.string().trim().default(''),
  category: RoadmapDomainCategorySchema.default('Skills'),
  phases: z.array(GeneratedPhaseSchema).min(1),
});

export type GeneratedRoadmapPayload = z.infer<typeof GeneratedRoadmapSchema>;

/* ==================== HELPERS ==================== */

function resolveBaseUrl(raw?: unknown): string | null {
  const candidate =
    typeof raw === 'string' && raw.trim()
      ? raw.trim()
      : process.env.OPENAI_BASE_URL || 'https://openrouter.ai/api/v1';

  const normalized = candidate.replace(/\/+$/, '');
  try {
    const parsed = new URL(normalized);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }
    return normalized;
  } catch {
    return null;
  }
}

function stripTrailingCommas(jsonText: string): string {
  let out = '';
  let inString = false;
  let escaped = false;

  for (let i = 0; i < jsonText.length; i += 1) {
    const ch = jsonText[i];

    if (inString) {
      out += ch;
      if (escaped) {
        escaped = false;
      } else if (ch === '\\') {
        escaped = true;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }

    if (ch === '"') {
      inString = true;
      out += ch;
      continue;
    }

    if (ch === ',') {
      let j = i + 1;
      while (j < jsonText.length && /\s/.test(jsonText[j])) {
        j += 1;
      }
      const next = jsonText[j];
      if (next === '}' || next === ']') {
        continue;
      }
    }

    out += ch;
  }

  return out;
}

function extractJsonObject(rawText: string): string {
  // Remove <think>...</think> blocks produced by reasoning models before locating JSON
  let cleaned = rawText.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();

  // Drop orphan reasoning prefix if a model omitted the opening <think> tag
  if (!/<think>/i.test(cleaned)) {
    const closeThinkIdx = cleaned.search(/<\/think>/i);
    if (closeThinkIdx !== -1) {
      cleaned = cleaned.slice(closeThinkIdx + '</think>'.length).trim();
    }
  }

  const firstBraceIdx = cleaned.indexOf('{');
  const fencedStart = cleaned.match(/```(?:json)?\s*\{/i);
  const fencedBraceIdx =
    fencedStart && fencedStart.index !== undefined
      ? fencedStart.index + fencedStart[0].lastIndexOf('{')
      : -1;

  // If the text starts with raw JSON, do not jump into code fences inside JSON string literals
  const start = cleaned.startsWith('{')
    ? 0
    : fencedBraceIdx !== -1
      ? fencedBraceIdx
      : firstBraceIdx;

  if (start === -1) {
    return cleaned
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();
  }

  let depth = 0;
  let inString = false;
  let escaped = false;

  for (let i = start; i < cleaned.length; i += 1) {
    const ch = cleaned[i];

    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (ch === '\\') {
        escaped = true;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }

    if (ch === '"') {
      inString = true;
      continue;
    }

    if (ch === '{') {
      depth += 1;
    } else if (ch === '}') {
      depth -= 1;
      if (depth === 0) {
        return cleaned.slice(start, i + 1);
      }
    }
  }

  return cleaned.slice(start).replace(/\s*```$/i, '').trim();
}

function parseAiJsonObject(
  rawText: string,
  finishReason?: string | null
): { ok: true; data: Record<string, unknown> } | { ok: false; error: string } {
  const extracted = extractJsonObject(rawText);

  try {
    const parsed: unknown = JSON.parse(extracted);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return { ok: true, data: parsed as Record<string, unknown> };
    }
    return {
      ok: false,
      error:
        'JSON parse error: expected a top-level JSON object. Try regenerating or switching models.',
    };
  } catch (firstErr) {
    try {
      const parsed: unknown = JSON.parse(stripTrailingCommas(extracted));
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        return { ok: true, data: parsed as Record<string, unknown> };
      }
      return {
        ok: false,
        error:
          'JSON parse error: expected a top-level JSON object. Try regenerating or switching models.',
      };
    } catch (secondErr) {
      if (finishReason === 'length') {
        return {
          ok: false,
          error:
            'Truncated output (finish_reason: length): the AI model hit the token limit before finishing valid JSON. Try regenerating or switching models.',
        };
      }
      const parseDetail =
        (secondErr instanceof Error ? secondErr.message : '') ||
        (firstErr instanceof Error ? firstErr.message : '') ||
        'Invalid JSON syntax';
      return {
        ok: false,
        error: `JSON parse error: ${parseDetail}. Try regenerating or switching models.`,
      };
    }
  }
}

function formatZodValidationError(error: z.ZodError, contextLabel: string): string {
  const first = error.issues[0];
  if (!first) {
    return `Zod validation error (${contextLabel}): AI response did not match expected schema. Try regenerating.`;
  }
  const path = first.path.length > 0 ? first.path.join('.') : 'root';
  return `Zod validation error (${contextLabel}) at ${path}: ${first.message}. Try regenerating.`;
}

function mapUpstreamStatus(status: number, rawDetail?: string): { status: number; message: string } {
  const detailSuffix = rawDetail ? ` (${rawDetail.slice(0, 140)})` : '';
  if (status === 401 || status === 403) {
    return { status: 401, message: `Invalid API Key or unauthorized request${detailSuffix}` };
  }
  if (status === 404) {
    return { status: 404, message: `Invalid Model or Base URL endpoint${detailSuffix}` };
  }
  if (status === 429) {
    return { status: 429, message: `Rate limited by AI provider. Please retry shortly${detailSuffix}` };
  }
  return {
    status: status >= 400 && status < 600 ? status : 502,
    message: `AI provider returned HTTP ${status}${detailSuffix}`,
  };
}

function extractMessageText(content: unknown): string {
  if (typeof content === 'string') return content;
  if (Array.isArray(content)) {
    return content
      .map((part) => {
        if (typeof part === 'string') return part;
        if (part && typeof part === 'object' && 'text' in part && typeof part.text === 'string') {
          return part.text;
        }
        return '';
      })
      .join('');
  }
  return '';
}

async function callChatCompletions(params: {
  baseUrl: string;
  apiKey: string;
  model: string;
  messages: Array<{ role: 'system' | 'user'; content: string }>;
  maxTokens?: number;
  temperature?: number;
  timeoutMs: number;
  allowReasoningFallback?: boolean;
  enforceJson?: boolean;
}): Promise<
  | { ok: true; content: string; finishReason?: string | null }
  | { ok: false; status: number; error: string }
> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), params.timeoutMs);

  const isOpenRouter = params.baseUrl.toLowerCase().includes('openrouter.ai');
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${params.apiKey}`,
    ...(isOpenRouter
      ? {
          'HTTP-Referer': 'https://stepify-seven.vercel.app',
          'X-Title': 'Stepify',
        }
      : {}),
  };

  try {
    for (let attempt = 0; attempt < 2; attempt += 1) {
      const useJsonFormat = Boolean(params.enforceJson) && attempt === 0;
      const requestBody: Record<string, unknown> = {
        model: params.model,
        messages: params.messages,
        max_tokens: params.maxTokens,
        temperature: params.temperature ?? 0.3,
      };
      if (useJsonFormat) {
        requestBody.response_format = { type: 'json_object' };
      }

      const response = await fetch(`${params.baseUrl}/chat/completions`, {
        method: 'POST',
        headers,
        body: JSON.stringify(requestBody),
        signal: controller.signal,
      });

      if (!response.ok) {
        let detail = '';
        try {
          const rawErrText = await response.text();
          if (rawErrText) {
            try {
              const errJson = JSON.parse(rawErrText) as {
                error?: { message?: string } | string;
                message?: string;
              };
              if (typeof errJson?.error === 'string') {
                detail = errJson.error;
              } else if (errJson?.error && typeof errJson.error.message === 'string') {
                detail = errJson.error.message;
              } else if (typeof errJson?.message === 'string') {
                detail = errJson.message;
              } else {
                detail = rawErrText;
              }
            } catch {
              detail = rawErrText;
            }
          }
        } catch {
          // Ignore body read errors on error responses
        }

        // Retry once without response_format if the provider rejects json_object
        if (
          response.status === 400 &&
          useJsonFormat &&
          /response_format|json_object/i.test(detail)
        ) {
          continue;
        }

        const mapped = mapUpstreamStatus(response.status, detail);
        return { ok: false, status: mapped.status, error: mapped.message };
      }

      const json = (await response.json()) as {
        choices?: Array<{
          finish_reason?: string | null;
          message?: {
            content?: unknown;
            reasoning?: string | null;
            reasoning_content?: string | null;
          };
        }>;
      };

      const choice = json?.choices?.[0];
      const finishReason = choice?.finish_reason ?? null;
      const msg = choice?.message;
      const textContent = extractMessageText(msg?.content).trim();
      const reasoningText = (
        (typeof msg?.reasoning === 'string' && msg.reasoning) ||
        (typeof msg?.reasoning_content === 'string' && msg.reasoning_content) ||
        ''
      ).trim();

      if (params.allowReasoningFallback) {
        if (textContent || reasoningText || choice) {
          return {
            ok: true,
            content: textContent || reasoningText || 'OK',
            finishReason,
          };
        }
      }

      if (textContent) {
        return { ok: true, content: textContent, finishReason };
      }

      // If reasoning model ran out of tokens or embedded JSON in reasoning output
      if (reasoningText && reasoningText.includes('{')) {
        return { ok: true, content: reasoningText, finishReason };
      }

      if (finishReason === 'length') {
        return {
          ok: false,
          status: 502,
          error:
            'Truncated output (finish_reason: length): AI model exhausted tokens while reasoning before outputting content. Try again or pick a faster model in AI Settings.',
        };
      }

      return {
        ok: false,
        status: 502,
        error: 'AI provider returned an empty response.',
      };
    }

    return {
      ok: false,
      status: 502,
      error: 'AI provider request failed after retry.',
    };
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      return {
        ok: false,
        status: 504,
        error: 'Request timed out waiting for the AI provider.',
      };
    }
    return {
      ok: false,
      status: 502,
      error: 'Could not reach the AI provider endpoint. Check your Base URL and network.',
    };
  } finally {
    clearTimeout(timer);
  }
}

async function runStructuredAiAction<T>(params: {
  baseUrl: string;
  apiKey: string;
  model: string;
  systemPrompt: string;
  userPrompt: string;
  schema: z.ZodType<T>;
  contextLabel: string;
  maxTokens?: number;
  temperature?: number;
  preNormalize?: (raw: Record<string, unknown>) => void;
}): Promise<{ ok: true; data: T } | { ok: false; status: number; error: string }> {
  const completion = await callChatCompletions({
    baseUrl: params.baseUrl,
    apiKey: params.apiKey,
    model: params.model,
    messages: [
      { role: 'system', content: params.systemPrompt },
      { role: 'user', content: params.userPrompt },
    ],
    maxTokens: params.maxTokens ?? 4096,
    temperature: params.temperature ?? 0.3,
    timeoutMs: 60_000,
    enforceJson: true,
  });

  if (!completion.ok) {
    return { ok: false, status: completion.status, error: completion.error };
  }

  const parsed = parseAiJsonObject(completion.content, completion.finishReason);
  if (!parsed.ok) {
    return { ok: false, status: 422, error: parsed.error };
  }

  if (params.preNormalize) {
    params.preNormalize(parsed.data);
  }

  const validated = params.schema.safeParse(parsed.data);
  if (!validated.success) {
    return {
      ok: false,
      status: 422,
      error: formatZodValidationError(validated.error, params.contextLabel),
    };
  }

  return { ok: true, data: validated.data };
}

function normalizeArticleField(raw: unknown): 'der' | 'die' | 'das' | '' | undefined {
  if (typeof raw !== 'string') return undefined;
  const cleaned = raw.trim().toLowerCase();
  if (cleaned === 'der' || cleaned === 'die' || cleaned === 'das' || cleaned === '') {
    return cleaned;
  }
  return undefined;
}

function normalizeCefrLevelField(
  raw: unknown
): 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | undefined {
  if (typeof raw !== 'string') return undefined;
  const upper = raw.trim().toUpperCase();
  if (upper === 'A1' || upper === 'A2' || upper === 'B1' || upper === 'B2' || upper === 'C1') {
    return upper;
  }
  return undefined;
}

function resolveTargetLang(raw: unknown): 'en' | 'de' | 'other' {
  const parsed = TargetLanguageSchema.safeParse(
    typeof raw === 'string' ? raw.trim().toLowerCase() : 'en'
  );
  return parsed.success ? parsed.data : 'en';
}

/* ==================== ROUTE HANDLER ==================== */

export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const action = body.action;
  const allowedActions = new Set([
    'test',
    'generate-roadmap',
    'generate-quiz',
    'extract_chapter',
    'define_word',
    'evaluate_production',
  ]);
  if (typeof action !== 'string' || !allowedActions.has(action)) {
    return NextResponse.json(
      {
        ok: false,
        error:
          'Unsupported action. Expected "test", "generate-roadmap", "generate-quiz", "extract_chapter", "define_word", or "evaluate_production".',
      },
      { status: 400 }
    );
  }

  const resolvedApiKey =
    (typeof body.apiKey === 'string' && body.apiKey.trim()) ||
    process.env.OPENAI_API_KEY ||
    '';

  const resolvedBaseUrl = resolveBaseUrl(body.baseUrl);
  const resolvedModel =
    (typeof body.model === 'string' && body.model.trim()) ||
    process.env.OPENAI_MODEL ||
    'openrouter/free';

  if (!resolvedApiKey) {
    return NextResponse.json(
      {
        ok: false,
        error: 'Missing API Key. Open AI Settings to add your key or configure OPENAI_API_KEY.',
      },
      { status: 401 }
    );
  }

  if (!resolvedBaseUrl) {
    return NextResponse.json(
      { ok: false, error: 'Invalid Base URL. Must start with http:// or https://.' },
      { status: 400 }
    );
  }

  /* ---------- ACTION: TEST CONNECTION ---------- */
  if (action === 'test') {
    const ping = await callChatCompletions({
      baseUrl: resolvedBaseUrl,
      apiKey: resolvedApiKey,
      model: resolvedModel,
      messages: [{ role: 'user', content: 'Reply with OK.' }],
      maxTokens: 128,
      temperature: 0,
      timeoutMs: 15_000,
      allowReasoningFallback: true,
    });

    if (!ping.ok) {
      return NextResponse.json({ ok: false, error: ping.error }, { status: ping.status });
    }

    return NextResponse.json({ ok: true, model: resolvedModel });
  }

  /* ---------- ACTION: GENERATE QUIZ ---------- */
  if (action === 'generate-quiz') {
    const roadmapTitle =
      typeof body.roadmapTitle === 'string' && body.roadmapTitle.trim()
        ? body.roadmapTitle.trim()
        : 'Learning Roadmap';
    const taskTitle = typeof body.taskTitle === 'string' ? body.taskTitle.trim() : '';
    if (!taskTitle) {
      return NextResponse.json(
        { ok: false, error: 'Please provide a taskTitle to generate a quiz.' },
        { status: 400 }
      );
    }

    const taskDescription =
      typeof body.taskDescription === 'string' ? body.taskDescription.trim() : '';
    const difficulty =
      typeof body.difficulty === 'string' ? body.difficulty.trim().toLowerCase() : 'medium';
    const rawCount = Number(body.questionCount);
    const questionCount =
      Number.isFinite(rawCount) && rawCount >= 1 && rawCount <= 10 ? Math.round(rawCount) : 4;
    const language =
      typeof body.language === 'string' && body.language.trim()
        ? body.language.trim()
        : 'English';

    const quizSystemPrompt = [
      'You are an expert technical educator creating concise diagnostic quizzes.',
      'Return ONLY a single valid JSON object matching the exact schema below—no markdown fences, no commentary.',
      'Schema:',
      '{',
      '  "topic": string,',
      '  "questions": [',
      '    {',
      '      "id": string (e.g. "q1", "q2"),',
      '      "type": "mcq" | "true_false" | "code_output",',
      '      "question": string,',
      '      "codeSnippet": string (optional, only include for code_output or code-heavy questions),',
      '      "options": string[] (4 options for mcq/code_output; 2 options ["True", "False"] or localized equivalents for true_false),',
      '      "correctIndex": number (0-based integer index into options),',
      '      "explanation": string (clear 1-2 sentence explanation of why the answer is right),',
      '      "difficulty": "easy" | "medium" | "hard"',
      '    }',
      '  ]',
      '}',
      'Rules:',
      `- Generate exactly ${questionCount} questions testing practical understanding of the topic.`,
      '- Mix "mcq", "true_false", and "code_output" (include "code_output" with a short "codeSnippet" whenever the topic involves programming or syntax).',
      '- Ensure "correctIndex" is strictly < options.length.',
      `- Write all questions, options, and explanations in ${language}.`,
    ].join('\n');

    const quizUserPrompt = [
      `Roadmap Context: ${roadmapTitle}`,
      `Topic / Step: ${taskTitle}`,
      taskDescription ? `Notes / Context: ${taskDescription}` : '',
      `Target Difficulty: ${difficulty}`,
      `Question Count: ${questionCount}`,
      `Output Language: ${language}`,
    ]
      .filter(Boolean)
      .join('\n');

    const quizCompletion = await callChatCompletions({
      baseUrl: resolvedBaseUrl,
      apiKey: resolvedApiKey,
      model: resolvedModel,
      messages: [
        { role: 'system', content: quizSystemPrompt },
        { role: 'user', content: quizUserPrompt },
      ],
      maxTokens: 4096,
      temperature: 0.3,
      timeoutMs: 60_000,
      enforceJson: true,
    });

    if (!quizCompletion.ok) {
      return NextResponse.json(
        { ok: false, error: quizCompletion.error },
        { status: quizCompletion.status }
      );
    }

    const parsedQuiz = parseAiJsonObject(quizCompletion.content, quizCompletion.finishReason);
    if (!parsedQuiz.ok) {
      return NextResponse.json(
        { ok: false, error: parsedQuiz.error },
        { status: 422 }
      );
    }

    const rawQuizParsed = parsedQuiz.data;

    // Normalize minor model casing/missing id before strict Zod validation
    if (Array.isArray(rawQuizParsed.questions)) {
      rawQuizParsed.questions = rawQuizParsed.questions.map((q, idx) => {
        if (!q || typeof q !== 'object') return q;
        const qObj = q as Record<string, unknown>;
        return {
          ...qObj,
          id: typeof qObj.id === 'string' && qObj.id.trim() ? qObj.id.trim() : `q_${idx + 1}`,
          type:
            typeof qObj.type === 'string' ? qObj.type.trim().toLowerCase() : 'mcq',
          difficulty:
            typeof qObj.difficulty === 'string'
              ? qObj.difficulty.trim().toLowerCase()
              : 'medium',
        };
      });
    }

    const validatedQuiz = GeneratedQuizSchema.safeParse(rawQuizParsed);
    if (!validatedQuiz.success) {
      return NextResponse.json(
        {
          ok: false,
          error: formatZodValidationError(validatedQuiz.error, 'quiz'),
        },
        { status: 422 }
      );
    }

    return NextResponse.json({
      ok: true,
      quiz: validatedQuiz.data,
    });
  }

  /* ---------- ACTION: EXTRACT CHAPTER (V3) ---------- */
  if (action === 'extract_chapter') {
    const rawText = typeof body.rawText === 'string' ? body.rawText.trim() : '';
    if (!rawText) {
      return NextResponse.json(
        { ok: false, error: 'Please provide chapter text to extract.' },
        { status: 400 }
      );
    }

    const targetLanguage = resolveTargetLang(body.targetLanguage);
    const level = typeof body.level === 'string' && body.level.trim() ? body.level.trim() : 'A2';
    const bookTitle = typeof body.bookTitle === 'string' ? body.bookTitle.trim() : undefined;

    const { systemPrompt, userPrompt } = buildExtractChapterPrompts({
      rawText,
      targetLanguage,
      level,
      bookTitle,
    });

    const result = await runStructuredAiAction({
      baseUrl: resolvedBaseUrl,
      apiKey: resolvedApiKey,
      model: resolvedModel,
      systemPrompt,
      userPrompt,
      schema: ExtractedChapterSchema,
      contextLabel: 'extract_chapter',
      maxTokens: 6144,
      temperature: 0.3,
      preNormalize: (raw) => {
        if (Array.isArray(raw.vocabItems)) {
          raw.vocabItems = raw.vocabItems.slice(0, 20).map((item) => {
            if (!item || typeof item !== 'object') return item;
            const vObj = item as Record<string, unknown>;
            return {
              ...vObj,
              article: normalizeArticleField(vObj.article),
              level: normalizeCefrLevelField(vObj.level),
            };
          });
        }
      },
    });

    if (!result.ok) {
      return NextResponse.json({ ok: false, error: result.error }, { status: result.status });
    }

    return NextResponse.json({ ok: true, chapter: result.data });
  }

  /* ---------- ACTION: DEFINE WORD (V3) ---------- */
  if (action === 'define_word') {
    const word = typeof body.word === 'string' ? body.word.trim() : '';
    if (!word) {
      return NextResponse.json(
        { ok: false, error: 'Please provide a word to define.' },
        { status: 400 }
      );
    }

    const contextSentence =
      typeof body.contextSentence === 'string' ? body.contextSentence.trim() : '';
    const targetLanguage = resolveTargetLang(body.targetLanguage);

    const { systemPrompt, userPrompt } = buildDefineWordPrompts({
      word,
      contextSentence,
      targetLanguage,
    });

    const result = await runStructuredAiAction({
      baseUrl: resolvedBaseUrl,
      apiKey: resolvedApiKey,
      model: resolvedModel,
      systemPrompt,
      userPrompt,
      schema: DefinedWordSchema,
      contextLabel: 'define_word',
      maxTokens: 2048,
      temperature: 0.25,
      preNormalize: (raw) => {
        raw.article = normalizeArticleField(raw.article);
      },
    });

    if (!result.ok) {
      return NextResponse.json({ ok: false, error: result.error }, { status: result.status });
    }

    return NextResponse.json({ ok: true, definition: result.data });
  }

  /* ---------- ACTION: EVALUATE PRODUCTION (V3) ---------- */
  if (action === 'evaluate_production') {
    const userText = typeof body.userText === 'string' ? body.userText.trim() : '';
    if (!userText) {
      return NextResponse.json(
        { ok: false, error: 'Please write sentences or a summary before submitting.' },
        { status: 400 }
      );
    }

    const targetWords = Array.isArray(body.targetWords)
      ? body.targetWords.filter((w): w is string => typeof w === 'string' && w.trim().length > 0)
      : [];
    const passageSummaryMode = Boolean(body.passageSummaryMode);
    const targetLanguage = resolveTargetLang(body.targetLanguage);
    const level = typeof body.level === 'string' && body.level.trim() ? body.level.trim() : 'A2';

    const { systemPrompt, userPrompt } = buildEvaluateProductionPrompts({
      userText,
      targetWords,
      passageSummaryMode,
      targetLanguage,
      level,
    });

    const result = await runStructuredAiAction({
      baseUrl: resolvedBaseUrl,
      apiKey: resolvedApiKey,
      model: resolvedModel,
      systemPrompt,
      userPrompt,
      schema: ProductionEvaluationSchema,
      contextLabel: 'evaluate_production',
      maxTokens: 2048,
      temperature: 0.3,
      preNormalize: (raw) => {
        if (raw.score !== undefined) {
          const coerced = Number(raw.score);
          if (Number.isFinite(coerced)) {
            raw.score = Math.max(0, Math.min(100, Math.round(coerced)));
          }
        }
      },
    });

    if (!result.ok) {
      return NextResponse.json({ ok: false, error: result.error }, { status: result.status });
    }

    return NextResponse.json({ ok: true, evaluation: result.data });
  }

  /* ---------- ACTION: GENERATE ROADMAP ---------- */
  const goal = typeof body.goal === 'string' ? body.goal.trim() : '';
  if (!goal) {
    return NextResponse.json(
      { ok: false, error: 'Please provide a learning goal.' },
      { status: 400 }
    );
  }

  const level = typeof body.level === 'string' ? body.level : 'Beginner';
  const dailyHours = typeof body.dailyHours === 'string' ? body.dailyHours : '1h';
  const timeline = typeof body.timeline === 'string' ? body.timeline : '1 month';
  const language = typeof body.language === 'string' ? body.language : 'English';
  const intensity = typeof body.intensity === 'string' ? body.intensity : 'Balanced';

  const systemPrompt = [
    'You are an expert curriculum architect.',
    'Return ONLY a single valid JSON object matching the exact schema below—no markdown fences, no commentary, no extra keys outside the schema.',
    'Schema:',
    '{',
    '  "title": string (concise roadmap title),',
    '  "description": string (1-2 sentence summary),',
    '  "category": "Programming" | "Languages" | "Academic" | "Career" | "Business" | "Personal" | "Fitness" | "Skills",',
    '  "phases": [',
    '    {',
    '      "name": string (e.g. "Phase 1: Foundations"),',
    '      "tasks": [',
    '        {',
    '          "title": string (clear actionable step),',
    '          "description": string (concise 1-sentence guidance),',
    '          "difficulty": "easy" | "medium" | "hard",',
    '          "duration": string (e.g. "30m", "1h"),',
    '          "estimatedMinutes": number (integer minutes e.g. 30),',
    '          "priority": "low" | "medium" | "high",',
    '          "subtasks": string[] (2-3 concise checklist sub-steps),',
    '          "prerequisiteTitles": string[] (optional exact titles of earlier tasks in this roadmap that must be completed first)',
    '        }',
    '      ]',
    '    }',
    '  ]',
    '}',
    'Rules:',
    '- Generate 3 to 4 concise logical phases with 3 to 4 tasks per phase tailored to the user constraints.',
    '- Keep every description to 1 brief sentence so output stays compact and never truncates.',
    '- Only reference earlier task titles in prerequisiteTitles (never create circular dependencies).',
    `- Write all titles, descriptions, phase names, and subtasks in ${language}.`,
  ].join('\n');

  const userPrompt = [
    `Learning Goal: ${goal}`,
    `Current Level: ${level}`,
    `Daily Study Time: ${dailyHours}`,
    `Target Timeline: ${timeline}`,
    `Intensity: ${intensity}`,
    `Output Language: ${language}`,
  ].join('\n');

  const completion = await callChatCompletions({
    baseUrl: resolvedBaseUrl,
    apiKey: resolvedApiKey,
    model: resolvedModel,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
    maxTokens: 8192,
    temperature: 0.35,
    timeoutMs: 60_000,
    enforceJson: true,
  });

  if (!completion.ok) {
    return NextResponse.json(
      { ok: false, error: completion.error },
      { status: completion.status }
    );
  }

  const parsedRoadmap = parseAiJsonObject(completion.content, completion.finishReason);
  if (!parsedRoadmap.ok) {
    return NextResponse.json(
      { ok: false, error: parsedRoadmap.error },
      { status: 422 }
    );
  }

  const validated = GeneratedRoadmapSchema.safeParse(parsedRoadmap.data);
  if (!validated.success) {
    return NextResponse.json(
      {
        ok: false,
        error: formatZodValidationError(validated.error, 'roadmap'),
      },
      { status: 422 }
    );
  }

  return NextResponse.json({
    ok: true,
    roadmap: validated.data,
  });
}
