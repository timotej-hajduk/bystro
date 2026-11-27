const assert = require("node:assert/strict");
const test = require("node:test");
require("./dist/content.js");
require("./dist/engine.js");
require("./dist/own.js");
require("./dist/session.js");
const E = BystroEngine, S = BystroSession, Own = BystroOwn;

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
