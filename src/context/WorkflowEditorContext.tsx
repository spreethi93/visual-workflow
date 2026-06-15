import {
  addEdge,
  applyEdgeChanges,
  applyNodeChanges,
  type Connection,
  type Edge,
  type EdgeChange,
  type NodeChange,
  type Viewport,
} from '@xyflow/react'
import { useCallback, useMemo, useState, type ReactNode } from 'react'
import { createWorkflowNode } from '../graph/createNode'
import { cloneWorkflowGraph, type WorkflowGraph } from '../graph'
import { useWorkflowHistory } from '../hooks/useWorkflowHistory'
import { getWorkflowNodeDefinition } from '../registry/nodeRegistry'
import { loadWorkflows, upsertWorkflow } from '../storage/workflowStorage'
import type { SavedWorkflow, ValidationError, WorkflowEditorContextValue, WorkflowNode, WorkflowNodeType } from '../types'
import { isValidWorkflowConnection } from '../validation/connectionRules'
import { validateWorkflow } from '../validation/validateWorkflow'
import { WorkflowEditorContext } from './workflowEditorContextValue'

const initialViewport: Viewport = { x: 0, y: 0, zoom: 1 }

function createWorkflowId() {
  return crypto.randomUUID()
}

type WorkflowEditorProviderProps = {
  children: ReactNode
}

