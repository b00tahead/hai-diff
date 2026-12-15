export const scenarioCatalog = [
  {
    id: 'appointment',
    title: 'Appointment confirmation',
    summary: 'The screen a person sees after a visit is booked.',
  },
  {
    id: 'results',
    title: 'Lab results',
    summary: 'The screen that tells a person their results are ready.',
  },
] as const

export type ScenarioId = (typeof scenarioCatalog)[number]['id']
