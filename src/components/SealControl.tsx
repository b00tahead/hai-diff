import { Button } from '@b00tahead/meridian'
import { useId } from 'react'

export function SealControl({
  ready,
  sealed,
  onSeal,
}: {
  ready: boolean
  sealed: boolean
  onSeal: () => void
}) {
  const hintId = useId()
  if (sealed) return null

  return (
    <div className="stack">
      <Button
        type="button"
        size="lg"
        disabled={!ready}
        aria-describedby={ready ? undefined : hintId}
        onClick={onSeal}
      >
        Seal the record
      </Button>
      {ready ? (
        <p className="muted">Every line has a decision the wording check allows.</p>
      ) : (
        <p id={hintId} className="muted">
          Decide every line with copy the check allows before sealing.
        </p>
      )}
    </div>
  )
}
