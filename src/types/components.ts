import type {
  Connection,
  Edge,
  OnEdgesChange,
  OnNodesChange,
  Viewport,
  XYPosition,
} from '@xyflow/react'
import type { SavedWorkflow, ValidationError, WorkflowNode, WorkflowNodeType } from '../graph'

export type WorkflowEditorContextValue = {
  workflows: SavedWorkflow[]
  selectedWorkflowId: string
  workflowName: string
  nodes: WorkflowNode[]
  edges: Edge[]
  validationErrors: ValidationError[]
  configNode: WorkflowNode | null
  canUndo: boolean
  canRedo: boolean
  onNodesChange: OnNodesChange<WorkflowNode>
  onEdgesChange: OnEdgesChange<Edge>
  setWorkflowName: (name: string) => void
  createWorkflow: () => void
  selectWorkflow: (workflow: SavedWorkflow) => void
  addNode: (type: WorkflowNodeType, position: XYPosition) => void
  connectNodes: (connection: Edge | Connection) => void
  saveWorkflow: () => void
  openNodeConfig: (node: WorkflowNode) => void
  closeNodeConfig: () => void
  saveNodeConfig: (nodeId: string, value: string) => void
  setViewport: (viewport: Viewport) => void
  startNodeMove: () => void
  stopNodeMove: () => void
  undo: () => void
  redo: () => void
}

export type WorkflowSidebarProps = {
  workflows: SavedWorkflow[]
  selectedWorkflowId: string
  onCreateWorkflow: () => void
  onSelectWorkflow: (workflow: SavedWorkflow) => void
}

export type NodeConfigModalProps = {
  node: WorkflowNode | null
  onClose: () => void
  onSave: (nodeId: string, value: string) => void
}

export type ValidationPanelProps = {
  errors: ValidationError[]
}

export type WorkflowCanvasProps = {
  nodes: WorkflowNode[]
  edges: Edge[]
  onNodesChange: OnNodesChange<WorkflowNode>
  onEdgesChange: OnEdgesChange<Edge>
  onConnect: (connection: Edge | Connection) => void
  onAddNode: (type: WorkflowNodeType, position: XYPosition) => void
  onOpenNodeConfig: (node: WorkflowNode) => void
  onViewportChange: (viewport: Viewport) => void
  onNodeDragStart: () => void
  onNodeDragStop: () => void
}
