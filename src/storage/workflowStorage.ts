import { deserializeWorkflowList, serializeWorkflowList } from '../serialization/workflowSerializer'
import type { SavedWorkflow } from '../graph'

const STORAGE_KEY = 'visual-workflow.workflows'

export function loadWorkflows(): SavedWorkflow[] {
  const rawValue = localStorage.getItem(STORAGE_KEY)
  return deserializeWorkflowList(rawValue)
}

export function saveWorkflows(workflows: SavedWorkflow[]) {
  localStorage.setItem(STORAGE_KEY, serializeWorkflowList(workflows))
}

export function upsertWorkflow(workflow: SavedWorkflow): SavedWorkflow[] {
  const workflows = loadWorkflows()
  const existingIndex = workflows.findIndex((item) => item.id === workflow.id)
  const nextWorkflow = {
    ...workflow,
    updatedAt: new Date().toISOString(),
  }

  if (existingIndex >= 0) {
    workflows[existingIndex] = nextWorkflow
  } else {
    workflows.unshift(nextWorkflow)
  }

  saveWorkflows(workflows)
  return workflows
}
