'use client';

import {
  AlertCircle,
  AlertTriangle,
  ArrowLeftRight,
  Check,
  Download,
  FileCode2,
  FileJson,
  FileSpreadsheet,
  FileText,
  Printer,
  Upload,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  downloadCsvTemplate,
  exportRoadmapToCsv,
  exportRoadmapToJson,
  exportRoadmapToMarkdown,
  exportRoadmapToPdf,
  parseCsvRoadmap,
  parseJsonRoadmap,
  parseMarkdownRoadmap,
  parseXlsxRoadmap,
} from '@/lib/importExport';
import { validateRoadmapImport } from '@/lib/schemas';
import { useStepifyStore } from '@/store/useStepifyStore';
import type { RoadmapCategory } from '@/types/stepify';

interface ImportExportModalProps {
  isOpen: boolean;
  initialTab?: 'import' | 'export';
  onClose: () => void;
}

function titleFromFilename(filename: string): string {
  const stem = filename.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim();
  return stem || 'Imported Roadmap';
}

export function ImportExportModal({
  isOpen,
  initialTab = 'import',
  onClose,
}: ImportExportModalProps) {
  const categories = useStepifyStore((s) => s.categories);
  const activeCategoryId = useStepifyStore((s) => s.activeCategoryId);
  const pushToast = useStepifyStore((s) => s.pushToast);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [tab, setTab] = useState<'import' | 'export'>(initialTab);
  const [isDragging, setIsDragging] = useState(false);
  const [isParsing, setIsParsing] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);

  const [selectedFileName, setSelectedFileName] = useState('');
  const [parseError, setParseError] = useState<string | null>(null);
  const [previewRoadmap, setPreviewRoadmap] = useState<RoadmapCategory | null>(null);
  const [editableTitle, setEditableTitle] = useState('');
  const [warnings, setWarnings] = useState<string[]>([]);

  const [exportCategoryId, setExportCategoryId] = useState<string>(
    activeCategoryId || categories[0]?.id || ''
  );

  // Sync defaults when modal opens
  useEffect(() => {
    if (!isOpen) return;
    setTab(initialTab);
    setExportCategoryId((prev) => {
      if (activeCategoryId && categories.some((c) => c.id === activeCategoryId)) {
        return activeCategoryId;
      }
      if (prev && categories.some((c) => c.id === prev)) return prev;
      return categories[0]?.id || '';
    });
  }, [isOpen, initialTab, activeCategoryId, categories]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const exportTarget = useMemo(
    () => categories.find((c) => c.id === exportCategoryId) || categories[0] || null,
    [categories, exportCategoryId]
  );

  const previewPhaseCount = useMemo(() => {
    if (!previewRoadmap) return 0;
    return new Set(previewRoadmap.tasks.map((t) => t.phase || 'Core')).size;
  }, [previewRoadmap]);

  if (!isOpen) return null;

  const resetImportPreview = () => {
    setSelectedFileName('');
    setParseError(null);
    setPreviewRoadmap(null);
    setEditableTitle('');
    setWarnings([]);
  };

  const processSelectedFile = async (file: File) => {
    const ext = file.name.split('.').pop()?.toLowerCase() || '';
    const supported = ['json', 'md', 'markdown', 'csv', 'xlsx'];

    setSelectedFileName(file.name);
    setParseError(null);
    setPreviewRoadmap(null);
    setWarnings([]);

    if (!supported.includes(ext)) {
      setParseError(
        `Unsupported file type ".${ext || 'unknown'}". Please select .json, .md, .markdown, .csv, or .xlsx.`
      );
      return;
    }

    setIsParsing(true);
    try {
      const fallbackTitle = titleFromFilename(file.name);
      let result;

      if (ext === 'xlsx') {
        const buffer = await file.arrayBuffer();
        result = await parseXlsxRoadmap(buffer, fallbackTitle);
      } else {
        const text = await file.text();
        if (ext === 'json') {
          result = parseJsonRoadmap(text);
        } else if (ext === 'csv') {
          result = parseCsvRoadmap(text, fallbackTitle);
        } else {
          result = parseMarkdownRoadmap(text, fallbackTitle);
        }
      }

      if (!result.ok) {
        setParseError(result.error);
        return;
      }

      setPreviewRoadmap(result.roadmap);
      setEditableTitle(result.roadmap.name);
      setWarnings(result.warnings);
    } catch (err) {
      setParseError(err instanceof Error ? err.message : 'Failed to parse file.');
    } finally {
      setIsParsing(false);
    }
  };

  const handleCommitImport = () => {
    if (!previewRoadmap) return;

    const candidate: RoadmapCategory = {
      ...previewRoadmap,
      name: editableTitle.trim() || previewRoadmap.name,
      updatedAt: Date.now(),
    };

    const check = validateRoadmapImport(candidate);
    if (!check.success) {
      setParseError(check.errors?.[0] || 'Roadmap failed validation.');
      return;
    }

    useStepifyStore.setState((state) => ({
      categories: [...state.categories, candidate],
      activeCategoryId: candidate.id,
      viewMode: 'roadmap',
      selectedNodeId: null,
      isPlannerView: false,
    }));

    pushToast({
      message: `Imported "${candidate.name}" (${candidate.tasks.length} steps)`,
      type: 'success',
    });
    resetImportPreview();
    onClose();
  };

  const handleExportPdf = async (roadmap: RoadmapCategory) => {
    setIsExportingPdf(true);
    try {
      await exportRoadmapToPdf(roadmap);
      pushToast({ message: `Exported "${roadmap.name}" as PDF`, type: 'success' });
    } catch (err) {
      pushToast({
        message: err instanceof Error ? err.message : 'Failed to export PDF',
        type: 'error',
      });
    } finally {
      setIsExportingPdf(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
      style={{ backgroundColor: 'var(--bg-overlay)' }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="import-export-modal-title"
    >
      <div
        className="flex max-h-[90vh] w-full max-w-[660px] flex-col overflow-hidden rounded-lg shadow-2xl"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
        }}
      >
        {/* Modal Header */}
        <div
          className="flex items-start justify-between gap-3 px-5 py-4"
          style={{ borderBottom: '1px solid var(--border-hairline)' }}
        >
          <div className="flex items-start gap-2.5">
            <ArrowLeftRight className="mt-0.5 h-4 w-4 shrink-0 text-[var(--text-primary)]" />
            <div>
              <h2
                id="import-export-modal-title"
                className="text-sm font-semibold text-[var(--text-primary)]"
              >
                Import &amp; Export Roadmaps
              </h2>
              <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                Bring in plans from JSON, Markdown, CSV, or Excel — or export any roadmap.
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

        {/* Two-Tab Bar */}
        <div
          className="flex items-center justify-between gap-2 px-5 py-2.5"
          style={{
            backgroundColor: 'var(--bg-sidebar)',
            borderBottom: '1px solid var(--border-hairline)',
          }}
        >
          <div
            className="inline-flex rounded-md p-0.5"
            style={{
              backgroundColor: 'var(--bg-input)',
              border: '1px solid var(--border-hairline)',
            }}
            role="tablist"
          >
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'import'}
              onClick={() => setTab('import')}
              className="inline-flex items-center gap-1.5 rounded-[5px] px-3 py-1 text-xs font-medium transition-colors"
              style={{
                backgroundColor: tab === 'import' ? 'var(--bg-surface-hover)' : 'transparent',
                color: tab === 'import' ? 'var(--text-primary)' : 'var(--text-muted)',
              }}
            >
              <Upload className="h-3.5 w-3.5" />
              <span>Import File</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'export'}
              onClick={() => setTab('export')}
              className="inline-flex items-center gap-1.5 rounded-[5px] px-3 py-1 text-xs font-medium transition-colors"
              style={{
                backgroundColor: tab === 'export' ? 'var(--bg-surface-hover)' : 'transparent',
                color: tab === 'export' ? 'var(--text-primary)' : 'var(--text-muted)',
              }}
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export Roadmap</span>
            </button>
          </div>

          {tab === 'import' && (
            <button
              type="button"
              onClick={() => {
                downloadCsvTemplate();
                pushToast({ message: 'Downloaded CSV template', type: 'info' });
              }}
              className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
              style={{ border: '1px solid var(--border-hairline)' }}
            >
              <FileSpreadsheet className="h-3 w-3" />
              <span>Download CSV Template</span>
            </button>
          )}
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-5">
          {tab === 'import' ? (
            <div className="space-y-4">
              {/* Drag & Drop Zone */}
              <div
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
                  if (dropped) void processSelectedFile(dropped);
                }}
                onClick={() => fileInputRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
                className="flex cursor-pointer flex-col items-center justify-center rounded-lg px-5 py-7 text-center transition-colors"
                style={{
                  backgroundColor: isDragging
                    ? 'var(--bg-surface-hover)'
                    : 'var(--bg-input)',
                  border: isDragging
                    ? '1.5px dashed var(--text-primary)'
                    : '1.5px dashed var(--border-subtle)',
                }}
              >
                <Upload className="h-5 w-5 text-[var(--text-secondary)]" />
                <p className="mt-2.5 text-xs font-medium text-[var(--text-primary)]">
                  {isParsing
                    ? 'Parsing file...'
                    : selectedFileName
                      ? `Selected: ${selectedFileName}`
                      : 'Drop a file here, or click to browse'}
                </p>
                <p className="font-mono-num mt-1 text-[11px] text-[var(--text-muted)]">
                  Supports .json · .md · .markdown · .csv · .xlsx
                </p>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json,.md,.markdown,.csv,.xlsx"
                  className="hidden"
                  onChange={(e) => {
                    const picked = e.target.files?.[0];
                    if (picked) void processSelectedFile(picked);
                    e.target.value = '';
                  }}
                />
              </div>

              {/* Format Hints */}
              {!previewRoadmap && !parseError && (
                <div
                  className="grid grid-cols-1 gap-3 rounded-lg p-3.5 text-[11px] sm:grid-cols-2"
                  style={{
                    backgroundColor: 'var(--bg-input)',
                    border: '1px solid var(--border-hairline)',
                  }}
                >
                  <div>
                    <p className="font-semibold text-[var(--text-primary)]">
                      CSV / XLSX Columns
                    </p>
                    <p className="font-mono-num mt-1 leading-relaxed text-[var(--text-muted)]">
                      phase, title, description, difficulty, duration, priority, status, resource
                    </p>
                  </div>
                  <div>
                    <p className="font-semibold text-[var(--text-primary)]">
                      Markdown Checklist
                    </p>
                    <pre className="font-mono-num mt-1 overflow-x-auto leading-relaxed text-[var(--text-muted)]">
                      {`# Title\n## Phase 1\n- [ ] Task (30m) [high]\n  - [ ] Subtask`}
                    </pre>
                  </div>
                </div>
              )}

              {/* Validation Error */}
              {parseError && (
                <div
                  className="flex items-start gap-2.5 rounded-lg p-3.5 text-xs"
                  style={{
                    backgroundColor: 'var(--bg-input)',
                    border: '1px solid var(--accent-rose)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-rose)]" />
                  <div className="min-w-0 flex-1 space-y-1">
                    <p className="font-semibold">Unable to import file</p>
                    <p className="break-words text-[var(--text-secondary)]">{parseError}</p>
                  </div>
                </div>
              )}

              {/* Validated Preview */}
              {previewRoadmap && (
                <div
                  className="space-y-3 rounded-lg p-4"
                  style={{
                    backgroundColor: 'var(--bg-input)',
                    border: '1px solid var(--border-hairline)',
                  }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono-num inline-flex items-center gap-1.5 text-[11px] font-medium text-[var(--accent-emerald)]">
                      <Check className="h-3.5 w-3.5" />
                      Validated · {previewPhaseCount} phase{previewPhaseCount === 1 ? '' : 's'} ·{' '}
                      {previewRoadmap.tasks.length} step
                      {previewRoadmap.tasks.length === 1 ? '' : 's'}
                    </span>

                    <button
                      type="button"
                      onClick={resetImportPreview}
                      className="text-[11px] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    >
                      Clear
                    </button>
                  </div>

                  <div>
                    <label
                      htmlFor="import-roadmap-title"
                      className="block text-[11px] font-medium text-[var(--text-muted)]"
                    >
                      Roadmap Title
                    </label>
                    <input
                      id="import-roadmap-title"
                      type="text"
                      value={editableTitle}
                      onChange={(e) => setEditableTitle(e.target.value)}
                      dir="auto"
                      className="mt-1 w-full rounded-md px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] outline-none"
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        border: '1px solid var(--border-hairline)',
                      }}
                    />
                  </div>

                  {warnings.length > 0 && (
                    <div
                      className="space-y-1 rounded-md p-2.5 text-[11px]"
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        border: '1px solid var(--border-subtle)',
                      }}
                    >
                      <p className="flex items-center gap-1.5 font-medium text-[var(--accent-amber)]">
                        <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                        <span>Notes ({warnings.length})</span>
                      </p>
                      <ul className="list-disc space-y-0.5 pl-4 text-[var(--text-secondary)]">
                        {warnings.slice(0, 4).map((w, idx) => (
                          <li key={idx}>{w}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Sample Tasks */}
                  <div className="space-y-1.5">
                    <p className="text-[11px] font-medium text-[var(--text-muted)]">
                      Preview Tasks
                    </p>
                    <div className="max-h-44 space-y-1 overflow-y-auto pr-1">
                      {previewRoadmap.tasks.slice(0, 8).map((task) => (
                        <div
                          key={task.id}
                          className="flex items-center justify-between gap-2 rounded px-2.5 py-1.5 text-xs"
                          style={{
                            backgroundColor: 'var(--bg-surface)',
                            border: '1px solid var(--border-hairline)',
                          }}
                        >
                          <div className="min-w-0 flex-1">
                            <p
                              dir="auto"
                              className={`truncate font-medium ${
                                task.completed
                                  ? 'text-[var(--text-muted)] line-through'
                                  : 'text-[var(--text-primary)]'
                              }`}
                            >
                              {task.title}
                            </p>
                            <p className="truncate text-[10px] text-[var(--text-muted)]" dir="auto">
                              {task.phase}
                              {task.subtasks && task.subtasks.length > 0
                                ? ` · ${task.subtasks.length} subtasks`
                                : ''}
                            </p>
                          </div>
                          <span className="font-mono-num shrink-0 text-[10px] text-[var(--text-muted)]">
                            {task.difficulty} · {task.estimatedMinutes}m
                          </span>
                        </div>
                      ))}
                      {previewRoadmap.tasks.length > 8 && (
                        <p className="font-mono-num px-1 pt-1 text-[11px] text-[var(--text-muted)]">
                          +{previewRoadmap.tasks.length - 8} additional steps...
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* Tab 2: Export Roadmap */
            <div className="space-y-4">
              {!exportTarget ? (
                <p className="py-8 text-center text-xs text-[var(--text-muted)]">
                  Create or import a roadmap first before exporting.
                </p>
              ) : (
                <>
                  <div>
                    <label
                      htmlFor="export-roadmap-select"
                      className="block text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]"
                    >
                      Select Roadmap
                    </label>
                    <select
                      id="export-roadmap-select"
                      value={exportTarget.id}
                      onChange={(e) => setExportCategoryId(e.target.value)}
                      dir="auto"
                      className="mt-1.5 w-full rounded-md px-3 py-2 text-xs font-medium text-[var(--text-primary)] outline-none"
                      style={{
                        backgroundColor: 'var(--bg-input)',
                        border: '1px solid var(--border-hairline)',
                      }}
                    >
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name} ({c.tasks.filter((t) => t.completed).length}/{c.tasks.length})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() => {
                        exportRoadmapToJson(exportTarget);
                        pushToast({
                          message: `Exported "${exportTarget.name}" as JSON`,
                          type: 'success',
                        });
                      }}
                      className="flex items-start gap-3 rounded-lg p-3.5 text-left transition-colors hover:bg-[var(--bg-surface-hover)]"
                      style={{
                        backgroundColor: 'var(--bg-input)',
                        border: '1px solid var(--border-hairline)',
                      }}
                    >
                      <FileJson className="mt-0.5 h-4 w-4 shrink-0 text-[var(--text-primary)]" />
                      <div>
                        <p className="text-xs font-semibold text-[var(--text-primary)]">JSON</p>
                        <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                          Full v2 roadmap backup with subtasks, resources, SM-2 &amp; dependencies.
                        </p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        exportRoadmapToMarkdown(exportTarget);
                        pushToast({
                          message: `Exported "${exportTarget.name}" as Markdown`,
                          type: 'success',
                        });
                      }}
                      className="flex items-start gap-3 rounded-lg p-3.5 text-left transition-colors hover:bg-[var(--bg-surface-hover)]"
                      style={{
                        backgroundColor: 'var(--bg-input)',
                        border: '1px solid var(--border-hairline)',
                      }}
                    >
                      <FileCode2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--text-primary)]" />
                      <div>
                        <p className="text-xs font-semibold text-[var(--text-primary)]">
                          Markdown (.md)
                        </p>
                        <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                          Clean checklist ready for Notion, Obsidian, or GitHub READMEs.
                        </p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        exportRoadmapToCsv(exportTarget);
                        pushToast({
                          message: `Exported "${exportTarget.name}" as CSV`,
                          type: 'success',
                        });
                      }}
                      className="flex items-start gap-3 rounded-lg p-3.5 text-left transition-colors hover:bg-[var(--bg-surface-hover)]"
                      style={{
                        backgroundColor: 'var(--bg-input)',
                        border: '1px solid var(--border-hairline)',
                      }}
                    >
                      <FileText className="mt-0.5 h-4 w-4 shrink-0 text-[var(--text-primary)]" />
                      <div>
                        <p className="text-xs font-semibold text-[var(--text-primary)]">
                          CSV (UTF-8 BOM)
                        </p>
                        <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                          Spreadsheet-friendly format for Excel &amp; Google Sheets with Unicode support.
                        </p>
                      </div>
                    </button>

                    <button
                      type="button"
                      disabled={isExportingPdf}
                      onClick={() => void handleExportPdf(exportTarget)}
                      className="flex items-start gap-3 rounded-lg p-3.5 text-left transition-colors hover:bg-[var(--bg-surface-hover)] disabled:opacity-50"
                      style={{
                        backgroundColor: 'var(--bg-input)',
                        border: '1px solid var(--border-hairline)',
                      }}
                    >
                      <Printer className="mt-0.5 h-4 w-4 shrink-0 text-[var(--text-primary)]" />
                      <div>
                        <p className="text-xs font-semibold text-[var(--text-primary)]">
                          {isExportingPdf ? 'Generating PDF...' : 'PDF Study Sheet'}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                          Monochrome printable summary grouped by phase with progress &amp; timings.
                        </p>
                      </div>
                    </button>
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        {tab === 'import' && (
          <div
            className="flex items-center justify-end gap-2 px-5 py-3"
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
            <button
              type="button"
              disabled={!previewRoadmap}
              onClick={handleCommitImport}
              className="btn-primary inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-semibold disabled:opacity-40"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>Import Roadmap</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
