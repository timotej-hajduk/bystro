const assert = require("node:assert/strict");
const test = require("node:test");
require("./dist/content.js");
require("./dist/engine.js");
require("./dist/own.js");
require("./dist/study.js");
require("./dist/cases.js");
require("./dist/coach.js");
require("./dist/session.js");
require("./dist/usage.js");
require("./dist/synonyms.js");
const E = BystroEngine, S = BystroSession, Own = BystroOwn;
const Words = BystroWords, Study = BystroStudy, Coach = BystroCoach;

test("Every offered task has exactly one answer at each difficulty", () => {
  for (const { id } of E.types) for (const level of [1, 2, 3]) for (let v = 0; v < 64; v++) {
    const t = E.generate(id, level, v * 104729 + 731, v);
    const { total, models, answers } = E.audit(t);
    assert.equal(answers.length, 1);
    assert.ok(E.grade(t, answers[0]).ok);
    assert.equal(new Set(t.hints).size, t.hints.length);
    if (id === "order") assert.equal(total, t.people.reduce((n, _, i) => n * (i + 1), 1));
    if (id === "truth") assert.equal(total, 2 ** t.people.length);
    if (["order", "truth"].includes(id)) assert.equal(models.length, 1);
    if (t.choices) assert.equal(t.choices.filter(c => E.grade(t,c).ok).length, 1);
  }
});
test("Each custom format is verified. Ambiguous, contradictory and unparsed inputs stay ungraded", () => {
  for (const [, text] of Own.exampleTasks) assert.ok(Own.parse(text, "step").task);
  assert.ok(Own.parse("5, 9, 13, 17, ?", "").ruleNeeded);
  assert.ok(Own.parse("Doplň rad: 5, 9, 13, 17, …\nPravidlo: stály rozdiel.").task);
  assert.ok(Own.parse("5, 9, 13, 17, ? Rozdiel je vždy rovnaký.", "ratio").error);
  assert.ok(Own.parse("5, 9, 13, 18, ?", "step").error);
  assert.ok(Own.parse("Ema je pred Leou. Nina je pred Leou. Kto je prvý?").error);
  assert.ok(Own.parse("Ema je pred Ninou. Nina je pred Emou. Kto je prvý?").error);
  assert.ok(Own.parse("Práve jedna osoba klame. Ema: Nina klame. Nina: Ema klame. Kto klame?").error);
  assert.ok(Own.parse("Ema číta. Nina číta. Kto číta?").error);
  assert.ok(Own.parse("Ema číta knihu. Nina číta. Kto číta?").error);
  assert.ok(Own.parse("Ema stojí pred Ninou. Ak prší, je to naopak. Kto je prvý?").handoff);
  assert.ok(Own.parse("Ľubovoľná školská úloha").handoff);
  const r = Own.parse("2, 4, 8, 16, ?", "ratio");
  assert.ok(r.task && E.grade(r.task, "32").ok);
});
test("Wrong answers, hints and resuming a custom interruption preserve the current exercise", () => {
  const state = S.newState(); S.start(state);
  const original = state.active.current;
  assert.deepEqual(original.task.values, [4, 7, 10, 13]);
  assert.ok(S.answer(original, "nečíslo").invalid);
  assert.equal(original.attempts.length, 0);
  S.answer(original, "0"); original.hints = 1; original.reason = "Skúšam rozdiely.";
  S.putOwn(state, Own.parse(Own.exampleTasks[1][1]).task);
  const restored = JSON.parse(JSON.stringify(state));
  S.answer(restored.active.current, E.audit(restored.active.current.task).answers[0]);
  S.next(restored);
  assert.deepEqual(restored.active.current, original);
  S.answer(restored.active.current, E.audit(original.task).answers[0]); S.next(restored);
  assert.equal(restored.levels.series, 1); assert.equal(restored.active.current.task.type, "order");
});
test("Types rotate. Independent answers increase difficulty and repeated struggles lower it", () => {
  const state = S.newState(); S.start(state);
  for (const { id } of E.types) {
    const entry = state.active.current; assert.equal(entry.task.type, id);
    S.answer(entry, E.audit(entry.task).answers[0]); S.next(state); assert.equal(state.levels[id], 2);
  }
  const e = state.active.current; assert.equal(e.task.level, 2);
  S.answer(e, "-303"); S.answer(e, "-304"); S.answer(e, E.audit(e.task).answers[0]); S.next(state);
  assert.equal(state.levels.series, 1);
});
test("An unfinished session gets one dated report. Only different exercises establish a repeated error", () => {
  const state = S.newState(); S.start(state);
  S.answer(state.active.current, "-1"); S.answer(state.active.current, "-2");
  const single = S.finish(state); assert.equal(single.report.repeated, "Zatiaľ sa neukázala.");
  S.finish(state); assert.equal(state.history.length, 1);
  assert.equal(single.report.types, "Číselné rady");
  assert.deepEqual(Object.keys(single.report), ["types", "success", "repeated", "next"]);
  assert.ok(Number.isFinite(single.date));
  const two = S.summary([single.logs[0], { ...single.logs[0], id: "another" }]);
  assert.match(two.repeated, /stály rozdiel/);
});

