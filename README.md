# hai-diff

You decide which interface copy ships. A recorded suggestion can propose a line. It cannot apply that line, skip a failed wording check, or write the reason on the decision record.

Taking a suggestion that passes the check is the case where the suggestion was allowed to decide. Keeping the current copy or rewriting it is your decision. The record at the end lists both.

## Who decides

The suggestion may:

- Propose replacement text for one named line
- Include one sentence on why that wording was proposed

The suggestion may not:

- Change the current copy
- Bypass a failed wording check
- Pick the winning line
- Write the reason stored on the decision record

You:

- Choose the screen
- Keep the current copy, take the suggestion, or rewrite the line
- Give a reason when you keep or rewrite instead of a suggestion that passed the check
- Seal the record only after every line has a decision and the chosen text passes the check

The build log for those rules is in [docs/oversight.md](docs/oversight.md).

## Wording the tool will not save

The same check runs on the current copy, the suggestion, and a rewrite.

- A link or button name is blocked when the whole name is vague: “click here,” “here,” “read more,” “learn more,” “ok,” “submit,” “click,” or “go.”
- A link or button name needs at least two words.
- An error has to say what went wrong and what to do next, in at least eight words. “Error,” “Invalid,” and “Something went wrong” are blocked.
- An instruction is blocked if it says “click here.”
- Empty text is blocked.

A failing suggestion disables **Take suggestion** and explains why. A failing rewrite stays in the dialog. **Seal the record** stays unavailable until every chosen line passes.

## States

- **Empty.** No screen is selected. Choose Appointment confirmation or Lab results.
- **Loading.** The scenario file is in flight. The status is “Loading the suggestion.”
- **Error.** The file failed to load, including `?scenario=missing`. Focus moves to the error, and **Try again** reloads it.
- **Success.** Each line shows the current copy, the suggestion, and the three actions. **Seal the record** opens the decision record: how many lines you decided, and how many the suggestion was allowed to decide.

## Run it

```bash
npm install
npm test
npm run dev
```

The app runs at http://localhost:5173. Controls come from [@b00tahead/meridian](https://github.com/b00tahead/meridian) 0.1.1 (tokens, buttons, fields, dialogs, tabs, alerts, and the theme switch). IBM Plex Sans and IBM Plex Mono are loaded in the page.

This install uses a local pack of tag `v0.1.1` in `vendor/`, because GitHub Packages asked for a token with `read:packages` and the available token did not have that scope. `.npmrc` still points `@b00tahead` at GitHub Packages for a later install from the registry:

```bash
npm install @b00tahead/meridian@0.1.1
```

Set `NODE_AUTH_TOKEN` to a token with `read:packages` before that command. Do not commit the token.

## Live demo

The production build succeeds with `npm run build`. Vercel did not have a valid token on this machine, and the device login stopped on Vercel’s sign-in page, so there is no public URL yet. From this directory, after you sign in:

```bash
vercel login
vercel deploy --prod --yes --name hai-diff
```
