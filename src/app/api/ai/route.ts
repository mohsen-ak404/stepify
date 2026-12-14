import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import {
  DifficultySchema,
  GeneratedQuizSchema,
  RoadmapDomainCategorySchema,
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

function stripJsonCodeFences(rawText: string): string {
  // Remove inline <think>...</think> blocks produced by reasoning models before extracting JSON
  let cleaned = rawText.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
  const fenceMatch = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenceMatch && fenceMatch[1]) {
    cleaned = fenceMatch[1].trim();
  }

  const firstBrace = cleaned.indexOf('{');
  const lastBrace = cleaned.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    cleaned = cleaned.slice(firstBrace, lastBrace + 1);
  }
  return cleaned;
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
}): Promise<
  | { ok: true; content: string }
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
    const response = await fetch(`${params.baseUrl}/chat/completions`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        model: params.model,
        messages: params.messages,
        max_tokens: params.maxTokens,
        temperature: params.temperature ?? 0.3,
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      let detail = '';
      try {
        const errJson = (await response.json()) as {
          error?: { message?: string } | string;
          message?: string;
        };
        if (typeof errJson?.error === 'string') {
          detail = errJson.error;
        } else if (errJson?.error && typeof errJson.error.message === 'string') {
          detail = errJson.error.message;
        } else if (typeof errJson?.message === 'string') {
          detail = errJson.message;
        }
      } catch {
        // Ignore body parse errors on error responses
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
    const msg = choice?.message;
    const textContent = extractMessageText(msg?.content).trim();
    const reasoningText = (
      (typeof msg?.reasoning === 'string' && msg.reasoning) ||
      (typeof msg?.reasoning_content === 'string' && msg.reasoning_content) ||
      ''
    ).trim();

    if (params.allowReasoningFallback) {
      if (textContent || reasoningText || choice) {
        return { ok: true, content: textContent || reasoningText || 'OK' };
      }
    }

    if (textContent) {
      return { ok: true, content: textContent };
    }

    // If reasoning model ran out of tokens or embedded JSON in reasoning output
    if (reasoningText && reasoningText.includes('{')) {
      return { ok: true, content: reasoningText };
    }

    if (choice?.finish_reason === 'length') {
      return {
        ok: false,
        status: 502,
        error:
          'AI model exhausted tokens while reasoning before outputting content. Try again or pick a faster model in AI Settings.',
      };
    }

    return {
      ok: false,
      status: 502,
      error: 'AI provider returned an empty response.',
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

/* ==================== ROUTE HANDLER ==================== */

export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const action = body.action;
  if (action !== 'test' && action !== 'generate-roadmap' && action !== 'generate-quiz') {
    return NextResponse.json(
      {
        ok: false,
        error: 'Unsupported action. Expected "test", "generate-roadmap", or "generate-quiz".',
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
    });

    if (!quizCompletion.ok) {
      return NextResponse.json(
        { ok: false, error: quizCompletion.error },
        { status: quizCompletion.status }
      );
    }

    const strippedQuiz = stripJsonCodeFences(quizCompletion.content);
    let rawQuizParsed: unknown;
    try {
      rawQuizParsed = JSON.parse(strippedQuiz);
    } catch {
      return NextResponse.json(
        {
          ok: false,
          error:
            'The AI model did not return valid JSON for the quiz. Try regenerating or switching models.',
        },
        { status: 422 }
      );
    }

    // Normalize minor model casing/missing id before strict Zod validation
    if (rawQuizParsed && typeof rawQuizParsed === 'object' && !Array.isArray(rawQuizParsed)) {
      const obj = rawQuizParsed as Record<string, unknown>;
      if (Array.isArray(obj.questions)) {
        obj.questions = obj.questions.map((q, idx) => {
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
    }

    const validatedQuiz = GeneratedQuizSchema.safeParse(rawQuizParsed);
    if (!validatedQuiz.success) {
      const issueSummary = validatedQuiz.error.issues
        .slice(0, 3)
        .map((i) => `${i.path.join('.') || 'root'}: ${i.message}`)
        .join('; ');
      return NextResponse.json(
        {
          ok: false,
          error: `AI quiz response did not match schema (${issueSummary}). Try regenerating.`,
        },
        { status: 422 }
      );
    }

    return NextResponse.json({
      ok: true,
      quiz: validatedQuiz.data,
    });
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
    '          "description": string (brief guidance),',
    '          "difficulty": "easy" | "medium" | "hard",',
    '          "duration": string (e.g. "30m", "1h"),',
    '          "estimatedMinutes": number (integer minutes e.g. 30),',
    '          "priority": "low" | "medium" | "high",',
    '          "subtasks": string[] (2-4 concrete checklist sub-steps),',
    '          "prerequisiteTitles": string[] (optional exact titles of earlier tasks in this roadmap that must be completed first)',
    '        }',
    '      ]',
    '    }',
    '  ]',
    '}',
    'Rules:',
    '- Generate 3 to 5 logical phases with 3 to 5 tasks per phase tailored to the user constraints.',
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
    maxTokens: 4096,
    temperature: 0.35,
    timeoutMs: 60_000,
  });

  if (!completion.ok) {
    return NextResponse.json(
      { ok: false, error: completion.error },
      { status: completion.status }
    );
  }

  const stripped = stripJsonCodeFences(completion.content);
  let rawParsed: unknown;
  try {
    rawParsed = JSON.parse(stripped);
  } catch {
    return NextResponse.json(
      {
        ok: false,
        error:
          'The AI model did not return valid JSON. Try regenerating or switching to a more capable model in AI Settings.',
      },
      { status: 422 }
    );
  }

  const validated = GeneratedRoadmapSchema.safeParse(rawParsed);
  if (!validated.success) {
    const issueSummary = validated.error.issues
      .slice(0, 3)
      .map((i) => `${i.path.join('.') || 'root'}: ${i.message}`)
      .join('; ');
    return NextResponse.json(
      {
        ok: false,
        error: `AI response did not match Stepify roadmap schema (${issueSummary}). Try regenerating.`,
      },
      { status: 422 }
    );
  }

  return NextResponse.json({
    ok: true,
    roadmap: validated.data,
  });
}
