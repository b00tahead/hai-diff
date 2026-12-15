import { copyKinds, type CopyKind, type Line, type Scenario } from '../copy/types'

export class ScenarioLoadError extends Error {
  constructor(message = 'That scenario could not be loaded.') {
    super(message)
    this.name = 'ScenarioLoadError'
  }
}

function isKind(value: unknown): value is CopyKind {
  return typeof value === 'string' && copyKinds.includes(value as CopyKind)
}

function isLine(value: unknown): value is Line {
  if (!value || typeof value !== 'object') return false
  const line = value as Line
  return (
    typeof line.id === 'string' &&
    line.id !== '' &&
    typeof line.label === 'string' &&
    isKind(line.kind) &&
    typeof line.current === 'string' &&
    typeof line.suggestion === 'string' &&
    typeof line.rationale === 'string'
  )
}

function isScenario(value: unknown): value is Scenario {
  if (!value || typeof value !== 'object') return false
  const scenario = value as Scenario
  return (
    typeof scenario.id === 'string' &&
    typeof scenario.title === 'string' &&
    typeof scenario.summary === 'string' &&
    scenario.provenance?.source === 'recorded' &&
    typeof scenario.provenance.recordedOn === 'string' &&
    typeof scenario.provenance.prompt === 'string' &&
    Array.isArray(scenario.lines) &&
    scenario.lines.length > 0 &&
    scenario.lines.every(isLine)
  )
}

export async function loadScenario(id: string): Promise<Scenario> {
  let response: Response
  try {
    response = await fetch(`/scenarios/${id}.json`)
  } catch {
    throw new ScenarioLoadError()
  }

  if (!response.ok) throw new ScenarioLoadError()

  let data: unknown
  try {
    data = await response.json()
  } catch {
    throw new ScenarioLoadError()
  }

  if (!isScenario(data) || data.id !== id) throw new ScenarioLoadError()
  return data
}
