import { ThemeProvider } from '@b00tahead/meridian'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import '@fontsource/ibm-plex-sans/400.css'
import '@fontsource/ibm-plex-sans/500.css'
import '@fontsource/ibm-plex-mono/400.css'
import '@b00tahead/meridian/styles.css'
import './styles.css'

const root = document.getElementById('root')
if (!root) throw new Error('Root element missing')

createRoot(root).render(
  <StrictMode>
    <ThemeProvider storageKey="hai-diff-theme">
      <App />
    </ThemeProvider>
  </StrictMode>,
)
