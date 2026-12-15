import { describe, expect, it } from 'vitest'
import { checkCopy } from './rules'

describe('checkCopy', () => {
  it('blocks an empty line', () => {
    expect(checkCopy('instruction', '   ')).toEqual({
      ok: false,
      message: 'Write the copy before it can be saved.',
    })
  })

  it('blocks vague link and button names', () => {
    expect(checkCopy('link', 'click here').ok).toBe(false)
    expect(checkCopy('link', 'Click here!').ok).toBe(false)
    expect(checkCopy('button', 'OK').ok).toBe(false)
    expect(checkCopy('button', 'Submit').ok).toBe(false)
    expect(checkCopy('link', 'Read more').ok).toBe(false)
  })

  it('blocks a one-word control name that is not on the vague list', () => {
    const result = checkCopy('button', 'Continue')
    expect(result).toEqual({
      ok: false,
      message: 'Use at least two words so the name says what will happen.',
    })
  })

  it('accepts a specific two-word control name', () => {
    expect(checkCopy('button', 'Confirm appointment')).toEqual({ ok: true })
    expect(checkCopy('link', 'Reschedule your visit')).toEqual({ ok: true })
  })

  it('blocks an error that does not explain the recovery', () => {
    expect(checkCopy('error', 'Invalid').ok).toBe(false)
    expect(checkCopy('error', 'Something went wrong.').ok).toBe(false)
    expect(checkCopy('error', 'Error').ok).toBe(false)
    expect(checkCopy('error', 'Try again later please').ok).toBe(false)
  })

  it('accepts an error that states the problem and the next step', () => {
    expect(
      checkCopy(
        'error',
        'That date is not a real calendar day. Enter the visit date as month, day, and year.',
      ),
    ).toEqual({ ok: true })
  })

  it('blocks an instruction that says click here', () => {
    expect(checkCopy('instruction', "You're all set. Click here to change this visit.").ok).toBe(false)
  })

  it('accepts an instruction that names the action', () => {
    expect(
      checkCopy('instruction', 'Your visit is booked. Use the link below if you need a different time.'),
    ).toEqual({ ok: true })
  })
})
