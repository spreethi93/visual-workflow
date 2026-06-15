import type { Edge } from '@xyflow/react'
import type { ValidationError, WorkflowNode } from '../types'
import { evaluateConditionExpression } from '../graph'
import { getWorkflowNodeDefinition, workflowNodeDefinitions } from '../registry/nodeRegistry'

function edgeKey(edge: Edge) {
  return `${edge.source}:${edge.sourceHandle ?? ''}->${edge.target}:${edge.targetHandle ?? ''}`
}

function hasCycle(nodes: WorkflowNode[], edges: Edge[]) {
  const adjacency = new Map<string, string[]>()

  nodes.forEach((node) => adjacency.set(node.id, []))
  edges.forEach((edge) => {
    adjacency.get(edge.source)?.push(edge.target)
  })

  const visiting = new Set<string>()
  const visited = new Set<string>()

  function visit(nodeId: string): boolean {
    if (visiting.has(nodeId)) {
      return true
    }

    if (visited.has(nodeId)) {
      return false
    }

    visiting.add(nodeId)

    for (const nextNodeId of adjacency.get(nodeId) ?? []) {
      if (visit(nextNodeId)) {
        return true
      }
    }

    visiting.delete(nodeId)
    visited.add(nodeId)
    return false
  }

  return nodes.some((node) => visit(node.id))
}

function getReachableNodeIds(startNodeId: string, edges: Edge[]) {
  const reachable = new Set<string>([startNodeId])
  const queue = [startNodeId]

  while (queue.length > 0) {
    const currentNodeId = queue.shift()
    const nextNodeIds = edges
      .filter((edge) => edge.source === currentNodeId)
      .map((edge) => edge.target)

    for (const nextNodeId of nextNodeIds) {
      if (!reachable.has(nextNodeId)) {
        reachable.add(nextNodeId)
        queue.push(nextNodeId)
      }
    }
  }

  return reachable
}

export function validateWorkflow(nodes: WorkflowNode[], edges: Edge[]): ValidationError[] {
  const errors: ValidationError[] = []
  const duplicatedEdges = edges.filter(
    (edge, index) => edges.findIndex((candidate) => edgeKey(candidate) === edgeKey(edge)) !== index,
  )

  workflowNodeDefinitions.forEach((definition) => {
    if (definition.requiredCount === undefined) {
      return
    }

    const matchingNodes = nodes.filter((node) => node.type === definition.type)

    if (matchingNodes.length !== definition.requiredCount) {
      errors.push({
        id: `${definition.type}-count`,
        message: `Workflow must have exactly ${definition.requiredCount} ${definition.label} node.`,
      })
    }
  })

  if (duplicatedEdges.length > 0) {
    errors.push({
      id: 'duplicate-edge',
      message: 'Duplicate connections are not allowed.',
      edgeId: duplicatedEdges[0].id,
    })
  }

  if (hasCycle(nodes, edges)) {
    errors.push({
      id: 'cycle',
      message: 'Cycles are not allowed in this workflow.',
    })
  }

  const startDefinition = workflowNodeDefinitions.find((definition) => definition.isStart)
  const startNodes = startDefinition ? nodes.filter((node) => node.type === startDefinition.type) : []

  if (startDefinition && startNodes.length === 1) {
    const reachableNodeIds = getReachableNodeIds(startNodes[0].id, edges)

    nodes.forEach((node) => {
      if (!reachableNodeIds.has(node.id)) {
        errors.push({
          id: `unreachable-${node.id}`,
          message: `${node.data.label} is not reachable from the ${startDefinition.label} node.`,
          nodeId: node.id,
        })
      }
    })
  }

  nodes.forEach((node) => {
    const definition = getWorkflowNodeDefinition(node.type)
    const incomingEdges = edges.filter((edge) => edge.target === node.id)
    const outgoingEdges = edges.filter((edge) => edge.source === node.id)

    if (!definition) {
      errors.push({
        id: `unknown-node-${node.id}`,
        message: `${node.data.label} uses an unknown node type.`,
        nodeId: node.id,
      })
      return
    }

    if (definition.allowIncoming === false && incomingEdges.length > 0) {
      errors.push({
        id: `${node.type}-incoming-${node.id}`,
        message: `${definition.label} node cannot have incoming connections.`,
        nodeId: node.id,
      })
    }

    if (definition.requireConfigText && !node.data.configText?.trim()) {
      errors.push({
        id: `${node.type}-config-${node.id}`,
        message: `${definition.label} node must have configuration text.`,
        nodeId: node.id,
      })
    }

    if (definition.configExpressionType === 'booleanTernary' && node.data.configText?.trim()) {
      const conditionResult = evaluateConditionExpression(node.data.configText)

      if (!conditionResult.isValid) {
        errors.push({
          id: `${node.type}-expression-${node.id}`,
          message: conditionResult.error,
          nodeId: node.id,
        })
      }
    }

    if (definition.minIncoming !== undefined && incomingEdges.length < definition.minIncoming) {
      errors.push({
        id: `${node.type}-min-incoming-${node.id}`,
        message: `${definition.label} node must have at least ${definition.minIncoming} incoming connection(s).`,
        nodeId: node.id,
      })
    }

    if (definition.maxIncoming !== undefined && incomingEdges.length > definition.maxIncoming) {
      errors.push({
        id: `${node.type}-max-incoming-${node.id}`,
        message: `${definition.label} node can have at most ${definition.maxIncoming} incoming connection(s).`,
        nodeId: node.id,
      })
    }

    if (definition.minOutgoing !== undefined && outgoingEdges.length < definition.minOutgoing) {
      errors.push({
        id: `${node.type}-min-outgoing-${node.id}`,
        message: `${definition.label} node must have at least ${definition.minOutgoing} outgoing connection(s).`,
        nodeId: node.id,
      })
    }

    if (definition.maxOutgoing !== undefined && outgoingEdges.length > definition.maxOutgoing) {
      errors.push({
        id: `${node.type}-max-outgoing-${node.id}`,
        message: `${definition.label} node can have at most ${definition.maxOutgoing} outgoing connection(s).`,
        nodeId: node.id,
      })
    }

    const missingSourceHandles = definition.requiredSourceHandles?.filter(
      (sourceHandle) => !outgoingEdges.some((edge) => edge.sourceHandle === sourceHandle),
    )

    if (missingSourceHandles?.length) {
      errors.push({
        id: `${node.type}-required-source-handles-${node.id}`,
        message: `${definition.label} node must connect required branch(es): ${missingSourceHandles.join(', ')}.`,
        nodeId: node.id,
      })
    }
  })

  return errors
}
