'use client';

import {
  BarChart3,
  CheckCircle2,
  Compass,
  Folder,
  GitBranch,
  ListTodo,
  Palette,
  Plus,
  Search,
  Sparkles,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useStepifyStore } from '@/store/useStepifyStore';
import type { ThemeMode } from '@/types/stepify';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenAiImport: () => void;
  onOpenTemplates: () => void;
  onOpenNewCategory: () => void;
}

interface CommandItem {
  id: string;
  group: 'Actions' | 'Themes' | 'Roadmaps' | 'Tasks';
  title: string;
  meta: string;
  dotColor?: string;
  icon: React.ReactNode;
  run: () => void;
}

export function CommandPalette({
  isOpen,
  onClose,
  onOpenAiImport,
  onOpenTemplates,
  onOpenNewCategory,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [selectedIdx, setSelectedIdx] = useState(0);

  const categories = useStepifyStore((s) => s.categories);
  const setViewMode = useStepifyStore((s) => s.setViewMode);
  const setActiveCategory = useStepifyStore((s) => s.setActiveCategory);
  const setSelectedNodeId = useStepifyStore((s) => s.setSelectedNodeId);
  const setTheme = useStepifyStore((s) => s.setTheme);

  const allItems = useMemo<CommandItem[]>(() => {
    const actions: CommandItem[] = [
      {
        id: 'act_view_roadmap',
        group: 'Actions',
        title: 'Switch to Roadmap View',
        meta: 'View',
        icon: <GitBranch className="h-3.5 w-3.5 text-[var(--text-muted)]" />,
        run: () => setViewMode('roadmap'),
      },
      {
        id: 'act_view_list',
        group: 'Actions',
        title: 'Switch to List View',
        meta: 'View',
        icon: <ListTodo className="h-3.5 w-3.5 text-[var(--text-muted)]" />,
        run: () => setViewMode('list'),
      },
      {
        id: 'act_view_analytics',
        group: 'Actions',
        title: 'Switch to Analytics View',
        meta: 'View',
        icon: <BarChart3 className="h-3.5 w-3.5 text-[var(--text-muted)]" />,
        run: () => setViewMode('analytics'),
      },
      {
        id: 'act_ai_import',
        group: 'Actions',
        title: 'Import Study Plan from AI',
        meta: 'Modal',
        icon: <Sparkles className="h-3.5 w-3.5 text-[var(--text-muted)]" />,
        run: onOpenAiImport,
      },
      {
        id: 'act_templates',
        group: 'Actions',
        title: 'Explore Starter Roadmaps',
        meta: 'Templates',
        icon: <Compass className="h-3.5 w-3.5 text-[var(--text-muted)]" />,
        run: onOpenTemplates,
      },
      {
        id: 'act_new_cat',
        group: 'Actions',
        title: 'Create New Roadmap',
        meta: 'Roadmap',
        icon: <Plus className="h-3.5 w-3.5 text-[var(--text-muted)]" />,
        run: onOpenNewCategory,
      },
    ];

    const themes: CommandItem[] = (
      [
        { id: 'obsidian', label: 'Obsidian' },
        { id: 'paper-light', label: 'Paper Light' },
        { id: 'graphite', label: 'Graphite' },
      ] as Array<{ id: ThemeMode; label: string }>
    ).map((t) => ({
      id: `theme_${t.id}`,
      group: 'Themes',
      title: `Theme: ${t.label}`,
      meta: 'Appearance',
      icon: <Palette className="h-3.5 w-3.5 text-[var(--text-muted)]" />,
      run: () => setTheme(t.id),
    }));

    const roadmaps: CommandItem[] = categories.map((cat) => {
      const done = cat.tasks.filter((t) => t.completed).length;
      return {
        id: `cat_${cat.id}`,
        group: 'Roadmaps',
        title: cat.name,
        meta: `${done}/${cat.tasks.length}`,
        dotColor: cat.color,
        icon: <Folder className="h-3.5 w-3.5" />,
        run: () => setActiveCategory(cat.id),
      };
    });

    const tasks: CommandItem[] = categories.flatMap((cat) =>
      cat.tasks.map((task) => ({
        id: `task_${task.id}`,
        group: 'Tasks' as const,
        title: task.title,
        meta: `${cat.name}${task.completed ? ' · Done' : ''}`,
        icon: (
          <CheckCircle2
            className="h-3.5 w-3.5"
            style={{
              color: task.completed ? 'var(--accent-emerald)' : 'var(--text-muted)',
            }}
          />
        ),
        run: () => {
          setActiveCategory(cat.id);
          setSelectedNodeId(task.id);
        },
      }))
    );

    return [...actions, ...themes, ...roadmaps, ...tasks];
  }, [
    categories,
    setViewMode,
    setActiveCategory,
    setSelectedNodeId,
    setTheme,
    onOpenAiImport,
    onOpenTemplates,
    onOpenNewCategory,
  ]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return allItems
        .filter((i) => i.group !== 'Tasks')
        .concat(allItems.filter((i) => i.group === 'Tasks').slice(0, 6));
    }
    return allItems
      .filter((item) => `${item.title} ${item.meta} ${item.group}`.toLowerCase().includes(q))
      .slice(0, 20);
  }, [allItems, query]);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIdx(0);
    }
  }, [isOpen]);

  useEffect(() => {
    if (selectedIdx >= filtered.length) {
      setSelectedIdx(Math.max(0, filtered.length - 1));
    }
  }, [filtered.length, selectedIdx]);

  if (!isOpen) return null;

  let lastGroup = '';

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[12vh] backdrop-blur-sm"
      style={{ backgroundColor: 'var(--bg-overlay)' }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Command Palette"
    >
      <div
        className="w-full max-w-[540px] overflow-hidden rounded-lg shadow-2xl"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
        }}
      >
        <div
          className="flex items-center gap-2.5 px-3.5 py-2.5"
          style={{ borderBottom: '1px solid var(--border-hairline)' }}
        >
          <Search className="h-4 w-4 shrink-0 text-[var(--text-muted)]" />
          <input
            type="text"
            dir="auto"
            autoFocus
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIdx(0);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                e.preventDefault();
                onClose();
              } else if (e.key === 'ArrowDown' && filtered.length > 0) {
                e.preventDefault();
                setSelectedIdx((i) => (i + 1) % filtered.length);
              } else if (e.key === 'ArrowUp' && filtered.length > 0) {
                e.preventDefault();
                setSelectedIdx((i) => (i - 1 + filtered.length) % filtered.length);
              } else if (e.key === 'Enter' && filtered[selectedIdx]) {
                e.preventDefault();
                const chosen = filtered[selectedIdx];
                onClose();
                chosen.run();
              }
            }}
            placeholder="Type a command, roadmap, theme, or task..."
            className="flex-1 bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
          />
          <kbd className="font-mono-num text-[10px] text-[var(--text-muted)]">ESC</kbd>
        </div>

        <div className="max-h-[320px] overflow-y-auto p-1.5">
          {filtered.length === 0 ? (
            <div className="py-8 text-center text-xs text-[var(--text-muted)]">
              No matching commands, roadmaps, or tasks.
            </div>
          ) : (
            filtered.map((item, idx) => {
              const showGroup = item.group !== lastGroup;
              lastGroup = item.group;
              const isSelected = idx === selectedIdx;

              return (
                <div key={item.id}>
                  {showGroup && (
                    <div className="px-2.5 pb-1 pt-2 text-[10px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                      {item.group}
                    </div>
                  )}
                  <button
                    type="button"
                    onMouseEnter={() => setSelectedIdx(idx)}
                    onClick={() => {
                      onClose();
                      item.run();
                    }}
                    className="flex w-full items-center justify-between gap-3 rounded-md px-2.5 py-1.5 text-left text-[13px] transition-colors"
                    style={{
                      backgroundColor: isSelected ? 'var(--bg-surface-hover)' : 'transparent',
                      color: isSelected ? 'var(--text-primary)' : 'var(--text-secondary)',
                    }}
                  >
                    <span className="flex min-w-0 flex-1 items-center gap-2.5">
                      {item.dotColor ? (
                        <span
                          className="h-2 w-2 shrink-0 rounded-full"
                          style={{ backgroundColor: item.dotColor }}
                        />
                      ) : (
                        item.icon
                      )}
                      <span className="truncate" dir="auto">
                        {item.title}
                      </span>
                    </span>
                    <span className="font-mono-num shrink-0 text-[11px] text-[var(--text-muted)]">
                      {item.meta}
                    </span>
                  </button>
                </div>
              );
            })
          )}
        </div>

        <div
          className="flex items-center gap-4 px-3.5 py-2 text-[11px] text-[var(--text-muted)]"
          style={{
            borderTop: '1px solid var(--border-hairline)',
            backgroundColor: 'var(--bg-input)',
          }}
        >
          <span>↑↓ Navigate</span>
          <span>↵ Select</span>
          <span>ESC Close</span>
        </div>
      </div>
    </div>
  );
}
