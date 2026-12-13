'use client';

import {
  Background,
  BackgroundVariant,
  Controls,
  Handle,
  MiniMap,
  Panel,
  Position,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
  type NodeProps,
} from '@xyflow/react';
import {
  Bookmark,
  Check,
  ChevronDown,
  Crosshair,
  ListChecks,
  Lock,
  Map as MapIcon,
  Maximize2,
  Play,
  Sparkles,
} from 'lucide-react';
import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ROADMAP_GRID_WIDTH,
  buildRoadmapGraph,
  type PhaseNodeData,
  type TaskNodeData,
} from '@/lib/roadmapLayout';
import { useStepifyStore } from '@/store/useStepifyStore';
import type { Difficulty, RoadmapCategory } from '@/types/stepify';

interface RoadmapCanvasProps {
  category: RoadmapCategory;
  onOpenAiImport: () => void;
}

const DIFF_LABEL: Record<Difficulty, string> = {
  easy: 'Easy',
  medium: 'Medium',
  hard: 'Hard',
};

const PhaseNode = memo(function PhaseNode({ data }: NodeProps) {
  const phaseData = data as PhaseNodeData;
  const activeCategoryId = useStepifyStore((s) => s.activeCategoryId);
  const togglePhaseCollapse = useStepifyStore((s) => s.togglePhaseCollapse);

  const isDone =
    phaseData.totalCount > 0 && phaseData.completedCount === phaseData.totalCount;
  const pct =
    phaseData.totalCount > 0
      ? Math.round((phaseData.completedCount / phaseData.totalCount) * 100)
      : 0;

  return (
    <div
      className="relative flex items-center justify-between gap-4 rounded-lg px-4 py-2.5"
      style={{
        width: ROADMAP_GRID_WIDTH,
        backgroundColor: 'var(--bg-sidebar)',
        border: '1px solid var(--border-hairline)',
      }}
    >
      <Handle
        id="top"
        type="target"
        position={Position.Top}
        className="!h-1.5 !w-1.5 !border-none !bg-[var(--border-subtle)]"
      />

      <div className="flex min-w-0 items-center gap-2.5">
        <span
          className="h-2 w-2 shrink-0 rounded-full"
          style={{ backgroundColor: phaseData.accentColor }}
        />
        <span
          className="truncate text-[13px] font-semibold tracking-tight text-[var(--text-primary)]"
          dir="auto"
        >
          {phaseData.label}
        </span>
      </div>

      <div className="flex shrink-0 items-center gap-3">
        <div className="hidden h-[2px] w-24 overflow-hidden bg-[var(--border-hairline)] sm:block">
          <div
            className="h-full transition-all duration-300"
            style={{
              width: `${pct}%`,
              backgroundColor: isDone ? 'var(--accent-emerald)' : 'var(--text-primary)',
            }}
          />
        </div>

        <span
          className="font-mono-num text-[11px] font-medium"
          style={{
            color: isDone ? 'var(--accent-emerald)' : 'var(--text-muted)',
          }}
        >
          {phaseData.completedCount}/{phaseData.totalCount}
        </span>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            if (activeCategoryId) {
              togglePhaseCollapse(activeCategoryId, phaseData.phaseKey);
            }
          }}
          className="rounded p-1 text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
          title={phaseData.isCollapsed ? 'Expand phase' : 'Collapse phase'}
          aria-label={phaseData.isCollapsed ? 'Expand phase' : 'Collapse phase'}
        >
          <ChevronDown
            className={`h-3.5 w-3.5 transition-transform ${
              phaseData.isCollapsed ? '-rotate-90' : ''
            }`}
          />
        </button>
      </div>

      <Handle
        id="bottom"
        type="source"
        position={Position.Bottom}
        style={{ left: 145 }}
        className="!h-1.5 !w-1.5 !border-none !bg-[var(--border-subtle)]"
      />
    </div>
  );
});

