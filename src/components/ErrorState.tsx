import { Alert, Button } from '@b00tahead/meridian'
import { useEffect, useRef } from 'react'

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  const regionRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    regionRef.current?.focus()
  }, [])

  return (
    <div ref={regionRef} tabIndex={-1} className="stack">
      <h2 className="sr-only">The scenario did not load</h2>
      <Alert variant="danger" title="The scenario did not load">
        {message}
      </Alert>
      <div className="actions">
        <Button type="button" size="lg" onClick={onRetry}>
          Try again
        </Button>
      </div>
    </div>
  )
}
