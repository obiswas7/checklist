# SPEC: Checklist

## Scope sentence

> Students like me waste time keeping to-dos scattered across sticky notes, texts
> to ourselves, and half a dozen apps that want an account first. The smallest
> version is **one web page** that **lets you add, check off, and clear tasks,
> saved in your browser with no sign-up**.

## Problem

Writing down a task should take two seconds. Most to-do apps ask you to sign up,
choose a workspace, or install something before you can type one line. So tasks
end up spread across places you then have to remember to check.

## Target user

A student (or anyone) who wants one quick list for today and this week. They
open a link, type, and close the tab. They don't need accounts, sharing, or
projects.

## Features in v0.1 (three at most)

1. **Capture**: type a task and press Enter. You can also set a priority
   (low, medium, high) and a due date.
2. **Complete and review**: tick tasks off. Filter All, To do, or Done, see a
   progress ring, and get "Today" and "Overdue" labels on due dates.
3. **Keep and tidy**: everything is saved in `localStorage` automatically.
   Rename a task with a double-click, delete it (with an Undo), and clear
   finished tasks.

## Out of scope for v0.1

- Accounts, login, and syncing between devices
- Sharing lists or collaborating
- Several lists or projects, tags, and subtasks
- Reminders and notifications
- Drag-and-drop reordering
- Any LLM feature. (A possible v0.2 idea is an optional "plan my day" summary
  called through a `MODEL_URL` setting. The app must keep working without it.)

## Tech stack

- Plain HTML, CSS, and JavaScript, with **no build step and no dependencies**
- `js/store.js`: pure functions for all task logic, so it can be tested in Node
- `js/app.js`: the browser layer (DOM, events, `localStorage`)
- Tests use Node's built-in `node:test` runner (Node 18 or newer)
- Hosting: GitHub Pages, a free static site, so nothing runs on the user's laptop

## How to run

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
```

Then visit <http://localhost:8000>.

## How to test

```bash
npm test
```

The tests cover the task rules: creating, toggling, renaming, deleting with
undo, filtering, sorting, due-date status, and loading corrupt saved data.
GitHub Actions runs `npm test` on every push to `main` and on every pull request.

Manual check before each release: add a task, tick it off, rename it, delete it
and press Undo, then reload the page and confirm the list is the same.

## Proposed GitHub issues (one PR each)

1. **Add, complete, and delete tasks with localStorage persistence**: the
   smallest working version.
2. **Filters (All / To do / Done) and "Clear done"**
3. **Priority and due dates**, with Today, Tomorrow, and Overdue labels
4. **Inline rename and undo on delete**
5. **Unit tests for `store.js` plus a GitHub Actions workflow**
