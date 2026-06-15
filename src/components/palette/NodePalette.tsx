import { workflowNodeDefinitions } from '../../registry/nodeRegistry'

export function NodePalette() {
  return (
    <section className="panel">
      <p className="eyebrow">Palette</p>
      <h2>Drag nodes</h2>
      <div className="palette-list">
        {workflowNodeDefinitions.map((item) => (
          <div
            className={`palette-item ${item.paletteClassName}`}
            draggable
            key={item.type}
            onDragStart={(event) => {
              event.dataTransfer.setData('application/reactflow', item.type)
              event.dataTransfer.effectAllowed = 'move'
            }}
          >
            <strong>{item.label}</strong>
            <span>{item.description}</span>
          </div>
        ))}
      </div>
    </section>
  )
}
