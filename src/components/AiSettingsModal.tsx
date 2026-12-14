'use client';

import { CheckCircle2, Eye, EyeOff, KeyRound, Loader2, X, AlertCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  AI_PRESETS,
  getAiConfig,
  saveAiConfig,
  type AiConfig,
  type AiPresetId,
} from '@/lib/aiConfig';
import { useStepifyStore } from '@/store/useStepifyStore';

interface AiSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const PRESET_LIST: AiPresetId[] = ['openrouter', 'deepseek', 'groq', 'gemini', 'custom'];

export function AiSettingsModal({ isOpen, onClose }: AiSettingsModalProps) {
  const [config, setConfig] = useState<AiConfig>(() => getAiConfig());
  const [showKey, setShowKey] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testStatus, setTestStatus] = useState<
    { ok: true; message: string } | { ok: false; message: string } | null
  >(null);

  const pushToast = useStepifyStore((s) => s.pushToast);

  useEffect(() => {
    if (isOpen) {
      setConfig(getAiConfig());
      setShowKey(false);
      setTestStatus(null);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSelectPreset = (presetId: AiPresetId) => {
    const preset = AI_PRESETS[presetId];
    setTestStatus(null);
    setConfig((prev) => ({
      ...prev,
      preset: presetId,
      baseUrl: presetId === 'custom' ? prev.baseUrl : preset.baseUrl,
      model: presetId === 'custom' ? prev.model : preset.defaultModel,
    }));
  };

  const handleTestConnection = async () => {
    setTesting(true);
    setTestStatus(null);
    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'test',
          apiKey: config.apiKey,
          baseUrl: config.baseUrl,
          model: config.model,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; model?: string; error?: string };
      if (!res.ok || !data.ok) {
        setTestStatus({
          ok: false,
          message: data.error || `Connection failed (HTTP ${res.status})`,
        });
      } else {
        setTestStatus({
          ok: true,
          message: `Connected (${data.model || config.model})`,
        });
      }
    } catch {
      setTestStatus({
        ok: false,
        message: 'Network error reaching /api/ai.',
      });
    } finally {
      setTesting(false);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    saveAiConfig(config);
    pushToast({ message: 'AI settings saved locally', type: 'success' });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 backdrop-blur-sm"
      style={{ backgroundColor: 'var(--bg-overlay)' }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="ai-settings-title"
    >
      <div
        className="flex max-h-[90vh] w-full max-w-[480px] flex-col overflow-hidden rounded-lg shadow-2xl"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
        }}
      >
        <div
          className="flex items-start justify-between gap-3 px-5 py-4"
          style={{ borderBottom: '1px solid var(--border-hairline)' }}
        >
          <div className="flex items-start gap-2.5">
            <KeyRound className="mt-0.5 h-4 w-4 shrink-0 text-[var(--text-primary)]" />
            <div>
              <h2 id="ai-settings-title" className="text-sm font-semibold text-[var(--text-primary)]">
                AI Settings (BYOK)
              </h2>
              <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                Keys stay in your browser&apos;s localStorage and are only proxied per request.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-[var(--text-muted)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
            aria-label="Close AI settings"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSave} className="flex flex-1 flex-col overflow-hidden">
          <div className="flex-1 space-y-4 overflow-y-auto p-5">
            {/* Provider Presets */}
            <div>
              <span className="mb-2 block text-xs font-medium text-[var(--text-secondary)]">
                Provider Preset
              </span>
              <div className="flex flex-wrap gap-1.5">
                {PRESET_LIST.map((pid) => {
                  const preset = AI_PRESETS[pid];
                  const active = config.preset === pid;
                  return (
                    <button
                      key={pid}
                      type="button"
                      onClick={() => handleSelectPreset(pid)}
                      className="rounded-md px-2.5 py-1 text-xs font-medium transition-colors"
                      style={{
                        backgroundColor: active
                          ? 'var(--bg-surface-hover)'
                          : 'var(--bg-input)',
                        border: active
                          ? '1px solid var(--border-subtle)'
                          : '1px solid var(--border-hairline)',
                        color: active ? 'var(--text-primary)' : 'var(--text-muted)',
                      }}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* API Key */}
            <div>
              <label
                htmlFor="ai-api-key-input"
                className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
              >
                API Key
              </label>
              <div className="relative flex items-center">
                <input
                  id="ai-api-key-input"
                  type={showKey ? 'text' : 'password'}
                  autoComplete="off"
                  value={config.apiKey}
                  onChange={(e) => {
                    setTestStatus(null);
                    setConfig((prev) => ({ ...prev, apiKey: e.target.value }));
                  }}
                  placeholder="sk-... (stored locally only)"
                  className="font-mono-num w-full rounded-md py-2 pl-3 pr-9 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-subtle)] focus:outline-none"
                  style={{
                    backgroundColor: 'var(--bg-input)',
                    border: '1px solid var(--border-hairline)',
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowKey((v) => !v)}
                  className="absolute right-2 rounded p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  aria-label={showKey ? 'Hide API key' : 'Show API key'}
                >
                  {showKey ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                </button>
              </div>
            </div>

            {/* Base URL */}
            <div>
              <label
                htmlFor="ai-base-url-input"
                className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
              >
                Base URL
              </label>
              <input
                id="ai-base-url-input"
                type="url"
                value={config.baseUrl}
                onChange={(e) => {
                  setTestStatus(null);
                  setConfig((prev) => ({
                    ...prev,
                    baseUrl: e.target.value,
                  }));
                }}
                placeholder="https://openrouter.ai/api/v1"
                className="font-mono-num w-full rounded-md px-3 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-subtle)] focus:outline-none"
                style={{
                  backgroundColor: 'var(--bg-input)',
                  border: '1px solid var(--border-hairline)',
                }}
              />
            </div>

            {/* Model */}
            <div>
              <label
                htmlFor="ai-model-input"
                className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
              >
                Model
              </label>
              <input
                id="ai-model-input"
                type="text"
                value={config.model}
                onChange={(e) => {
                  setTestStatus(null);
                  setConfig((prev) => ({ ...prev, model: e.target.value }));
                }}
                placeholder="openrouter/free"
                className="font-mono-num w-full rounded-md px-3 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-subtle)] focus:outline-none"
                style={{
                  backgroundColor: 'var(--bg-input)',
                  border: '1px solid var(--border-hairline)',
                }}
              />
            </div>

            {/* Test Connection Result Badge */}
            {testStatus && (
              <div
                className="flex items-start gap-2 rounded-md px-3 py-2 text-xs"
                style={{
                  backgroundColor: 'var(--bg-input)',
                  border: '1px solid var(--border-hairline)',
                  color: testStatus.ok ? 'var(--accent-emerald)' : 'var(--accent-rose)',
                }}
              >
                {testStatus.ok ? (
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                ) : (
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                )}
                <span className="leading-snug">{testStatus.message}</span>
              </div>
            )}
          </div>

          <div
            className="flex items-center justify-between gap-2 px-5 py-3"
            style={{ borderTop: '1px solid var(--border-hairline)' }}
          >
            <button
              type="button"
              disabled={testing}
              onClick={handleTestConnection}
              className="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] disabled:opacity-50"
              style={{
                backgroundColor: 'var(--bg-input)',
                border: '1px solid var(--border-hairline)',
              }}
            >
              {testing && <Loader2 className="h-3 w-3 animate-spin" />}
              <span>{testing ? 'Testing...' : 'Test Connection'}</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-md px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn-primary rounded-md px-3.5 py-1.5 text-xs font-semibold"
              >
                Save
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
