import { describe, expect, it } from 'vitest'
import type { WorkflowGraph } from './model'
import { emptyWorkflowHistory, pushHistory, redoHistory, undoHistory } from './history'

function graph(nodeIds: string[]): WorkflowGraph {
  return {
    nodes: nodeIds.map((id, index) => ({
      id,
      type: index === 0 ? 'trigger' : 'action',
      position: { x: index * 100, y: 0 },
      data: { label: id },
    })),
    edges: [],
    viewport: { x: 0, y: 0, zoom: 1 },
  }
}

function withEdge(graphValue: WorkflowGraph): WorkflowGraph {
  return {
    ...graphValue,
    edges: [
      {
        id: 'trigger-to-action',
        source: 'trigger-1',
        target: 'action-1',
        sourceHandle: 'out',
        targetHandle: 'in',
      },
    ],
  }
}

describe('workflow graph history', () => {
  it('restores the previous graph on undo', () => {
    const initialGraph = graph(['trigger-1'])
    const nextGraph = graph(['trigger-1', 'action-1'])
    const history = pushHistory(emptyWorkflowHistory, initialGraph)

    expect(undoHistory(history, nextGraph).graph).toEqual(initialGraph)
  })

  it('restores the next graph on redo after undo', () => {
    const initialGraph = graph(['trigger-1'])
    const nextGraph = graph(['trigger-1', 'action-1'])
    const undoResult = undoHistory(pushHistory(emptyWorkflowHistory, initialGraph), nextGraph)

    expect(redoHistory(undoResult.history, undoResult.graph ?? initialGraph).graph).toEqual(nextGraph)
  })

  it('clears redo history when a new snapshot is pushed', () => {
    const initialGraph = graph(['trigger-1'])
    const nextGraph = graph(['trigger-1', 'action-1'])
    const undoResult = undoHistory(pushHistory(emptyWorkflowHistory, initialGraph), nextGraph)

    expect(pushHistory(undoResult.history, initialGraph).future).toEqual([])
  })

  it('undoes an added node', () => {
    const beforeAdd = graph(['trigger-1'])
    const afterAdd = graph(['trigger-1', 'action-1'])

    expect(undoHistory(pushHistory(emptyWorkflowHistory, beforeAdd), afterAdd).graph?.nodes).toHaveLength(1)
  })

  it('undoes a deleted node', () => {
    const beforeDelete = graph(['trigger-1', 'action-1'])
    const afterDelete = graph(['trigger-1'])

    expect(undoHistory(pushHistory(emptyWorkflowHistory, beforeDelete), afterDelete).graph?.nodes).toHaveLength(2)
  })

  it('undoes a moved node', () => {
    const beforeMove = graph(['trigger-1', 'action-1'])
    const afterMove = graph(['trigger-1', 'action-1'])
    afterMove.nodes[1].position = { x: 400, y: 200 }

    expect(undoHistory(pushHistory(emptyWorkflowHistory, beforeMove), afterMove).graph?.nodes[1].position).toEqual({
      x: 100,
      y: 0,
    })
  })

  it('undoes added and removed connections', () => {
    const noConnection = graph(['trigger-1', 'action-1'])
    const withConnection = withEdge(noConnection)

    expect(undoHistory(pushHistory(emptyWorkflowHistory, noConnection), withConnection).graph?.edges).toHaveLength(0)
    expect(undoHistory(pushHistory(emptyWorkflowHistory, withConnection), noConnection).graph?.edges).toHaveLength(1)
  })

  it('undoes node config changes', () => {
    const beforeConfig = graph(['trigger-1', 'action-1'])
    const afterConfig = graph(['trigger-1', 'action-1'])
    afterConfig.nodes[1].data.configText = 'send email'

    expect(undoHistory(pushHistory(emptyWorkflowHistory, beforeConfig), afterConfig).graph?.nodes[1].data.configText).toBe(
      undefined,
    )
  })
})
