import { useRef } from 'react'
import { getWorkflowNodeDefinition } from '../../registry/nodeRegistry'
import type { NodeConfigModalProps } from '../../types'

export function NodeConfigModal({ node, onClose, onSave }: NodeConfigModalProps) {
  const configInputRef = useRef<HTMLTextAreaElement>(null)

  if (!node) {
    return null
  }

  const nodeDefinition = getWorkflowNodeDefinition(node.type)
  const title = nodeDefinition?.configTitle ?? `Configure ${node.data.label}`
  const label = nodeDefinition?.configLabel ?? 'Configuration'
  const placeholder = nodeDefinition?.configPlaceholder ?? 'Enter configuration'

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={onClose}>
      <div className="modal" role="dialog" aria-modal="true" onMouseDown={(event) => event.stopPropagation()}>
        <div className="modal-header">
          <h2>{title}</h2>
          <button type="button" onClick={onClose}>
            Close
          </button>
        </div>

        <label>
          {label}
          <textarea
            autoFocus
            defaultValue={node.data.configText ?? ''}
            key={node.id}
            ref={configInputRef}
            placeholder={placeholder}
          />
        </label>

        <div className="modal-actions">
          <button type="button" onClick={onClose}>
            Cancel
          </button>
          <button
            className="primary-button"
            type="button"
            onClick={() => onSave(node.id, configInputRef.current?.value ?? '')}
          >
            Save node
          </button>
        </div>
      </div>
    </div>
  )
}
