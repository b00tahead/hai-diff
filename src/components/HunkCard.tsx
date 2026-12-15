import { Alert, Button } from '@b00tahead/meridian'
import { useId, useState } from 'react'
import { checkCopy } from '../copy/rules'
import { kindLabel, type Line } from '../copy/types'
import { decisionLabel, suggestionNeedsReason, type Decision } from '../state/review'
import { DecisionDialog } from './DecisionDialog'

export function HunkCard({
  line,
  decision,
  sealed,
  onKeep,
  onTake,
  onRewrite,
}: {
  line: Line
  decision: Decision
  sealed: boolean
  onKeep: (reason: string | null) => void
  onTake: () => void
  onRewrite: (text: string, reason: string) => void
}) {
  const headingId = useId()
  const currentCheck = checkCopy(line.kind, line.current)
  const suggestionCheck = checkCopy(line.kind, line.suggestion)
  const needsReason = suggestionNeedsReason(line)
  const [dialog, setDialog] = useState<'keep' | 'rewrite' | null>(null)

  function keep() {
    if (needsReason) {
      setDialog('keep')
      return
    }
    onKeep(null)
  }

  return (
    <article className="card" aria-labelledby={headingId}>
      <p className="kicker">{kindLabel(line.kind)}</p>
      <h3 id={headingId}>{line.label}</h3>
      <p className="status">{decisionLabel(decision)}</p>
      <div className="copy-block">
        <p className="kicker">Current</p>
        <p>{line.current}</p>
      </div>
      {!currentCheck.ok ? <p>Current copy is blocked. {currentCheck.message}</p> : null}
      <div className="copy-block">
        <p className="kicker">Suggested</p>
        <p>{line.suggestion}</p>
      </div>
      <p className="muted">Why this was suggested: {line.rationale}</p>
      {!suggestionCheck.ok ? (
        <Alert variant="warning" title="The tool will not apply this">
          {suggestionCheck.message}
        </Alert>
      ) : null}
      <div className="actions">
        <Button type="button" size="lg" variant="secondary" disabled={sealed || !currentCheck.ok} onClick={keep}>
          Keep current
        </Button>
        <Button type="button" size="lg" disabled={sealed || !suggestionCheck.ok} onClick={onTake}>
          Take suggestion
        </Button>
        <Button type="button" size="lg" variant="secondary" disabled={sealed} onClick={() => setDialog('rewrite')}>
          Rewrite
        </Button>
      </div>
      {needsReason && currentCheck.ok ? (
        <p className="muted">Taking the suggestion is allowed. Keeping the current copy needs a reason.</p>
      ) : null}
      <DecisionDialog
        mode={dialog}
        line={line}
        onClose={() => setDialog(null)}
        onKeep={(reason) => {
          onKeep(reason)
          setDialog(null)
        }}
        onRewrite={(text, reason) => {
          onRewrite(text, reason)
          setDialog(null)
        }}
      />
    </article>
  )
}
