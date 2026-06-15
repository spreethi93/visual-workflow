import { useWorkflowEditor } from '../hooks/useWorkflowEditor'
import { WorkflowCanvas } from './canvas/WorkflowCanvas'
import { NodeConfigModal } from './modals/NodeConfigModal'
import { NodePalette } from './palette/NodePalette'
import { ValidationPanel } from './panels/ValidationPanel'
import { WorkflowSidebar } from './sidebar/WorkflowSidebar'
import { EditorToolbar } from './toolbar/EditorToolbar'

export function WorkflowEditor() {
  const {
    workflows,
    selectedWorkflowId,
    nodes,
    edges,
    validationErrors,
    configNode,
    onNodesChange,
    onEdgesChange,
    createWorkflow,
    selectWorkflow,
    addNode,
    connectNodes,
    openNodeConfig,
    closeNodeConfig,
    saveNodeConfig,
    setViewport,
    startNodeMove,
    stopNodeMove,
  } = useWorkflowEditor()

  return (
    <div className="app-shell">
      <WorkflowSidebar
        workflows={workflows}
        selectedWorkflowId={selectedWorkflowId}
        onCreateWorkflow={createWorkflow}
        onSelectWorkflow={selectWorkflow}
      />

      <main className="editor-shell">
        <EditorToolbar />

        <section className="canvas-card">
          <WorkflowCanvas
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={connectNodes}
            onAddNode={addNode}
            onOpenNodeConfig={openNodeConfig}
            onViewportChange={setViewport}
            onNodeDragStart={startNodeMove}
            onNodeDragStop={stopNodeMove}
          />
        </section>
      </main>

      <aside className="right-rail">
        <NodePalette />
        <ValidationPanel errors={validationErrors} />
      </aside>

      <NodeConfigModal node={configNode} onClose={closeNodeConfig} onSave={saveNodeConfig} />
    </div>
  )
}
