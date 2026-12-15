import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  Textarea,
} from '@b00tahead/meridian'
import { useEffect, useRef, useState } from 'react'
import { checkCopy } from '../copy/rules'
import type { Line } from '../copy/types'

export function DecisionDialog({
  mode,
  line,
  onClose,
  onKeep,
  onRewrite,
}: {
  mode: 'keep' | 'rewrite' | null
  line: Line
  onClose: () => void
  onKeep: (reason: string) => void
  onRewrite: (text: string, reason: string) => void
}) {
  const [text, setText] = useState(line.current)
  const [reason, setReason] = useState('')
  const [copyError, setCopyError] = useState<string | null>(null)
  const [reasonError, setReasonError] = useState<string | null>(null)
  const copyRef = useRef<HTMLTextAreaElement>(null)
  const reasonRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (!mode) return
    setText(line.current)
    setReason('')
    setCopyError(null)
    setReasonError(null)
  }, [mode, line])

  function save() {
    const nextReason = reason.trim()
    const reasonMessage = nextReason ? null : 'Add a reason. The record has to say why you changed this.'

    if (mode === 'keep') {
      setReasonError(reasonMessage)
      if (reasonMessage) {
        reasonRef.current?.focus()
        return
      }
      onKeep(nextReason)
      return
    }

    const nextText = text.trim()
    const copyCheck = checkCopy(line.kind, nextText)
    const nextCopyError = copyCheck.ok ? null : copyCheck.message
    setCopyError(nextCopyError)
    setReasonError(reasonMessage)
    if (nextCopyError) {
      copyRef.current?.focus()
      return
    }
    if (reasonMessage) {
      reasonRef.current?.focus()
      return
    }
    onRewrite(nextText, nextReason)
  }

  return (
    <Dialog open={mode !== null} onOpenChange={(open) => { if (!open) onClose() }}>
      <DialogContent className="dialog-panel">
        <div className="stack">
          <DialogTitle>{mode === 'keep' ? 'Keep the current copy' : 'Rewrite this line'}</DialogTitle>
          <DialogDescription>
            {mode === 'keep'
              ? 'The suggestion passed the check. Say why you are keeping the current copy instead.'
              : 'Write the line people will see, and say why you are not taking the suggestion.'}
          </DialogDescription>
          {mode === 'rewrite' ? (
            <Field invalid={copyError !== null} required>
              <FieldLabel>Replacement copy</FieldLabel>
              <FieldDescription>The wording check runs again before this can be saved.</FieldDescription>
              <Textarea ref={copyRef} rows={4} value={text} onChange={(event) => setText(event.target.value)} />
              <FieldError>{copyError}</FieldError>
            </Field>
          ) : (
            <div className="copy-block">
              <p className="kicker">Current</p>
              <p>{line.current}</p>
            </div>
          )}
          <Field invalid={reasonError !== null} required>
            <FieldLabel>Reason</FieldLabel>
            <FieldDescription>This is stored on the decision record. The suggestion cannot write it.</FieldDescription>
            <Textarea ref={reasonRef} rows={3} value={reason} onChange={(event) => setReason(event.target.value)} />
            <FieldError>{reasonError}</FieldError>
          </Field>
          <div className="actions">
            <Button type="button" size="lg" onClick={save}>
              Save decision
            </Button>
            <DialogClose>
              <Button type="button" size="lg" variant="secondary">
                Cancel
              </Button>
            </DialogClose>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
