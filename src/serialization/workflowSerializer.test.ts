import { describe, expect, it } from 'vitest'
import type { SavedWorkflow } from '../graph'
import {
  deserializeWorkflow,
  deserializeWorkflowList,
  serializeWorkflow,
  serializeWorkflowList,
  WORKFLOW_SCHEMA_VERSION,
} from './workflowSerializer'

const workflow: SavedWorkflow = {
  id: 'workflow-1',
  name: 'Test Workflow',
  graph: {
    nodes: [
      {
        id: 'trigger-1',
        type: 'trigger',
        position: { x: 0, y: 0 },
        data: { label: 'Trigger' },
      },
    ],
    edges: [],
    viewport: { x: 0, y: 0, zoom: 1 },
  },
  updatedAt: '2026-06-01T00:00:00.000Z',
}

describe('workflowSerializer', () => {
  it('serializes a workflow with a schema version', () => {
    expect(serializeWorkflow(workflow)).toMatchObject({
      schemaVersion: WORKFLOW_SCHEMA_VERSION,
      id: workflow.id,
      graph: workflow.graph,
    })
  })

  it('deserializes a serialized workflow', () => {
    expect(deserializeWorkflow(serializeWorkflow(workflow))).toEqual(workflow)
  })

  it('deserializes legacy flat workflows into the graph shape', () => {
    const legacyWorkflow = {
      id: 'legacy-workflow',
      name: 'Legacy Workflow',
      nodes: workflow.graph.nodes,
      edges: workflow.graph.edges,
      viewport: workflow.graph.viewport,
      updatedAt: workflow.updatedAt,
    }

    expect(deserializeWorkflow(legacyWorkflow)).toEqual({
      id: legacyWorkflow.id,
      name: legacyWorkflow.name,
      graph: {
        nodes: legacyWorkflow.nodes,
        edges: legacyWorkflow.edges,
        viewport: legacyWorkflow.viewport,
      },
      updatedAt: legacyWorkflow.updatedAt,
    })
  })

  it('drops invalid items while deserializing a workflow list', () => {
    const rawValue = JSON.stringify([serializeWorkflow(workflow), { id: 'invalid' }])

    expect(deserializeWorkflowList(rawValue)).toEqual([workflow])
  })

  it('round trips workflow lists through JSON', () => {
    expect(deserializeWorkflowList(serializeWorkflowList([workflow]))).toEqual([workflow])
  })
})
