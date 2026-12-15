import { ThemeProvider } from '@b00tahead/meridian'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import appointment from '../public/scenarios/appointment.json'
import results from '../public/scenarios/results.json'
import { App } from './App'
import { axe } from './test/axe'

function renderApp() {
  return render(
    <ThemeProvider storageKey="hai-diff-test-theme">
      <App />
    </ThemeProvider>,
  )
}

function jsonResponse(data: unknown, ok = true) {
  return { ok, json: async () => data } as Response
}

beforeEach(() => {
  window.history.replaceState({}, '', '/')
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input: RequestInfo) => {
      const url = String(input)
      if (url.endsWith('/scenarios/appointment.json')) return jsonResponse(appointment)
      if (url.endsWith('/scenarios/results.json')) return jsonResponse(results)
      return jsonResponse(null, false)
    }),
  )
})

afterEach(() => {
  vi.unstubAllGlobals()
  window.history.replaceState({}, '', '/')
})

it('shows an empty state with no scenario selected', async () => {
  const { container } = renderApp()
  expect(screen.getByRole('heading', { name: 'Choose a screen' })).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Review Appointment confirmation' })).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Review Lab results' })).toBeInTheDocument()
  expect(await axe(container)).toHaveNoViolations()
})

it('shows a loading state while the scenario file is in flight', async () => {
  let resolveFetch: (value: Response) => void = () => {}
  vi.stubGlobal(
    'fetch',
    vi.fn(
      () =>
        new Promise<Response>((resolve) => {
          resolveFetch = resolve
        }),
    ),
  )
  const user = userEvent.setup()
  const { container } = renderApp()
  await user.click(screen.getByRole('button', { name: 'Review Lab results' }))
  expect(screen.getByRole('heading', { name: 'Loading the suggestion' })).toBeInTheDocument()
  expect(screen.getByRole('status')).toHaveTextContent('Loading the suggestion')
  expect(await axe(container)).toHaveNoViolations()
  resolveFetch(jsonResponse(results))
  expect(await screen.findByRole('heading', { name: 'Lab results' })).toBeInTheDocument()
})

it('shows an error state when the scenario cannot be loaded', async () => {
  window.history.replaceState({}, '', '/?scenario=missing')
  const { container } = renderApp()
  const alert = await screen.findByRole('alert')
  expect(alert).toHaveTextContent('That scenario could not be loaded.')
  const heading = screen.getByRole('heading', { name: 'The scenario did not load' })
  expect(heading.parentElement).toHaveFocus()
  expect(await axe(container)).toHaveNoViolations()
})

it('blocks an inaccessible suggestion, requires a reason to rewrite, and seals the record', async () => {
  const user = userEvent.setup()
  const { container } = renderApp()
  await user.click(screen.getByRole('button', { name: 'Review Appointment confirmation' }))

  const link = await screen.findByRole('article', { name: 'Reschedule link' })
  expect(within(link).getByRole('button', { name: 'Take suggestion' })).toBeDisabled()
  expect(within(link).getByText(/does not say where the link goes/)).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Seal the record' })).toBeDisabled()
  expect(await axe(container)).toHaveNoViolations()

  const date = screen.getByRole('article', { name: 'Date error' })
  await user.click(within(date).getByRole('button', { name: 'Rewrite' }))
  const rewrite = await screen.findByRole('dialog', { name: 'Rewrite this line' })
  await user.click(within(rewrite).getByRole('button', { name: 'Save decision' }))
  expect(within(rewrite).getByText('Add a reason. The record has to say why you changed this.')).toBeInTheDocument()
  expect(within(rewrite).getByText(/Say what went wrong and what to do next/)).toBeInTheDocument()

  await user.clear(within(rewrite).getByRole('textbox', { name: /Replacement copy/ }))
  await user.type(
    within(rewrite).getByRole('textbox', { name: /Replacement copy/ }),
    'Enter a real calendar date, including the month, the day, and the year.',
  )
  await user.type(
    within(rewrite).getByRole('textbox', { name: /^Reason/ }),
    'The visit date needs the month, day, and year spelled out.',
  )
  await user.click(within(rewrite).getByRole('button', { name: 'Save decision' }))
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  expect(within(date).getByText('You rewrote this')).toBeInTheDocument()

  const instruction = screen.getByRole('article', { name: 'Confirmation instruction' })
  await user.click(within(instruction).getByRole('button', { name: 'Take suggestion' }))
  expect(within(instruction).getByText('You took the suggestion')).toBeInTheDocument()

  const confirm = screen.getByRole('article', { name: 'Confirm button' })
  await user.click(within(confirm).getByRole('button', { name: 'Keep current' }))
  const keep = await screen.findByRole('dialog', { name: 'Keep the current copy' })
  await user.type(within(keep).getByRole('textbox', { name: /^Reason/ }), 'Save and continue matches the rest of the form.')
  await user.click(within(keep).getByRole('button', { name: 'Save decision' }))
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())

  await user.click(within(link).getByRole('button', { name: 'Keep current' }))
  expect(within(link).getByText('You kept this')).toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: 'Seal the record' }))
  expect(await screen.findByText('The record is sealed')).toBeInTheDocument()
  await user.click(screen.getByRole('tab', { name: 'Record' }))
  expect(screen.getByText('Decided by you: 3. Allowed to the suggestion: 1.')).toBeInTheDocument()
  expect(await axe(container)).toHaveNoViolations()
})
