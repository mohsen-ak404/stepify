'use client';

import {
  AlertCircle,
  BookPlus,
  Check,
  FileText,
  FileUp,
  KeyRound,
  Loader2,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { AiSettingsModal } from '@/components/AiSettingsModal';
import { AI_CONFIG_CHANGE_EVENT, getAiConfig, hasAiKey } from '@/lib/aiConfig';
import {
  buildOfflineChapterFallback,
  materializeExtractedVocab,
  type ExtractedChapterPayload,
} from '@/lib/chapterExtractor';
import { extractTextFromFile, mapLanguageToOcrLang } from '@/lib/pdfExtract';
import { useStepifyStore } from '@/store/useStepifyStore';
import type { RoadmapCategory } from '@/types/stepify';

interface ChapterImportModalProps {
  isOpen: boolean;
  book: RoadmapCategory;
  onClose: () => void;
  onChapterAdded?: (chapterId: string) => void;
}

export function ChapterImportModal({
  isOpen,
  book,
  onClose,
  onChapterAdded,
}: ChapterImportModalProps) {
  const addExtractedChapter = useStepifyStore((s) => s.addExtractedChapter);
  const pushToast = useStepifyStore((s) => s.pushToast);

  const targetLanguage = book.languageMeta?.targetLanguage || 'en';
  const bookLevel = book.languageMeta?.level || 'A2';

  const [inputTab, setInputTab] = useState<'file' | 'paste'>('file');
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [startPage, setStartPage] = useState('1');
  const [endPage, setEndPage] = useState('');
  const [pageCount, setPageCount] = useState<number | null>(null);
  const [truncatedNotice, setTruncatedNotice] = useState(false);
  const [usedOcr, setUsedOcr] = useState(false);
  const [ocrProgress, setOcrProgress] = useState('');

  const [rawText, setRawText] = useState('');
  const [customTitleHint, setCustomTitleHint] = useState('');
  const [isReadingFile, setIsReadingFile] = useState(false);
  const [isExtractingAi, setIsExtractingAi] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [preview, setPreview] = useState<ExtractedChapterPayload | null>(null);
  const [aiConfigured, setAiConfigured] = useState(false);
  const [aiSettingsOpen, setAiSettingsOpen] = useState(false);

  useEffect(() => {
    const syncKey = () => setAiConfigured(hasAiKey());
    syncKey();
    window.addEventListener(AI_CONFIG_CHANGE_EVENT, syncKey);
    return () => window.removeEventListener(AI_CONFIG_CHANGE_EVENT, syncKey);
  }, []);

  useEffect(() => {
    if (!isOpen || aiSettingsOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, aiSettingsOpen, onClose]);

  if (!isOpen) return null;

  const resetAll = () => {
    setSelectedFile(null);
    setPageCount(null);
    setTruncatedNotice(false);
    setUsedOcr(false);
    setOcrProgress('');
    setRawText('');
    setCustomTitleHint('');
    setError(null);
    setPreview(null);
  };

  const runFileExtraction = async (file: File) => {
    setError(null);
    setPreview(null);
    setIsReadingFile(true);
    setUsedOcr(false);
    setOcrProgress('Extracting text client-side...');

    try {
      const startNum = startPage.trim() ? Number(startPage) : undefined;
      const endNum = endPage.trim() ? Number(endPage) : undefined;
      const result = await extractTextFromFile(file, {
        startPage: startNum,
        endPage: endNum,
        ocrLang: mapLanguageToOcrLang(targetLanguage),
        onProgress: (status) => setOcrProgress(status),
      });

      setSelectedFile(file);
      setPageCount(result.pageCount);
      setTruncatedNotice(result.truncated);
      setUsedOcr(Boolean(result.usedOcr));
      setRawText(result.text);

      if (!customTitleHint.trim()) {
        const stem = file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim();
        if (stem) setCustomTitleHint(stem);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not extract text from file.');
    } finally {
      setIsReadingFile(false);
      setOcrProgress('');
    }
  };

  const handleExtractWithAi = async () => {
    const cleaned = rawText.trim();
    if (!cleaned) {
      setError('Upload a PDF/text file or paste chapter text first.');
      return;
    }

    setError(null);
    setIsExtractingAi(true);
    const cfg = getAiConfig();

    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'extract_chapter',
          apiKey: cfg.apiKey,
          baseUrl: cfg.baseUrl,
          model: cfg.model,
          rawText: cleaned,
          targetLanguage,
          level: bookLevel,
          bookTitle: book.name,
        }),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        chapter?: ExtractedChapterPayload;
        error?: string;
      };

      if (!res.ok || !data.ok || !data.chapter) {
        setError(data.error || `AI extraction failed (HTTP ${res.status}).`);
        return;
      }

      setPreview({
        ...data.chapter,
        chapterTitle: customTitleHint.trim() || data.chapter.chapterTitle,
      });
    } catch {
      setError('Network error reaching /api/ai.');
    } finally {
      setIsExtractingAi(false);
    }
  };

  const handleImportWithoutAi = () => {
    const cleaned = rawText.trim();
    if (!cleaned) {
      setError('Upload a PDF/text file or paste chapter text first.');
      return;
    }
    setError(null);
    setPreview(
      buildOfflineChapterFallback({
        rawText: cleaned,
        chapterTitle: customTitleHint,
      })
    );
  };

  const handleSaveChapter = () => {
    if (!preview || !preview.chapterTitle.trim()) return;

    const vocabItems = materializeExtractedVocab(preview.vocabItems, bookLevel);
    const newId = addExtractedChapter(book.id, {
      chapterTitle: preview.chapterTitle.trim(),
      vocabItems,
      grammarSummary: preview.grammarSummary,
      readingPassage: preview.readingPassage,
    });

    if (newId) {
      onChapterAdded?.(newId);
    }

    pushToast({
      message: `Added "${preview.chapterTitle.trim()}" (${vocabItems.length} words)`,
      type: 'success',
    });
    resetAll();
    onClose();
  };

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
        style={{ backgroundColor: 'var(--bg-overlay)' }}
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
        role="dialog"
        aria-modal="true"
        aria-labelledby="chapter-import-title"
      >
        <div
          className="flex max-h-[90vh] w-full max-w-[700px] flex-col overflow-hidden rounded-lg shadow-2xl"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          {/* Header */}
          <div
            className="flex items-start justify-between gap-3 px-5 py-4"
            style={{ borderBottom: '1px solid var(--border-hairline)' }}
          >
            <div className="flex items-start gap-2.5">
              <BookPlus className="mt-0.5 h-4 w-4 shrink-0 text-[var(--text-primary)]" />
              <div>
                <h2
                  id="chapter-import-title"
                  className="text-sm font-semibold text-[var(--text-primary)]"
                >
                  Import Chapter (PDF / Text)
                </h2>
                <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                  Extract vocabulary, grammar notes, and an interactive reading passage into{' '}
                  <strong className="text-[var(--text-secondary)]">{book.name}</strong>.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="rounded-md p-1 text-[var(--text-muted)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
              aria-label="Close modal"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 space-y-4 overflow-y-auto p-5">
            {/* API Key Hint Banner */}
            {!aiConfigured && (
              <div
                className="flex flex-wrap items-center justify-between gap-2 rounded-md px-3.5 py-2.5 text-xs"
                style={{
                  backgroundColor: 'var(--bg-input)',
                  border: '1px solid var(--border-hairline)',
                }}
              >
                <span className="text-[var(--text-secondary)]">
                  No local AI key saved — configure one to auto-extract vocab &amp; grammar, or
                  import reading text directly offline.
                </span>
                <button
                  type="button"
                  onClick={() => setAiSettingsOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded px-2.5 py-1 text-[11px] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)]"
                  style={{ border: '1px solid var(--border-subtle)' }}
                >
                  <KeyRound className="h-3 w-3" />
                  <span>AI Settings</span>
                </button>
              </div>
            )}

            {!preview ? (
              <>
                {/* Source Mode Switcher */}
                <div
                  className="inline-flex rounded-md p-0.5"
                  style={{
                    backgroundColor: 'var(--bg-input)',
                    border: '1px solid var(--border-hairline)',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setInputTab('file')}
                    className="inline-flex items-center gap-1.5 rounded px-3 py-1 text-xs font-medium"
                    style={{
                      backgroundColor:
                        inputTab === 'file' ? 'var(--bg-surface-hover)' : 'transparent',
                      color:
                        inputTab === 'file' ? 'var(--text-primary)' : 'var(--text-muted)',
                    }}
                  >
                    <FileUp className="h-3.5 w-3.5" />
                    <span>Upload PDF / Text File</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setInputTab('paste')}
                    className="inline-flex items-center gap-1.5 rounded px-3 py-1 text-xs font-medium"
                    style={{
                      backgroundColor:
                        inputTab === 'paste' ? 'var(--bg-surface-hover)' : 'transparent',
                      color:
                        inputTab === 'paste' ? 'var(--text-primary)' : 'var(--text-muted)',
                    }}
                  >
                    <FileText className="h-3.5 w-3.5" />
                    <span>Paste Text</span>
                  </button>
                </div>

                {inputTab === 'file' ? (
                  <div className="space-y-3">
                    {/* Optional PDF Page Range */}
                    <div className="flex flex-wrap items-center gap-3 text-xs">
                      <label className="flex items-center gap-1.5 text-[var(--text-secondary)]">
                        <span>Start Page</span>
                        <input
                          type="number"
                          min={1}
                          value={startPage}
                          onChange={(e) => setStartPage(e.target.value)}
                          className="font-mono-num w-16 rounded px-2 py-1 text-xs text-[var(--text-primary)] outline-none"
                          style={{
                            backgroundColor: 'var(--bg-input)',
                            border: '1px solid var(--border-hairline)',
                          }}
                        />
                      </label>
                      <label className="flex items-center gap-1.5 text-[var(--text-secondary)]">
                        <span>End Page</span>
                        <input
                          type="number"
                          min={1}
                          placeholder="Auto"
                          value={endPage}
                          onChange={(e) => setEndPage(e.target.value)}
                          className="font-mono-num w-20 rounded px-2 py-1 text-xs text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)]"
                          style={{
                            backgroundColor: 'var(--bg-input)',
                            border: '1px solid var(--border-hairline)',
                          }}
                        />
                      </label>
                      {selectedFile && selectedFile.name.toLowerCase().endsWith('.pdf') && (
                        <button
                          type="button"
                          disabled={isReadingFile}
                          onClick={() => void runFileExtraction(selectedFile)}
                          className="rounded px-2.5 py-1 text-[11px] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)]"
                          style={{ border: '1px solid var(--border-hairline)' }}
                        >
                          Re-read Pages
                        </button>
                      )}
                    </div>

                    {/* Dropzone */}
                    <label
                      onDragOver={(e) => {
                        e.preventDefault();
                        setIsDragging(true);
                      }}
                      onDragLeave={(e) => {
                        e.preventDefault();
                        setIsDragging(false);
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        setIsDragging(false);
                        const dropped = e.dataTransfer.files?.[0];
                        if (dropped) void runFileExtraction(dropped);
                      }}
                      className="flex cursor-pointer flex-col items-center justify-center rounded-lg px-5 py-6 text-center transition-colors"
                      style={{
                        backgroundColor: isDragging
                          ? 'var(--bg-surface-hover)'
                          : 'var(--bg-input)',
                        border: isDragging
                          ? '1.5px dashed var(--text-primary)'
                          : '1.5px dashed var(--border-subtle)',
                      }}
                    >
                      {isReadingFile ? (
                        <Loader2 className="h-5 w-5 animate-spin text-[var(--text-primary)]" />
                      ) : (
                        <Upload className="h-5 w-5 text-[var(--text-secondary)]" />
                      )}
                      <span className="mt-2 text-xs font-medium text-[var(--text-primary)]">
                        {isReadingFile
                          ? ocrProgress || 'Extracting text client-side...'
                          : selectedFile
                            ? selectedFile.name
                            : 'Drop a .pdf, page image (.png/.jpg/.webp), .txt, or .md file'}
                      </span>
                      <span className="font-mono-num mt-1 text-[11px] text-[var(--text-muted)]">
                        {rawText
                          ? `${rawText.length.toLocaleString()} chars extracted${usedOcr ? ' · OCR' : ''}${pageCount ? ` · ${pageCount} ${pageCount === 1 ? 'page' : 'pages'}` : ''}${truncatedNotice ? ' (trimmed to budget)' : ''}`
                          : 'Parsed locally in your browser · automatic OCR fallback for scanned PDFs & images'}
                      </span>
                      <input
                        type="file"
                        accept=".pdf,.txt,.md,.markdown,.png,.jpg,.jpeg,.webp"
                        className="hidden"
                        onChange={(e) => {
                          const picked = e.target.files?.[0];
                          if (picked) void runFileExtraction(picked);
                          e.target.value = '';
                        }}
                      />
                    </label>
                  </div>
                ) : null}

                {/* Title hint + Editable Textarea */}
                <div className="space-y-2">
                  <input
                    type="text"
                    value={customTitleHint}
                    onChange={(e) => setCustomTitleHint(e.target.value)}
                    placeholder="Chapter title (optional — AI can infer one)"
                    dir="auto"
                    className="w-full rounded-md px-3 py-1.5 text-xs text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)]"
                    style={{
                      backgroundColor: 'var(--bg-input)',
                      border: '1px solid var(--border-hairline)',
                    }}
                  />

                  <textarea
                    value={rawText}
                    onChange={(e) => setRawText(e.target.value)}
                    rows={7}
                    dir="auto"
                    placeholder="Extracted text appears here, or paste any textbook excerpt, dialogue, or article..."
                    className="w-full rounded-md p-3 text-xs leading-relaxed text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)]"
                    style={{
                      backgroundColor: 'var(--bg-input)',
                      border: '1px solid var(--border-hairline)',
                    }}
                  />
                </div>
              </>
            ) : (
              /* Editable Extracted Preview */
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-mono-num inline-flex items-center gap-1.5 text-[11px] font-medium text-[var(--accent-emerald)]">
                    <Check className="h-3.5 w-3.5" />
                    Preview Ready · {preview.vocabItems.length} vocab word
                    {preview.vocabItems.length === 1 ? '' : 's'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setPreview(null)}
                    className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  >
                    Back to Source
                  </button>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-[var(--text-muted)]">
                    Chapter Title
                  </label>
                  <input
                    type="text"
                    value={preview.chapterTitle}
                    onChange={(e) =>
                      setPreview({ ...preview, chapterTitle: e.target.value })
                    }
                    dir="auto"
                    className="mt-1 w-full rounded-md px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] outline-none"
                    style={{
                      backgroundColor: 'var(--bg-input)',
                      border: '1px solid var(--border-hairline)',
                    }}
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-[var(--text-muted)]">
                    Grammar Notes
                  </label>
                  <textarea
                    rows={3}
                    value={preview.grammarSummary}
                    onChange={(e) =>
                      setPreview({ ...preview, grammarSummary: e.target.value })
                    }
                    dir="auto"
                    className="mt-1 w-full rounded-md p-2.5 text-xs leading-relaxed text-[var(--text-primary)] outline-none"
                    style={{
                      backgroundColor: 'var(--bg-input)',
                      border: '1px solid var(--border-hairline)',
                    }}
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-[var(--text-muted)]">
                    Reading Passage
                  </label>
                  <textarea
                    rows={4}
                    value={preview.readingPassage}
                    onChange={(e) =>
                      setPreview({ ...preview, readingPassage: e.target.value })
                    }
                    dir="auto"
                    className="mt-1 w-full rounded-md p-2.5 text-xs leading-relaxed text-[var(--text-primary)] outline-none"
                    style={{
                      backgroundColor: 'var(--bg-input)',
                      border: '1px solid var(--border-hairline)',
                    }}
                  />
                </div>

                {preview.vocabItems.length > 0 && (
                  <div className="space-y-1.5">
                    <p className="text-[11px] font-medium text-[var(--text-muted)]">
                      Extracted Vocabulary ({preview.vocabItems.length})
                    </p>
                    <div className="max-h-48 space-y-1 overflow-y-auto pr-1">
                      {preview.vocabItems.map((v, idx) => (
                        <div
                          key={`${v.word}_${idx}`}
                          className="flex items-center justify-between gap-2 rounded px-2.5 py-1.5 text-xs"
                          style={{
                            backgroundColor: 'var(--bg-input)',
                            border: '1px solid var(--border-hairline)',
                          }}
                        >
                          <div className="min-w-0 flex-1">
                            <span className="font-medium text-[var(--text-primary)]" dir="auto">
                              {v.emoji ? `${v.emoji} ` : ''}
                              {v.article ? `${v.article} ` : ''}
                              {v.word}
                            </span>
                            <span className="mx-1.5 text-[var(--text-muted)]">—</span>
                            <span className="text-[var(--text-secondary)]" dir="auto">
                              {v.meaning}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setPreview({
                                ...preview,
                                vocabItems: preview.vocabItems.filter((_, i) => i !== idx),
                              })
                            }
                            className="rounded p-1 text-[var(--text-muted)] hover:text-red-400"
                            aria-label={`Remove ${v.word}`}
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {error && (
              <div
                className="flex items-start gap-2 rounded-md p-3 text-xs"
                style={{
                  backgroundColor: 'var(--bg-input)',
                  border: '1px solid var(--accent-rose)',
                }}
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-rose)]" />
                <p className="text-[var(--text-primary)]">{error}</p>
              </div>
            )}
          </div>

          {/* Footer */}
          <div
            className="flex flex-wrap items-center justify-between gap-2 px-5 py-3"
            style={{
              backgroundColor: 'var(--bg-sidebar)',
              borderTop: '1px solid var(--border-hairline)',
            }}
          >
            <button
              type="button"
              onClick={onClose}
              className="rounded-md px-3 py-1.5 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            >
              Cancel
            </button>

            {!preview ? (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={!rawText.trim() || isExtractingAi}
                  onClick={handleImportWithoutAi}
                  className="rounded-md px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] disabled:opacity-40"
                  style={{ border: '1px solid var(--border-hairline)' }}
                >
                  Import Passage Without AI
                </button>

                <button
                  type="button"
                  disabled={!rawText.trim() || isExtractingAi || isReadingFile}
                  onClick={() => void handleExtractWithAi()}
                  className="btn-primary inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-semibold disabled:opacity-40"
                >
                  {isExtractingAi ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      <span>Extracting...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>Extract with AI</span>
                    </>
                  )}
                </button>
              </div>
            ) : (
              <button
                type="button"
                disabled={!preview.chapterTitle.trim()}
                onClick={handleSaveChapter}
                className="btn-primary inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-semibold disabled:opacity-40"
              >
                <Check className="h-3.5 w-3.5" />
                <span>Save Chapter to Book</span>
              </button>
            )}
          </div>
        </div>
      </div>

      <AiSettingsModal
        isOpen={aiSettingsOpen}
        onClose={() => setAiSettingsOpen(false)}
      />
    </>
  );
}
