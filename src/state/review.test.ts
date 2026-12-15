import { describe, expect, it } from 'vitest'
import appointment from '../../public/scenarios/appointment.json'
import type { Scenario } from '../copy/types'
import { canSeal, initialState, reviewReducer, tally } from './review'

const scenario = appointment as Scenario

function loaded() {
  return reviewReducer(initialState, { type: 'load-success', scenario })
}

describe('reviewReducer', () => {
  it('does not take a suggestion that fails the check', () => {
    const next = reviewReducer(loaded(), { type: 'take', id: 'reschedule' })
    expect(next.decisions.reschedule).toEqual({ kind: 'undecided' })
  })

  it('takes a suggestion that passes', () => {
    const next = reviewReducer(loaded(), { type: 'take', id: 'date-error' })
    expect(next.decisions['date-error']).toEqual({ kind: 'taken' })
  })

  it('requires a reason to keep a line when the suggestion passed', () => {
    const rejected = reviewReducer(loaded(), { type: 'keep', id: 'confirm', reason: '   ' })
    expect(rejected.decisions.confirm).toEqual({ kind: 'undecided' })

    const kept = reviewReducer(loaded(), {
      type: 'keep',
      id: 'confirm',
      reason: 'Save and continue matches the rest of the form.',
    })
    expect(kept.decisions.confirm).toEqual({
      kind: 'kept',
      reason: 'Save and continue matches the rest of the form.',
    })
  })

  it('keeps a passing current line without a reason when the suggestion is blocked', () => {
    const next = reviewReducer(loaded(), { type: 'keep', id: 'reschedule', reason: null })
    expect(next.decisions.reschedule).toEqual({ kind: 'kept', reason: null })
  })

  it('rejects a rewrite that fails the check or omits a reason', () => {
    const noReason = reviewReducer(loaded(), { type: 'rewrite', id: 'reschedule', text: 'Change this visit', reason: ' ' })
    expect(noReason.decisions.reschedule).toEqual({ kind: 'undecided' })

    const blocked = reviewReducer(loaded(), {
      type: 'rewrite',
      id: 'reschedule',
      text: 'click here',
      reason: 'Shorter is fine.',
    })
    expect(blocked.decisions.reschedule).toEqual({ kind: 'undecided' })
  })

  it('waits to seal until every line is ready', () => {
    let state = loaded()
    expect(canSeal(scenario, state.decisions)).toBe(false)
    expect(reviewReducer(state, { type: 'seal' }).sealed).toBe(false)

    state = reviewReducer(state, { type: 'take', id: 'instructions' })
    state = reviewReducer(state, { type: 'take', id: 'date-error' })
    state = reviewReducer(state, { type: 'keep', id: 'reschedule', reason: null })
    state = reviewReducer(state, {
      type: 'rewrite',
      id: 'confirm',
      text: 'Book this visit',
      reason: 'Book is the verb people use for a visit.',
    })

    expect(canSeal(scenario, state.decisions)).toBe(true)
    const sealed = reviewReducer(state, { type: 'seal' })
    expect(sealed.sealed).toBe(true)
    expect(sealed.tab).toBe('record')
    expect(tally(sealed.decisions)).toEqual({ human: 2, model: 2, open: 0 })
    expect(reviewReducer(sealed, { type: 'take', id: 'instructions' }).decisions.instructions).toEqual({
      kind: 'taken',
    })
  })
})
