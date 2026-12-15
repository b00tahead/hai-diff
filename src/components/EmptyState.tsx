import { Button } from '@b00tahead/meridian'
import { useId } from 'react'
import { scenarioCatalog } from '../scenarios/catalog'

export function EmptyState({ onChoose }: { onChoose: (id: string) => void }) {
  return (
    <section className="stack" aria-labelledby="empty-heading">
      <div className="stack">
        <h2 id="empty-heading">Choose a screen</h2>
        <p className="muted">
          Each screen has recorded suggestions. Nothing changes until you decide, and a line that fails the wording
          check cannot be saved.
        </p>
      </div>
      <div className="stack">
        {scenarioCatalog.map((item) => (
          <ScenarioChoice key={item.id} {...item} onChoose={onChoose} />
        ))}
      </div>
    </section>
  )
}

function ScenarioChoice({
  id,
  title,
  summary,
  onChoose,
}: {
  id: string
  title: string
  summary: string
  onChoose: (id: string) => void
}) {
  const summaryId = useId()
  return (
    <article className="card">
      <h3>{title}</h3>
      <p id={summaryId} className="muted">
        {summary}
      </p>
      <div className="actions">
        <Button type="button" size="lg" variant="secondary" aria-describedby={summaryId} onClick={() => onChoose(id)}>
          Review {title}
        </Button>
      </div>
    </article>
  )
}
