import { useWorkflowEditor } from '../../hooks/useWorkflowEditor'

export function EditorToolbar() {
  const { workflowName, setWorkflowName, saveWorkflow, canUndo, canRedo, undo, redo } = useWorkflowEditor()

  return (
    <header className="editor-toolbar">
      <label>
        Workflow name
        <input value={workflowName} onChange={(event) => setWorkflowName(event.target.value)} />
      </label>
      <div className="toolbar-actions">
        <button type="button" onClick={undo} disabled={!canUndo}>
          Undo
        </button>
        <button type="button" onClick={redo} disabled={!canRedo}>
          Redo
        </button>
        <button className="primary-button" type="button" onClick={saveWorkflow}>
          Save workflow
        </button>
      </div>
    </header>
  )
}
