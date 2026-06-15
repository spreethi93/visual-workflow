import { useCallback, useRef, useState } from 'react'
import {
  emptyWorkflowHistory,
  pushHistory,
  redoHistory,
  undoHistory,
  type WorkflowGraph,
  type WorkflowHistoryState,
} from '../graph'

type UseWorkflowHistoryOptions = {
  createGraphSnapshot: () => WorkflowGraph
  restoreGraph: (graph: WorkflowGraph) => void
  afterGraphChange: () => void
}

export function useWorkflowHistory({ createGraphSnapshot, restoreGraph, afterGraphChange }: UseWorkflowHistoryOptions) {
  const [history, setHistory] = useState<WorkflowHistoryState>(emptyWorkflowHistory)
  const moveStartGraphRef = useRef<WorkflowGraph | null>(null)
  const skipNextEdgeRemoveHistoryRef = useRef(false)

  const recordHistory = useCallback(
    (snapshot = createGraphSnapshot()) => {
      setHistory((currentHistory) => pushHistory(currentHistory, snapshot))
    },
    [createGraphSnapshot],
  )

  const resetHistory = useCallback(() => {
    setHistory(emptyWorkflowHistory)
    moveStartGraphRef.current = null
    skipNextEdgeRemoveHistoryRef.current = false
  }, [])

  const recordNodeDelete = useCallback(() => {
    recordHistory()
    skipNextEdgeRemoveHistoryRef.current = true
    afterGraphChange()
  }, [afterGraphChange, recordHistory])

  const recordEdgeDelete = useCallback(() => {
    if (skipNextEdgeRemoveHistoryRef.current) {
      skipNextEdgeRemoveHistoryRef.current = false
    } else {
      recordHistory()
    }

    afterGraphChange()
  }, [afterGraphChange, recordHistory])

  const startNodeMove = useCallback(() => {
    moveStartGraphRef.current = createGraphSnapshot()
  }, [createGraphSnapshot])

  const stopNodeMove = useCallback(() => {
    if (!moveStartGraphRef.current) {
      return
    }

    recordHistory(moveStartGraphRef.current)
    moveStartGraphRef.current = null
    afterGraphChange()
  }, [afterGraphChange, recordHistory])

  const undo = useCallback(() => {
    setHistory((currentHistory) => {
      const result = undoHistory(currentHistory, createGraphSnapshot())

      if (result.graph) {
        restoreGraph(result.graph)
      }

      return result.history
    })
  }, [createGraphSnapshot, restoreGraph])

  const redo = useCallback(() => {
    setHistory((currentHistory) => {
      const result = redoHistory(currentHistory, createGraphSnapshot())

      if (result.graph) {
        restoreGraph(result.graph)
      }

      return result.history
    })
  }, [createGraphSnapshot, restoreGraph])

  return {
    canUndo: history.past.length > 0,
    canRedo: history.future.length > 0,
    recordHistory,
    recordNodeDelete,
    recordEdgeDelete,
    resetHistory,
    startNodeMove,
    stopNodeMove,
    undo,
    redo,
  }
}
