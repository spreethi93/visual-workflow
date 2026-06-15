import { WorkflowEditor } from './components/WorkflowEditor'
import { WorkflowEditorProvider } from './context/WorkflowEditorContext'

function App() {
  return (
    <WorkflowEditorProvider>
      <WorkflowEditor />
    </WorkflowEditorProvider>
  )
}

export default App