const TaskNode = memo(function TaskNode({ data }: NodeProps) {
  const nodeData = data as TaskNodeData;
  const { task, stepNumber, isUpNext, isLocked: layoutLocked } = nodeData;

  const activeCategoryId = useStepifyStore((s) => s.activeCategoryId);
  const selectedNodeId = useStepifyStore((s) => s.selectedNodeId);
  const toggleTask = useStepifyStore((s) => s.toggleTask);
  const setSelectedNodeId = useStepifyStore((s) => s.setSelectedNodeId);
  const startFocusForTask = useStepifyStore((s) => s.startFocusForTask);
  const isTaskLocked = useStepifyStore((s) => s.isTaskLocked);
  const pushToast = useStepifyStore((s) => s.pushToast);

  const isSelected = selectedNodeId === task.id;
  const isLocked = activeCategoryId ? isTaskLocked(activeCategoryId, task.id) : layoutLocked;
  const effectiveStatus = task.status || (task.completed ? 'completed' : 'pending');
  const subtasks = task.subtasks || [];
  const subtasksDone = subtasks.filter((s) => s.completed).length;
  const resourcesCount = task.resources?.length || 0;

  return (
    <div
      onClick={() => setSelectedNodeId(task.id)}
      className={`group relative w-[290px] cursor-pointer rounded-lg p-3.5 transition-colors hover:bg-[var(--bg-surface-hover)] ${
        isLocked && !task.completed ? 'opacity-70' : ''
      }`}
      style={{
        backgroundColor: task.completed ? 'var(--bg-sidebar)' : 'var(--bg-surface)',
        border: isUpNext && !isLocked
          ? '1.5px solid var(--text-primary)'
          : isSelected
            ? '1.5px solid var(--border-subtle)'
            : isLocked && !task.completed
              ? '1px dashed var(--border-subtle)'
              : '1px solid var(--border-hairline)',
      }}
    >
      {/* Top & Bottom Handles */}
      <Handle
        id="top"
        type="target"
        position={Position.Top}
        className="!h-1.5 !w-1.5 !border-none !bg-[var(--border-subtle)]"
      />
      <Handle
        id="bottom"
        type="source"
        position={Position.Bottom}
        className="!h-1.5 !w-1.5 !border-none !bg-[var(--border-subtle)]"
      />

      {/* Left & Right Directional Snake Handles */}
      <Handle
        id="left-target"
        type="target"
        position={Position.Left}
        className="!h-1.5 !w-1.5 !border-none !bg-[var(--border-subtle)]"
      />
      <Handle
        id="left-source"
        type="source"
        position={Position.Left}
        className="!h-1.5 !w-1.5 !border-none !bg-[var(--border-subtle)]"
      />
      <Handle
        id="right-target"
        type="target"
        position={Position.Right}
        className="!h-1.5 !w-1.5 !border-none !bg-[var(--border-subtle)]"
      />
      <Handle
        id="right-source"
        type="source"
        position={Position.Right}
        className="!h-1.5 !w-1.5 !border-none !bg-[var(--border-subtle)]"
      />

      <div className="flex items-start gap-2.5">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            if (!activeCategoryId) return;
            if (isLocked && !task.completed) {
              pushToast({ message: 'Complete prerequisites first', type: 'info' });
              setSelectedNodeId(task.id);
              return;
            }
            toggleTask(activeCategoryId, task.id);
          }}
          className="mt-0.5 grid h-4.5 w-4.5 shrink-0 place-items-center rounded-[5px] transition-colors"
          style={{
            backgroundColor: task.completed ? 'var(--accent-emerald)' : 'transparent',
            border: task.completed
              ? '1px solid var(--accent-emerald)'
              : '1px solid var(--border-subtle)',
            color: task.completed ? '#0A0A0A' : 'var(--text-muted)',
          }}
          aria-label={
            isLocked && !task.completed
              ? 'Task locked by prerequisites'
              : task.completed
                ? 'Mark incomplete'
                : 'Mark complete'
          }
        >
          {task.completed ? (
            <Check className="h-3 w-3 stroke-[3]" />
          ) : isLocked ? (
            <Lock className="h-2.5 w-2.5" />
          ) : (
            <span className="font-mono-num text-[9px] font-medium">{stepNumber}</span>
          )}
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <p
              dir="auto"
              className={`line-clamp-2 text-[13px] font-medium leading-snug ${
                task.completed
                  ? 'text-[var(--text-muted)] line-through'
                  : 'text-[var(--text-primary)]'
              }`}
            >
              {task.title}
            </p>
            {!task.completed && effectiveStatus === 'needs_review' ? (
              <span
                className="font-mono-num shrink-0 text-[10px] font-semibold uppercase tracking-wider"
                style={{ color: 'var(--accent-amber)' }}
              >
                REVIEW
              </span>
            ) : !task.completed && effectiveStatus === 'in_progress' ? (
              <span className="font-mono-num shrink-0 text-[10px] font-medium uppercase tracking-wider text-[var(--text-secondary)]">
                ACTIVE
              </span>
            ) : isUpNext && !isLocked ? (
              <span className="font-mono-num shrink-0 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-primary)]">
                NEXT
              </span>
            ) : null}
          </div>

          <div className="mt-2.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="font-mono-num text-xs text-[var(--text-muted)]">
                {DIFF_LABEL[task.difficulty]} · {task.estimatedMinutes}m
              </span>

              {subtasks.length > 0 && (
                <span
                  className="font-mono-num inline-flex items-center gap-1 text-[11px] text-[var(--text-muted)]"
                  title={`${subtasksDone} of ${subtasks.length} subtasks done`}
                >
                  <ListChecks className="h-3 w-3" />
                  {subtasksDone}/{subtasks.length}
                </span>
              )}

              {resourcesCount > 0 && (
                <span
                  className="font-mono-num inline-flex items-center gap-1 text-[11px] text-[var(--text-muted)]"
                  title={`${resourcesCount} resource(s)`}
                >
                  <Bookmark className="h-3 w-3" />
                  {resourcesCount}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (activeCategoryId) startFocusForTask(activeCategoryId, task.id);
              }}
              className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-medium text-[var(--text-secondary)] opacity-0 transition-opacity hover:bg-[var(--bg-input)] hover:text-[var(--text-primary)] group-hover:opacity-100 focus-visible:opacity-100"
              title="Start 25m Focus session"
            >
              <Play className="h-2.5 w-2.5" />
              <span>Focus</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
});

