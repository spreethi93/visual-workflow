import { Handle, Position, type NodeProps } from '@xyflow/react'
import type { WorkflowNode } from '../../types'
import { NodeDeleteButton } from './NodeDeleteButton'

export function ActionNode({ data, id }: NodeProps<WorkflowNode>) {
  return (
    <div className="workflow-node action-node">
      <NodeDeleteButton nodeId={id} />
      <Handle id="in" type="target" position={Position.Left} />
      <span className="node-kicker">Action</span>
      <strong>{data.label}</strong>
      <small>{data.configText || 'Click to configure'}</small>
      <Handle id="out" type="source" position={Position.Right} />
    </div>
  )
}
