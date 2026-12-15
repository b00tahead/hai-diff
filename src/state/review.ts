import { checkCopy } from '../copy/rules'
import type { Line, Scenario } from '../copy/types'

export type Decision =
  | { kind: 'undecided' }
  | { kind: 'kept'; reason: string | null }
  | { kind: 'taken' }
  | { kind: 'rewritten'; text: string; reason: string }

export type Phase = 'empty' | 'loading' | 'error' | 'review'

export type ReviewState = {
  phase: Phase
  requestedId: string | null
  scenario: Scenario | null
  decisions: Record<string, Decision>
  sealed: boolean
  errorMessage: string | null
  tab: 'review' | 'record'
}

export type ReviewAction =
  | { type: 'reset' }
  | { type: 'load-start'; id: string }
  | { type: 'load-success'; scenario: Scenario }
  | { type: 'load-error'; message: string }
  | { type: 'keep'; id: string; reason: string | null }
  | { type: 'take'; id: string }
  | { type: 'rewrite'; id: string; text: string; reason: string }
  | { type: 'seal' }
  | { type: 'set-tab'; tab: 'review' | 'record' }

export const initialState: ReviewState = {
  phase: 'empty',
  requestedId: null,
  scenario: null,
  decisions: {},
  sealed: false,
  errorMessage: null,
  tab: 'review',
}

export function decisionFor(state: ReviewState, id: string): Decision {
  return state.decisions[id] ?? { kind: 'undecided' }
}

export function chosenText(line: Line, decision: Decision): string {
  if (decision.kind === 'rewritten') return decision.text
  if (decision.kind === 'taken') return line.suggestion
  return line.current
}

export function suggestionNeedsReason(line: Line): boolean {
  return checkCopy(line.kind, line.suggestion).ok
}

export function isLineReady(line: Line, decision: Decision): boolean {
  if (decision.kind === 'undecided') return false
  if (!checkCopy(line.kind, chosenText(line, decision)).ok) return false
  if (decision.kind === 'rewritten' && decision.reason.trim() === '') return false
  if (decision.kind === 'kept' && suggestionNeedsReason(line) && !(decision.reason && decision.reason.trim())) {
    return false
  }
  return true
}

export function canSeal(scenario: Scenario, decisions: Record<string, Decision>): boolean {
  return scenario.lines.every((line) => isLineReady(line, decisions[line.id] ?? { kind: 'undecided' }))
}

export function tally(decisions: Record<string, Decision>): { human: number; model: number; open: number } {
  let human = 0
  let model = 0
  let open = 0
  for (const decision of Object.values(decisions)) {
    if (decision.kind === 'taken') model += 1
    else if (decision.kind === 'kept' || decision.kind === 'rewritten') human += 1
    else open += 1
  }
  return { human, model, open }
}

export function decisionLabel(decision: Decision): string {
  switch (decision.kind) {
    case 'undecided':
      return "You haven't decided"
    case 'kept':
      return 'You kept this'
    case 'taken':
      return 'You took the suggestion'
    case 'rewritten':
      return 'You rewrote this'
  }
}

function lineById(scenario: Scenario, id: string): Line | undefined {
  return scenario.lines.find((line) => line.id === id)
}

function withDecision(state: ReviewState, id: string, decision: Decision): ReviewState {
  return {
    ...state,
    decisions: { ...state.decisions, [id]: decision },
  }
}

export function reviewReducer(state: ReviewState, action: ReviewAction): ReviewState {
  switch (action.type) {
    case 'reset':
      return initialState
    case 'load-start':
      return {
        ...initialState,
        phase: 'loading',
        requestedId: action.id,
      }
    case 'load-success':
      return {
        ...initialState,
        phase: 'review',
        requestedId: action.scenario.id,
        scenario: action.scenario,
        decisions: Object.fromEntries(action.scenario.lines.map((line) => [line.id, { kind: 'undecided' as const }])),
      }
    case 'load-error':
      return {
        ...state,
        phase: 'error',
        scenario: null,
        decisions: {},
        sealed: false,
        errorMessage: action.message,
        tab: 'review',
      }
    case 'set-tab':
      if (state.phase !== 'review') return state
      return { ...state, tab: action.tab }
    case 'keep':
    case 'take':
    case 'rewrite':
    case 'seal': {
      if (state.phase !== 'review' || !state.scenario || state.sealed) return state
      if (action.type === 'seal') {
        if (!canSeal(state.scenario, state.decisions)) return state
        return { ...state, sealed: true, tab: 'record' }
      }

      const line = lineById(state.scenario, action.id)
      if (!line) return state

      if (action.type === 'take') {
        if (!checkCopy(line.kind, line.suggestion).ok) return state
        return withDecision(state, line.id, { kind: 'taken' })
      }

      if (action.type === 'keep') {
        if (!checkCopy(line.kind, line.current).ok) return state
        const reason = action.reason?.trim() ? action.reason.trim() : null
        if (suggestionNeedsReason(line) && !reason) return state
        return withDecision(state, line.id, { kind: 'kept', reason })
      }

      const text = action.text.trim()
      const reason = action.reason.trim()
      if (!reason || !checkCopy(line.kind, text).ok) return state
      return withDecision(state, line.id, { kind: 'rewritten', text, reason })
    }
    default:
      return state
  }
}
