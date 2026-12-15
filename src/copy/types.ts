export type CopyKind = 'instruction' | 'button' | 'error' | 'link'

export type Line = {
  id: string
  label: string
  kind: CopyKind
  current: string
  suggestion: string
  rationale: string
}

export type Provenance = {
  source: 'recorded'
  recordedOn: string
  prompt: string
}

export type Scenario = {
  id: string
  title: string
  summary: string
  provenance: Provenance
  lines: Line[]
}

export const copyKinds: CopyKind[] = ['instruction', 'button', 'error', 'link']

export function kindLabel(kind: CopyKind): string {
  switch (kind) {
    case 'instruction':
      return 'Instruction'
    case 'button':
      return 'Button'
    case 'error':
      return 'Error'
    case 'link':
      return 'Link'
  }
}
