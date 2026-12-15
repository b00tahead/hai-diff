import { Switch, useTheme } from '@b00tahead/meridian'
import { useCallback, useEffect, useReducer, useRef } from 'react'
import { EmptyState } from './components/EmptyState'
import { ErrorState } from './components/ErrorState'
import { LoadingState } from './components/LoadingState'
import { OversightLegend } from './components/OversightLegend'
import { ReviewScreen } from './components/ReviewScreen'
import { loadScenario } from './scenarios/load'
import { initialState, reviewReducer } from './state/review'

function ThemeSwitch() {
  const { resolvedTheme, setTheme } = useTheme()
  const dark = resolvedTheme === 'dark'
  return (
    <Switch checked={dark} onChange={() => setTheme(dark ? 'light' : 'dark')}>
      Dark theme
    </Switch>
  )
}

export function App() {
  const [state, dispatch] = useReducer(reviewReducer, initialState)
  const request = useRef(0)

  const runLoad = useCallback((id: string) => {
    const current = ++request.current
    dispatch({ type: 'load-start', id })
    loadScenario(id)
      .then((scenario) => {
        if (current !== request.current) return
        dispatch({ type: 'load-success', scenario })
      })
      .catch((error: unknown) => {
        if (current !== request.current) return
        const message = error instanceof Error ? error.message : 'That scenario could not be loaded.'
        dispatch({ type: 'load-error', message })
      })
  }, [])

  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get('scenario')
    if (id) runLoad(id)
  }, [runLoad])

  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <div className="page stack-lg">
        <header className="header">
          <div className="stack">
            <p className="kicker">hai-diff</p>
            <h1>Human oversight for interface copy</h1>
          </div>
          <ThemeSwitch />
        </header>
        <main id="main" tabIndex={-1} className="stack-lg">
          <OversightLegend />
          {state.phase === 'empty' ? <EmptyState onChoose={runLoad} /> : null}
          {state.phase === 'loading' ? <LoadingState /> : null}
          {state.phase === 'error' ? (
            <ErrorState
              message={state.errorMessage ?? 'That scenario could not be loaded.'}
              onRetry={() => {
                if (state.requestedId) runLoad(state.requestedId)
              }}
            />
          ) : null}
          {state.phase === 'review' && state.scenario ? <ReviewScreen state={state} dispatch={dispatch} /> : null}
        </main>
      </div>
    </>
  )
}
