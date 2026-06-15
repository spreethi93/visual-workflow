import type { NodeProps } from '@xyflow/react'
import type { ComponentType } from 'react'
import type { WorkflowNode, WorkflowNodeType } from '../graph'

export type NodeHandleId = string

export type WorkflowNodeDefinition = {
  type: WorkflowNodeType
  label: string
  description: string
  component: ComponentType<NodeProps<WorkflowNode>>
  paletteClassName: string
  configurable?: boolean
  configTitle?: string
  configLabel?: string
  configPlaceholder?: string
  isStart?: boolean
  singleInstance?: boolean
  requiredCount?: number
  allowIncoming?: boolean
  sourceHandles: NodeHandleId[]
  targetHandles: NodeHandleId[]
  minIncoming?: number
  maxIncoming?: number
  minOutgoing?: number
  maxOutgoing?: number
  requiredSourceHandles?: NodeHandleId[]
  requireConfigText?: boolean
  configExpressionType?: 'booleanTernary'
  uniqueSourceHandles?: boolean
  uniqueTargetHandles?: boolean
}
