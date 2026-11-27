(() => {
  "use strict";
  const E = BystroEngine;
  const initialLevels = () => Object.fromEntries(E.types.map(t => [t.id, 1]));
  const newId = () => globalThis.crypto?.randomUUID?.() || Date.now().toString(36) + Math.random().toString(36).slice(2);
  const newState = () => ({ version: 1, active: null, history: [], levels: initialLevels(), variants: {}, next: 0 });
  const newEntry = task => ({ id: newId(), task, attempts: [], hints: 0, solved: false, draft: "", reason: "", review: false });
  const newSeed = () => Math.floor(Math.random() * 4294967296);

  function standardTask(state) {
    const type = E.types[state.next % E.types.length].id;
    const level = state.levels[type];
    const key = type + level;
    const variant = state.variants[key] || 0;
    const first = state.next === 0 && !state.history.length && !variant;
    const entry = newEntry(E.generate(type, level, newSeed(), variant, first));
    state.variants[key] = variant + 1;
    return entry;
  }
  function start(state) {
    if (state.active) return;
    state.active = { id: newId(), started: Date.now(), past: [], held: null, current: standardTask(state) };
  }
  function record(entry) {
    const { task, attempts, hints, solved, reason, id } = entry;
    return { id, type: task.type, level: task.level, rule: task.rule, own: !!task.own,
      wrong: attempts.filter(a => !a.ok).length, tried: attempts.length > 0, hints, solved, reason };
  }
  function entries(session) {
    return [...session.past, ...[session.held, session.current].filter(Boolean).map(record)];
  }
  function archive(state, entry) {
    const data = record(entry);
    state.active.past.push(data);
    if (data.own) return;
    let level = data.level;
    if (data.solved && !data.wrong && !data.hints) level++;
    else if (data.wrong >= 2 || data.hints >= 2) level--;
    state.levels[data.type] = Math.max(1, Math.min(3, level));
    if (data.solved) state.next++;
  }
  function answer(entry, value) {
    if (entry.solved) return { invalid: "Táto úloha je už vyriešená." };
    const result = E.grade(entry.task, value);
    if (result.invalid) return result;
    entry.draft = value;
    entry.attempts.push(result);
    entry.solved = result.ok;
    return result;
  }
  function next(state) {
    const s = state.active;
    if (!s?.current.solved) return;
    archive(state, s.current);
    s.current = s.held || standardTask(state);
    s.held = null;
  }
  function putOwn(state, task) {
    if (!state.active) start(state);
    const s = state.active;
    if (s.current.task.own) archive(state, s.current);
    else s.held = s.current;
    s.current = newEntry(task);
  }
  function returnToHeld(state) {
    const s = state.active;
    if (!s?.held) return;
    archive(state, s.current);
    s.current = s.held;
    s.held = null;
  }
  const names = ids => ids.map(id => E.types.find(t => t.id === id).name);
  const errorNames = {
    step: "V číselných radoch nesedel stály rozdiel.",
    ratio: "V číselných radoch nesedel spoločný násobok.",
    growing: "V číselných radoch nesedela zmena rozdielov.",
    woven: "V preložených radoch nesedel krok jednej zo skupín.",
    order: "Navrhnuté poradie nesplnilo všetky podmienky.",
    truth: "Priradené úlohy nesúhlasili so všetkými výrokmi.",
    analogy: "V druhej dvojici sa zmenil vzťah slov.",
    reading: "Vybraná odpoveď nemala oporu v texte."
  };
  function summary(logs) {
    const counts = new Map();
    const practiced = E.unique(logs.filter(e => e.tried || e.hints || e.reason?.trim()).map(e => e.type));
    const solved = logs.filter(e => e.solved);
    const independent = solved.filter(e => !e.wrong && !e.hints);
    const mistakes = logs.filter(e => e.wrong > 0);
    // Count distinct exercises, so repeated guesses at one exercise never create a supposed pattern.
    for (const e of mistakes) {
      const key = e.rule || e.type;
      counts.set(key, (counts.get(key) || 0) + 1);
    }
    const repeated = [...counts].filter(([, n]) => n >= 2).sort((a, b) => b[1] - a[1]);
    const repeatText = repeated.map(([k, n]) => errorNames[k] + " Stalo sa to v " + n + " úlohách.");
    let nextType;
    if (repeated.length) nextType = mistakes.find(e => (e.rule || e.type) === repeated[0][0]).type;
    else nextType = (mistakes[0] || logs.find(e => e.hints) || logs.find(e => !e.solved))?.type;
    let success = "Zatiaľ bez vyriešenej úlohy.";
    if (independent.length) success = names(E.unique(independent.map(e => e.type))).join(", ") + " – samostatne na prvý pokus.";
    else if (solved.length) success = names(E.unique(solved.map(e => e.type))).join(", ") + " – podarilo sa nájsť riešenie.";
    return { types: names(practiced).join(", ") || "Zatiaľ žiadne.", success, repeated: repeatText.join(" ") || "Zatiaľ sa neukázala.",
      next: nextType ? E.types.find(t => t.id === nextType).practice : "Pokračuj ďalším typom úlohy v poradí." };
  }
  function finish(state) {
    const s = state.active;
    if (!s) return state.history[0];
    if (s.held) archive(state, s.held);
    archive(state, s.current);
    const logs = s.past;
    const item = { id: s.id, started: s.started, date: Date.now(), logs, report: summary(logs) };
    state.history.unshift(item);
    state.active = null;
    return item;
  }
  globalThis.BystroSession = { newState, start, entries, answer, next, putOwn, returnToHeld, finish, summary };
})();
