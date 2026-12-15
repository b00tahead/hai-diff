import type { CopyKind } from './types'

export type CopyCheck = { ok: true } | { ok: false; message: string }

const vagueNames = new Set([
  'click here',
  'here',
  'read more',
  'learn more',
  'ok',
  'submit',
  'click',
  'go',
])

function normalize(text: string): string {
  return text.trim().replace(/[.!?]+$/g, '').replace(/\s+/g, ' ').toLowerCase()
}

function wordCount(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length
}

export function checkCopy(kind: CopyKind, text: string): CopyCheck {
  if (text.trim() === '') {
    return { ok: false, message: 'Write the copy before it can be saved.' }
  }

  if (kind === 'link' || kind === 'button') {
    const name = normalize(text)
    if (vagueNames.has(name)) {
      const where =
        kind === 'link' ? 'where the link goes' : 'what the button will do'
      return {
        ok: false,
        message: `The name is “${text.trim()}”, which does not say ${where}.`,
      }
    }
    if (wordCount(text) < 2) {
      return {
        ok: false,
        message: 'Use at least two words so the name says what will happen.',
      }
    }
  }

  if (kind === 'error') {
    const name = normalize(text)
    if (name === 'error' || name === 'invalid' || name === 'something went wrong' || wordCount(text) < 8) {
      return {
        ok: false,
        message: 'Say what went wrong and what to do next. Use at least eight words.',
      }
    }
  }

  if (kind === 'instruction' && normalize(text).includes('click here')) {
    return {
      ok: false,
      message: 'This instruction says “click here”. Describe the action instead.',
    }
  }

  return { ok: true }
}
