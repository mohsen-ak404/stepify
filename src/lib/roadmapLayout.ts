import type { Edge, Node } from '@xyflow/react';
import type { TaskItem } from '@/types/stepify';

export const ROADMAP_NODE_WIDTH = 290;
export const ROADMAP_COL_STEP = 344; // 290px card + 54px horizontal gutter
export const ROADMAP_GRID_WIDTH = 2 * ROADMAP_COL_STEP + ROADMAP_NODE_WIDTH; // 978px

export interface PhaseNodeData extends Record<string, unknown> {
  label: string;
  phaseKey: string;
  completedCount: number;
  totalCount: number;
  isCollapsed: boolean;
  accentColor: string;
}

export interface TaskNodeData extends Record<string, unknown> {
  task: TaskItem;
  stepNumber: number;
  isUpNext: boolean;
  isLocked: boolean;
  accentColor: string;
}

export type RoadmapFlowNode = Node<PhaseNodeData | TaskNodeData>;

export interface PhaseAnchor {
  phaseName: string;
  nodeId: string;
  x: number;
  y: number;
  completedCount: number;
  totalCount: number;
}

interface PhaseBucket {
  phaseName: string;
  tasks: TaskItem[];
}

/**
 * Groups tasks into ordered phase buckets for both List View and React Flow Layout.
 */
export function groupTasksByPhase(tasks: TaskItem[]): PhaseBucket[] {
  const hasAnyPhase = tasks.some((t) => Boolean(t.phase && t.phase.trim()));
  if (!hasAnyPhase) {
    return tasks.length > 0 ? [{ phaseName: 'Learning Path', tasks }] : [];
  }

  const map = new Map<string, TaskItem[]>();
  for (const task of tasks) {
    const key = task.phase && task.phase.trim() ? task.phase.trim() : 'General';
    if (!map.has(key)) map.set(key, []);
    map.get(key)!.push(task);
  }

  return Array.from(map.entries()).map(([phaseName, phaseTasks]) => ({
    phaseName,
    tasks: phaseTasks,
  }));
}

/**
 * Generates a 3-column winding (snake) grid layout per Phase:
 * - Full-width Phase Milestone banners spanning 3 columns (978px)
 * - Row 0: left -> right (cols 0, 1, 2)
 * - Row 1: right -> left (cols 2, 1, 0)
 * - Row 2: left -> right (cols 0, 1, 2)
 * - Directional smoothstep edges + collapsible phase support
 */