test("A wrong answer leads to focused questions. Choices survive a reload and never solve the original task", () => {
  const tasks = Own.exampleTasks.map(([, text]) => Own.parse(text, "step").task);
  for (const { id } of E.types) for (const level of [1, 2, 3]) for (let i = 0; i < 12; i++) {
    tasks.push(E.generate(id, level, 1307 * i, i));
  }
  for (const task of tasks) {
    const wrong = (task.choices || ["-12345", "12345"]).filter(a => !E.grade(task, a).ok);
    for (const a of wrong) {
      const steps = Coach.steps(task, a);
      assert.ok(steps.length > 0 && steps.length <= 2);
      for (const item of [...steps, Coach.challenge(task)]) {
        assert.ok(item.question && !item.question.includes("undefined"));
        assert.ok(item.options.length >= 2 && item.options.every(([option, reason]) => option && reason));
        assert.equal(new Set(item.options.map(o => o[0])).size, item.options.length);
        const q = Study.question(item);
        assert.deepEqual([...q.order].sort(), item.options.map((_, i) => i));
        Study.choose(q, -1); Study.choose(q, 1); Study.choose(q, 1);
        const restored = JSON.parse(JSON.stringify(q));
        assert.equal(restored.solved, false);
        assert.deepEqual(restored.order, q.order);
        Study.choose(restored, 0); Study.choose(restored, 1);
        assert.deepEqual(restored.attempts, [1, 0]);
        assert.equal(restored.solved, true);
      }
      assert.equal(E.grade(task, a).ok, false);
    }
  }
  const t = E.generate("series", 1, 0, 0, true);
  assert.equal(Coach.steps(t, "14")[1].options[0][0], "Je menší.");
  assert.equal(Coach.steps(t, "17")[1].options[0][0], "Je väčší.");
});

test("Review dates use local calendar days. Extra practice cannot skip a stage and a miss restarts it", () => {
  assert.equal(Study.today(new Date(2026, 2, 30, 0, 1)) - Study.today(new Date(2026, 2, 29, 23, 59)), 1);
  let review, day = 100;
  for (const interval of [1, 3, 7, 30, 30]) {
    review = Study.schedule(review, true, day);
    assert.equal(review.dueDay, day + interval);
    assert.deepEqual(Study.schedule(review, true, day), review);
    day += interval;
  }
  assert.deepEqual(Study.schedule(review, false, day - 10), { stage: 0, dueDay: day - 9 });
});

test("A lucky or helped answer schedules the skill without raising difficulty. Due reviews keep the usual rotation", () => {
  for (const confidence of ["guess", "unsure", "sure", undefined]) {
    const state = S.newState(); S.start(state);
    const entry = state.active.current;
    entry.confidence = confidence;
    if (confidence === "sure") S.answer(entry, "10");
    if (!confidence) entry.challenge = { attempts: [1, 0] };
    S.answer(entry, "16");
    const day = entry.answeredDay;
    const log = S.finish(state);
    assert.ok(!S.independent(log.logs[0]));
    assert.equal(state.levels.series, 1);
    assert.equal(state.reviews.series1.dueDay, day + 1);
    state.reviews.series1.dueDay = day;
    S.start(state);
    const review = state.active.current;
    assert.ok(review.scheduled);
    assert.equal(review.task.type, "series");
    assert.equal(review.task.level, 1);
    S.answer(review, E.audit(review.task).answers[0]);
    S.next(state);
    assert.equal(state.reviews.series1.dueDay, day + 3);
    assert.equal(state.active.current.task.type, "order");
  }
});

