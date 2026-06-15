import { Handle, Position, type NodeProps } from '@xyflow/react'
import type { WorkflowNode } from '../../types'
import { NodeDeleteButton } from './NodeDeleteButton'

export function ConditionNode({ data, id }: NodeProps<WorkflowNode>) {
  return (
    <div className="workflow-node condition-node">
      <NodeDeleteButton nodeId={id} />
      <Handle id="in" type="target" position={Position.Left} />
      <span className="node-kicker">Condition</span>
      <strong>{data.label}</strong>
      <small>{data.configText || 'Click to configure'}</small>
      <Handle id="true" type="source" position={Position.Right} className="true-handle" style={{ top: '34%' }} />
      <Handle id="false" type="source" position={Position.Right} className="false-handle" style={{ top: '68%' }} />
      <span className="branch-label true-label">true</span>
      <span className="branch-label false-label">false</span>
    </div>
  )
}
