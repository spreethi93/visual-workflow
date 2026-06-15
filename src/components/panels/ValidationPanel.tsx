import type { ValidationPanelProps } from '../../types'

export function ValidationPanel({ errors }: ValidationPanelProps) {
  return (
    <section className="panel validation-panel">
      <p className="eyebrow">Validation</p>
      <h2>Errors</h2>

      {errors.length === 0 ? (
        <p className="empty-state">No validation errors yet.</p>
      ) : (
        <ul>
          {errors.map((error) => (
            <li key={error.id}>{error.message}</li>
          ))}
        </ul>
      )}
    </section>
  )
}
