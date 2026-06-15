import type { WorkflowGraph } from './model'

export type WorkflowHistoryState = {
  past: WorkflowGraph[]
  future: WorkflowGraph[]
}

export const emptyWorkflowHistory: WorkflowHistoryState = {
  past: [],
  future: [],
}

export function cloneWorkflowGraph(graph: WorkflowGraph): WorkflowGraph {
  return {
    nodes: graph.nodes.map((node) => ({
      ...node,
      position: { ...node.position },
      data: { ...node.data },
    })),
    edges: graph.edges.map((edge) => ({
      ...edge,
      style: edge.style ? { ...edge.style } : edge.style,
      data: edge.data ? { ...edge.data } : edge.data,
    })),
    viewport: { ...graph.viewport },
  }
}

export function pushHistory(state: WorkflowHistoryState, snapshot: WorkflowGraph): WorkflowHistoryState {
  return {
    past: [...state.past, cloneWorkflowGraph(snapshot)],
    future: [],
  }
}

export function undoHistory(
  state: WorkflowHistoryState,
  currentGraph: WorkflowGraph,
): { history: WorkflowHistoryState; graph: WorkflowGraph | null } {
  const previousGraph = state.past.at(-1)

  if (!previousGraph) {
    return { history: state, graph: null }
  }

  return {
    graph: cloneWorkflowGraph(previousGraph),
    history: {
      past: state.past.slice(0, -1),
      future: [cloneWorkflowGraph(currentGraph), ...state.future],
    },
  }
}

export function redoHistory(
  state: WorkflowHistoryState,
  currentGraph: WorkflowGraph,
): { history: WorkflowHistoryState; graph: WorkflowGraph | null } {
  const nextGraph = state.future[0]

  if (!nextGraph) {
    return { history: state, graph: null }
  }

  return {
    graph: cloneWorkflowGraph(nextGraph),
    history: {
      past: [...state.past, cloneWorkflowGraph(currentGraph)],
      future: state.future.slice(1),
    },
  }
}
