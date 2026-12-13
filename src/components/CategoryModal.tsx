'use client';

import { X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ACCENT_COLORS } from '@/data/templates';
import { useStepifyStore } from '@/store/useStepifyStore';
import type { RoadmapCategory } from '@/types/stepify';

interface CategoryModalProps {
  isOpen: boolean;
  editingCategory: RoadmapCategory | null;
  onClose: () => void;
}

export function CategoryModal({ isOpen, editingCategory, onClose }: CategoryModalProps) {
  const [name, setName] = useState('');
  const [color, setColor] = useState<string>(ACCENT_COLORS[0].hex);

  const createCategory = useStepifyStore((s) => s.createCategory);
  const updateCategory = useStepifyStore((s) => s.updateCategory);
  const pushToast = useStepifyStore((s) => s.pushToast);

  useEffect(() => {
    if (isOpen) {
      setName(editingCategory ? editingCategory.name : '');
      setColor(editingCategory ? editingCategory.color : ACCENT_COLORS[0].hex);
    }
  }, [isOpen, editingCategory]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    if (editingCategory) {
      updateCategory(editingCategory.id, trimmed, color);
      pushToast({ message: 'Roadmap updated', type: 'success' });
    } else {
      createCategory(trimmed, color);
      pushToast({ message: `Created "${trimmed}"`, type: 'success' });
    }
    onClose();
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
      aria-labelledby="category-modal-title"
    >
      <div
        className="w-full max-w-[400px] overflow-hidden rounded-lg shadow-2xl"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
        }}
      >
        <div
          className="flex items-center justify-between px-5 py-3.5"
          style={{ borderBottom: '1px solid var(--border-hairline)' }}
        >
          <h2 id="category-modal-title" className="text-sm font-semibold text-[var(--text-primary)]">
            {editingCategory ? 'Edit Roadmap' : 'New Roadmap'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-[var(--text-muted)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="space-y-4 p-5">
            <div>
              <label htmlFor="cat-name-input" className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                Roadmap Name
              </label>
              <input
                id="cat-name-input"
                type="text"
                dir="auto"
                autoFocus
                required
                maxLength={60}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., System Design, React 19, Python AI"
                className="w-full rounded-md px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-subtle)] focus:outline-none"
                style={{
                  backgroundColor: 'var(--bg-input)',
                  border: '1px solid var(--border-hairline)',
                }}
              />
            </div>

            <div>
              <span className="mb-2 block text-xs font-medium text-[var(--text-secondary)]">
                Marker Color
              </span>
              <div className="flex flex-wrap items-center gap-2.5">
                {ACCENT_COLORS.map((swatch) => {
                  const selected = swatch.hex.toLowerCase() === color.toLowerCase();
                  return (
                    <button
                      key={swatch.id}
                      type="button"
                      onClick={() => setColor(swatch.hex)}
                      className={`h-6 w-6 rounded-full transition-transform hover:scale-110 ${
                        selected ? 'ring-2 ring-[var(--text-primary)] ring-offset-2 ring-offset-[var(--bg-surface)]' : ''
                      }`}
                      style={{ backgroundColor: swatch.hex }}
                      aria-label={swatch.label}
                      title={swatch.label}
                    />
                  );
                })}
              </div>
            </div>
          </div>

          <div
            className="flex items-center justify-end gap-2 px-5 py-3"
            style={{ borderTop: '1px solid var(--border-hairline)' }}
          >
            <button
              type="button"
              onClick={onClose}
              className="rounded-md px-3.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary rounded-md px-3.5 py-1.5 text-xs font-semibold"
            >
              {editingCategory ? 'Save' : 'Create'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
