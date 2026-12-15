import { configureAxe } from 'jest-axe'

// jsdom does not compute used colors, so contrast is enforced by Meridian's token tests
// rather than this run. The other rules still run against the rendered states.
export const axe = configureAxe({
  rules: {
    'color-contrast': { enabled: false },
  },
})
