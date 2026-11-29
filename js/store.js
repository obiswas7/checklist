/*
 * store.js: the pure task logic for Checkmate.
 *
 * Every function takes plain data and returns new data; nothing here touches
 * the DOM or localStorage. That keeps the rules easy to test (see tests/).
 * Loaded as a classic <script> in the browser (exposes window.TodoStore) and
 * with require() in Node.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.TodoStore = api;
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  const MAX_TITLE = 200;
  const PRIORITIES = ["none", "low", "medium", "high"];
  const PRIORITY_RANK = { high: 0, medium: 1, low: 2, none: 3 };
  const FILTERS = ["all", "active", "done"];

  function makeId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  /** Normalise user input into a title, or return null if it is empty. */
  function cleanTitle(raw) {
    if (typeof raw !== "string") return null;
    const title = raw.replace(/\s+/g, " ").trim().slice(0, MAX_TITLE);
    return title.length ? title : null;
  }

  function isValidDate(value) {
    return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) &&
      !Number.isNaN(Date.parse(value + "T00:00:00"));
  }

  /** Build a new task. Returns null when the title is empty. */
  function createTask(rawTitle, options = {}) {
    const title = cleanTitle(rawTitle);
    if (!title) return null;
    const priority = PRIORITIES.includes(options.priority) ? options.priority : "none";
    return {
      id: options.id || makeId(),
      title,
      done: false,
      priority,
      due: isValidDate(options.due) ? options.due : null,
      createdAt: options.now ?? Date.now(),
      completedAt: null,
    };
  }

  function addTask(tasks, task) {
    return task ? [task, ...tasks] : tasks;
  }

  function toggleTask(tasks, id, now = Date.now()) {
    return tasks.map((t) =>
      t.id === id ? { ...t, done: !t.done, completedAt: t.done ? null : now } : t
    );
  }

  /** Rename a task. An empty title leaves the list unchanged. */
  function updateTitle(tasks, id, rawTitle) {
    const title = cleanTitle(rawTitle);
    if (!title) return tasks;
    return tasks.map((t) => (t.id === id ? { ...t, title } : t));
  }

  /** Remove a task; returns what was removed and where, so it can be undone. */
  function removeTask(tasks, id) {
    const index = tasks.findIndex((t) => t.id === id);
    if (index === -1) return { tasks, removed: null, index: -1 };
    return {
      tasks: tasks.slice(0, index).concat(tasks.slice(index + 1)),
      removed: tasks[index],
      index,
    };
  }

  function restoreTask(tasks, task, index) {
    if (!task || tasks.some((t) => t.id === task.id)) return tasks;
    const at = Math.max(0, Math.min(index, tasks.length));
    return [...tasks.slice(0, at), task, ...tasks.slice(at)];
  }

  function clearCompleted(tasks) {
    return tasks.filter((t) => !t.done);
  }

  function filterTasks(tasks, filter) {
    if (filter === "active") return tasks.filter((t) => !t.done);
    if (filter === "done") return tasks.filter((t) => t.done);
    return tasks.slice();
  }

  /**
   * Display order: open tasks first (priority, then due date, then newest),
   * finished tasks after (most recently finished first).
   */
  function sortTasks(tasks) {
    return tasks.slice().sort((a, b) => {
      if (a.done !== b.done) return a.done ? 1 : -1;
      if (a.done) return (b.completedAt || 0) - (a.completedAt || 0);
      const p = PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
      if (p) return p;
      if (a.due !== b.due) {
        if (!a.due) return 1;
        if (!b.due) return -1;
        return a.due < b.due ? -1 : 1;
      }
      return b.createdAt - a.createdAt;
    });
  }

  function countTasks(tasks) {
    const done = tasks.filter((t) => t.done).length;
    return { all: tasks.length, active: tasks.length - done, done };
  }

  /** Local calendar date as YYYY-MM-DD. */
  function toDateKey(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  /** How a due date relates to today: overdue, today, tomorrow, upcoming, or null. */
  function dueStatus(due, today = new Date()) {
    if (!isValidDate(due)) return null;
    const todayKey = toDateKey(today);
    const tomorrow = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
    if (due < todayKey) return "overdue";
    if (due === todayKey) return "today";
    if (due === toDateKey(tomorrow)) return "tomorrow";
    return "upcoming";
  }

  /** Parse saved JSON; anything malformed is dropped instead of crashing the app. */
  function parseTasks(json) {
    let data;
    try {
      data = JSON.parse(json);
    } catch {
      return [];
    }
    if (!Array.isArray(data)) return [];
    return data
      .filter((t) => t && typeof t.id === "string" && cleanTitle(t.title))
      .map((t) => ({
        id: t.id,
        title: cleanTitle(t.title),
        done: Boolean(t.done),
        priority: PRIORITIES.includes(t.priority) ? t.priority : "none",
        due: isValidDate(t.due) ? t.due : null,
        createdAt: Number(t.createdAt) || 0,
        completedAt: t.done ? Number(t.completedAt) || 0 : null,
      }));
  }

  return {
    MAX_TITLE, PRIORITIES, FILTERS,
    cleanTitle, createTask, addTask, toggleTask, updateTitle, removeTask,
    restoreTask, clearCompleted, filterTasks, sortTasks, countTasks,
    dueStatus, toDateKey, parseTasks,
  };
});
