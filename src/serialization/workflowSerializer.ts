import type { Edge, Viewport } from '@xyflow/react'
import type { SavedWorkflow, WorkflowGraph, WorkflowNode } from '../graph'

export const WORKFLOW_SCHEMA_VERSION = 1

export type SerializedWorkflow = {
  schemaVersion: typeof WORKFLOW_SCHEMA_VERSION
  id: string
  name: string
  graph: WorkflowGraph
  updatedAt: string
}

type LegacySavedWorkflow = {
  id: string
  name: string
  nodes: WorkflowNode[]
  edges: Edge[]
  viewport: Viewport
  updatedAt: string
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function hasWorkflowGraph(value: unknown): value is WorkflowGraph {
  return isObject(value) && Array.isArray(value.nodes) && Array.isArray(value.edges) && isObject(value.viewport)
}

function hasLegacyWorkflowShape(value: unknown): value is LegacySavedWorkflow {
  return (
    isObject(value) &&
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    Array.isArray(value.nodes) &&
    Array.isArray(value.edges) &&
    isObject(value.viewport) &&
    typeof value.updatedAt === 'string'
  )
}

export function serializeWorkflow(workflow: SavedWorkflow): SerializedWorkflow {
  return {
    schemaVersion: WORKFLOW_SCHEMA_VERSION,
    ...workflow,
  }
}

export function deserializeWorkflow(value: unknown): SavedWorkflow | null {
  if (!isObject(value)) {
    return null
  }

  if (
    value.schemaVersion === WORKFLOW_SCHEMA_VERSION &&
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    typeof value.updatedAt === 'string' &&
    hasWorkflowGraph(value.graph)
  ) {
    return {
      id: value.id,
      name: value.name,
      graph: value.graph,
      updatedAt: value.updatedAt,
    }
  }

  if (hasLegacyWorkflowShape(value)) {
    return {
      id: value.id,
      name: value.name,
      graph: {
        nodes: value.nodes,
        edges: value.edges,
        viewport: value.viewport,
      },
      updatedAt: value.updatedAt,
    }
  }

  return null
}

export function serializeWorkflowList(workflows: SavedWorkflow[]) {
  return JSON.stringify(workflows.map(serializeWorkflow))
}

export function deserializeWorkflowList(rawValue: string | null): SavedWorkflow[] {
  if (!rawValue) {
    return []
  }

  try {
    const parsedValue: unknown = JSON.parse(rawValue)

    if (!Array.isArray(parsedValue)) {
      return []
    }

    return parsedValue.flatMap((item) => {
      const workflow = deserializeWorkflow(item)
      return workflow ? [workflow] : []
    })
  } catch {
    return []
  }
}
