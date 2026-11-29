const test = require("node:test");
const assert = require("node:assert/strict");
const S = require("../js/store.js");

const make = (title, opts = {}) => S.createTask(title, { now: 1, ...opts });

test("createTask trims whitespace and rejects empty titles", () => {
  assert.equal(make("   buy   milk  ").title, "buy milk");
  assert.equal(make(""), null);
  assert.equal(make("    "), null);
  assert.equal(S.createTask(42), null);
});

test("createTask caps long titles and validates priority and due date", () => {
  const t = make("x".repeat(500), { priority: "urgent", due: "not-a-date" });
  assert.equal(t.title.length, S.MAX_TITLE);
  assert.equal(t.priority, "none");
  assert.equal(t.due, null);
  const ok = make("pay rent", { priority: "high", due: "2026-12-01" });
  assert.equal(ok.priority, "high");
  assert.equal(ok.due, "2026-12-01");
});

test("addTask puts the new task first and ignores null", () => {
  const a = make("a", { id: "a" });
  const b = make("b", { id: "b" });
  const list = S.addTask(S.addTask([], a), b);
  assert.deepEqual(list.map((t) => t.id), ["b", "a"]);
  assert.equal(S.addTask(list, null), list);
});

test("toggleTask flips done and records completion time", () => {
  const list = [make("a", { id: "a" })];
  const done = S.toggleTask(list, "a", 99);
  assert.equal(done[0].done, true);
  assert.equal(done[0].completedAt, 99);
  const undone = S.toggleTask(done, "a", 100);
  assert.equal(undone[0].done, false);
  assert.equal(undone[0].completedAt, null);
  assert.equal(list[0].done, false, "original list is not mutated");
});

test("updateTitle renames, but an empty title keeps the old one", () => {
  const list = [make("old", { id: "a" })];
  assert.equal(S.updateTitle(list, "a", " new ")[0].title, "new");
  assert.equal(S.updateTitle(list, "a", "   ")[0].title, "old");
});

test("removeTask + restoreTask round-trips to the same position", () => {
  const list = ["a", "b", "c"].map((id) => make(id, { id }));
  const { tasks, removed, index } = S.removeTask(list, "b");
  assert.deepEqual(tasks.map((t) => t.id), ["a", "c"]);
  assert.equal(index, 1);
  const back = S.restoreTask(tasks, removed, index);
  assert.deepEqual(back.map((t) => t.id), ["a", "b", "c"]);
  assert.equal(S.restoreTask(back, removed, 0), back, "no duplicate restore");
  assert.equal(S.removeTask(list, "zzz").removed, null);
});

test("filterTasks, clearCompleted and countTasks agree", () => {
  let list = ["a", "b", "c"].map((id) => make(id, { id }));
  list = S.toggleTask(list, "b");
  assert.deepEqual(S.filterTasks(list, "active").map((t) => t.id), ["a", "c"]);
  assert.deepEqual(S.filterTasks(list, "done").map((t) => t.id), ["b"]);
  assert.equal(S.filterTasks(list, "all").length, 3);
  assert.deepEqual(S.countTasks(list), { all: 3, active: 2, done: 1 });
  assert.deepEqual(S.clearCompleted(list).map((t) => t.id), ["a", "c"]);
});

test("sortTasks: open by priority then due date, done last", () => {
  let list = [
    make("low", { id: "low", priority: "low", now: 5 }),
    make("high", { id: "high", priority: "high", now: 1 }),
    make("due-late", { id: "late", due: "2026-12-20", now: 2 }),
    make("due-soon", { id: "soon", due: "2026-12-01", now: 3 }),
    make("finished", { id: "fin", priority: "high", now: 9 }),
  ];
  list = S.toggleTask(list, "fin");
  assert.deepEqual(S.sortTasks(list).map((t) => t.id),
    ["high", "low", "soon", "late", "fin"]);
});

test("dueStatus classifies dates relative to today", () => {
  const today = new Date(2026, 10, 29); // 29 Nov 2026, local time
  assert.equal(S.dueStatus("2026-11-28", today), "overdue");
  assert.equal(S.dueStatus("2026-11-29", today), "today");
  assert.equal(S.dueStatus("2026-11-30", today), "tomorrow");
  assert.equal(S.dueStatus("2026-12-15", today), "upcoming");
  assert.equal(S.dueStatus(null, today), null);
});

test("parseTasks survives corrupt or hand-edited storage", () => {
  assert.deepEqual(S.parseTasks("{not json"), []);
  assert.deepEqual(S.parseTasks('{"a":1}'), []);
  const parsed = S.parseTasks(JSON.stringify([
    { id: "ok", title: "  keep me ", done: 1, priority: "bogus" },
    { id: "blank", title: "   " },
    { title: "no id" },
    null,
  ]));
  assert.equal(parsed.length, 1);
  assert.equal(parsed[0].title, "keep me");
  assert.equal(parsed[0].done, true);
  assert.equal(parsed[0].priority, "none");
});
