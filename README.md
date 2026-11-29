# Checklist ✓

**A calm, fast checklist that lives in your browser. No sign-up, no install.**

### ▶ [Open the app](https://obiswas7.github.io/online-web-app/)

Works on phone and desktop. Just open the link; your tasks are saved in your own browser.

![Checklist screenshot](docs/screenshot.png)

## Why

Writing down a task should take two seconds. Most to-do apps want an account,
a workspace, or an install first, so my tasks ended up scattered across sticky
notes and texts to myself. Checklist is one page: open it, type, press Enter.
Your list stays saved in your browser.

## Features

- **Quick capture**: type and press <kbd>Enter</kbd>. You can add a priority
  (Low, Medium, High) and a due date.
- **Smart ordering**: high-priority and soon-due tasks rise to the top, and
  finished tasks sink to the bottom.
- **Due-date labels**: *Today*, *Tomorrow*, and a red *Overdue*.
- **Progress ring** and a daily summary ("3 tasks to go, 1 overdue").
- **Filters** for All, To do, and Done, plus **Clear done**.
- **Rename** by double-clicking a task (or focus it and press Enter).
- **Undo** when you delete a task by mistake.
- **Light and dark themes**: follows your system setting, with a toggle.
- **Keyboard friendly**: press <kbd>/</kbd> anywhere to start a new task.
- Works on phones, respects *reduce motion*, and keeps all data on your device.

## Run it

**Just want to use it?** Open <https://obiswas7.github.io/online-web-app/>.
Nothing to install.

**Want to run or change the code yourself?** You only need a web browser.

**Option 1: open the file.** Download or clone the repo, then double-click
`index.html`.

**Option 2: run a local server.**

```bash
git clone https://github.com/obiswas7/online-web-app.git
cd online-web-app
python3 -m http.server 8000
```

Then open <http://localhost:8000>.

**Option 3: GitHub Pages.** In the repo, go to *Settings → Pages* and choose
*Deploy from a branch → `main` / root*. Anyone can then use the app from the
link GitHub gives you, with nothing to install.

## Test it

Requires Node 18 or newer. There is nothing to install.

```bash
npm test
```

The tests in `tests/store.test.js` cover the task rules: adding, completing,
renaming, deleting with undo, filtering, sorting, due dates, and recovering
from corrupt saved data. GitHub Actions runs them on every push and pull request.

## How it's built

| File | Role |
| --- | --- |
| `index.html` | Page structure |
| `styles.css` | Design tokens, light and dark themes, animations |
| `js/store.js` | Pure task logic (tested) |
| `js/app.js` | Connects the logic to the page and to `localStorage` |
| `SPEC.md` | Scope, features, what's out of scope |
| `AGENTS.md` | Instructions for the coding agent |

## Limitations and next steps

- Data lives in **one browser on one device**. Clearing site data erases it,
  and it doesn't sync.
- One list only. There are no projects or tags yet.
- Ideas for later: drag to reorder, export and import as JSON, and an optional
  AI "plan my day" summary through a `MODEL_URL` setting.

Found a bug or a confusing step? Please [open an issue](https://github.com/obiswas7/online-web-app/issues).
