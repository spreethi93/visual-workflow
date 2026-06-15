import { useContext } from 'react'
import { WorkflowEditorContext } from '../context/workflowEditorContextValue'

export function useWorkflowEditor() {
  const context = useContext(WorkflowEditorContext)

  if (!context) {
    throw new Error('useWorkflowEditor must be used within WorkflowEditorProvider')
  }

  return context
}
