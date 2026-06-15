import { createContext } from 'react'
import type { WorkflowEditorContextValue } from '../types'

export const WorkflowEditorContext = createContext<WorkflowEditorContextValue | null>(null)
