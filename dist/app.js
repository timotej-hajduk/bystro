(() => {
  "use strict";
  const E = BystroEngine, S = BystroSession, Own = BystroOwn;
  const $ = selector => document.querySelector(selector);
  const key = "bystro.trening.v1";
  const workspace = $("#workspace"), dialog = $("#panel");
  const levelNames = ["", "Ľahká", "Stredná", "Ťažšia"];
  let canSave = true, offlineReady = false, installEvent = null;
  let state = readState() || S.newState();
  let view = "", invalid = "", reviewMessage = "", ownDraft = "", ownRule = "";
  const kind = id => E.types.find(t => t.id === id);
  const current = () => state.active?.current;
  const idFor = id => document.getElementById(id);

  function readState() {
    try {
      const data = JSON.parse(localStorage.getItem(key) || "null");
      return data?.version === 1 && Array.isArray(data.history) && data.levels && data.variants ? data : null;
    } catch { return null; }
  }
  function save() {
    try { localStorage.setItem(key, JSON.stringify(state)); canSave = true; }
    catch { canSave = false; }
    storageStatus();
  }
  function el(tag, cls, ...children) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    node.append(...children.filter(c => c !== null && c !== undefined && c !== false));
    return node;
  }
  function icon(name) {
    const i = el("i", "ic i-" + name);
    i.setAttribute("aria-hidden", "true");
    return i;
  }
  function button(label, symbol, cls, action) {
    const node = el("button", cls, symbol && icon(symbol), label);
    node.type = "button";
    if (action) node.addEventListener("click", action);
    return node;
  }
  function field(tag, id, label, value, placeholder) {
    const input = el(tag);
    input.id = id;
    input.value = value || "";
    input.placeholder = placeholder || "";
    input.autocomplete = "off";
    const caption = el("label", "field-label", label);
    caption.htmlFor = id;
    return { input, caption };
  }
  function focus(id) {
    const n = idFor(id);
    if (n) n.focus({ preventScroll: true });
  }
  function announce(msg) { $("#announcer").textContent = msg; }
  function storageStatus() {
    const message = !canSave ? "Ukladanie je nedostupné. Priebeh ostáva v tejto karte." :
      offlineReady ? "Priebeh sa ukladá v zariadení. Tréning funguje aj offline." : "Priebeh sa ukladá v tomto zariadení.";
    const status = $("#storage-status");
    if (status.textContent !== message) status.replaceChildren(icon("save"), message);
  }
  function locate(name) {
    const hash = name === "history" ? "#zaznamy" : "#trening";
    if (location.hash !== hash) location.hash = hash;
    showRoute();
  }
  function showRoute() {
    view = location.hash === "#zaznamy" || (!location.hash && !state.active && state.history.length) ? "history" : "training";
    if (view === "training" && !state.active) { S.start(state); save(); }
    const history = view === "history";
    for (const [id, active] of [["nav-history", history], ["nav-training", !history]]) {
      if (active) idFor(id).setAttribute("aria-current", "page");
      else idFor(id).removeAttribute("aria-current");
    }
    $("#hero-title").textContent = history ? "Moje záznamy" : "Tréning VŠP";
    $("#hero-sub").textContent = history ? "Prehľad dokončených tréningov." : "Príprava na bilingválne gymnázium.";
    document.title = (history ? "Záznamy" : "Tréning VŠP") + " · Bystro";
    render();
  }
  function resetNotices() { invalid = ""; reviewMessage = ""; }
  function finish() {
    if (!state.active) return;
    S.finish(state); save(); resetNotices(); closeDialog(); locate("history");
    focus("page-heading"); announce("Tréning sa skončil. Tvoj záznam je pripravený.");
  }
  function next() {
    if (E.norm(current()?.reason || "") === "koniec") { finish(); return; }
    S.next(state); save(); resetNotices(); render();
    focus("task-heading"); $("#task-heading")?.scrollIntoView({ block: "nearest" });
  }
  function hint() {
    const entry = current();
    if (!entry || entry.solved || entry.hints >= entry.task.hints.length) return;
    entry.hints++; invalid = ""; save(); render(); focus("hint-action");
    announce(entry.task.hints[entry.hints - 1]);
  }
  function command(raw) {
    const value = E.norm(raw);
    if (value === "koniec") { finish(); return true; }
    if (["napoveda", "dalsia napoveda", "pomoc", "neviem", "zasekol som sa", "zasekla som sa"].includes(value)) {
      if (current().hints >= current().task.hints.length) { invalid = "Všetky nápovedy už máš. Môžeme spolu preveriť zadanie."; render(); }
      else hint();
      return true;
    }
    if (["chybna uloha", "preverit", "uloha je chybna", "chybne zadanie"].includes(value)) { openReview(); return true; }
    return false;
  }
  function submitAnswer(value) {
    if (command(value)) return;
    const entry = current();
    const result = S.answer(entry, value);
    invalid = result.invalid || "";
    if (!invalid) { entry.review = false; reviewMessage = ""; }
    save(); render();
    if (result.invalid) { focus("answer"); announce(result.invalid); }
    else if (result.ok) { focus("reason"); announce("Správne. Ako si rozmýšľal?"); }
    else { focus("answer"); idFor("answer")?.select(); announce(E.feedback(entry.task, result.answer)); }
  }
  function difficulty(level) {
    const meter = el("span", "meter", ...[1, 2, 3].map(i => el("b", i <= level ? "on" : "")));
    meter.setAttribute("aria-hidden", "true");
    const badge = el("span", "level", meter, levelNames[level]);
    badge.setAttribute("aria-label", "Obťažnosť úlohy – " + levelNames[level].toLowerCase());
    return badge;
  }
  function problem(t) {
    if (t.type === "series") {
      const box = el("div", "sequence" + (t.values.length > 4 ? " long" : ""),
        ...t.values.map(v => el("span", "tile", String(v))), el("span", "tile unknown", "?"));
      box.setAttribute("role", "img");
      box.setAttribute("aria-label", "Číselný rad " + t.values.join(", ") + ", otáznik.");
      return box;
    }
    if (t.type === "order") return el("ul", "problem-list", ...t.clues.map(c => el("li", "", c.text)));
    if (t.type === "truth") return el("ul", "problem-list", ...t.statements.map((s, i) =>
      el("li", "", el("strong", "", t.people[i] + ": "), "„" + E.says(s, t.people) + "“")));
    if (t.type === "analogy") return el("div", "pairs", el("div", "pair", t.pair.join(" – ")), el("div", "pair", t.word + " – ?"));
    return el("p", "passage", t.story.text);
  }
  function note(cls, title, symbol, message) {
    return el("div", "note " + cls, title && el("p", "note-heading", icon(symbol), title), message && el("p", "", message));
  }
  function answerArea(entry) {
    const t = entry.task;
    const form = el("form", "answer-form");
    const { input, caption } = field("input", "answer", "Tvoja odpoveď", entry.draft, t.choices ? "Vyber možnosť alebo napíš písmeno" : "Napíš číslo…");
    input.type = "text"; input.maxLength = 220; input.setAttribute("enterkeyhint", "done");
    if (t.choices) {
      const choices = el("div", "choices");
      choices.setAttribute("role", "group"); choices.setAttribute("aria-label", "Možnosti odpovede");
      t.choices.forEach((c, i) => {
        const b = button("", null, "choice", () => {
          entry.draft = c; input.value = c;
          for (const option of choices.children) option.setAttribute("aria-pressed", String(option === b));
          save();
        });
        b.setAttribute("aria-pressed", String(E.norm(entry.draft) === E.norm(c)));
        b.append(el("span", "choice-key", String.fromCharCode(65 + i)), c);
        choices.append(b);
      });
      form.append(choices);
    }
    input.addEventListener("input", () => {
      entry.draft = input.value;
      if (t.choices) Array.from(form.querySelectorAll(".choice")).forEach((b,i) => b.setAttribute("aria-pressed", String(E.norm(input.value) === E.norm(t.choices[i]))));
      save();
    });
    const check = button("Skontrolovať", "check", "btn primary");
    check.type = "submit";
    form.append(caption, el("div", "answer-line", input, check));
    form.addEventListener("submit", event => { event.preventDefault(); submitAnswer(input.value); });
    if (invalid) form.append(note("error", "", "", invalid));
    return form;
  }
  function reasoning(entry) {
    const { input, caption } = field("textarea", "reason", "Ako si rozmýšľal?", entry.reason, "Zapíš svoj postup…");
    caption.append(el("span", "muted", "(nepovinné)"));
    input.maxLength = 1800; input.rows = 2;
    input.addEventListener("input", () => { entry.reason = input.value; save(); });
    return el("div", "reason", caption, input);
  }
  function taskCard(entry, session) {
    const t = entry.task, type = kind(t.type);
    const ordinal = session.past.filter(r => !r.own).length + 1;
    const meta = el("div", "task-meta",
      el("span", "category", el("span", "category-icon", icon(type.icon)), type.name),
      el("span", "task-number", t.own ? "Vlastná úloha" : "Úloha " + ordinal), difficulty(t.level));
    const heading = el("h2", "task-title", t.title);
    heading.id = "task-heading"; heading.tabIndex = -1;
    const body = el("div", "task-body", heading, t.intro && el("p", "intro", t.intro), problem(t));
    if (entry.hints) {
      const box = note("hint-note", "Nápoveda", "bulb", null);
      for (const message of t.hints.slice(0, entry.hints)) box.append(el("p", "", message));
      body.append(box);
    }
    const last = entry.attempts[entry.attempts.length - 1];
    if (last && !entry.solved) body.append(note("error", "Skús to ešte raz", "pen", E.feedback(t, last.answer)));
    if (entry.solved) {
      body.append(note("good", "Správne · " + last.answer, "circle", ""), reasoning(entry));
      const compare = el("details", "", el("summary", "", "Porovnať postup"), el("p", "", E.proof(t)));
      body.append(el("div", "next-actions", compare, button(t.own ? "Späť k tréningu" : "Ďalšia úloha", null, "btn primary", next)));
    } else {
      body.append(answerArea(entry));
      if (last) body.append(reasoning(entry));
    }
    if (entry.review) body.append(reviewBox(entry));
    const bar = el("div", "task-tools");
    if (!entry.solved) {
      const b = button(entry.hints ? "Ďalšia nápoveda" : "Malá nápoveda", "bulb", "text-btn tool hint", hint);
      b.id = "hint-action"; b.disabled = entry.hints >= t.hints.length;
      bar.append(b);
    }
    const review = button("Preveriť zadanie", "review", "text-btn tool", openReview);
    review.id = "review-action"; review.setAttribute("aria-expanded", String(entry.review)); bar.append(review);
    if (t.own && !entry.solved) bar.append(button("Späť k tréningu", null, "text-btn tool", () => {
      S.returnToHeld(state); resetNotices(); save(); render(); focus("task-heading");
    }));
    return el("section", "card task-card", meta, body, bar);
  }
  function sidebar(s) {
    const all = S.entries(s), solved = all.filter(e => e.solved);
    const stat = (n, label) => el("div", "stat", el("strong", "", String(n)), el("span", "", label));
    const rows = E.types.map(type => {
      const active = type.id === s.current.task.type;
      const done = solved.some(e => e.type === type.id);
      const row = el("li", "type-row" + (active ? " current" : ""), icon(type.icon), type.name);
      if (active) { row.append(el("span", "row-status", "Teraz")); row.setAttribute("aria-current", "step"); }
      else if (done) { const badge = el("span", "row-status", icon("check"), el("span", "sr-only", "Precvičené")); row.append(badge); }
      return row;
    });
    return el("aside", "card side-card", el("h2", "side-title", icon("target"), "Tvoj tréning"),
      el("div", "stats", stat(solved.length, "Vyriešené"), stat(solved.filter(e => !e.hints).length, "Bez nápovedy")),
      el("h3", "side-sub", "Poradie úloh"), el("ol", "type-list", ...rows),
      button("Ukončiť tréning", "flag", "text-btn end-btn", finish));
  }
  function openReview() {
    const entry = current();
    entry.review = !entry.review; reviewMessage = ""; save(); render();
    focus(entry.review ? "review-input" : "review-action");
    if (entry.review) announce("Zadanie znova overené. Vyskúšaj vlastnú možnosť.");
  }
  function reviewBox(entry) {
    const t = entry.task, check = E.audit(t);
    const logic = t.type === "order" || t.type === "truth";
    const verdict = check.answers.length === 1 ? "Otázka má podľa zadaných podmienok jednu odpoveď." : "Otázku treba upresniť.";
    const box = note("", "Preverme to spolu", "review", (logic ? "Počet preverených možností je " + check.total + ". " : "") + verdict);
    box.classList.add("review-box");
    let prompt = "Akú inú odpoveď chceš vyskúšať?";
    if (t.type === "order") prompt = "Napíš celé poradie zľava. Mená oddeľ čiarkami.";
    if (t.type === "truth") prompt = "Kto podľa teba hovorí pravdu? Mená oddeľ čiarkami.";
    const { input, caption } = field("input", "review-input", prompt, entry.reviewDraft, "Tvoj návrh…");
    input.maxLength = 220;
    input.addEventListener("input", () => { entry.reviewDraft = input.value; save(); });
    const test = button("Preveriť", null, "btn"); test.type = "submit";
    const form = el("form", "", input, test);
    form.addEventListener("submit", event => {
      event.preventDefault();
      if (command(input.value)) return;
      testAlternative(entry, input.value);
    });
    box.append(caption, form);
    if (reviewMessage) box.append(el("p", "help", reviewMessage));
    box.append(button("Prebrať zadanie v chate", "message", "text-btn", () => chatDialog(taskText(t), entry)));
    return box;
  }
  function testAlternative(entry, value) {
    const t = entry.task;
    let proposal = value;
    reviewMessage = "";
    if (t.type === "order" || t.type === "truth") {
      const listed = value.trim().split(/\s*[,;]\s*|\s+a\s+|\s+/u).filter(Boolean).map(s => t.people.find(p => E.norm(p) === E.norm(s)));
      if (!listed.length || listed.includes(undefined) || E.unique(listed).length !== listed.length) reviewMessage = "Skontroluj mená zo zadania a každé napíš raz.";
      else if (t.type === "order") {
        if (listed.length !== t.people.length) reviewMessage = "Doplň do poradia všetky osoby.";
        else {
          const failed = t.clues.find(c => !E.fitsOrder(listed, c));
          if (failed) reviewMessage = "Toto poradie sa nezhoduje s podmienkou „" + failed.text + "“.";
          else proposal = listed[t.pos];
        }
      } else {
        const model = t.people.map(p => listed.includes(p));
        const i = t.statements.findIndex((s,j) => model[j] !== E.statementValue(model,s));
        if (listed.length !== t.truths) reviewMessage = "Počet pravdovravcov nesedí s podmienkou „" + t.countText + "“.";
        else if (i >= 0) reviewMessage = "Pri tomto rozdelení nesedí výrok osoby " + t.people[i] + ". Skontroluj jeho pravdivosť.";
        else proposal = E.truthAnswer(t, model);
      }
    }
    if (reviewMessage) { render(); focus("review-input"); announce(reviewMessage); return; }
    if (!entry.solved) { submitAnswer(proposal); return; }
    const result = E.grade(t, proposal);
    reviewMessage = result.invalid || (result.ok ? "Tvoj návrh spĺňa podmienky." : E.feedback(t, result.answer));
    render(); focus("review-input"); announce(reviewMessage);
  }
  function taskText(t) {
    const lines = [t.intro || ""];
    if (t.type === "series") lines.push(t.values.join(", ") + ", ?");
    if (t.type === "order") lines.push(...t.clues.map(c => c.text));
    if (t.type === "truth") lines.push(...t.statements.map((s,i) => t.people[i] + ": " + E.says(s,t.people)));
    if (t.type === "analogy") lines.push(t.pair.join(" : ") + " = " + t.word + " : ?");
    if (t.type === "reading") lines.push(t.story.text);
    lines.push(t.title);
    if (t.choices) lines.push("Možnosti: " + t.choices.join(" / "));
    return lines.filter(Boolean).join("\n");
  }
  function historyPage() {
    const wrap = el("section", "");
    const title = el("h2", "history-title", "Tréningový denník");
    title.id = "page-heading"; title.tabIndex = -1;
    wrap.append(el("div", "history-top", title, button(state.active ? "Späť k úlohe" : "Nový tréning", state.active ? "notebook" : "plus", "btn primary", () => locate("training"))));
    if (!state.history.length) {
      wrap.append(el("div", "card empty-card", el("h3", "side-title", icon("file"), "Zatiaľ nemáš záznam"),
        el("p", "", "Záznam vznikne, keď napíšeš „koniec“ alebo ukončíš tréning tlačidlom.")));
    }
    state.history.forEach((item, i) => {
      const date = new Date(item.date);
      const day = date.toLocaleDateString("sk-SK", { day: "numeric", month: "long", year: "numeric" });
      const time = date.toLocaleTimeString("sk-SK", { hour: "2-digit", minute: "2-digit" });
      const rows = [["Dátum", day], ["Typy úloh", item.report.types], ["Čo išlo", item.report.success],
        ["Opakovaná chyba", item.report.repeated], ["Nabudúce", item.report.next]];
      const details = el("details", "record-details", el("summary", "", day + " · " + time),
        el("dl", "report", ...rows.map(([label, value]) => el("div", "report-row", el("dt", "", label), el("dd", "", value)))));
      details.open = i === 0;
      wrap.append(el("article", "card record-card", details));
    });
    return wrap;
  }
  function render() {
    workspace.replaceChildren(view === "history" ? historyPage() : el("div", "train-grid", taskCard(current(), state.active), sidebar(state.active)));
  }
  function closeDialog() {
    if (dialog.open && dialog.close) dialog.close();
    else dialog.removeAttribute("open");
  }
  function openDialog(title, content) {
    const heading = el("h2", "", title); heading.id = "dialog-title";
    const close = button("", "close", "icon-btn", closeDialog); close.setAttribute("aria-label", "Zavrieť");
    dialog.replaceChildren(el("div", "dialog-head", heading, close), content);
    if (!dialog.open) {
      if (dialog.showModal) dialog.showModal();
      else dialog.setAttribute("open", "");
    }
  }
  function handoff(text) {
    const prompt = Own.chatPrompt(text);
    const block = el("div", "dialog-form");
    const status = el("p", "help"); status.setAttribute("role", "status");
    const copy = button("Skopírovať pre tútora", "clipboard", "btn", async () => {
      try {
        await navigator.clipboard.writeText(prompt);
        status.textContent = "Skopírované. Vlož zadanie do rozhovoru s tútorom.";
      } catch {
        const fallback = el("textarea"); fallback.value = prompt; fallback.readOnly = true; fallback.setAttribute("aria-label", "Zadanie s pravidlami tútora");
        status.replaceChildren("Označený text môžeš skopírovať.", fallback); fallback.focus(); fallback.select();
      }
    });
    const link = el("a", "text-btn", "Otvoriť ChatGPT");
    link.href = "https://chatgpt.com/"; link.target = "_blank"; link.rel = "noopener noreferrer";
    block.append(el("p", "", "Do chatu si prenes zadanie aj pravidlá nápovedy."), el("div", "dialog-actions", copy, link), status);
    return block;
  }
  function chatDialog(text, entry) {
    const context = [text, entry?.draft && "Moja odpoveď: " + entry.draft, entry?.reason && "Môj postup: " + entry.reason,
      entry?.reviewDraft && "Chcem preveriť možnosť: " + entry.reviewDraft].filter(Boolean).join("\n");
    openDialog("Prebrať zadanie v chate", handoff(context));
  }
  function ownDialog() {
    const form = el("form", "dialog-form");
    const { input, caption } = field("textarea", "own-text", "Tvoje zadanie", ownDraft, "Napíš alebo vlož celú úlohu…");
    input.maxLength = 12000;
    const examples = el("details", "", el("summary", "", "Ukážkové zadania"));
    const buttons = el("div", "example-list"); examples.append(buttons);
    for (const [label, example] of Own.exampleTasks) buttons.append(button(label, null, "btn", () => {
      ownDraft = example; input.value = example; ownRule = ""; select.value = ""; result.replaceChildren(); syncRule(); input.focus();
    }));
    const ruleWrap = el("div");
    const ruleLabel = el("label", "field-label", "Pravidlo radu"); ruleLabel.htmlFor = "own-rule";
    const select = el("select"); select.id = "own-rule";
    for (const [value, label] of [["", "Vyber pravidlo"], ["step", "Stály rozdiel"], ["ratio", "Stály násobok"], ["growing", "Rozdiely sa menia rovnomerne"], ["woven", "Dva preložené rady so stálymi rozdielmi"]]) {
      const opt = el("option", "", label); opt.value = value; select.append(opt);
    }
    select.value = ownRule; select.addEventListener("change", () => { ownRule = select.value; result.replaceChildren(); });
    ruleWrap.append(ruleLabel, select);
    const result = el("div", "dialog-form"); result.setAttribute("aria-live", "polite");
    function syncRule() { ruleWrap.hidden = !/^[\s\d,;?…+−-]+$/.test(input.value.trim()) && !/^(?:doplň\s+)?(?:číselný rad|rad|postupnosť)\s*:/iu.test(input.value.trim()); }
    input.addEventListener("input", () => { ownDraft = input.value; result.replaceChildren(); syncRule(); });
    const go = button("Overiť zadanie", "review", "btn primary"); go.type = "submit";
    form.append(el("div", "", caption, input), ruleWrap, examples, go, result); syncRule();
    form.addEventListener("submit", event => {
      event.preventDefault();
      if (E.norm(input.value) === "koniec" && state.active) { finish(); return; }
      const parsed = Own.parse(input.value, select.value);
      if (parsed.task) {
        S.putOwn(state, parsed.task); ownDraft = ""; ownRule = ""; resetNotices(); save(); closeDialog(); locate("training"); focus("task-heading");
      } else if (parsed.handoff) {
        result.replaceChildren(note("", "Toto zadanie potrebuje tútora v chate", "message", "Miestny tréner ho nevie spoľahlivo overiť."), handoff(input.value));
      } else {
        if (parsed.ruleNeeded) ruleWrap.hidden = false;
        result.replaceChildren(note("hint-note", "", "", parsed.error));
      }
    });
    openDialog("Vlastná úloha", form); focus("own-text");
  }
  function isInstalled() { return matchMedia("(display-mode: standalone)").matches || navigator.standalone === true; }
  async function installation() {
    if (installEvent) {
      const event = installEvent; installEvent = null;
      try { await event.prompt(); await event.userChoice; return; } catch { /* The browser may have withdrawn the prompt. */ }
    }
    const content = el("div", "", el("p", "", "Na iPhone pridáš Bystro na plochu zo Safari."),
      el("ol", "install-steps", el("li", "", "Otvor adresu aplikácie v Safari a zvoľ Zdieľať."),
        el("li", "", "Vyber Pridať na plochu."), el("li", "", "Ak vidíš voľbu Otvoriť ako webovú apku, zapni ju. Potvrď Pridať.")),
      el("p", "help", "V iných prehliadačoch hľadaj inštaláciu aplikácie v ponuke stránky."));
    if (!window.isSecureContext || location.protocol === "file:") content.append(note("hint-note", "", "", "Na inštaláciu otvor adresu aplikácie cez HTTPS."));
    const source = el("a", "text-btn", "Návod od Apple"); source.href = "https://support.apple.com/sk-sk/guide/iphone/iphea86e5236/ios"; source.target = "_blank"; source.rel = "noopener noreferrer"; content.append(source);
    openDialog("Pridať na plochu", content);
  }
  $("#open-own").addEventListener("click", ownDialog);
  $("#install").addEventListener("click", installation);
  $("#install").hidden = isInstalled();
  window.addEventListener("beforeinstallprompt", e => { e.preventDefault(); installEvent = e; });
  window.addEventListener("appinstalled", () => { installEvent = null; $("#install").hidden = true; });
  window.addEventListener("hashchange", () => { resetNotices(); showRoute(); });
  window.addEventListener("storage", e => {
    if (e.key !== key || !e.newValue) return;
    const incoming = readState();
    if (!incoming) return;
    state = incoming; resetNotices();
    if (!state.active && view === "training") locate("history");
    else showRoute();
  });
  document.addEventListener("keydown", e => {
    if (e.key === "Enter" && !e.isComposing && e.target.matches("input,textarea") && E.norm(e.target.value) === "koniec" && state.active) {
      e.preventDefault(); finish();
    }
  });
  dialog.addEventListener("click", e => {
    if (e.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) closeDialog();
  });
  showRoute(); storageStatus();
  if ("serviceWorker" in navigator && window.isSecureContext && location.protocol !== "file:") {
    navigator.serviceWorker.register("./sw.js").then(() => navigator.serviceWorker.ready).then(() => {
      offlineReady = true; storageStatus();
    }).catch(() => { offlineReady = false; storageStatus(); });
  }
})();
