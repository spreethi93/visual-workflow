import type { XYPosition } from '@xyflow/react'
import { getWorkflowNodeDefinition } from '../registry/nodeRegistry'
import type { WorkflowNode, WorkflowNodeType } from './model'

export function createWorkflowNode(type: WorkflowNodeType, position: XYPosition): WorkflowNode | null {
  const nodeDefinition = getWorkflowNodeDefinition(type)

  if (!nodeDefinition) {
    return null
  }

  return {
    id: `${type}-${crypto.randomUUID()}`,
    type,
    position,
    data: {
      label: nodeDefinition.label,
    },
  }
}
