export type AiPresetId = 'openrouter' | 'deepseek' | 'groq' | 'gemini' | 'custom';

export interface AiPresetOption {
  id: AiPresetId;
  label: string;
  baseUrl: string;
  defaultModel: string;
}

export interface AiConfig {
  preset: AiPresetId;
  apiKey: string;
  baseUrl: string;
  model: string;
}

export const AI_CONFIG_STORAGE_KEY = 'stepify_ai_config_v1';
export const AI_CONFIG_CHANGE_EVENT = 'stepify-ai-config-changed';

export const AI_PRESETS: Record<AiPresetId, AiPresetOption> = {
  openrouter: {
    id: 'openrouter',
    label: 'OpenRouter',
    baseUrl: 'https://openrouter.ai/api/v1',
    defaultModel: 'openrouter/free',
  },
  deepseek: {
    id: 'deepseek',
    label: 'DeepSeek',
    baseUrl: 'https://api.deepseek.com/v1',
    defaultModel: 'deepseek-chat',
  },
  groq: {
    id: 'groq',
    label: 'Groq',
    baseUrl: 'https://api.groq.com/openai/v1',
    defaultModel: 'openai/gpt-oss-120b',
  },
  gemini: {
    id: 'gemini',
    label: 'Gemini',
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai',
    defaultModel: 'gemini-2.5-flash',
  },
  custom: {
    id: 'custom',
    label: 'Custom',
    baseUrl: '',
    defaultModel: '',
  },
};

const DEFAULT_AI_CONFIG: AiConfig = {
  preset: 'openrouter',
  apiKey: '',
  baseUrl: AI_PRESETS.openrouter.baseUrl,
  model: AI_PRESETS.openrouter.defaultModel,
};

function isValidPreset(val: unknown): val is AiPresetId {
  return (
    val === 'openrouter' ||
    val === 'deepseek' ||
    val === 'groq' ||
    val === 'gemini' ||
    val === 'custom'
  );
}

/**
 * Reads BYOK AI settings strictly from localStorage (SSR-safe).
 */
export function getAiConfig(): AiConfig {
  if (typeof window === 'undefined') {
    return { ...DEFAULT_AI_CONFIG };
  }

  try {
    const raw = window.localStorage.getItem(AI_CONFIG_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_AI_CONFIG };
    const parsed = JSON.parse(raw) as Partial<AiConfig>;
    const preset: AiPresetId = isValidPreset(parsed.preset) ? parsed.preset : 'openrouter';
    const fallbackPreset = AI_PRESETS[preset];

    return {
      preset,
      apiKey: typeof parsed.apiKey === 'string' ? parsed.apiKey : '',
      baseUrl:
        typeof parsed.baseUrl === 'string' && parsed.baseUrl.trim()
          ? parsed.baseUrl.trim()
          : fallbackPreset.baseUrl,
      model:
        typeof parsed.model === 'string' && parsed.model.trim()
          ? parsed.model.trim()
          : fallbackPreset.defaultModel,
    };
  } catch {
    return { ...DEFAULT_AI_CONFIG };
  }
}

/**
 * Saves BYOK AI settings strictly to localStorage and notifies listeners.
 */
export function saveAiConfig(config: AiConfig): void {
  if (typeof window === 'undefined') return;

  const preset: AiPresetId = isValidPreset(config.preset) ? config.preset : 'custom';
  const normalized: AiConfig = {
    preset,
    apiKey: config.apiKey.trim(),
    baseUrl: config.baseUrl.trim().replace(/\/+$/, ''),
    model: config.model.trim(),
  };

  try {
    window.localStorage.setItem(AI_CONFIG_STORAGE_KEY, JSON.stringify(normalized));
    window.dispatchEvent(new Event(AI_CONFIG_CHANGE_EVENT));
  } catch (err) {
    console.warn('[StepifyAI] Failed to save AI config to localStorage:', err);
  }
}

/**
 * Returns true when the user has a non-empty local BYOK API key saved.
 */
export function hasAiKey(): boolean {
  return Boolean(getAiConfig().apiKey.trim());
}
