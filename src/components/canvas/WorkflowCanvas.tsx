import {
  Background,
  Controls,
  ConnectionLineType,
  ConnectionMode,
  MiniMap,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
  type Edge,
  type NodeMouseHandler,
} from '@xyflow/react'
import { useCallback } from 'react'
import { isConfigurableNodeType, workflowNodeTypes } from '../../registry/nodeRegistry'
import type { WorkflowCanvasProps, WorkflowNode, WorkflowNodeType } from '../../types'
import { isValidWorkflowConnection } from '../../validation/connectionRules'

const defaultEdgeOptions = {
  type: 'smoothstep',
  animated: false,
  style: {
    strokeWidth: 2.5,
  },
} satisfies Partial<Edge>

function WorkflowCanvasInner({
  nodes,
  edges,
  onNodesChange,
  onEdgesChange,
  onConnect,
  onAddNode,
  onOpenNodeConfig,
  onViewportChange,
  onNodeDragStart,
  onNodeDragStop,
}: WorkflowCanvasProps) {
  const { screenToFlowPosition } = useReactFlow<WorkflowNode, Edge>()

  const onDragOver = useCallback((event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    event.dataTransfer.dropEffect = 'move'
  }, [])

  const onDrop = useCallback(
    (event: React.DragEvent<HTMLDivElement>) => {
      event.preventDefault()
      const nodeType = event.dataTransfer.getData('application/reactflow') as WorkflowNodeType

      if (!nodeType) {
        return
      }

      onAddNode(nodeType, screenToFlowPosition({ x: event.clientX, y: event.clientY }))
    },
    [onAddNode, screenToFlowPosition],
  )

  const onNodeClick: NodeMouseHandler<WorkflowNode> = useCallback(
    (_event, node) => {
      if (isConfigurableNodeType(node.type)) {
        onOpenNodeConfig(node)
      }
    },
    [onOpenNodeConfig],
  )

  return (
    <ReactFlow
      nodes={nodes}
      edges={edges}
      nodeTypes={workflowNodeTypes}
      onNodesChange={onNodesChange}
      onEdgesChange={onEdgesChange}
      onConnect={onConnect}
      defaultEdgeOptions={defaultEdgeOptions}
      connectionLineType={ConnectionLineType.SmoothStep}
      connectionMode={ConnectionMode.Strict}
      isValidConnection={(connection) => isValidWorkflowConnection(connection, nodes, edges)}
      onDragOver={onDragOver}
      onDrop={onDrop}
      onNodeClick={onNodeClick}
      onNodeDragStart={onNodeDragStart}
      onNodeDragStop={onNodeDragStop}
      onMoveEnd={(_event, viewport) => onViewportChange(viewport)}
      fitView
    >
      <Background />
      <MiniMap pannable zoomable />
      <Controls />
    </ReactFlow>
  )
}

export function WorkflowCanvas(props: WorkflowCanvasProps) {
  return (
    <ReactFlowProvider>
      <WorkflowCanvasInner {...props} />
    </ReactFlowProvider>
  )
}
