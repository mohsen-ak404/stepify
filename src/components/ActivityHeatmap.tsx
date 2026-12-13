'use client';

import { useMemo, useState } from 'react';
import { getTodayISO } from '@/lib/utils';
import type { ActivityLog } from '@/types/stepify';

interface ActivityHeatmapProps {
  activityLog: ActivityLog;
  compact?: boolean;
}

function getLevel(count: number): 0 | 1 | 2 | 3 | 4 {
  if (count <= 0) return 0;
  if (count === 1) return 1;
  if (count <= 3) return 2;
  if (count <= 5) return 3;
  return 4;
}

const LEVEL_STYLES: Record<0 | 1 | 2 | 3 | 4, string> = {
  0: 'bg-[var(--bg-input)] border-[var(--border-hairline)]',
  1: 'bg-emerald-500/25 border-emerald-500/30',
  2: 'bg-emerald-500/45 border-emerald-500/50',
  3: 'bg-emerald-500/70 border-emerald-400/70',
  4: 'bg-emerald-400 border-emerald-300',
};

export function ActivityHeatmap({ activityLog, compact = false }: ActivityHeatmapProps) {
  const [tooltip, setTooltip] = useState<{ text: string; x: number; y: number } | null>(null);

  const weeks = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayIso = getTodayISO(today);

    const endOfWeek = new Date(today);
    endOfWeek.setDate(today.getDate() + (6 - today.getDay()));

    const startDate = new Date(endOfWeek);
    startDate.setDate(endOfWeek.getDate() - (12 * 7 - 1));

    const result: Array<
      Array<{ iso: string; count: number; level: 0 | 1 | 2 | 3 | 4; isFuture: boolean; label: string }>
    > = [];

    for (let w = 0; w < 12; w++) {
      const col = [];
      for (let d = 0; d < 7; d++) {
        const cellDate = new Date(startDate);
        cellDate.setDate(startDate.getDate() + w * 7 + d);
        const iso = getTodayISO(cellDate);
        const isFuture = iso > todayIso;
        const count = isFuture ? 0 : activityLog[iso] || 0;
        const readable = cellDate.toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        });
        const label =
          count === 0
            ? `${readable} · No tasks completed`
            : count === 1
              ? `${readable} · 1 task completed`
              : `${readable} · ${count} tasks completed`;

        col.push({ iso, count, level: getLevel(count), isFuture, label });
      }
      result.push(col);
    }
    return result;
  }, [activityLog]);

  return (
    <div className="relative">
      <div
        className={`grid grid-cols-12 ${compact ? 'gap-[3px]' : 'gap-1.5'}`}
        role="img"
        aria-label="12-week learning activity heatmap"
      >
        {weeks.map((col, wIdx) => (
          <div key={wIdx} className={`grid grid-rows-7 ${compact ? 'gap-[3px]' : 'gap-1.5'}`}>
            {col.map((cell) => (
              <span
                key={cell.iso}
                onMouseEnter={(e) => {
                  if (cell.isFuture) return;
                  const rect = e.currentTarget.getBoundingClientRect();
                  setTooltip({
                    text: cell.label,
                    x: rect.left + rect.width / 2,
                    y: rect.top - 8,
                  });
                }}
                onMouseLeave={() => setTooltip(null)}
                className={`block aspect-square w-full rounded-[2px] border transition-transform ${
                  LEVEL_STYLES[cell.level]
                } ${cell.isFuture ? 'opacity-20 pointer-events-none' : 'hover:scale-125'}`}
              />
            ))}
          </div>
        ))}
      </div>

      <div className="mt-2.5 flex items-center justify-between text-[11px] text-[var(--text-muted)]">
        <span>Last 12 weeks</span>
        <div className="flex items-center gap-1" aria-hidden="true">
          <span>Less</span>
          {([0, 1, 2, 3, 4] as const).map((lvl) => (
            <span
              key={lvl}
              className={`h-2.5 w-2.5 rounded-[2px] border ${LEVEL_STYLES[lvl]}`}
            />
          ))}
          <span>More</span>
        </div>
      </div>

      {tooltip && (
        <div
          className="pointer-events-none fixed z-[200] -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-md px-2.5 py-1 text-[11px] shadow-xl"
          style={{
            left: Math.max(90, Math.min(window.innerWidth - 90, tooltip.x)),
            top: tooltip.y,
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
            color: 'var(--text-primary)',
          }}
        >
          {tooltip.text}
        </div>
      )}
    </div>
  );
}