test("A regular exercise clears a matching review even when the previous exercise was scheduled", () => {
  const state = S.newState();
  const day = Study.today();
  state.reviews = Object.fromEntries(E.types.map(({ id }) =>
    [id + "1", { type: id, level: 1, stage: 0, dueDay: day }]));
  S.start(state);
  for (const { id } of E.types) {
    const entry = state.active.current;
    assert.equal(entry.task.type, id);
    S.answer(entry, E.audit(entry.task).answers[0]);
    S.next(state);
    assert.equal(state.reviews[id + "1"].dueDay, day + 3);
  }
  assert.equal(state.active.current.task.level, 2);
});

test("A reading review skips the earlier passage even if the four-text rotation has wrapped", () => {
  const state = S.newState();
  state.next = 4;
  S.start(state);
  const original = state.active.current;
  original.hints = 1;
  S.answer(original, E.audit(original.task).answers[0]);
  S.finish(state);
  state.reviews.reading1.dueDay = Study.today();
  state.variants.reading1 = 4;
  S.start(state);
  const review = state.active.current.task;
  assert.equal(review.type, "reading");
  assert.notEqual(review.story.text, original.task.story.text);
});

test("Exactly one box, studio lineup and shelf arrangement fit the final clues", () => {
  const [boxes, radio, shelf] = BystroCases.map(story => story.steps.at(-1).options.map(([label]) => label));
  assert.deepEqual(boxes.filter(box => [box === "Debnu B", box !== "Debnu B", box !== "Debnu A"].filter(Boolean).length === 1), [boxes[0]]);
  const rows = people => E.audit({ type: "order", people, clues: [], pos: 0 }).models;
  const studio = rows(radio).filter(row => row.indexOf("Kapela") + 1 === row.indexOf("Divadelníci") && row[0] !== "Športovci");
  assert.deepEqual(studio.map(row => row[1]), [radio[0]]);
  const books = rows([...shelf, "V zbierke básní"]).filter(row =>
    row.indexOf("V atlase") + 1 === row.indexOf("V spevníku") && row.indexOf("V kronike") < row.indexOf("V atlase")
      && row.indexOf("V kronike") > 0 && row.indexOf("V kronike") < 3);
  assert.deepEqual(books.map(row => row[2]), [shelf[0]]);
});

test("Each case saves earned evidence, allows a retry and writes one report without disturbing training", () => {
  let state = S.newState(); S.start(state);
  const paused = JSON.stringify(state.active);
  for (const [id, story] of BystroCases.entries()) {
    Study.startCase(state, id);
    for (const [i, step] of story.steps.entries()) {
      assert.ok(step.story && step.question && step.evidence && step.hints.length === 2);
      assert.equal(new Set(step.options.map(([label]) => label)).size, 3);
      assert.ok(step.options.every(([, reason]) => reason));
      if (!i) {
        state.cases[id].current.hints++;
        Study.caseAnswer(state, 2);
        Study.advanceCase(state);
        state = JSON.parse(JSON.stringify(state));
        Study.startCase(state, id);
        assert.equal(state.cases[id].current.hints, 1);
        assert.deepEqual(state.cases[id].current.attempts, [2]);
      }
      assert.equal(state.history.length, id);
      assert.equal(state.cases[id].solved.length, i);
      Study.caseAnswer(state, 0); Study.caseAnswer(state, 0);
      Study.advanceCase(state);
    }
    Study.startCase(state, id); Study.caseAnswer(state, 0);
    assert.equal(state.cases[id].current, null);
    assert.equal(state.history.length, id + 1);
    assert.match(state.history[0].report.success, /3 z 4/);
    assert.equal(JSON.stringify(state.active), paused);
  }
});

function solveWord(game, day) {
  const turn = game.current;
  const card = Words.byTerm.get(turn.term);
  if (turn.choices) turn.guess = turn.usage ? BystroUsage[card.term][0][0] : card.term;
  else {
    for (const [pos, letter] of [...E.norm(card.answer)].entries()) {
      if (turn.slots[pos] === null) Words.typeLetter(turn, letter);
    }
  }
  Words.check(game, day);
  assert.ok(turn.solved, card.term);
}

