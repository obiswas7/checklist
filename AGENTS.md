# AGENTS.md: instructions for coding agents

Read `SPEC.md` first. If a request falls outside its v0.1 scope, say so and
ask before building it.

## Stack and structure

- Plain HTML, CSS, and vanilla JavaScript. **Do not add frameworks, bundlers,
  or npm dependencies.** The app must keep working when `index.html` is opened
  straight from disk.
- `js/store.js` holds all task logic as **pure functions**: no DOM, no
  `localStorage`, and no mutating the arrays it is given. It is loaded as a
  classic script in the browser and with `require()` in Node.
- `js/app.js` is the only file that touches the DOM or `localStorage`.
- `styles.css` defines every color as a CSS variable in `:root`, with a dark
  version for both `prefers-color-scheme` and `[data-theme="dark"]`. If you add
  a color, add it in both places.

## Rules

- **No secrets in the repo.** No API keys or tokens, and no `.env` files
  committed. If a model is added later, read its address from a `MODEL_URL`
  setting, and the app must still work without it.
- **Keep changes small.** One issue, one branch, one PR. Don't reformat or
  refactor code you weren't asked to touch.
- **Explain commands before you run them**, especially anything that installs,
  deletes, or pushes.
- **Never render user text with `innerHTML`.** Use `textContent`.
- If you change logic in `store.js`, add or update a test in `tests/` and run
  `npm test` before saying you're done.
- Keep it accessible: real `<button>`s, visible focus styles, `aria-label`s on
  icon-only buttons, and support for `prefers-reduced-motion`.

## Commands

```bash
npm test                     # run unit tests (Node 18+)
python3 -m http.server 8000  # serve locally at http://localhost:8000
```
