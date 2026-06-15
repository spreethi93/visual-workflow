import { Handle, Position, type NodeProps } from '@xyflow/react'
import type { WorkflowNode } from '../../types'
import { NodeDeleteButton } from './NodeDeleteButton'

export function TriggerNode({ data, id }: NodeProps<WorkflowNode>) {
  return (
    <div className="workflow-node trigger-node">
      <NodeDeleteButton nodeId={id} />
      <span className="node-kicker">Trigger</span>
      <strong>{data.label}</strong>
      <Handle id="out" type="source" position={Position.Right} />
    </div>
  )
}
