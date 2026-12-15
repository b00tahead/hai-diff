# Oversight log

This is the record of what was generated, what was constrained, and what was rewritten while building hai-diff. The suggestions inside the app are a separate record: each scenario file stores them, and the decision record stores what a person did with them.

## Human constraints

These were set before the interface was built.

- Suggestions are recorded. The running app does not call a model, and it does not accept pasted text.
- The thing under review is interface copy: an instruction, a button name, an error, and a link.
- A suggestion may propose a line and a one-sentence rationale. It may not apply the line, skip the wording check, choose the winner, or write the reason.
- Keeping or rewriting, when the suggestion itself passed the check, requires a reason.
- Seal is unavailable until every line has a decision and the chosen text passes the same check.
- The screen has empty, loading, error, and success states. `?scenario=missing` is a real failed fetch.
- Controls come from Meridian: theme, button, switch, alert, field, textarea, dialog, and tabs. Meaning is written out (“Current,” “Suggested,” “You kept this,” “You took the suggestion,” “You rewrote this”), not conveyed by color alone.
- The decision actions use Meridian’s large button size (44px). The system’s medium size is 36px, and its own notes say to use large for the main touch target.

## What was generated

One pass wrote the suggestion text and the rationale, then saved them in:

- `public/scenarios/appointment.json`
- `public/scenarios/results.json`

The appointment prompt asked for a reschedule link whose suggestion was exactly “click here,” so the gate has a recorded line it must refuse. The lab-results prompt asked for suggestions that name the action. Neither file’s `suggestion` or `rationale` string was edited after that pass.

The current copy in those files is the existing product text the suggestion is compared with. It was written in the same pass as the surrounding scenario, not as a later rewrite of the suggestion.

The agent also generated the Vite app, the wording check in `src/copy/rules.ts`, the review reducer, and the Meridian screens.

## What was constrained or rewritten in the tool

- **Install.** `@b00tahead/meridian@0.1.1` is published to GitHub Packages. The token available here did not include `read:packages` (`permission_denied: The token provided does not match expected scopes`). The tag `v0.1.1` was cloned, built, and packed to `vendor/b00tahead-meridian-0.1.1.tgz` so install and the deploy do not need that token. The pack is the library build (JavaScript, CSS, and type declarations), not a copy of the components into this app. `.npmrc` still documents the registry for a later token-based install.
- **Rewrite field.** It starts from the current copy, not the suggestion. Taking the suggestion is a separate action, so opening Rewrite does not quietly adopt the proposal.
- **Leaving a review.** If any line has a decision, or the record is sealed, choosing another screen asks first. The decisions are the point of the tool, and clearing them is explicit.
- **Checks in the interface.** Unit tests cover the denylist and the error rule. The reducer refuses a blocked take, a reason-free keep when the suggestion passed, and a rewrite that fails the check. The screen test walks the appointment scenario: “click here” cannot be taken, an empty rewrite is rejected, and seal waits until every line is ready.

## Deploy

`npm run build` succeeds. `vercel deploy` had no saved credentials and opened a device login that stopped on Vercel’s sign-in page. The live URL is not published until that login is completed. The command to run afterward is `vercel deploy --prod --yes --name hai-diff`.

## What was not rewritten

No suggestion string was changed to make the demo pass. The appointment link suggestion is still “click here.” The wording check refuses it.

axe runs on the empty, loading, review, and error states. `color-contrast` is off in that run because jsdom does not compute used colors. Meridian already locks text and fill pairs to WCAG AA in the design system’s token tests. This app uses those tokens and does not introduce a second palette.
