import { describe, expect, it } from 'vitest'
import type { Edge } from '@xyflow/react'
import type { WorkflowNode } from '../graph'
import { isValidWorkflowConnection } from './connectionRules'
import { validateWorkflow } from './validateWorkflow'

function node(id: string, type: string, configText = 'configured'): WorkflowNode {
  return {
    id,
    type,
    position: { x: 0, y: 0 },
    data: {
      label: type,
      configText,
    },
  }
}

function conditionNode(id: string, configText = 'return true ? true : false;') {
  return node(id, 'condition', configText)
}

function edge(id: string, source: string, target: string, sourceHandle = 'out', targetHandle = 'in'): Edge {
  return {
    id,
    source,
    target,
    sourceHandle,
    targetHandle,
  }
}

describe('validateWorkflow', () => {
  it('detects cycles in the graph', () => {
    const nodes = [node('trigger-1', 'trigger'), node('action-1', 'action')]
    const edges = [
      edge('trigger-to-action', 'trigger-1', 'action-1'),
      edge('action-to-trigger', 'action-1', 'trigger-1'),
    ]

    expect(validateWorkflow(nodes, edges)).toEqual(
      expect.arrayContaining([expect.objectContaining({ id: 'cycle' })]),
    )
  })

  it('detects unreachable nodes from the start node', () => {
    const nodes = [node('trigger-1', 'trigger'), node('action-1', 'action'), node('action-2', 'action')]
    const edges = [edge('trigger-to-action', 'trigger-1', 'action-1')]

    expect(validateWorkflow(nodes, edges)).toEqual(
      expect.arrayContaining([expect.objectContaining({ id: 'unreachable-action-2' })]),
    )
  })

  it('requires condition true and false branch ports', () => {
    const nodes = [node('trigger-1', 'trigger'), conditionNode('condition-1'), node('action-1', 'action')]
    const edges = [
      edge('trigger-to-condition', 'trigger-1', 'condition-1'),
      edge('condition-true-to-action', 'condition-1', 'action-1', 'true'),
    ]

    expect(validateWorkflow(nodes, edges)).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: 'condition-required-source-handles-condition-1',
        }),
      ]),
    )
  })

  it('rejects condition expressions that do not evaluate to booleans', () => {
    const nodes = [
      node('trigger-1', 'trigger'),
      conditionNode('condition-1', 'return true ? "yes" : "no";'),
      node('action-1', 'action'),
      node('action-2', 'action'),
    ]
    const edges = [
      edge('trigger-to-condition', 'trigger-1', 'condition-1'),
      edge('condition-true-to-action-1', 'condition-1', 'action-1', 'true'),
      edge('condition-false-to-action-2', 'condition-1', 'action-2', 'false'),
    ]

    expect(validateWorkflow(nodes, edges)).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: 'condition-expression-condition-1',
        }),
      ]),
    )
  })
})

describe('isValidWorkflowConnection', () => {
  it('allows valid source-to-target ports', () => {
    const nodes = [node('trigger-1', 'trigger'), node('action-1', 'action')]

    expect(
      isValidWorkflowConnection(
        {
          source: 'trigger-1',
          target: 'action-1',
          sourceHandle: 'out',
          targetHandle: 'in',
        },
        nodes,
        [],
      ),
    ).toBe(true)
  })

  it('rejects invalid target ports', () => {
    const nodes = [node('trigger-1', 'trigger'), node('action-1', 'action')]

    expect(
      isValidWorkflowConnection(
        {
          source: 'trigger-1',
          target: 'action-1',
          sourceHandle: 'out',
          targetHandle: 'branch-a',
        },
        nodes,
        [],
      ),
    ).toBe(false)
  })

  it('rejects a second connection into a single-input node', () => {
    const nodes = [node('trigger-1', 'trigger'), node('action-1', 'action'), node('merge-1', 'merge')]
    const existingEdges = [edge('trigger-to-action', 'trigger-1', 'action-1')]

    expect(
      isValidWorkflowConnection(
        {
          source: 'merge-1',
          target: 'action-1',
          sourceHandle: 'out',
          targetHandle: 'in',
        },
        nodes,
        existingEdges,
      ),
    ).toBe(false)
  })
})
