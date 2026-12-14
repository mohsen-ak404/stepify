import type { TargetLanguage } from '@/types/stepify';

const LANG_CODE_MAP: Record<TargetLanguage, string> = {
  en: 'en-US',
  de: 'de-DE',
  other: 'en-US',
};

/**
 * Checks safely whether the Web Speech API (`speechSynthesis`) is available in this browser.
 */
export function isSpeechSupported(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    'speechSynthesis' in window &&
    typeof window.speechSynthesis?.speak === 'function' &&
    typeof SpeechSynthesisUtterance !== 'undefined'
  );
}

/**
 * Speaks `text` cleanly via the Web Speech API using mapped locale (`en-US` / `de-DE`)
 * and playback rate (`0.75` or `1`). Cancels any ongoing speech before speaking and
 * fails silently when unsupported or during SSR.
 */
export function speakText(
  text: string,
  lang: TargetLanguage,
  rate = 1
): boolean {
  const cleaned = text.trim();
  if (!cleaned || !isSpeechSupported()) return false;

  try {
    const synth = window.speechSynthesis;
    synth.cancel();

    const utterance = new SpeechSynthesisUtterance(cleaned);
    const bcp47 = LANG_CODE_MAP[lang] || 'en-US';
    utterance.lang = bcp47;
    utterance.rate = Math.max(0.5, Math.min(1.5, Number.isFinite(rate) ? rate : 1));

    // Prefer an exact locale voice if already populated by the browser
    const voices = typeof synth.getVoices === 'function' ? synth.getVoices() : [];
    const prefix = bcp47.split('-')[0].toLowerCase();
    const matchedVoice =
      voices.find((v) => v.lang.toLowerCase() === bcp47.toLowerCase()) ||
      voices.find((v) => v.lang.toLowerCase().startsWith(`${prefix}-`)) ||
      voices.find((v) => v.lang.toLowerCase() === prefix);

    if (matchedVoice) {
      utterance.voice = matchedVoice;
    }

    synth.speak(utterance);
    return true;
  } catch {
    return false;
  }
}

/**
 * Stops any active Web Speech synthesis utterance safely.
 */
export function stopSpeech(): void {
  if (!isSpeechSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore browser speech stop errors
  }
}
