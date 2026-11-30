/* app.js: connects the page to the pure logic in store.js. */
(function () {
  "use strict";
  const S = window.TodoStore;
  const KEY = "checklist.tasks.v1";
  const THEME_KEY = "checklist.theme";
  const PRIORITY_LABEL = { none: "Priority", low: "Low", medium: "Medium", high: "High" };
  const NEXT_PRIORITY = { none: "low", low: "medium", medium: "high", high: "none" };

  const $ = (id) => document.getElementById(id);
  const els = {
    form: $("composer"), title: $("new-title"), add: $("add-btn"),
    priority: $("priority-btn"), priorityText: $("priority-text"),
    due: $("new-due"), dueText: $("due-text"), dueChip: $("due-chip"), dueClear: $("due-clear"),
    filters: $("filters"), clearDone: $("clear-done"),
    list: $("list"), empty: $("empty"), emptyTitle: $("empty-title"), emptyText: $("empty-text"),
    greeting: $("greeting"), today: $("today-label"), summary: $("summary"),
    ring: $("ring"), ringFill: $("ring-fill"), ringPct: $("ring-pct"),
    toast: $("toast"), toastText: $("toast-text"), toastUndo: $("toast-undo"),
    theme: $("theme-toggle"), template: $("task-template"),
  };

  // ---------- state ----------
  let tasks = load();
  let filter = "all";
  let draftPriority = "none";
  let justToggled = null;
  let undo = null; // { task, index, timer }

  // First visit only: a few example tasks that show what the app can do.
  function starterTasks() {
    const now = Date.now();
    const day = (offset) => {
      const d = new Date();
      d.setDate(d.getDate() + offset);
      return S.toDateKey(d);
    };
    const list = [
      S.createTask("Tick this circle to finish a task", { priority: "high", due: day(0), now: now }),
      S.createTask("Double-click this text to rename it", { priority: "medium", now: now - 1 }),
      S.createTask("Hover and press the bin to delete (you can undo)", { priority: "low", due: day(1), now: now - 2 }),
      S.createTask("Press / anywhere to add a new task", { now: now - 3 }),
      S.createTask("Open Checklist", { now: now - 4 }),
    ];
    return S.toggleTask(list, list[4].id, now);
  }

  function load() {
    try {
      const saved = localStorage.getItem(KEY);
      return saved === null ? starterTasks() : S.parseTasks(saved);
    } catch {
      return starterTasks();
    }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(tasks)); } catch { /* private mode: keep in memory */ }
  }
  function commit(next) {
    tasks = next;
    save();
    render();
  }

  // ---------- formatting ----------
  const dayFmt = new Intl.DateTimeFormat(undefined, { weekday: "long", month: "long", day: "numeric" });
  const shortFmt = new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" });

  function formatDue(due) {
    const status = S.dueStatus(due);
    if (status === "today") return "Today";
    if (status === "tomorrow") return "Tomorrow";
    const label = shortFmt.format(new Date(due + "T00:00:00"));
    return status === "overdue" ? `Overdue · ${label}` : label;
  }

  function greetingFor(hour) {
    if (hour < 5) return "Late night.";
    if (hour < 12) return "Good morning.";
    if (hour < 18) return "Good afternoon.";
    return "Good evening.";
  }

  // ---------- rendering ----------
  function renderHeader(counts) {
    const now = new Date();
    els.today.textContent = dayFmt.format(now);
    els.greeting.textContent = greetingFor(now.getHours());

    const overdue = tasks.filter((t) => !t.done && S.dueStatus(t.due) === "overdue").length;
    let text;
    if (!counts.all) text = "Nothing on your list yet.";
    else if (!counts.active) text = "Everything's done. Enjoy the quiet.";
    else {
      text = `${counts.active} ${counts.active === 1 ? "task" : "tasks"} to go`;
      if (overdue) text += `, ${overdue} overdue`;
      text += ".";
    }
    els.summary.textContent = text;

    const pct = counts.all ? Math.round((counts.done / counts.all) * 100) : 0;
    const circumference = 2 * Math.PI * 52;
    els.ringFill.style.strokeDasharray = circumference;
    els.ringFill.style.strokeDashoffset = circumference * (1 - pct / 100);
    els.ringPct.textContent = pct;
    els.ring.setAttribute("aria-label", `${pct} percent complete`);
    els.ring.classList.toggle("complete", counts.all > 0 && pct === 100);
  }

  function renderFilters(counts) {
    for (const btn of els.filters.querySelectorAll("button")) {
      const on = btn.dataset.filter === filter;
      btn.setAttribute("aria-selected", String(on));
      btn.querySelector("em").textContent = counts[btn.dataset.filter];
    }
    els.filters.dataset.active = filter;
    els.clearDone.hidden = counts.done === 0;
  }

  function buildTask(task) {
    const li = els.template.content.firstElementChild.cloneNode(true);
    li.dataset.id = task.id;
    li.classList.toggle("done", task.done);
    li.classList.add(`p-${task.priority}`);
    if (task.id === justToggled && task.done) li.classList.add("pop");

    const check = li.querySelector(".check");
    check.setAttribute("role", "checkbox");
    check.setAttribute("aria-checked", String(task.done));
    check.setAttribute("aria-label", `Mark "${task.title}" as ${task.done ? "not done" : "done"}`);

    const title = li.querySelector(".task-title");
    title.textContent = task.title;
    title.title = "Double-click (or Enter) to rename";
    title.tabIndex = 0;

    const meta = li.querySelector(".task-meta");
    if (task.priority !== "none") {
      const tag = document.createElement("span");
      tag.className = `tag tag-${task.priority}`;
      tag.textContent = PRIORITY_LABEL[task.priority];
      meta.append(tag);
    }
    if (task.due) {
      const tag = document.createElement("span");
      const status = S.dueStatus(task.due);
      tag.className = `tag tag-due ${task.done ? "" : "due-" + status}`;
      tag.textContent = formatDue(task.due);
      meta.append(tag);
    }
    if (!meta.childElementCount) meta.remove();

    li.querySelector(".del").setAttribute("aria-label", `Delete "${task.title}"`);
    return li;
  }

  function render() {
    const counts = S.countTasks(tasks);
    renderHeader(counts);
    renderFilters(counts);

    const visible = S.sortTasks(S.filterTasks(tasks, filter));
    els.list.replaceChildren(...visible.map(buildTask));
    justToggled = null;

    const isEmpty = visible.length === 0;
    els.empty.hidden = !isEmpty;
    els.list.hidden = isEmpty;
    if (isEmpty) {
      if (!counts.all) {
        els.emptyTitle.textContent = "A clear list.";
        els.emptyText.innerHTML = "Add your first task above. Press <kbd>/</kbd> anywhere to jump to it.";
      } else if (filter === "active") {
        els.emptyTitle.textContent = "All caught up.";
        els.emptyText.textContent = "Nothing left to do. Nice work.";
      } else {
        els.emptyTitle.textContent = "Nothing finished yet.";
        els.emptyText.textContent = "Tick something off and it will show up here.";
      }
    }
  }

  // ---------- composer ----------
  function syncComposer() {
    els.add.disabled = !S.cleanTitle(els.title.value);
    els.priority.dataset.priority = draftPriority;
    els.priorityText.textContent = PRIORITY_LABEL[draftPriority];
    els.priority.setAttribute("aria-label", `Priority: ${draftPriority}. Click to change.`);
    const due = els.due.value;
    els.dueText.textContent = due ? formatDue(due) : "Due date";
    els.dueChip.classList.toggle("set", Boolean(due));
    els.dueClear.hidden = !due;
  }

  els.title.addEventListener("input", syncComposer);
  els.due.addEventListener("change", syncComposer);
  els.dueClear.addEventListener("click", () => { els.due.value = ""; syncComposer(); els.title.focus(); });
  els.priority.addEventListener("click", () => {
    draftPriority = NEXT_PRIORITY[draftPriority];
    syncComposer();
  });

  els.form.addEventListener("submit", (e) => {
    e.preventDefault();
    const task = S.createTask(els.title.value, { priority: draftPriority, due: els.due.value || null });
    if (!task) { els.title.focus(); return; }
    if (filter === "done") filter = "all";
    commit(S.addTask(tasks, task));
    const li = els.list.querySelector(`[data-id="${task.id}"]`);
    if (li) li.classList.add("enter");
    els.title.value = "";
    els.due.value = "";
    draftPriority = "none";
    syncComposer();
    els.title.focus();
  });

  // ---------- list interactions ----------
  els.list.addEventListener("click", (e) => {
    const li = e.target.closest(".task");
    if (!li) return;
    const id = li.dataset.id;
    if (e.target.closest(".check")) {
      justToggled = id;
      commit(S.toggleTask(tasks, id));
      const again = els.list.querySelector(`[data-id="${id}"] .check`);
      if (again) again.focus();
    } else if (e.target.closest(".del")) {
      deleteTask(id, li);
    }
  });

  els.list.addEventListener("dblclick", (e) => {
    const title = e.target.closest(".task-title");
    if (title) startEdit(title.closest(".task"));
  });

  els.list.addEventListener("keydown", (e) => {
    const title = e.target.closest(".task-title");
    if (title && !title.isContentEditable && (e.key === "Enter" || e.key === "F2")) {
      e.preventDefault();
      startEdit(title.closest(".task"));
    }
  });

  function startEdit(li) {
    const title = li.querySelector(".task-title");
    const id = li.dataset.id;
    const original = title.textContent;
    li.classList.add("editing");
    title.contentEditable = "plaintext-only";
    if (title.contentEditable !== "plaintext-only") title.contentEditable = "true";
    title.focus();
    const range = document.createRange();
    range.selectNodeContents(title);
    const sel = getSelection();
    sel.removeAllRanges();
    sel.addRange(range);

    let finished = false;
    const finish = (keep) => {
      if (finished) return;
      finished = true;
      title.removeEventListener("keydown", onKey);
      title.removeEventListener("blur", onBlur);
      const next = keep ? S.updateTitle(tasks, id, title.textContent) : tasks;
      if (next === tasks) title.textContent = original;
      commit(next);
    };
    const onKey = (ev) => {
      if (ev.key === "Enter") { ev.preventDefault(); finish(true); }
      if (ev.key === "Escape") { ev.preventDefault(); finish(false); }
    };
    const onBlur = () => finish(true);
    title.addEventListener("keydown", onKey);
    title.addEventListener("blur", onBlur);
  }

  function deleteTask(id, li) {
    const apply = () => {
      const result = S.removeTask(tasks, id);
      if (!result.removed) return;
      commit(result.tasks);
      showUndo(result.removed, result.index);
    };
    if (li && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      li.classList.add("leave");
      li.addEventListener("animationend", apply, { once: true });
    } else apply();
  }

  // ---------- undo toast ----------
  function showUndo(task, index) {
    clearTimeout(undo && undo.timer);
    undo = { task, index, timer: setTimeout(hideToast, 5000) };
    els.toastText.textContent = `Deleted “${task.title.length > 32 ? task.title.slice(0, 31) + "…" : task.title}”`;
    els.toast.hidden = false;
    requestAnimationFrame(() => els.toast.classList.add("show"));
  }
  function hideToast() {
    els.toast.classList.remove("show");
    setTimeout(() => { if (!els.toast.classList.contains("show")) els.toast.hidden = true; }, 250);
    undo = null;
  }
  els.toastUndo.addEventListener("click", () => {
    if (!undo) return;
    clearTimeout(undo.timer);
    commit(S.restoreTask(tasks, undo.task, undo.index));
    hideToast();
  });

  // ---------- filters ----------
  els.filters.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-filter]");
    if (!btn) return;
    filter = btn.dataset.filter;
    render();
  });
  // Two-step confirm on the button itself (no browser dialogs).
  let clearArmed = null;
  function disarmClear() {
    clearTimeout(clearArmed);
    clearArmed = null;
    els.clearDone.classList.remove("armed");
    els.clearDone.textContent = "Clear done";
  }
  els.clearDone.addEventListener("click", () => {
    const n = S.countTasks(tasks).done;
    if (n > 1 && !clearArmed) {
      els.clearDone.classList.add("armed");
      els.clearDone.textContent = `Clear ${n}? Click again`;
      clearArmed = setTimeout(disarmClear, 3000);
      return;
    }
    disarmClear();
    commit(S.clearCompleted(tasks));
  });

  // ---------- theme ----------
  function currentTheme() {
    return document.documentElement.dataset.theme ||
      (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  }
  function syncThemeButton() {
    const dark = currentTheme() === "dark";
    els.theme.setAttribute("aria-label", dark ? "Switch to light theme" : "Switch to dark theme");
    document.querySelector('meta[name="theme-color"]').content = dark ? "#121110" : "#f5f2ec";
  }
  els.theme.addEventListener("click", () => {
    const next = currentTheme() === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem(THEME_KEY, next); } catch {}
    syncThemeButton();
  });

  // ---------- keyboard ----------
  document.addEventListener("keydown", (e) => {
    const typing = e.target.closest("input, textarea, [contenteditable='true'], [contenteditable='plaintext-only']");
    if (e.key === "/" && !typing) { e.preventDefault(); els.title.focus(); }
    if (e.key === "Escape" && e.target === els.title) els.title.blur();
  });

  // Keep "Today/Overdue" labels honest if the tab stays open past midnight.
  let lastDay = S.toDateKey(new Date());
  setInterval(() => {
    const day = S.toDateKey(new Date());
    if (day !== lastDay) { lastDay = day; render(); }
  }, 60_000);

  // Another tab changed the list.
  window.addEventListener("storage", (e) => { if (e.key === KEY) { tasks = load(); render(); } });

  syncThemeButton();
  syncComposer();
  render();
})();