test("Every word has tiles, recall and a meaning question with three explained sentences", () => {
  assert.equal(Words.byTerm.size, Words.deck.length);
  const game = Words.newGame();
  const reviewed = new Set(), used = new Set();
  for (let i = 0; i < Words.deck.length * 6; i++) {
    Words.next(game);
    const turn = game.current;
    const card = Words.byTerm.get(turn.term);
    assert.equal(card.sentence.split("*").length, 3);
    assert.equal(card.recall.split("*").length, 3);
    assert.equal(card.recall.split("*")[1], card.answer);
    assert.ok(card.clue && card.meaning && card.answer !== card.term);
    if (turn.usage) {
      const pairs = BystroUsage[card.term];
      assert.equal(new Set(turn.choices).size, 3);
      for (const [sentence, reason] of pairs) {
        assert.ok(turn.choices.includes(sentence) && reason);
        assert.equal(sentence.split("*")[1], card.term);
      }
      used.add(turn.term);
    } else if (turn.choices) {
      assert.equal(new Set(turn.choices.map(E.norm)).size, 3);
      assert.equal(turn.choices.filter(c => c === card.term).length, 1);
      reviewed.add(card.term);
    } else {
      assert.notEqual(turn.tiles.join(""), card.answer);
      assert.deepEqual([...turn.tiles].sort(), [...card.answer].sort());
    }
    solveWord(game);
    Words.check(game);
    assert.equal(game.count, i + 1);
    assert.equal(game.round.length, i % Words.roundSize + 1);
  }
  assert.equal(reviewed.size, Words.deck.length);
  assert.equal(used.size, Words.deck.length);
});
test("The first meaning question arrives in round one, and calendar reviews override the puzzle count", () => {
  const game = Words.newGame();
  for (let i = 0; i < 4; i++) { Words.next(game, 100); solveWord(game, 100); }
  Words.next(game, 100);
  const t = game.current;
  assert.equal(t.term, "novelizácia"); assert.ok(t.usage);
  t.guess = BystroUsage[t.term][1][0];
  Words.check(game, 100);
  assert.equal(t.solved, false); assert.equal(game.count, 4);
  Words.hint(t); Words.hint(t); Words.hint(t);
  assert.equal(t.hints, 2);
  solveWord(game, 100);
  assert.equal(game.seen[t.term].dueDay, 101);
  Words.next(game, 101);
  const term = game.current.term;
  assert.equal(game.seen[term].dueDay, 101);
  solveWord(game, 101);
  assert.equal(game.seen[term].dueDay, 104);
});
test("A calendar backlog leaves room for new words, even with help on every turn", () => {
  const game = Words.newGame();
  for (let day = 0; day < 8; day++) {
    const before = Object.keys(game.seen).length;
    for (let i = 0; i < Words.roundSize; i++) {
      Words.next(game, day); Words.hint(game.current); solveWord(game, day);
    }
    assert.ok(Object.keys(game.seen).length > before);
  }
});
test("Hints, retries and scheduled recall survive a reload without advancing a paused VŠP session", () => {
  const state = S.newState();
  S.start(state);
  const paused = JSON.stringify(state.active);
  const game = state.words = Words.newGame();
  Words.next(game);
  const first = game.current;
  assert.equal(first.term, "novelizácia");
  Words.hint(first);
  assert.deepEqual(first.locked, []);
  Words.place(first, first.tiles.indexOf("z"));
  Words.place(first, first.tiles.indexOf("z"));
  assert.equal(first.slots.filter(i => i !== null).length, 1);
  Words.check(game);
  assert.equal(first.misses, 0);
  for (const c of "mean") Words.typeLetter(first, c);
  Words.check(game);
  assert.equal(first.misses, 1);
  assert.deepEqual(first.locked, [0, 1, 2]);
  Words.remove(first, 0);
  Words.hint(first);
  assert.equal(first.locked.length, 4);
  assert.equal(Words.canHint(first), false);
  assert.equal(game.count, 0);
  const restored = JSON.parse(JSON.stringify(state));
  solveWord(restored.words);
  for (let i = 0; i < 2; i++) {
    Words.next(restored.words);
    assert.notEqual(restored.words.current.term, first.term);
    solveWord(restored.words);
  }
  Words.next(restored.words);
  const recall = restored.words.current;
  assert.equal(recall.term, first.term);
  recall.guess = recall.choices.find(c => c !== first.term);
  Words.check(restored.words);
  assert.equal(recall.solved, false);
  assert.equal(restored.words.count, 3);
  solveWord(restored.words);
  assert.match(Words.report(restored.words).repeated, /novelizácia/);
  assert.equal(JSON.stringify(restored.active), paused);
});
test("Hints pin one letter at a time even with a full rack and repeated letters", () => {
  const game = Words.newGame();
  for (let i = 0; i < Words.deck.length * 4; i++) {
    Words.next(game);
    const t = game.current;
    if (t.choices) { solveWord(game); continue; }
    t.tiles.forEach((_, tile) => Words.place(t, tile));
    for (let step = 0; step < t.tiles.length; step++) {
      Words.hint(t);
      assert.equal(t.locked.length, step);
      assert.equal(new Set(t.slots).size, t.tiles.length);
      assert.ok(t.locked.every(pos => t.tiles[t.slots[pos]] === Words.byTerm.get(t.term).answer[pos]));
    }
    assert.ok(!Words.canHint(t));
    Words.check(game);
    assert.ok(t.solved);
  }
  assert.equal(Object.keys(game.seen).length, Words.deck.length);
});

