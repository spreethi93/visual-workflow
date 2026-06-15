import type { Edge, IsValidConnection } from '@xyflow/react'
import type { WorkflowNode } from '../types'
import { getWorkflowNodeDefinition } from '../registry/nodeRegistry'

export function isValidWorkflowConnection(
  connection: Parameters<IsValidConnection>[0],
  nodes: WorkflowNode[],
  edges: Edge[],
) {
  const sourceNode = nodes.find((node) => node.id === connection.source)
  const targetNode = nodes.find((node) => node.id === connection.target)

  if (!sourceNode || !targetNode || sourceNode.id === targetNode.id) {
    return false
  }

  const sourceDefinition = getWorkflowNodeDefinition(sourceNode.type)
  const targetDefinition = getWorkflowNodeDefinition(targetNode.type)

  if (!sourceDefinition || !targetDefinition || !connection.sourceHandle || !connection.targetHandle) {
    return false
  }

  if (targetDefinition.allowIncoming === false) {
    return false
  }

  if (!sourceDefinition.sourceHandles.includes(connection.sourceHandle)) {
    return false
  }

  if (!targetDefinition.targetHandles.includes(connection.targetHandle)) {
    return false
  }

  const sourceEdges = edges.filter((edge) => edge.source === sourceNode.id)
  const targetEdges = edges.filter((edge) => edge.target === targetNode.id)

  if (sourceDefinition.maxOutgoing !== undefined && sourceEdges.length >= sourceDefinition.maxOutgoing) {
    return false
  }

  if (targetDefinition.maxIncoming !== undefined && targetEdges.length >= targetDefinition.maxIncoming) {
    return false
  }

  if (sourceDefinition.uniqueSourceHandles) {
    const sourceHandleAlreadyUsed = edges.some(
      (edge) => edge.source === sourceNode.id && edge.sourceHandle === connection.sourceHandle,
    )

    if (sourceHandleAlreadyUsed) {
      return false
    }
  }

  if (targetDefinition.uniqueTargetHandles) {
    const targetHandleAlreadyUsed = edges.some(
      (edge) => edge.target === targetNode.id && edge.targetHandle === connection.targetHandle,
    )

    if (targetHandleAlreadyUsed) {
      return false
    }
  }

  return true
}
