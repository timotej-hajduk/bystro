(() => {
  "use strict";
  const E = BystroEngine;
  const Study = BystroStudy;
  const initialLevels = () => Object.fromEntries(E.types.map(t => [t.id, 2]));
  const newId = () => globalThis.crypto?.randomUUID?.() || Date.now().toString(36) + Math.random().toString(36).slice(2);
  const newState = () => ({ version: 1, active: null, history: [], levels: initialLevels(), variants: {}, next: 0 });
  const newEntry = task => ({ id: newId(), task, attempts: [], hints: 0, solved: false, draft: "", reason: "", review: false });
  const newSeed = () => Math.floor(Math.random() * 4294967296);
  const example = task => JSON.stringify(task.values || task.people || task.pair || task.title);
  const skill = t => t.type + t.level + (t.ruleOptions ? ":" + t.rule : "");

  function standardTask(state) {
    const regular = E.types[state.next % E.types.length].id;
    const previous = state.active?.past.at(-1);
    const day = Study.today();
    const pending = !previous?.scheduled && Object.entries(state.reviews || {})
      .filter(([, item]) => item.dueDay <= day && item.type !== previous?.type && item.level <= state.levels[item.type])
      .sort(([, a], [, b]) => a.dueDay - b.dueDay)[0];
    const due = pending?.[1];
    const type = due?.type || regular;
    const level = due?.level || state.levels[type];
    const key = type + level;
    let variant = state.variants[key] || 0;
    const first = type === "series" && state.next === 0 && !variant;
    const seed = newSeed();
    let task = E.generate(type, level, seed, variant, first, due?.rule);
    const reviewKey = pending?.[0] || skill(task);
    const review = state.reviews?.[reviewKey];
    // Avoid testing memory of the original numbers, names or text on a return visit.
    for (let i = 1; i <= 4 && review?.example === example(task); i++) {
      task = E.generate(type, level, seed + i * 104729, ++variant, task.rule);
    }
    const entry = newEntry(task);
    entry.reviewKey = reviewKey;
    entry.scheduled = review?.dueDay <= day;
    state.variants[key] = variant + 1;
    return entry;
  }
  function start(state) {
    if (state.active) return;
    state.active = { id: newId(), started: Date.now(), past: [], held: null, current: standardTask(state) };
  }
  function record(entry) {
    const { task, attempts, hints, solved, reason, id } = entry;
    const uncertain = attempts.length > 0 && ["guess", "unsure"].includes(entry.confidence);
    const challengeMissed = entry.challenge?.attempts.some(index => index !== 0) || false;
    return { id, type: task.type, level: task.level, rule: task.rule, own: !!task.own,
      confidence: entry.confidence, uncertain, challengeMissed, scheduled: entry.scheduled,
      wrong: attempts.filter(a => !a.ok).length, tried: attempts.length > 0, hints, solved, reason };
  }
  const independent = item => item.solved && !item.wrong && !item.hints && !item.uncertain && !item.challengeMissed;
  function entries(session) {
    return [...session.past, ...[session.held, session.current].filter(Boolean).map(record)];
  }
  function archive(state, entry) {
    const data = record(entry);
    state.active.past.push(data);
    if (data.own || (!data.tried && !data.hints)) return;
    const key = entry.reviewKey || skill(entry.task);
    const clean = independent(data);
    // A regular task may also become due while it is open overnight.
    if (!clean || data.scheduled || state.reviews?.[key]?.dueDay <= entry.answeredDay) {
      state.reviews ??= {};
      state.reviews[key] = { type: data.type, level: data.level, rule: data.rule, example: example(entry.task),
        ...Study.schedule(state.reviews[key], clean, entry.answeredDay) };
    }
    if (state.levels[data.type] === data.level) {
      const struggled = data.wrong + data.hints > 0;
      state.struggles ??= {};
      if (clean) state.levels[data.type] = Math.min(3, data.level + 1);
      else if (data.wrong + data.hints >= 2 || (struggled && state.struggles[data.type] === data.level)) {
        state.levels[data.type] = Math.max(1, data.level - 1);
      }
      state.struggles[data.type] = struggled ? data.level : 0;
    }
    if (data.solved && data.type === E.types[state.next % E.types.length].id) state.next++;
  }
  function answer(entry, value) {
    if (entry.solved) return { invalid: "Táto úloha je už vyriešená." };
    const result = E.grade(entry.task, value);
    if (result.invalid) return result;
    entry.draft = value;
    entry.attempts.push(result);
    entry.solved = result.ok;
    entry.answeredDay = Study.today();
    delete entry.guide;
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
    sum: "V číselných radoch nesedel súčet dvoch predchádzajúcich čísel.",
    scale: "V číselných radoch nesedelo násobenie s následnou úpravou.",
    order: "Navrhnuté poradie nesplnilo všetky podmienky.",
    truth: "Priradené úlohy nesúhlasili so všetkými výrokmi.",
    analogy: "V druhej dvojici sa zmenil vzťah slov.",
    reading: "Vybraná odpoveď nemala oporu v texte."
  };
  function summary(logs) {
    const counts = new Map();
    const practiced = E.unique(logs.filter(e => e.tried || e.hints || e.reason?.trim()).map(e => e.type));
    const solved = logs.filter(e => e.solved);
    const unaided = solved.filter(independent);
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
    else nextType = (mistakes[0] || logs.find(e => e.challengeMissed || e.uncertain || e.hints) || logs.find(e => !e.solved))?.type;
    let success = "Zatiaľ bez vyriešenej úlohy.";
    if (unaided.length) success = names(E.unique(unaided.map(e => e.type))).join(", ") + " – samostatne na prvý pokus.";
    else if (solved.length) success = names(E.unique(solved.map(e => e.type))).join(", ") + " – podarilo sa nájsť riešenie.";
    const revisit = logs.find(e => e.type === nextType && (e.uncertain || (e.confidence === "sure" && e.wrong) || e.challengeMissed));
    const reminder = revisit ? "Ešte si precvič tento typ úlohy – " + names([revisit.type])[0] + ". " : "";
    return { types: names(practiced).join(", ") || "Zatiaľ žiadne.", success, repeated: repeatText.join(" ") || "Zatiaľ sa neukázala.",
      next: reminder + (nextType ? E.types.find(t => t.id === nextType).practice : "Pokračuj ďalším typom úlohy v poradí.") };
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
  globalThis.BystroSession = { newState, start, entries, answer, next, putOwn, returnToHeld, finish, summary, independent };
})();
