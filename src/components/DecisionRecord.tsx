import type { Scenario } from '../copy/types'
import {
  chosenText,
  decisionLabel,
  tally,
  type Decision,
} from '../state/review'

function reasonText(decision: Decision): string {
  if (decision.kind === 'undecided') return 'No decision yet.'
  if (decision.kind === 'taken') return 'The suggestion was allowed, so no reason was required.'
  if (decision.kind === 'rewritten') return decision.reason
  return decision.reason ?? 'No reason was required because the suggestion did not pass the check.'
}

export function DecisionRecord({
  scenario,
  decisions,
}: {
  scenario: Scenario
  decisions: Record<string, Decision>
}) {
  const counts = tally(decisions)

  return (
    <section className="stack" aria-labelledby="record-heading">
      <h2 id="record-heading">Decision record</h2>
      <p>
        Decided by you: {counts.human}. Allowed to the suggestion: {counts.model}.
      </p>
      <dl className="record">
        {scenario.lines.map((line) => {
          const decision = decisions[line.id] ?? { kind: 'undecided' }
          const decided = decision.kind !== 'undecided'
          return (
            <div className="record-item card" key={line.id}>
              <dt>
                <h3>{line.label}</h3>
              </dt>
              <dd>{decisionLabel(decision)}</dd>
              <dd>{decided ? `Final copy: ${chosenText(line, decision)}` : 'Final copy: not chosen'}</dd>
              <dd>Reason: {reasonText(decision)}</dd>
            </div>
          )
        })}
      </dl>
    </section>
  )
}
