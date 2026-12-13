'use client';

import { Award, CalendarClock, CheckCircle2, Flame } from 'lucide-react';
import { useMemo } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ActivityHeatmap } from '@/components/ActivityHeatmap';
import { groupTasksByPhase } from '@/lib/roadmapLayout';
import {
  addDaysISO,
  calculateStreak,
  calculateXpAndLevel,
  estimateCompletionDate,
} from '@/lib/utils';
import { useStepifyStore } from '@/store/useStepifyStore';
import type { RoadmapCategory } from '@/types/stepify';

interface AnalyticsDashboardProps {
  category: RoadmapCategory;
}

const PIE_COLORS: Record<string, string> = {
  Easy: '#10B981',
  Medium: '#A1A1AA',
  Hard: '#F59E0B',
};

export function AnalyticsDashboard({ category }: AnalyticsDashboardProps) {
  const categories = useStepifyStore((s) => s.categories);
  const activityLog = useStepifyStore((s) => s.activityLog);

  const allTasks = useMemo(
    () => categories.flatMap((c) => c.tasks),
    [categories]
  );

  const total = category.tasks.length;
  const completed = category.tasks.filter((t) => t.completed).length;
  const remaining = total - completed;
  const completionPct = total > 0 ? Math.round((completed / total) * 100) : 0;

  const streak = useMemo(() => calculateStreak(activityLog), [activityLog]);
  const xpInfo = useMemo(
    () => calculateXpAndLevel(allTasks, streak),
    [allTasks, streak]
  );
  const etaText = useMemo(
    () => estimateCompletionDate(remaining, activityLog),
    [remaining, activityLog]
  );

  const trendData = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const rows = [];
    for (let i = 13; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const iso = addDaysISO(today, -i);
      rows.push({
        day: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        completed: activityLog[iso] || 0,
      });
    }
    return rows;
  }, [activityLog]);

  const phaseData = useMemo(() => {
    const buckets = groupTasksByPhase(category.tasks);
    return buckets.map((b) => {
      const done = b.tasks.filter((t) => t.completed).length;
      return {
        phase: b.phaseName.length > 18 ? `${b.phaseName.slice(0, 17)}…` : b.phaseName,
        Completed: done,
        Remaining: b.tasks.length - done,
      };
    });
  }, [category.tasks]);

  const difficultyData = useMemo(() => {
    const counts = { easy: 0, medium: 0, hard: 0 };
    for (const t of category.tasks) {
      counts[t.difficulty] += 1;
    }
    return [
      { name: 'Easy', value: counts.easy },
      { name: 'Medium', value: counts.medium },
      { name: 'Hard', value: counts.hard },
    ].filter((d) => d.value > 0);
  }, [category.tasks]);

  const tooltipStyle = {
    backgroundColor: 'var(--bg-surface)',
    border: '1px solid var(--border-subtle)',
    borderRadius: '8px',
    fontSize: '12px',
    color: 'var(--text-primary)',
  };

  return (
    <div className="space-y-4">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div
          className="rounded-lg p-4"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-hairline)',
          }}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[var(--text-muted)]">
              Completion
            </span>
            <CheckCircle2 className="h-3.5 w-3.5 text-[var(--accent-emerald)]" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono-num text-2xl font-semibold text-[var(--text-primary)]">
              {completionPct}%
            </span>
            <span className="font-mono-num text-xs text-[var(--text-muted)]">
              {completed}/{total}
            </span>
          </div>
          <div className="mt-3 h-[2px] w-full overflow-hidden bg-[var(--border-hairline)]">
            <div
              className="h-full"
              style={{
                width: `${completionPct}%`,
                backgroundColor: 'var(--accent-emerald)',
              }}
            />
          </div>
        </div>

        <div
          className="rounded-lg p-4"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-hairline)',
          }}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[var(--text-muted)]">
              Daily Streak
            </span>
            <Flame className="h-3.5 w-3.5 text-amber-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono-num text-2xl font-semibold text-[var(--text-primary)]">
              {streak}
            </span>
            <span className="text-xs text-[var(--text-muted)]">
              {streak === 1 ? 'day active' : 'days active'}
            </span>
          </div>
          <p className="mt-2.5 text-[11px] text-[var(--text-muted)]">
            Complete 1 task daily to extend streak
          </p>
        </div>

        <div
          className="rounded-lg p-4"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-hairline)',
          }}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[var(--text-muted)]">
              Level &amp; XP
            </span>
            <Award className="h-3.5 w-3.5 text-[var(--text-secondary)]" />
          </div>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="text-base font-semibold text-[var(--text-primary)]">
              Lv.{xpInfo.level} {xpInfo.title}
            </span>
            <span className="font-mono-num text-xs text-[var(--text-secondary)]">
              {xpInfo.xp} XP
            </span>
          </div>
          <div className="mt-3 h-[2px] w-full overflow-hidden bg-[var(--border-hairline)]">
            <div
              className="h-full"
              style={{
                width: `${xpInfo.progressPercent}%`,
                backgroundColor: 'var(--text-primary)',
              }}
            />
          </div>
        </div>

        <div
          className="rounded-lg p-4"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-hairline)',
          }}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[var(--text-muted)]">
              Est. Completion
            </span>
            <CalendarClock className="h-3.5 w-3.5 text-[var(--text-secondary)]" />
          </div>
          <div className="mt-2">
            <span className="font-mono-num text-xl font-semibold text-[var(--text-primary)]">
              {etaText}
            </span>
          </div>
          <p className="mt-2.5 text-[11px] text-[var(--text-muted)]">
            14-day pace · {remaining} remaining
          </p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div
          className="rounded-lg p-4"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-hairline)',
          }}
        >
          <h3 className="mb-3 text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
            14-Day Completion Trend
          </h3>
          <div className="h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                <defs>
                  <linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-hairline)" />
                <XAxis
                  dataKey="day"
                  tick={{ fill: '#6E6E73', fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: '#6E6E73', fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip contentStyle={tooltipStyle} />
                <Area
                  type="monotone"
                  dataKey="completed"
                  stroke="#10B981"
                  strokeWidth={1.75}
                  fill="url(#trendFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div
          className="rounded-lg p-4"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-hairline)',
          }}
        >
          <h3 className="mb-3 text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
            Phase Progress Breakdown
          </h3>
          {phaseData.length === 0 ? (
            <div className="flex h-[220px] items-center justify-center text-xs text-[var(--text-muted)]">
              Add tasks to see phase distribution
            </div>
          ) : (
            <div className="h-[220px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={phaseData} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-hairline)" />
                  <XAxis
                    dataKey="phase"
                    tick={{ fill: '#6E6E73', fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: '#6E6E73', fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar dataKey="Completed" stackId="a" fill="#10B981" radius={[0, 0, 3, 3]} />
                  <Bar dataKey="Remaining" stackId="a" fill="#333333" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div
          className="rounded-lg p-4"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-hairline)',
          }}
        >
          <h3 className="mb-3 text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
            Difficulty Distribution
          </h3>
          {difficultyData.length === 0 ? (
            <div className="flex h-[220px] items-center justify-center text-xs text-[var(--text-muted)]">
              No tasks in active roadmap
            </div>
          ) : (
            <div className="flex h-[220px] items-center justify-between gap-4">
              <div className="h-full flex-1">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={difficultyData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={52}
                      outerRadius={76}
                      paddingAngle={3}
                    >
                      {difficultyData.map((entry) => (
                        <Cell
                          key={entry.name}
                          fill={PIE_COLORS[entry.name] || '#71717A'}
                        />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={tooltipStyle} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-2 pr-4">
                {difficultyData.map((d) => (
                  <div key={d.name} className="flex items-center gap-2 text-xs">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: PIE_COLORS[d.name] || '#71717A' }}
                    />
                    <span className="text-[var(--text-secondary)]">{d.name}</span>
                    <span className="font-mono-num font-medium text-[var(--text-primary)]">
                      {d.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div
          className="rounded-lg p-4"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-hairline)',
          }}
        >
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
              Activity Heatmap
            </h3>
            <span className="font-mono-num text-xs text-[var(--text-muted)]">
              {Object.values(activityLog).reduce((a, b) => a + b, 0)} completions
            </span>
          </div>
          <ActivityHeatmap activityLog={activityLog} />
        </div>
      </div>
    </div>
  );
}