export function WorkflowEditorProvider({ children }: WorkflowEditorProviderProps) {
  const [workflows, setWorkflows] = useState<SavedWorkflow[]>(() => loadWorkflows())
  const [selectedWorkflowId, setSelectedWorkflowId] = useState<string>(() => createWorkflowId())
  const [workflowName, setWorkflowName] = useState('Untitled Workflow')
  const [nodes, setNodes] = useState<WorkflowNode[]>([])
  const [edges, setEdges] = useState<Edge[]>([])
  const [viewport, setViewport] = useState<Viewport>(initialViewport)
  const [validationErrors, setValidationErrors] = useState<ValidationError[]>([])
  const [configNode, setConfigNode] = useState<WorkflowNode | null>(null)

  const createGraphSnapshot = useCallback(
    (nextNodes = nodes, nextEdges = edges, nextViewport = viewport): WorkflowGraph =>
      cloneWorkflowGraph({
        nodes: nextNodes,
        edges: nextEdges,
        viewport: nextViewport,
      }),
    [edges, nodes, viewport],
  )

  const restoreGraph = useCallback(
    (graph: WorkflowGraph) => {
      setNodes(graph.nodes)
      setEdges(graph.edges)
      setViewport(graph.viewport)
      setValidationErrors([])
    },
    [],
  )

  const clearValidationErrors = useCallback(() => {
    setValidationErrors([])
  }, [])

  const {
    canUndo,
    canRedo,
    recordHistory,
    recordNodeDelete,
    recordEdgeDelete,
    resetHistory,
    startNodeMove,
    stopNodeMove,
    undo,
    redo,
  } = useWorkflowHistory({
    createGraphSnapshot,
    restoreGraph,
    afterGraphChange: clearValidationErrors,
  })

  const createWorkflow = useCallback(() => {
    const nextId = createWorkflowId()
    setSelectedWorkflowId(nextId)
    setWorkflowName(`Untitled Workflow ${workflows.length + 1}`)
    setNodes([])
    setEdges([])
    setValidationErrors([])
    setViewport(initialViewport)
    resetHistory()
  }, [resetHistory, workflows.length])

  const selectWorkflow = useCallback(
    (workflow: SavedWorkflow) => {
      setSelectedWorkflowId(workflow.id)
      setWorkflowName(workflow.name)
      setNodes(workflow.graph.nodes)
      setEdges(workflow.graph.edges)
      setViewport(workflow.graph.viewport)
      setValidationErrors([])
      resetHistory()
    },
    [resetHistory],
  )

  const addNode = useCallback(
    (type: WorkflowNodeType, position: { x: number; y: number }) => {
      const nodeDefinition = getWorkflowNodeDefinition(type)

      if (!nodeDefinition) {
        return
      }

      if (nodeDefinition.singleInstance && nodes.some((node) => node.type === type)) {
        setValidationErrors([
          {
            id: `${type}-single-instance-drop`,
            message: `Only one ${nodeDefinition.label} node is allowed in a workflow.`,
          },
        ])
        return
      }

      const newNode = createWorkflowNode(type, position)

      if (!newNode) {
        return
      }

      recordHistory()
      setNodes((currentNodes) => [...currentNodes, newNode])
      setValidationErrors([])
    },
    [nodes, recordHistory],
  )

  const connectNodes = useCallback(
    (connection: Connection | Edge) => {
      setEdges((currentEdges) => {
        if (!isValidWorkflowConnection(connection, nodes, currentEdges)) {
          return currentEdges
        }

        recordHistory(createGraphSnapshot(nodes, currentEdges))

        const nextEdge: Edge = {
          ...connection,
          id: `${connection.source}-${connection.sourceHandle ?? 'out'}-${connection.target}-${
            connection.targetHandle ?? 'in'
          }`,
          type: 'smoothstep',
          animated: false,
          style: {
            strokeWidth: 2.5,
          },
        }

        return addEdge(nextEdge, currentEdges)
      })
    },
    [createGraphSnapshot, nodes, recordHistory],
  )

  const onNodesChange = useCallback(
    (changes: NodeChange<WorkflowNode>[]) => {
      const shouldRecordDelete = changes.some((change) => change.type === 'remove')

      if (shouldRecordDelete) {
        recordNodeDelete()
      }

      setNodes((currentNodes) => applyNodeChanges(changes, currentNodes))
      setValidationErrors([])
    },
    [recordNodeDelete],
  )

  const onEdgesChange = useCallback(
    (changes: EdgeChange<Edge>[]) => {
      const shouldRecordDelete = changes.some((change) => change.type === 'remove')

      if (shouldRecordDelete) {
        recordEdgeDelete()
      }

      setEdges((currentEdges) => applyEdgeChanges(changes, currentEdges))
      setValidationErrors([])
    },
    [recordEdgeDelete],
  )

  const saveWorkflow = useCallback(() => {
    const nextErrors = validateWorkflow(nodes, edges)
    setValidationErrors(nextErrors)

    if (nextErrors.length > 0) {
      return
    }

    const workflow: SavedWorkflow = {
      id: selectedWorkflowId,
      name: workflowName.trim() || 'Untitled Workflow',
      graph: {
        nodes,
        edges,
        viewport,
      },
      updatedAt: new Date().toISOString(),
    }

    setWorkflows(upsertWorkflow(workflow))
  }, [edges, nodes, selectedWorkflowId, viewport, workflowName])

  const saveNodeConfig = useCallback(
    (nodeId: string, value: string) => {
      const targetNode = nodes.find((node) => node.id === nodeId)

      if (targetNode?.data.configText === value) {
        setConfigNode(null)
        return
      }

      recordHistory()
      setNodes((currentNodes) =>
        currentNodes.map((node) =>
          node.id === nodeId
            ? {
                ...node,
                data: {
                  ...node.data,
                  configText: value,
                },
              }
            : node,
        ),
      )
      setConfigNode(null)
      setValidationErrors([])
    },
    [nodes, recordHistory],
  )

  const value = useMemo<WorkflowEditorContextValue>(
    () => ({
      workflows,
      selectedWorkflowId,
      workflowName,
      nodes,
      edges,
      validationErrors,
      configNode,
      canUndo,
      canRedo,
      onNodesChange,
      onEdgesChange,
      setWorkflowName,
      createWorkflow,
      selectWorkflow,
      addNode,
      connectNodes,
      saveWorkflow,
      openNodeConfig: setConfigNode,
      closeNodeConfig: () => setConfigNode(null),
      saveNodeConfig,
      setViewport,
      startNodeMove,
      stopNodeMove,
      undo,
      redo,
    }),
    [
      addNode,
      canRedo,
      canUndo,
      configNode,
      connectNodes,
      createWorkflow,
      edges,
      nodes,
      onEdgesChange,
      onNodesChange,
      saveNodeConfig,
      saveWorkflow,
      selectWorkflow,
      selectedWorkflowId,
      startNodeMove,
      stopNodeMove,
      undo,
      redo,
      validationErrors,
      workflowName,
      workflows,
    ],
  )

  return <WorkflowEditorContext.Provider value={value}>{children}</WorkflowEditorContext.Provider>
}