const nodeTypes = {
  phaseNode: PhaseNode,
  taskNode: TaskNode,
};

function RoadmapFlowInner({ category, onOpenAiImport }: RoadmapCanvasProps) {
  const { fitView, setCenter } = useReactFlow();
  const containerRef = useRef<HTMLDivElement>(null);
  const lastFocusedCategoryRef = useRef<string | null>(null);

  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all');
  const [showMinimap, setShowMinimap] = useState(true);

  const visibleTasks = useMemo(() => {
    return category.tasks.filter((t) => {
      if (filter === 'active') return !t.completed;
      if (filter === 'completed') return t.completed;
      return true;
    });
  }, [category.tasks, filter]);

  const { nodes, edges, phaseAnchors, upNextPosition } = useMemo(
    () =>
      buildRoadmapGraph(
        category.tasks,
        visibleTasks,
        category.color,
        category.collapsedPhases || []
      ),
    [category.tasks, visibleTasks, category.color, category.collapsedPhases]
  );

  const getComfortableZoom = useCallback(() => {
    const w = containerRef.current?.clientWidth || 1000;
    return Math.min(0.95, Math.max(0.62, (w - 80) / ROADMAP_GRID_WIDTH));
  }, []);

  const focusOnUpNext = useCallback(
    (duration = 300) => {
      if (upNextPosition) {
        const zoom = getComfortableZoom();
        setCenter(ROADMAP_GRID_WIDTH / 2, upNextPosition.y + 60, {
          zoom,
          duration,
        });
      } else {
        fitView({ padding: 0.16, duration });
      }
    },
    [upNextPosition, getComfortableZoom, setCenter, fitView]
  );

  useEffect(() => {
    if (nodes.length === 0) return;
    if (lastFocusedCategoryRef.current !== category.id) {
      lastFocusedCategoryRef.current = category.id;
      const timer = setTimeout(() => focusOnUpNext(260), 80);
      return () => clearTimeout(timer);
    }
  }, [category.id, nodes.length, focusOnUpNext]);

  if (category.tasks.length === 0) {
    return (
      <div
        className="flex h-full w-full flex-col items-center justify-center gap-3 p-6 text-center"
        style={{ backgroundColor: 'var(--bg-canvas)' }}
      >
        <Sparkles className="h-6 w-6 text-[var(--text-muted)]" />
        <p className="text-sm font-medium text-[var(--text-primary)]">
          This roadmap is empty
        </p>
        <p className="max-w-sm text-xs text-[var(--text-muted)]">
          Paste an AI-generated study plan to generate phase milestones and connected learning nodes.
        </p>
        <button
          type="button"
          onClick={onOpenAiImport}
          className="btn-primary mt-1 rounded-md px-3.5 py-1.5 text-xs font-semibold"
        >
          Import from AI
        </button>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="relative h-full w-full overflow-hidden"
      style={{ backgroundColor: 'var(--bg-canvas)' }}
    >
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        panOnScroll
        zoomOnScroll={false}
        zoomOnPinch
        minZoom={0.35}
        maxZoom={1.5}
        proOptions={{ hideAttribution: true }}
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={22}
          size={1}
          color="var(--dot-grid)"
        />
        <Controls showInteractive={false} />

        {showMinimap && (
          <MiniMap
            pannable
            zoomable
            bgColor="var(--bg-sidebar)"
            maskColor="var(--minimap-mask)"
            maskStrokeColor="var(--border-subtle)"
            maskStrokeWidth={1}
            style={{
              backgroundColor: 'var(--bg-sidebar)',
              border: '1px solid var(--border-hairline)',
              borderRadius: '8px',
              width: 160,
              height: 110,
            }}
            nodeColor={(node) => {
              if (node.type === 'phaseNode') return 'var(--border-subtle)';
              const d = node.data as TaskNodeData;
              if (d?.task?.completed) return 'var(--accent-emerald)';
              if (d?.isUpNext) return 'var(--text-primary)';
              return 'var(--minimap-node-idle)';
            }}
          />
        )}

        {/* Phase Quick-Jump Bar */}
        {phaseAnchors.length > 1 && (
          <Panel
            position="top-left"
            className="flex max-w-[calc(100vw-3rem)] items-center gap-0.5 overflow-x-auto rounded-lg p-1 sm:max-w-[520px]"
            style={{
              backgroundColor: 'var(--bg-sidebar)',
              border: '1px solid var(--border-hairline)',
            }}
          >
            {phaseAnchors.map((anchor, idx) => {
              const isDone =
                anchor.totalCount > 0 && anchor.completedCount === anchor.totalCount;
              return (
                <button
                  key={anchor.nodeId}
                  type="button"
                  onClick={() => {
                    const zoom = getComfortableZoom();
                    setCenter(ROADMAP_GRID_WIDTH / 2, anchor.y + 130, {
                      zoom,
                      duration: 340,
                    });
                  }}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-md px-2 py-1 text-[11px] font-medium transition-colors hover:bg-[var(--bg-surface-hover)]"
                  style={{
                    color: isDone ? 'var(--accent-emerald)' : 'var(--text-secondary)',
                  }}
                  title={`Jump to ${anchor.phaseName}`}
                >
                  <span className="font-mono-num text-[10px] text-[var(--text-muted)]">
                    P{idx + 1}
                  </span>
                  <span className="max-w-[100px] truncate" dir="auto">
                    {anchor.phaseName.replace(/^Phase\s+\d+\s*:\s*/i, '')}
                  </span>
                </button>
              );
            })}
          </Panel>
        )}

        {/* Top-Right Toolbar */}
        <Panel position="top-right" className="flex flex-wrap items-center justify-end gap-1.5">
          <div
            className="inline-flex items-center gap-0.5 rounded-lg p-0.5"
            style={{
              backgroundColor: 'var(--bg-sidebar)',
              border: '1px solid var(--border-hairline)',
            }}
          >
            {(['all', 'active', 'completed'] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className="rounded-md px-2 py-1 text-[11px] font-medium capitalize transition-colors"
                style={{
                  backgroundColor: filter === f ? 'var(--bg-surface-hover)' : 'transparent',
                  color: filter === f ? 'var(--text-primary)' : 'var(--text-muted)',
                }}
              >
                {f}
              </button>
            ))}
          </div>

          {upNextPosition && (
            <button
              type="button"
              onClick={() => focusOnUpNext(320)}
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors hover:border-[var(--border-subtle)]"
              style={{
                backgroundColor: 'var(--bg-sidebar)',
                border: '1px solid var(--border-hairline)',
                color: 'var(--text-primary)',
              }}
              title="Center on Next step"
            >
              <Crosshair className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Next</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setShowMinimap((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors hover:border-[var(--border-subtle)]"
            style={{
              backgroundColor: 'var(--bg-sidebar)',
              border: '1px solid var(--border-hairline)',
              color: showMinimap ? 'var(--text-primary)' : 'var(--text-muted)',
            }}
            title={showMinimap ? 'Hide MiniMap' : 'Show MiniMap'}
            aria-pressed={showMinimap}
          >
            <MapIcon className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => fitView({ padding: 0.14, duration: 280 })}
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors hover:border-[var(--border-subtle)]"
            style={{
              backgroundColor: 'var(--bg-sidebar)',
              border: '1px solid var(--border-hairline)',
              color: 'var(--text-primary)',
            }}
            title="Fit entire roadmap to view"
          >
            <Maximize2 className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Fit</span>
          </button>
        </Panel>
      </ReactFlow>
    </div>
  );
}

export function RoadmapCanvas(props: RoadmapCanvasProps) {
  return (
    <ReactFlowProvider>
      <RoadmapFlowInner {...props} />
    </ReactFlowProvider>
  );
}
