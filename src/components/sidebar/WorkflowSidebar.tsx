import type { WorkflowSidebarProps } from '../../types'

export function WorkflowSidebar({
  workflows,
  selectedWorkflowId,
  onCreateWorkflow,
  onSelectWorkflow,
}: WorkflowSidebarProps) {
  return (
    <aside className="workflow-sidebar">
      <div>
        <p className="eyebrow">Saved workflows</p>
        <h1>Visual Workflow</h1>
      </div>

      <button className="primary-button" type="button" onClick={onCreateWorkflow}>
        New workflow
      </button>

      <div className="workflow-list">
        {workflows.length === 0 ? (
          <p className="empty-state">No saved workflows yet.</p>
        ) : (
          workflows.map((workflow) => (
            <button
              className={workflow.id === selectedWorkflowId ? 'workflow-card selected' : 'workflow-card'}
              key={workflow.id}
              type="button"
              onClick={() => onSelectWorkflow(workflow)}
            >
              <span>{workflow.name}</span>
              <small>{new Date(workflow.updatedAt).toLocaleString()}</small>
            </button>
          ))
        )}
      </div>
    </aside>
  )
}
