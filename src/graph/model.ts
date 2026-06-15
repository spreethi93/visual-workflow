import type { Edge, Node, Viewport } from '@xyflow/react'

export type WorkflowNodeType = string

export type WorkflowNodeData = {
  label: string
  configText?: string
}

export type WorkflowNode = Node<WorkflowNodeData, WorkflowNodeType>

export type WorkflowEdge = Edge

export type WorkflowViewport = Viewport

export type WorkflowGraph = {
  nodes: WorkflowNode[]
  edges: WorkflowEdge[]
  viewport: WorkflowViewport
}

export type SavedWorkflow = {
  id: string
  name: string
  graph: WorkflowGraph
  updatedAt: string
}
