import { Handle, Position, type NodeProps } from '@xyflow/react'
import type { WorkflowNode } from '../../types'
import { NodeDeleteButton } from './NodeDeleteButton'

export function MergeNode({ data, id }: NodeProps<WorkflowNode>) {
  return (
    <div className="workflow-node merge-node">
      <NodeDeleteButton nodeId={id} />
      <Handle id="branch-a" type="target" position={Position.Left} style={{ top: '34%' }} />
      <Handle id="branch-b" type="target" position={Position.Left} style={{ top: '68%' }} />
      <span className="node-kicker">Merge</span>
      <strong>{data.label}</strong>
      <small>Needs two inputs</small>
      <Handle id="out" type="source" position={Position.Right} />
    </div>
  )
}
