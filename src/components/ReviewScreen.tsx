import {
  Alert,
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  Tab,
  TabList,
  TabPanel,
  Tabs,
} from '@b00tahead/meridian'
import { useState } from 'react'
import { canSeal, decisionFor, tally, type ReviewAction, type ReviewState } from '../state/review'
import { DecisionRecord } from './DecisionRecord'
import { HunkCard } from './HunkCard'
import { SealControl } from './SealControl'

function sealSummary(human: number, model: number): string {
  const humanUnit = human === 1 ? 'line' : 'lines'
  const modelUnit = model === 1 ? 'line' : 'lines'
  return `You decided ${human} ${humanUnit}. The suggestion was allowed on ${model} ${modelUnit}.`
}

export function ReviewScreen({
  state,
  dispatch,
}: {
  state: ReviewState
  dispatch: (action: ReviewAction) => void
}) {
  const scenario = state.scenario
  const [leaveOpen, setLeaveOpen] = useState(false)
  if (!scenario) return null

  const counts = tally(state.decisions)
  const ready = canSeal(scenario, state.decisions)
  const dirty = state.sealed || Object.values(state.decisions).some((decision) => decision.kind !== 'undecided')

  function leave() {
    if (!dirty) {
      dispatch({ type: 'reset' })
      return
    }
    setLeaveOpen(true)
  }

  return (
    <div className="stack-lg">
      {state.sealed ? <Alert variant="success" title="The record is sealed">{sealSummary(counts.human, counts.model)}</Alert> : null}
      <div className="stack">
        <h2>{scenario.title}</h2>
        <p className="muted">{scenario.summary}</p>
        <p className="muted">Recorded on {scenario.provenance.recordedOn}. The app does not call a model.</p>
        <details>
          <summary>How this suggestion was recorded</summary>
          <p>{scenario.provenance.prompt}</p>
        </details>
        <div className="actions">
          <Button type="button" variant="ghost" onClick={leave}>
            Choose another screen
          </Button>
        </div>
      </div>
      <Tabs
        value={state.tab}
        onValueChange={(value) => dispatch({ type: 'set-tab', tab: value === 'record' ? 'record' : 'review' })}
      >
        <TabList label="Review sections">
          <Tab value="review">Review</Tab>
          <Tab value="record">Record</Tab>
        </TabList>
        <TabPanel value="review" className="stack">
          <div className="stack">
            {scenario.lines.map((line) => (
              <HunkCard
                key={line.id}
                line={line}
                decision={decisionFor(state, line.id)}
                sealed={state.sealed}
                onKeep={(reason) => dispatch({ type: 'keep', id: line.id, reason })}
                onTake={() => dispatch({ type: 'take', id: line.id })}
                onRewrite={(text, reason) => dispatch({ type: 'rewrite', id: line.id, text, reason })}
              />
            ))}
          </div>
        </TabPanel>
        <TabPanel value="record">
          <DecisionRecord scenario={scenario} decisions={state.decisions} />
        </TabPanel>
      </Tabs>
      <SealControl ready={ready} sealed={state.sealed} onSeal={() => dispatch({ type: 'seal' })} />
      <Dialog open={leaveOpen} onOpenChange={setLeaveOpen}>
        <DialogContent className="dialog-panel">
          <div className="stack">
            <DialogTitle>Leave this review?</DialogTitle>
            <DialogDescription>Decisions on this screen will be cleared.</DialogDescription>
            <div className="actions">
              <DialogClose>
                <Button type="button" size="lg" variant="secondary">
                  Stay
                </Button>
              </DialogClose>
              <Button
                type="button"
                size="lg"
                variant="danger"
                onClick={() => {
                  setLeaveOpen(false)
                  dispatch({ type: 'reset' })
                }}
              >
                Leave review
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
