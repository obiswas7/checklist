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

## How to run it

There are two ways to run it. Pick whichever suits you.

### 1. Use it online (easiest)

Open **<https://obiswas7.github.io/online-web-app/>** on your phone or computer.

You don't need to install anything or make an account. Your tasks are saved in
the browser you're using, so use the same browser and device to see them again.

### 2. Download it to your computer

1. On this repo's GitHub page, click the green **Code** button and choose
   **Download ZIP**.
2. Unzip the downloaded file.
3. Open the unzipped folder and double-click **`index.html`**.

The app opens in your browser. It works offline after that; only the fonts
need the internet, and it uses system fonts if they can't load.

### Something not working?

| Problem | Fix |
| --- | --- |
| The online link shows **404** | The site may still be publishing. Wait 2 minutes and refresh. |
| My tasks disappeared | Tasks are saved per browser and device. They're gone if you used a private window or cleared your browsing data. |

## How to test it

The tests need [Node.js](https://nodejs.org/) 18 or newer. Run
`node --version` to check which one you have. There are no packages to
install.

```bash
npm test
```

The tests in `tests/store.test.js` cover the task rules: adding, completing,
renaming, deleting with undo, filtering, sorting, due dates, and recovering
from corrupt saved data. GitHub Actions runs them on every push and pull
request; the results are on the repo's **Actions** tab.

### Manual check

1. Add a task.
2. Tick it off.
3. Double-click it and rename it.
4. Delete it, then press **Undo**.
5. Reload the page and check that your list is still there.

## Publish your own copy

Fork this repo, then go to **Settings → Pages**. Set **Source** to
**Deploy from a branch**, pick the **`main`** branch and the **`/ (root)`**
folder, and click **Save**. After a minute or two, GitHub shows your copy's
link at the top of that page.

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
