'use client';

import {
  AlertCircle,
  BookOpen,
  Check,
  Headphones,
  KeyRound,
  Loader2,
  PenLine,
  Plus,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { AI_CONFIG_CHANGE_EVENT, getAiConfig, hasAiKey } from '@/lib/aiConfig';
import { splitBilingualMeaning } from '@/lib/arcade';
import {
  buildListeningCloze,
  evaluateListeningCloze,
  tokenizePassage,
  type DefinedWordPayload,
  type ProductionEvaluationPayload,
  type ReaderToken,
} from '@/lib/chapterExtractor';
import { isSpeechSupported, speakText, stopSpeech } from '@/lib/speech';
import { useStepifyStore } from '@/store/useStepifyStore';
import type { RoadmapCategory, TaskItem, VocabArticle, VocabItem } from '@/types/stepify';

interface InteractiveReaderViewProps {
  book: RoadmapCategory;
  chapter: TaskItem;
  playbackRate: 0.75 | 1;
  onOpenAiSettings?: () => void;
}

function BidiMeaning({ meaning }: { meaning: string }) {
  const parts = splitBilingualMeaning(meaning);
  if (!parts.isSplit) {
    return (
      <p dir="auto" className="text-xs leading-relaxed text-[var(--text-secondary)]">
        {parts.raw}
      </p>
    );
  }
  return (
    <div className="space-y-1">
      <p dir="ltr" className="text-left text-xs leading-relaxed text-[var(--text-secondary)]">
        {parts.english}
      </p>
      <p dir="rtl" className="text-right text-xs leading-relaxed text-[var(--text-primary)]">
        {parts.persian}
      </p>
    </div>
  );
}

export function InteractiveReaderView({
  book,
  chapter,
  playbackRate,
  onOpenAiSettings,
}: InteractiveReaderViewProps) {
  const addVocabItem = useStepifyStore((s) => s.addVocabItem);
  const scheduleTaskReview = useStepifyStore((s) => s.scheduleTaskReview);
  const recordMistake = useStepifyStore((s) => s.recordMistake);
  const pushToast = useStepifyStore((s) => s.pushToast);

  const targetLang = book.languageMeta?.targetLanguage || 'en';
  const bookLevel = book.languageMeta?.level || 'A2';

  const [subMode, setSubMode] = useState<'read' | 'cloze' | 'coach'>('read');
  const [speechSupported, setSpeechSupported] = useState(false);
  const [aiConfigured, setAiConfigured] = useState(false);

  // Interactive Read lookup popover state
  const [selectedToken, setSelectedToken] = useState<ReaderToken | null>(null);
  const [definedResult, setDefinedResult] = useState<DefinedWordPayload | null>(null);
  const [isDefining, setIsDefining] = useState(false);
  const [defineError, setDefineError] = useState<string | null>(null);
  const [manualMeaning, setManualMeaning] = useState('');
  const [manualArticle, setManualArticle] = useState<VocabArticle>('');

  // Listening Cloze state
  const [clozeInputs, setClozeInputs] = useState<Record<string, string>>({});
  const [clozeEvaluation, setClozeEvaluation] = useState<ReturnType<
    typeof evaluateListeningCloze
  > | null>(null);

  // Active Production Coach state
  const [passageSummaryMode, setPassageSummaryMode] = useState(false);
  const [wordOffset, setWordOffset] = useState(0);
  const [learnerText, setLearnerText] = useState('');
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [evalError, setEvalError] = useState<string | null>(null);
  const [evaluation, setEvaluation] = useState<ProductionEvaluationPayload | null>(null);

  useEffect(() => {
    setSpeechSupported(isSpeechSupported());
    const sync = () => setAiConfigured(hasAiKey());
    sync();
    window.addEventListener(AI_CONFIG_CHANGE_EVENT, sync);
    return () => window.removeEventListener(AI_CONFIG_CHANGE_EVENT, sync);
  }, []);

  // Reset per-chapter interactive state cleanly when switching chapters
  useEffect(() => {
    setSelectedToken(null);
    setDefinedResult(null);
    setDefineError(null);
    setManualMeaning('');
    setClozeInputs({});
    setClozeEvaluation(null);
    setLearnerText('');
    setEvalError(null);
    setEvaluation(null);
    setWordOffset(0);
  }, [chapter.id]);

  const passage = chapter.readingPassage?.trim() || '';
  const chapterVocab = useMemo(() => chapter.vocabItems || [], [chapter.vocabItems]);

  const readerTokens = useMemo(
    () => tokenizePassage(passage, chapterVocab),
    [passage, chapterVocab]
  );

  const clozeData = useMemo(
    () => buildListeningCloze(passage, chapterVocab, 6),
    [passage, chapterVocab]
  );

  const targetWordsForCoach = useMemo<VocabItem[]>(() => {
    if (chapterVocab.length === 0) return [];
    const picked: VocabItem[] = [];
    const len = chapterVocab.length;
    const cap = Math.min(3, len);
    for (let i = 0; i < cap; i += 1) {
      picked.push(chapterVocab[(wordOffset + i) % len]);
    }
    return picked;
  }, [chapterVocab, wordOffset]);

  const handleSpeak = (text: string, rateOverride?: number) => {
    const ok = speakText(text, targetLang, rateOverride ?? playbackRate);
    if (!ok) {
      pushToast({
        message: 'Speech playback is unavailable in this browser.',
        type: 'info',
      });
    }
  };

  const handleTokenClick = (tok: ReaderToken) => {
    setSelectedToken(tok);
    setDefinedResult(null);
    setDefineError(null);
    setManualMeaning('');
    setManualArticle(tok.matchedVocab?.article || '');
  };

  const handleDefineWithAi = async () => {
    if (!selectedToken) return;
    setIsDefining(true);
    setDefineError(null);

    const cfg = getAiConfig();
    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'define_word',
          apiKey: cfg.apiKey,
          baseUrl: cfg.baseUrl,
          model: cfg.model,
          word: selectedToken.cleanWord,
          contextSentence: selectedToken.sentenceContext,
          targetLanguage: targetLang,
        }),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        definition?: DefinedWordPayload;
        error?: string;
      };

      if (!res.ok || !data.ok || !data.definition) {
        setDefineError(data.error || `Lookup failed (HTTP ${res.status}).`);
        return;
      }

      setDefinedResult(data.definition);
    } catch {
      setDefineError('Network error reaching /api/ai.');
    } finally {
      setIsDefining(false);
    }
  };

  const handleAddLookupWordToVocabAndSm2 = () => {
    if (!selectedToken) return;

    const wordToSave = definedResult?.word || selectedToken.cleanWord;
    const meaningToSave =
      definedResult?.meaning || manualMeaning.trim() || 'Added from reader';
    const articleToSave =
      targetLang === 'de'
        ? definedResult?.article || manualArticle || undefined
        : undefined;

    if (!definedResult && !manualMeaning.trim()) {
      setDefineError('Define with AI or type a brief meaning before saving.');
      return;
    }

    addVocabItem(book.id, chapter.id, {
      word: wordToSave,
      article: articleToSave,
      meaning: meaningToSave,
      example: definedResult?.example || selectedToken.sentenceContext || undefined,
      collocations: definedResult?.collocations,
      emoji: definedResult?.emoji,
      level: bookLevel,
      mastered: false,
    });

    scheduleTaskReview(book.id, chapter.id, 1);

    pushToast({
      message: `Added "${wordToSave}" to chapter vocab & queued SM-2 review`,
      type: 'success',
    });
    setSelectedToken(null);
    setDefinedResult(null);
    setManualMeaning('');
  };

  const handleCheckCloze = () => {
    const result = evaluateListeningCloze(clozeData.blanks, clozeInputs);
    setClozeEvaluation(result);

    if (result.missedBlanks.length > 0) {
      for (const missed of result.missedBlanks) {
        recordMistake({
          roadmapId: book.id,
          taskId: chapter.id,
          vocabId:
            missed.vocabItem?.id ||
            `cloze_${chapter.id}_${missed.answer.toLowerCase()}`,
          word: missed.vocabItem?.word || missed.answer,
          article: missed.vocabItem?.article,
          meaning: missed.vocabItem?.meaning || 'Missed in Listening Cloze',
          targetLanguage: targetLang,
          mode: 'echo',
        });
      }
      pushToast({
        message: `Scored ${result.correctCount}/${result.totalCount}. Missed words queued in Mistake Bank & SM-2.`,
        type: 'info',
      });
    } else {
      pushToast({
        message: `Perfect ${result.correctCount}/${result.totalCount} on Listening Cloze!`,
        type: 'success',
      });
    }
  };

  const handleCheckProduction = async () => {
    const cleaned = learnerText.trim();
    if (!cleaned) {
      setEvalError('Write at least 1 sentence before requesting AI feedback.');
      return;
    }

    setIsEvaluating(true);
    setEvalError(null);
    const cfg = getAiConfig();

    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'evaluate_production',
          apiKey: cfg.apiKey,
          baseUrl: cfg.baseUrl,
          model: cfg.model,
          userText: cleaned,
          targetWords: targetWordsForCoach.map((w) =>
            w.article ? `${w.article} ${w.word}` : w.word
          ),
          passageSummaryMode,
          targetLanguage: targetLang,
          level: bookLevel,
        }),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        evaluation?: ProductionEvaluationPayload;
        error?: string;
      };

      if (!res.ok || !data.ok || !data.evaluation) {
        setEvalError(data.error || `Evaluation failed (HTTP ${res.status}).`);
        return;
      }

      setEvaluation(data.evaluation);
    } catch {
      setEvalError('Network error reaching /api/ai.');
    } finally {
      setIsEvaluating(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Grammar Summary (Preserved cleanly above Reading / Practice Studio) */}
      <section
        className="rounded-lg p-4 sm:p-5"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-hairline)',
        }}
      >
        <h3 className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
          Grammar Summary
        </h3>
        {chapter.grammarSummary?.trim() ? (
          <p dir="auto" className="mt-3 text-sm leading-relaxed text-[var(--text-primary)]">
            {chapter.grammarSummary}
          </p>
        ) : (
          <p className="mt-3 text-xs text-[var(--text-muted)]">
            No grammar notes added for this chapter yet.
          </p>
        )}
      </section>

      {/* Interactive Reader, Listening Cloze & Active Production Section */}
      <section
        className="space-y-4 rounded-lg p-4 sm:p-5"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-hairline)',
        }}
      >
        {/* 3 Sub-Mode Pills — Scrollable cleanly on Mobile */}
        <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-3">
          <div className="flex items-center overflow-x-auto pb-0.5 sm:overflow-visible sm:pb-0 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
            <div
              className="inline-flex shrink-0 rounded-md p-0.5"
              style={{
                backgroundColor: 'var(--bg-input)',
                border: '1px solid var(--border-hairline)',
              }}
              role="tablist"
              aria-label="Reading and Production Modes"
            >
              {(
                [
                  { id: 'read', label: 'Interactive Read', Icon: BookOpen },
                  { id: 'cloze', label: 'Listening Cloze', Icon: Headphones },
                  { id: 'coach', label: 'Write & Coach', Icon: PenLine },
                ] as const
              ).map(({ id, label, Icon }) => {
                const active = subMode === id;
                return (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSubMode(id)}
                    className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded px-2.5 py-1 text-xs font-medium transition-colors"
                    style={{
                      backgroundColor: active ? 'var(--bg-surface-hover)' : 'transparent',
                      color: active ? 'var(--text-primary)' : 'var(--text-muted)',
                    }}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {passage && subMode !== 'coach' && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={!speechSupported}
                onClick={() => handleSpeak(passage, 1)}
                className="btn-primary inline-flex min-h-[38px] items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold disabled:opacity-40"
              >
                <Volume2 className="h-3.5 w-3.5" />
                <span>Listen (1x)</span>
              </button>
              <button
                type="button"
                disabled={!speechSupported}
                onClick={() => handleSpeak(passage, 0.75)}
                className="min-h-[38px] rounded-md px-2.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] disabled:opacity-40"
                style={{ border: '1px solid var(--border-hairline)' }}
              >
                0.75x
              </button>
              <button
                type="button"
                onClick={stopSpeech}
                className="grid min-h-[38px] min-w-[38px] place-items-center rounded-md text-[var(--text-muted)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
                style={{ border: '1px solid var(--border-hairline)' }}
                title="Stop playback"
                aria-label="Stop audio playback"
              >
                <Square className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* SUB-MODE 1: INTERACTIVE READ */}
        {subMode === 'read' && (
          <div className="space-y-4">
            {!passage ? (
              <p className="py-6 text-center text-xs text-[var(--text-muted)]">
                No reading passage included for this chapter yet. Import a PDF or paste text via
                &ldquo;Import Chapter&rdquo;.
              </p>
            ) : (
              <>
                <p className="text-[11px] text-[var(--text-muted)]">
                  Click any word to hear pronunciation, look up its meaning, or add it directly to
                  your deck &amp; SM-2 queue. Dotted words are already in your vocabulary deck.
                </p>

                <div
                  dir="auto"
                  className="rounded-md p-4 text-[15px] leading-8 text-[var(--text-primary)]"
                  style={{
                    backgroundColor: 'var(--bg-input)',
                    border: '1px solid var(--border-hairline)',
                  }}
                >
                  {readerTokens.map((tok) => {
                    if (!tok.isWord) {
                      return <span key={tok.id}>{tok.text}</span>;
                    }
                    const isSelected = selectedToken?.id === tok.id;
                    const inVocab = Boolean(tok.matchedVocab);

                    return (
                      <button
                        key={tok.id}
                        type="button"
                        onClick={() => handleTokenClick(tok)}
                        className={`inline rounded px-0.5 transition-colors hover:bg-[var(--bg-surface-hover)] ${
                          inVocab
                            ? 'underline decoration-[var(--accent-emerald)] decoration-dotted underline-offset-4'
                            : ''
                        }`}
                        style={{
                          backgroundColor: isSelected
                            ? 'var(--bg-surface-hover)'
                            : undefined,
                        }}
                      >
                        {tok.text}
                      </button>
                    );
                  })}
                </div>

                {/* Word Lookup Popover Panel */}
                {selectedToken && (
                  <div
                    className="space-y-3 rounded-lg p-4"
                    style={{
                      backgroundColor: 'var(--bg-input)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          {(selectedToken.matchedVocab?.emoji || definedResult?.emoji) && (
                            <span className="text-base" aria-hidden="true">
                              {selectedToken.matchedVocab?.emoji || definedResult?.emoji}
                            </span>
                          )}
                          {(selectedToken.matchedVocab?.article || definedResult?.article) && (
                            <span
                              className="font-mono-num rounded px-1.5 py-0.5 text-[10px] font-semibold text-[var(--text-secondary)]"
                              style={{ border: '1px solid var(--border-subtle)' }}
                            >
                              {selectedToken.matchedVocab?.article || definedResult?.article}
                            </span>
                          )}
                          <span className="text-sm font-semibold text-[var(--text-primary)]">
                            {definedResult?.word || selectedToken.cleanWord}
                          </span>
                          {selectedToken.matchedVocab && (
                            <span className="font-mono-num text-[10px] text-[var(--accent-emerald)]">
                              In Deck
                            </span>
                          )}
                        </div>
                        {selectedToken.sentenceContext && (
                          <p dir="auto" className="text-[11px] italic text-[var(--text-muted)]">
                            &ldquo;{selectedToken.sentenceContext}&rdquo;
                          </p>
                        )}
                      </div>

                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          disabled={!speechSupported}
                          onClick={() =>
                            handleSpeak(
                              (selectedToken.matchedVocab?.article || definedResult?.article)
                                ? `${selectedToken.matchedVocab?.article || definedResult?.article} ${definedResult?.word || selectedToken.cleanWord}`
                                : definedResult?.word || selectedToken.cleanWord
                            )
                          }
                          className="rounded p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] disabled:opacity-35"
                          aria-label={`Listen to ${selectedToken.cleanWord}`}
                        >
                          <Volume2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setSelectedToken(null)}
                          className="rounded p-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                          aria-label="Close lookup"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    {selectedToken.matchedVocab ? (
                      <div className="space-y-2">
                        <BidiMeaning meaning={selectedToken.matchedVocab.meaning} />
                        {selectedToken.matchedVocab.example && (
                          <p dir="auto" className="text-[11px] text-[var(--text-secondary)]">
                            Example: {selectedToken.matchedVocab.example}
                          </p>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            scheduleTaskReview(book.id, chapter.id, 1);
                            pushToast({
                              message: `Prioritized "${chapter.title}" in SM-2 review queue`,
                              type: 'success',
                            });
                          }}
                          className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
                          style={{ border: '1px solid var(--border-hairline)' }}
                        >
                          <RotateCcw className="h-3 w-3" />
                          <span>Queue Chapter in SM-2</span>
                        </button>
                      </div>
                    ) : definedResult ? (
                      <div className="space-y-2.5">
                        <BidiMeaning meaning={definedResult.meaning} />
                        {definedResult.example && (
                          <p dir="auto" className="text-[11px] text-[var(--text-secondary)]">
                            {definedResult.example}
                          </p>
                        )}
                        {definedResult.collocations && definedResult.collocations.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {definedResult.collocations.map((col, idx) => (
                              <span
                                key={idx}
                                className="rounded px-1.5 py-0.5 text-[10px] text-[var(--text-muted)]"
                                style={{ border: '1px solid var(--border-hairline)' }}
                              >
                                {col}
                              </span>
                            ))}
                          </div>
                        )}
                        <button
                          type="button"
                          onClick={handleAddLookupWordToVocabAndSm2}
                          className="btn-primary inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>Add to Vocab &amp; SM-2</span>
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
                          <button
                            type="button"
                            disabled={isDefining}
                            onClick={() => void handleDefineWithAi()}
                            className="btn-primary inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold disabled:opacity-45 sm:w-auto"
                          >
                            {isDefining ? (
                              <>
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                <span>Defining...</span>
                              </>
                            ) : (
                              <>
                                <Sparkles className="h-3.5 w-3.5" />
                                <span>Define with AI</span>
                              </>
                            )}
                          </button>

                          {!aiConfigured && onOpenAiSettings && (
                            <button
                              type="button"
                              onClick={onOpenAiSettings}
                              className="inline-flex min-h-[40px] w-full items-center justify-center gap-1 rounded px-2.5 py-1.5 text-[11px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] sm:w-auto"
                              style={{ border: '1px solid var(--border-hairline)' }}
                            >
                              <KeyRound className="h-3 w-3" />
                              <span>Configure Key</span>
                            </button>
                          )}
                        </div>

                        {/* Quick Manual Fallback Add */}
                        <div className="flex flex-col gap-2 pt-1 sm:flex-row sm:flex-wrap sm:items-center">
                          {targetLang === 'de' && (
                            <select
                              value={manualArticle}
                              onChange={(e) => setManualArticle(e.target.value as VocabArticle)}
                              aria-label="German article"
                              className="min-h-[40px] rounded px-2 py-1 text-xs text-[var(--text-primary)] outline-none"
                              style={{
                                backgroundColor: 'var(--bg-surface)',
                                border: '1px solid var(--border-hairline)',
                              }}
                            >
                              <option value="">Article</option>
                              <option value="der">der</option>
                              <option value="die">die</option>
                              <option value="das">das</option>
                            </select>
                          )}
                          <input
                            type="text"
                            value={manualMeaning}
                            onChange={(e) => setManualMeaning(e.target.value)}
                            placeholder="Or type quick meaning manually..."
                            dir="auto"
                            className="min-h-[40px] min-w-0 w-full flex-1 rounded px-2.5 py-1 text-base text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)] sm:min-w-[180px] sm:text-xs"
                            style={{
                              backgroundColor: 'var(--bg-surface)',
                              border: '1px solid var(--border-hairline)',
                            }}
                          />
                          {manualMeaning.trim() && (
                            <button
                              type="button"
                              onClick={handleAddLookupWordToVocabAndSm2}
                              className="inline-flex min-h-[40px] w-full items-center justify-center gap-1 rounded px-2.5 py-1 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] sm:w-auto"
                              style={{ border: '1px solid var(--border-subtle)' }}
                            >
                              <Plus className="h-3 w-3" />
                              <span>Add to Vocab &amp; SM-2</span>
                            </button>
                          )}
                        </div>

                        {defineError && (
                          <p className="text-[11px] text-[var(--accent-rose)]">{defineError}</p>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* SUB-MODE 2: LISTENING CLOZE */}
        {subMode === 'cloze' && (
          <div className="space-y-4">
            {!passage || clozeData.blanks.length === 0 ? (
              <p className="py-6 text-center text-xs text-[var(--text-muted)]">
                Add a reading passage to generate Listening Cloze blanks automatically.
              </p>
            ) : (
              <>
                <p className="text-[11px] text-[var(--text-muted)]">
                  Click &ldquo;Listen&rdquo; above, type the {clozeData.blanks.length} hidden
                  words into the blanks, and verify your score.
                </p>

                <div
                  dir="auto"
                  className="rounded-md p-4 text-[15px] leading-9 text-[var(--text-primary)]"
                  style={{
                    backgroundColor: 'var(--bg-input)',
                    border: '1px solid var(--border-hairline)',
                  }}
                >
                  {clozeData.segments.map((seg, idx) => {
                    if (seg.kind === 'text') {
                      return <span key={`txt_${idx}`}>{seg.text}</span>;
                    }

                    const checked = clozeEvaluation !== null;
                    const ok = checked ? clozeEvaluation.results[seg.blankId] : undefined;
                    const widthCh = Math.max(7, Math.min(18, seg.answer.length + 2));

                    return (
                      <span key={seg.blankId} className="mx-1 inline-flex items-center gap-1">
                        <input
                          type="text"
                          value={clozeInputs[seg.blankId] || ''}
                          disabled={checked}
                          onChange={(e) =>
                            setClozeInputs((prev) => ({
                              ...prev,
                              [seg.blankId]: e.target.value,
                            }))
                          }
                          aria-label={`Cloze blank ${seg.index + 1}`}
                          placeholder={`#${seg.index + 1}`}
                          style={{
                            width: `${widthCh}ch`,
                            backgroundColor: 'var(--bg-surface)',
                            border: checked
                              ? `1px solid ${ok ? 'var(--accent-emerald)' : 'var(--accent-rose)'}`
                              : '1px solid var(--border-subtle)',
                          }}
                          className="font-mono-num rounded px-1.5 py-0.5 text-center text-xs font-medium text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)]"
                        />
                        {checked && !ok && (
                          <span className="font-mono-num text-[11px] font-semibold text-[var(--accent-amber)]">
                            ({seg.answer})
                          </span>
                        )}
                      </span>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  {clozeEvaluation ? (
                    <span className="font-mono-num inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
                      <Check className="h-3.5 w-3.5 text-[var(--accent-emerald)]" />
                      Score: {clozeEvaluation.correctCount}/{clozeEvaluation.totalCount} (
                      {clozeEvaluation.percentage}%)
                    </span>
                  ) : (
                    <span className="font-mono-num text-[11px] text-[var(--text-muted)]">
                      {clozeData.blanks.length} blanks
                    </span>
                  )}

                  <div className="flex w-full items-center gap-2 sm:w-auto">
                    <button
                      type="button"
                      onClick={() => {
                        setClozeInputs({});
                        setClozeEvaluation(null);
                      }}
                      className="min-h-[40px] flex-1 rounded-md px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] sm:flex-initial"
                      style={{ border: '1px solid var(--border-hairline)' }}
                    >
                      Reset
                    </button>
                    {clozeEvaluation === null && (
                      <button
                        type="button"
                        onClick={handleCheckCloze}
                        className="btn-primary min-h-[40px] flex-1 rounded-md px-3.5 py-1.5 text-xs font-semibold sm:flex-initial"
                      >
                        Check Answers
                      </button>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {/* SUB-MODE 3: WRITE & COACH (ACTIVE PRODUCTION) */}
        {subMode === 'coach' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div
                className="inline-flex rounded-md p-0.5"
                style={{
                  backgroundColor: 'var(--bg-input)',
                  border: '1px solid var(--border-hairline)',
                }}
              >
                <button
                  type="button"
                  onClick={() => {
                    setPassageSummaryMode(false);
                    setEvaluation(null);
                  }}
                  className="rounded px-2.5 py-1 text-[11px] font-medium"
                  style={{
                    backgroundColor: !passageSummaryMode
                      ? 'var(--bg-surface-hover)'
                      : 'transparent',
                    color: !passageSummaryMode
                      ? 'var(--text-primary)'
                      : 'var(--text-muted)',
                  }}
                >
                  Use Target Words
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPassageSummaryMode(true);
                    setEvaluation(null);
                  }}
                  className="rounded px-2.5 py-1 text-[11px] font-medium"
                  style={{
                    backgroundColor: passageSummaryMode
                      ? 'var(--bg-surface-hover)'
                      : 'transparent',
                    color: passageSummaryMode
                      ? 'var(--text-primary)'
                      : 'var(--text-muted)',
                  }}
                >
                  Feynman Summary
                </button>
              </div>

              {!passageSummaryMode && chapterVocab.length > 3 && (
                <button
                  type="button"
                  onClick={() => setWordOffset((prev) => prev + 3)}
                  className="inline-flex items-center gap-1 text-[11px] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                >
                  <RefreshCw className="h-3 w-3" />
                  <span>New 3 words</span>
                </button>
              )}
            </div>

            {!passageSummaryMode ? (
              <div className="space-y-2">
                <p className="text-xs text-[var(--text-secondary)]">
                  Write 1–3 natural sentences incorporating these chapter words:
                </p>
                {targetWordsForCoach.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {targetWordsForCoach.map((w) => (
                      <span
                        key={w.id}
                        className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium text-[var(--text-primary)]"
                        style={{
                          backgroundColor: 'var(--bg-input)',
                          border: '1px solid var(--border-hairline)',
                        }}
                      >
                        <span dir="auto">
                          {w.article ? `${w.article} ` : ''}
                          {w.word}
                        </span>
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-[11px] text-[var(--text-muted)]">
                    No target vocabulary words in this chapter yet — write sentences or switch to
                    Feynman Summary.
                  </p>
                )}
              </div>
            ) : (
              <p className="text-xs text-[var(--text-secondary)]">
                Summarize the key ideas of this chapter&apos;s reading passage in your own words (
                {targetLang.toUpperCase()} · {bookLevel}).
              </p>
            )}

            <textarea
              value={learnerText}
              onChange={(e) => setLearnerText(e.target.value)}
              rows={4}
              dir="auto"
              placeholder={
                passageSummaryMode
                  ? 'Write a short summary in your own words...'
                  : 'Write 1–3 sentences using the target words...'
              }
              className="w-full rounded-md p-3 text-base leading-relaxed text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)] sm:text-xs"
              style={{
                backgroundColor: 'var(--bg-input)',
                border: '1px solid var(--border-hairline)',
              }}
            />

            <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
              {!aiConfigured && onOpenAiSettings ? (
                <button
                  type="button"
                  onClick={onOpenAiSettings}
                  className="inline-flex min-h-[36px] items-center gap-1 text-[11px] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                >
                  <KeyRound className="h-3 w-3" />
                  <span>Configure BYOK AI key to evaluate</span>
                </button>
              ) : (
                <span className="text-[11px] text-[var(--text-muted)]">
                  Evaluates grammar, clarity, and naturalness via /api/ai
                </span>
              )}

              <button
                type="button"
                disabled={!learnerText.trim() || isEvaluating}
                onClick={() => void handleCheckProduction()}
                className="btn-primary inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-semibold disabled:opacity-40 sm:min-h-[38px] sm:w-auto sm:py-1.5"
              >
                {isEvaluating ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>Evaluating...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Check with AI</span>
                  </>
                )}
              </button>
            </div>

            {evalError && (
              <div
                className="flex items-start gap-2 rounded-md p-3 text-xs"
                style={{
                  backgroundColor: 'var(--bg-input)',
                  border: '1px solid var(--accent-rose)',
                }}
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-rose)]" />
                <p className="text-[var(--text-primary)]">{evalError}</p>
              </div>
            )}

            {evaluation && (
              <div
                className="space-y-3 rounded-lg p-4"
                style={{
                  backgroundColor: 'var(--bg-input)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono-num text-sm font-semibold text-[var(--text-primary)]">
                    Score: {evaluation.score}/100
                  </span>
                  {evaluation.usedTargetWords.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1">
                      {evaluation.usedTargetWords.map((w, idx) => (
                        <span
                          key={idx}
                          className="font-mono-num rounded px-1.5 py-0.5 text-[10px] text-[var(--accent-emerald)]"
                          style={{ border: '1px solid var(--border-hairline)' }}
                        >
                          ✓ {w}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                      Corrected Version
                    </span>
                    <button
                      type="button"
                      disabled={!speechSupported}
                      onClick={() => handleSpeak(evaluation.correctedText)}
                      className="inline-flex items-center gap-1 text-[11px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] disabled:opacity-40"
                    >
                      <Volume2 className="h-3 w-3" />
                      <span>Listen</span>
                    </button>
                  </div>
                  <p
                    dir="auto"
                    className="rounded px-3 py-2 text-xs leading-relaxed text-[var(--text-primary)]"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      border: '1px solid var(--border-hairline)',
                    }}
                  >
                    {evaluation.correctedText}
                  </p>
                </div>

                {evaluation.grammarNotes.length > 0 && (
                  <div className="space-y-1">
                    <span className="text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                      Grammar &amp; Clarity Notes
                    </span>
                    <ul className="list-disc space-y-1 pl-4 text-xs text-[var(--text-secondary)]">
                      {evaluation.grammarNotes.map((note, idx) => (
                        <li key={idx} dir="auto">
                          {note}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {evaluation.naturalnessTip && (
                  <p dir="auto" className="text-xs text-[var(--text-secondary)]">
                    <strong className="text-[var(--text-primary)]">Tip:</strong>{' '}
                    {evaluation.naturalnessTip}
                  </p>
                )}
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