test("The installed worker serves the complete app and nested navigations without a network", async () => {
  const fs = require("node:fs");
  const path = require("node:path");
  const vm = require("node:vm");
  const scope = "https://bystro.example/priprava/";
  const listeners = {}, files = new Map();
  const cache = {
    async addAll(requests) {
      for (const req of requests) {
        assert.ok(req.url.startsWith(scope));
        files.set(req.url, fs.readFileSync(path.join(__dirname, "dist", req.url.slice(scope.length))));
      }
    },
    async match(url) { return files.get(url); }
  };
  const self = { registration: { scope }, addEventListener: (name, fn) => { listeners[name] = fn; },
    clients: { claim: async () => {} }, skipWaiting: async () => {} };
  const removed = [];
  const caches = { open: async () => cache, keys: async () => ["another-app", "bystro-vsp:" + scope + ":old"],
    delete: async key => { removed.push(key); } };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, "dist/sw.js"), "utf8"), {
    self, caches, URL, Request, fetch: async () => { throw Error("offline"); }
  });
  async function run(name, request) {
    let work;
    listeners[name]({ request, respondWith: p => { work = p; }, waitUntil: p => { work = p; } });
    return work;
  }
  await run("install"); await run("activate");
  assert.deepEqual(removed, ["bystro-vsp:" + scope + ":old"]);
  const request = (url, mode = "same-origin") => ({ method: "GET", url: new URL(url, scope).href, mode });
  const html = String(await run("fetch", request("zaznamy", "navigate")));
  for (const [, url] of html.matchAll(/(?:src|href)="\.\/([^"#]+)"/g)) assert.ok(await run("fetch", request(url)), url);
  const manifest = JSON.parse(await run("fetch", request("manifest.webmanifest")));
  assert.equal(manifest.display, "standalone");
  assert.equal(new URL(manifest.start_url, scope).href, scope);
  for (const icon of manifest.icons) {
    const data = await run("fetch", request(icon.src));
    assert.equal(data.readUInt32BE(16) + "x" + data.readUInt32BE(20), icon.sizes);
  }
  for (const css of ["icons.css", "style.css"]) {
    const source = String(await run("fetch", request(css)));
    for (const [, url] of source.matchAll(/url\("\.\/([^"]+)"\)/g)) assert.ok(await run("fetch", request(url)), url);
  }
  assert.equal(await run("fetch", request("https://another.example/")), undefined);
});

test("The local server entry point serves HTML, the manifest and worker with their MIME types", async () => {
  const serve = require("./serve.cjs");
  const fetchFile = async (method, url) => {
    const result = { writeHead(status, headers) { Object.assign(this, { status, headers }); return this; }, end(body) { this.body = body; } };
    await serve({ method, url }, result);
    return result;
  };
  for (const [url, type] of [["/", "text/html"], ["/manifest.webmanifest", "application/manifest+json"], ["/sw.js", "text/javascript"]]) {
    const result = await fetchFile("GET", url);
    assert.equal(result.status, 200); assert.ok(result.headers["Content-Type"].startsWith(type));
  }
  assert.equal((await fetchFile("HEAD", "/")).body, undefined);
  assert.equal((await fetchFile("GET", "/%2e%2e%2fserve.cjs")).status, 404);
  assert.equal((await fetchFile("POST", "/")).status, 405);
});
