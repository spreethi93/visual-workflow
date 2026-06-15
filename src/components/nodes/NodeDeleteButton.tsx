import { useReactFlow, type Edge } from '@xyflow/react'
import type { WorkflowNode } from '../../types'

type NodeDeleteButtonProps = {
  nodeId: string
}

export function NodeDeleteButton({ nodeId }: NodeDeleteButtonProps) {
  const { deleteElements } = useReactFlow<WorkflowNode, Edge>()

  return (
    <button
      aria-label="Delete node"
      className="node-delete-button"
      title="Delete node"
      type="button"
      onClick={(event) => {
        event.stopPropagation()
        void deleteElements({ nodes: [{ id: nodeId }] })
      }}
      onMouseDown={(event) => event.stopPropagation()}
    >
      Delete
    </button>
  )
}