export function buildRoadmapGraph(
  allTasks: TaskItem[],
  visibleTasks: TaskItem[],
  accentColor: string,
  collapsedPhases: string[] = []
): {
  nodes: RoadmapFlowNode[];
  edges: Edge[];
  phaseAnchors: PhaseAnchor[];
  upNextPosition: { x: number; y: number } | null;
} {
  const taskMap = new Map(allTasks.map((t) => [t.id, t]));
  const isNodeLocked = (task: TaskItem): boolean => {
    if (!task.prerequisiteIds || task.prerequisiteIds.length === 0) return false;
    return task.prerequisiteIds.some((pid) => {
      const prereq = taskMap.get(pid);
      return Boolean(prereq && !prereq.completed && prereq.status !== 'completed');
    });
  };

  const upNextTask =
    allTasks.find((t) => !t.completed && t.status !== 'completed' && !isNodeLocked(t)) ||
    allTasks.find((t) => !t.completed && t.status !== 'completed');
  const upNextId = upNextTask ? upNextTask.id : null;
  const hasAnyPhase = allTasks.some((t) => Boolean(t.phase && t.phase.trim()));

  const buckets = groupTasksByPhase(visibleTasks);
  if (buckets.length === 0) {
    return { nodes: [], edges: [], phaseAnchors: [], upNextPosition: null };
  }

  const nodes: RoadmapFlowNode[] = [];
  const edges: Edge[] = [];
  const phaseAnchors: PhaseAnchor[] = [];
  let upNextPosition: { x: number; y: number } | null = null;

  const COLUMNS = 3;
  const PHASE_BANNER_HEIGHT = 52;
  const BANNER_TO_ROW_GAP = 34;
  const ROW_GAP = 140;
  const CARD_ESTIMATED_HEIGHT = 96;
  const PHASE_BOTTOM_GAP = 54;

  let cursorY = 0;
  let stepCounter = 0;
  let prevPhaseTailTaskId: string | null = null;
  let prevPhaseTailCompleted = false;

  buckets.forEach((bucket, phaseIdx) => {
    const phaseNodeId = `phase_${phaseIdx}_${bucket.phaseName}`;
    const isCollapsed = hasAnyPhase && collapsedPhases.includes(bucket.phaseName);

    const allInPhase = allTasks.filter((t) => {
      if (!hasAnyPhase) return true;
      const key = t.phase && t.phase.trim() ? t.phase.trim() : 'General';
      return key === bucket.phaseName;
    });
    const completedInPhase = allInPhase.filter((t) => t.completed).length;

    nodes.push({
      id: phaseNodeId,
      type: 'phaseNode',
      position: { x: 0, y: cursorY },
      draggable: false,
      selectable: false,
      data: {
        label: bucket.phaseName,
        phaseKey: bucket.phaseName,
        completedCount: completedInPhase,
        totalCount: allInPhase.length,
        isCollapsed,
        accentColor,
      },
    });

    phaseAnchors.push({
      phaseName: bucket.phaseName,
      nodeId: phaseNodeId,
      x: 0,
      y: cursorY,
      completedCount: completedInPhase,
      totalCount: allInPhase.length,
    });

    // Connect tail of previous phase to this phase milestone banner
    if (prevPhaseTailTaskId) {
      const anyActiveInPhase = completedInPhase > 0 || allInPhase.some((t) => t.id === upNextId);
      const isLit = prevPhaseTailCompleted && anyActiveInPhase;
      edges.push({
        id: `edge_${prevPhaseTailTaskId}_${phaseNodeId}`,
        source: prevPhaseTailTaskId,
        sourceHandle: 'bottom',
        target: phaseNodeId,
        targetHandle: 'top',
        type: 'smoothstep',
        animated: false,
        style: {
          stroke: isLit ? 'var(--accent-emerald)' : 'var(--border-subtle)',
          strokeWidth: isLit ? 1.75 : 1.25,
          strokeDasharray: isLit ? undefined : '5 5',
          opacity: isLit ? 0.9 : 0.65,
        },
      });
    }

    if (isCollapsed || bucket.tasks.length === 0) {
      stepCounter += bucket.tasks.length;
      cursorY += PHASE_BANNER_HEIGHT + 36;
      prevPhaseTailTaskId = phaseNodeId;
      prevPhaseTailCompleted = completedInPhase === allInPhase.length && allInPhase.length > 0;
      return;
    }

    const tasksStartY = cursorY + PHASE_BANNER_HEIGHT + BANNER_TO_ROW_GAP;
    let prevInPhase: { id: string; row: number; completed: boolean } | null = null;

    bucket.tasks.forEach((task, idx) => {
      stepCounter += 1;
      const row = Math.floor(idx / COLUMNS);
      const posInRow = idx % COLUMNS;
      const isEvenRow = row % 2 === 0;
      const col = isEvenRow ? posInRow : COLUMNS - 1 - posInRow;

      const nodeX = col * ROADMAP_COL_STEP;
      const nodeY = tasksStartY + row * ROW_GAP;
      const isUpNext = task.id === upNextId;
      const isLocked = isNodeLocked(task);

      if (isUpNext) {
        upNextPosition = { x: nodeX, y: nodeY };
      }

      nodes.push({
        id: task.id,
        type: 'taskNode',
        position: { x: nodeX, y: nodeY },
        data: {
          task,
          stepNumber: stepCounter,
          isUpNext,
          isLocked,
          accentColor,
        },
      });

      // Connect phase milestone banner -> first task in phase
      if (idx === 0) {
        const isLit = task.completed || isUpNext || completedInPhase > 0;
        edges.push({
          id: `edge_${phaseNodeId}_${task.id}`,
          source: phaseNodeId,
          sourceHandle: 'bottom',
          target: task.id,
          targetHandle: 'top',
          type: 'smoothstep',
          animated: false,
          style: {
            stroke: isLit ? 'var(--accent-emerald)' : 'var(--border-subtle)',
            strokeWidth: isLit ? 1.75 : 1.25,
            strokeDasharray: isLit ? undefined : '4 4',
          },
        });
      }

      // Connect sequential snake edges inside the phase
      if (prevInPhase) {
        const sameRow = prevInPhase.row === row;
        const isLit = prevInPhase.completed && (task.completed || isUpNext);

        let sourceHandle = 'bottom';
        let targetHandle = 'top';
        if (sameRow) {
          sourceHandle = isEvenRow ? 'right-source' : 'left-source';
          targetHandle = isEvenRow ? 'left-target' : 'right-target';
        }

        edges.push({
          id: `edge_${prevInPhase.id}_${task.id}`,
          source: prevInPhase.id,
          sourceHandle,
          target: task.id,
          targetHandle,
          type: 'smoothstep',
          animated: false,
          style: {
            stroke: isLit ? 'var(--accent-emerald)' : 'var(--border-subtle)',
            strokeWidth: isLit ? 1.75 : 1.25,
            strokeDasharray: isLit ? undefined : '4 4',
            opacity: isLit ? 0.95 : 0.7,
          },
        });
      }

      prevInPhase = { id: task.id, row, completed: task.completed };
      prevPhaseTailTaskId = task.id;
      prevPhaseTailCompleted = task.completed;
    });

    const rowCount = Math.ceil(bucket.tasks.length / COLUMNS);
    cursorY = tasksStartY + (rowCount - 1) * ROW_GAP + CARD_ESTIMATED_HEIGHT + PHASE_BOTTOM_GAP;
  });

  return { nodes, edges, phaseAnchors, upNextPosition };
}
