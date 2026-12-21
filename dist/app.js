(() => {
  "use strict";
  const E = BystroEngine, S = BystroSession, Own = BystroOwn, Words = BystroWords;
  const Study = BystroStudy, Coach = BystroCoach;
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
      if (data?.version !== 1 || !Array.isArray(data.history) || !data.levels || !data.variants) return null;
      // Only move untouched skills to the new starting level. Keep earned levels and open exercises.
      for (const { id } of E.types) {
        if (data.levels[id] === 1 && !data.variants[id + 1] && !data.variants[id + 2]) data.levels[id] = 2;
      }
      return data;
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
    view = "training";
    if (location.hash === "#synonyma") view = "words";
    if (location.hash === "#zahady") view = "cases";
    if (location.hash === "#zaznamy" || (!location.hash && !state.active && state.history.length)) view = "history";
    if (view === "training" && !state.active) { S.start(state); save(); }
    if (view === "words" && !state.words) {
      state.words = Words.newGame();
      Words.next(state.words);
      save();
    }
    if (view === "words" && Words.refreshChoices(state.words.current)) save();
    for (const link of document.querySelectorAll(".nav-link")) {
      if (link.id === "nav-" + view) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    }
    const [title, subtitle] = {
      training: ["Tréning VŠP", "Príprava na bilingválne gymnázium."],
      history: ["Moje záznamy", "Tréningy, slovné hry a vyriešené záhady."],
      cases: ["Záhady", "Zbieraj stopy a odhaľ, čo sa stalo."],
      words: ["Lov na synonymá", "Skladaj slová a skúšaj ich v nových vetách."]
    }[view];
    document.body.classList.toggle("word-view", view === "words" || view === "cases");
    document.body.classList.toggle("case-view", view === "cases");
    $("#hero-title").textContent = title;
    $("#hero-sub").textContent = subtitle;
    document.title = title + " · Bystro";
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
    if (result.ok) {
      const unsure = ["unsure", "guess"].includes(entry.confidence);
      const ordinal = state.active.past.filter(r => !r.own).length + 1;
      if (unsure || (!entry.task.own && ordinal % 3 === 0)) {
        const explain = entry.confidence === "unsure" || (unsure && state.active.past.some(r => r.type === entry.task.type && r.uncertain));
        const item = explain ? Coach.steps(entry.task, result.answer)[0] : Coach.challenge(entry.task);
        if (item) entry.challenge = { item, explain, ...Study.question(item) };
      }
    } else if (!invalid && entry.confidence === "sure" && entry.attempts.length === 1) {
      startGuide(entry);
    }
    save(); render();
    if (result.invalid) { focus("answer"); announce(result.invalid); }
    else if (entry.guide || entry.challenge) {
      focus("follow-up");
      idFor("follow-up").scrollIntoView({ block: "nearest" });
      announce(result.ok ? "Správne. Skús ešte jednu otázku." : "Skúsme to po krokoch.");
    }
    else if (result.ok) { focus("reason"); announce("Správne. Ako si na to prišla?"); }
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
      if (t.ruleOptions) {
        const options = el("details", "rule-options", el("summary", "", "Možné pravidlá"),
          el("ul", "problem-list", ...t.ruleOptions.map(rule => el("li", "", E.rules[rule]))));
        return el("div", "", box, options);
      }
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
  function confidence(entry) {
    const row = el("div", "confidence", el("span", "", "Ako si veríš?"));
    row.setAttribute("role", "group");
    row.setAttribute("aria-label", "Istota pred odpoveďou, nepovinné");
    for (const [key, label] of [["sure", "Viem to"], ["unsure", "Váham"], ["guess", "Tipujem"]]) {
      const chip = button(label, null, "confidence-choice", () => {
        entry.confidence = entry.confidence === key ? "" : key;
        for (const b of row.querySelectorAll("button")) b.setAttribute("aria-pressed", String(b === chip && !!entry.confidence));
        save();
      });
      chip.setAttribute("aria-pressed", String(key === entry.confidence));
      row.append(chip);
    }
    return row;
  }
  function quickQuestion(item, progress, answer = i => Study.choose(progress, i)) {
    const title = el("h3", "follow-title", item.question);
    title.id = "follow-up"; title.tabIndex = -1;
    const box = el("div", "quick-question", title);
    if (!progress.solved) {
      const options = el("div", "quick-choices");
      for (const i of progress.order) {
        const option = button(item.options[i][0], null, "choice", () => {
          answer(i);
          updatePage("follow-feedback", item.options[i][1]);
        });
        option.disabled = progress.attempts.includes(i);
        options.append(option);
      }
      box.append(options);
    }
    if (progress.attempts.length) {
      const [label, explanation] = item.options[progress.attempts.at(-1)];
      const feedback = progress.solved ? note("good", label, "circle", explanation)
        : note("error", "Skús to znova", "pen", explanation);
      feedback.id = "follow-feedback"; feedback.tabIndex = -1;
      box.append(feedback);
    }
    return box;
  }
  function startGuide(entry) {
    const items = Coach.steps(entry.task, entry.attempts.at(-1).answer);
    if (items.length) entry.guide = { items, index: 0, progress: Study.question(items[0]) };
  }
  function guideBox(entry) {
    const guide = entry.guide;
    const { items, index, progress } = guide;
    const retry = () => {
      delete entry.guide;
      updatePage("answer");
      idFor("answer").select();
    };
    const box = el("div", "follow-box", el("p", "eyebrow", icon("message"), "Tip „" + entry.attempts.at(-1).answer +
      "“ nesedí · krok " + (index + 1) + " z " + items.length), quickQuestion(items[index], progress));
    if (progress.solved && index + 1 < items.length) box.append(button("Ďalší krok", null, "btn", () => {
      guide.index++;
      guide.progress = Study.question(items[guide.index]);
      updatePage("follow-up");
    }));
    box.append(button("Späť k odpovedi", null, progress.solved && index + 1 === items.length ? "btn primary" : "text-btn", retry));
    return box;
  }
  function answerArea(entry) {
    const t = entry.task;
    const form = el("form", "answer-form");
    const { input, caption } = field("input", "answer", "Tvoja odpoveď", entry.draft, t.choices ? "Vyber možnosť alebo napíš písmeno" : "Napíš číslo…");
    input.type = "text"; input.maxLength = 220; input.setAttribute("enterkeyhint", "done");
    if (t.choices) {
      const choices = el("div", t.type === "truth" && t.choices.length > 4 ? "choices pairs-of-names" : "choices");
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
    if (!entry.attempts.length) form.append(confidence(entry));
    form.append(caption, el("div", "answer-line", input, check));
    form.addEventListener("submit", event => { event.preventDefault(); submitAnswer(input.value); });
    if (invalid) form.append(note("error", "", "", invalid));
    return form;
  }
  function reasoning(entry, question) {
    question ||= {
      series: "Aké pravidlo si použila na posledný krok?",
      order: "Ktorá podmienka ti pomohla určiť poradie?",
      truth: "Ktorý výrok si overila ako prvý a prečo?",
      analogy: "Aký vzťah majú slová v oboch dvojiciach?",
      reading: "Ktorá časť textu podporuje tvoju odpoveď?"
    }[entry.task.type];
    const { input, caption } = field("textarea", "reason", question, entry.reason, "Zapíš svoj postup…");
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
      el("span", "task-number", t.own ? "Vlastná úloha" : entry.scheduled ? "Opakovanie" : "Úloha " + ordinal), difficulty(t.level));
    const heading = el("h2", "task-title", t.title);
    heading.id = "task-heading"; heading.tabIndex = -1;
    const body = el("div", "task-body", heading, t.intro && el("p", "intro", t.intro), problem(t));
    if (entry.hints) {
      const box = note("hint-note", "Nápoveda", "bulb", null);
      for (const message of t.hints.slice(0, entry.hints)) box.append(el("p", "", message));
      body.append(box);
    }
    const last = entry.attempts[entry.attempts.length - 1];
    if (entry.solved) {
      const unsure = ["unsure", "guess"].includes(entry.confidence);
      body.append(note("good", "Správne · " + last.answer, "circle", unsure && !t.own ? "Podobnú úlohu si ešte zopakujeme." : ""));
      if (entry.challenge) body.append(el("div", "follow-box",
        el("p", "eyebrow", icon("grade"), entry.challenge.explain ? "Prečo to platí?" : "Teraz učíš ty · nájdi chybu"),
        quickQuestion(entry.challenge.item, entry.challenge)));
      body.append(reasoning(entry));
      const compare = el("details", "", el("summary", "", "Porovnať postup"), el("p", "", E.proof(t)));
      body.append(el("div", "next-actions", compare, button(t.own ? "Späť k tréningu" : "Ďalšia úloha", null, "btn primary", next)));
    } else if (entry.guide) {
      body.append(guideBox(entry));
    } else {
      if (last) {
        const feedback = note("error", "Skús to ešte raz", "pen", E.feedback(t, last.answer));
        feedback.append(button("Prejsť po krokoch", "message", "text-btn", () => {
          startGuide(entry);
          updatePage("follow-up");
        }));
        body.append(feedback);
      }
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
    const reminder = Study.nextReview(Object.values(state.reviews || {}).filter(item => item.level <= state.levels[item.type]));
    const teaser = el("a", "case-link", icon("review"), state.caseId != null ? BystroCases[state.caseId].title :
      !state.cases?.[0] ? "Kam zmizol školský pohár?" : "Otvoriť záhady");
    teaser.href = "#zahady";
    return el("aside", "card side-card", el("h2", "side-title", icon("target"), "Tvoj tréning"),
      el("div", "stats", stat(solved.length, "Vyriešené"), stat(solved.filter(S.independent).length, "Samostatne")),
      reminder && el("p", "review-date", icon("repeat"), reminder),
      el("h3", "side-sub", "Typy úloh"), el("ol", "type-list", ...rows), teaser,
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
    const box = note("", "Preverme to spolu", "review", (logic || t.ruleOptions ? "Počet preverených možností je " + check.total + ". " : "") + verdict);
    box.classList.add("review-box");
    let prompt = "Akú inú odpoveď chceš vyskúšať?";
    if (t.type === "order") prompt = "Napíš celé poradie od prvého miesta. Mená oddeľ čiarkami.";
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
    if (t.ruleOptions) lines.push("Možné pravidlá", ...t.ruleOptions.map(rule => E.rules[rule]));
    if (t.type === "order") lines.push(...t.clues.map(c => c.text));
    if (t.type === "truth") lines.push(...t.statements.map((s,i) => t.people[i] + ": " + E.says(s,t.people)));
    if (t.type === "analogy") lines.push(t.pair.join(" : ") + " = " + t.word + " : ?");
    if (t.type === "reading") lines.push(t.story.text);
    lines.push(t.title);
    if (t.choices) lines.push("Možnosti: " + t.choices.join(" / "));
    return lines.filter(Boolean).join("\n");
  }
  function updatePage(focusId, message) {
    save();
    render();
    if (focusId) {
      focus(focusId);
      idFor(focusId)?.scrollIntoView({ block: "nearest" });
    }
    if (message) announce(message);
  }
  function wordKey(event) {
    if (event.ctrlKey || event.metaKey || event.altKey || event.isComposing || event.target.matches("input,textarea,select")) return;
    const turn = state.words.current;
    if (turn.solved || turn.choices) return;
    if (event.key === "Enter" && !event.target.matches("a,button")) {
      event.preventDefault();
      $("#check-word").click();
      return;
    }
    if (event.key === "Backspace") {
      event.preventDefault();
      const last = turn.slots.reduce((pos, tile, i) => tile !== null && !turn.locked.includes(i) ? i : pos, -1);
      if (last < 0) return;
      Words.remove(turn, last);
    } else if (/^\p{L}$/u.test(event.key)) {
      Words.typeLetter(turn, event.key.toLocaleLowerCase("sk"));
    } else return;
    updatePage(Words.ready(turn) ? "check-word" : "word-board");
  }
  function wordBoard(turn) {
    const slots = el("div", "word-slots");
    const rack = el("div", "word-rack");
    const board = el("div", "word-board", slots, rack);
    board.id = "word-board";
    board.tabIndex = -1;
    board.setAttribute("role", "group");
    board.setAttribute("aria-label", "Tvoja odpoveď. " + turn.slots.map(i => i === null ? "medzera" : turn.tiles[i]).join(", "));
    turn.slots.forEach((tile, pos) => {
      const locked = turn.locked.includes(pos);
      const letter = tile === null ? "" : turn.tiles[tile];
      const slot = button(letter, null, "word-slot" + (locked ? " locked" : ""), () => {
        Words.remove(turn, pos);
        updatePage("letter-" + tile);
      });
      slot.disabled = locked || tile === null;
      slot.setAttribute("aria-label", (pos + 1) + ". miesto, " + (locked ? letter + " je správne" : letter ? "vrátiť " + letter : "prázdne"));
      slots.append(slot);
    });
    turn.tiles.forEach((letter, i) => {
      const tile = button(letter, null, "letter-key", () => {
        Words.place(turn, i);
        const nextTile = turn.tiles.findIndex((_, j) => !turn.slots.includes(j));
        updatePage(Words.ready(turn) ? "check-word" : "letter-" + nextTile);
      });
      tile.id = "letter-" + i;
      tile.disabled = turn.slots.includes(i) || Words.ready(turn);
      tile.setAttribute("aria-label", "Pridať " + letter.toUpperCase());
      rack.append(tile);
    });
    return board;
  }
  function recallOptions(turn) {
    const options = el("div", turn.usage ? "usage-options" : "word-options");
    for (const choice of turn.choices) {
      const option = button(turn.usage ? wordSentence(choice) : choice, null, "choice", () => {
        turn.guess = choice;
        updatePage("check-word");
      });
      option.setAttribute("aria-pressed", String(turn.guess === choice));
      option.disabled = turn.last === choice;
      options.append(option);
    }
    return options;
  }
  function wordSentence(text, substitute) {
    const [before, term, after] = text.split("*");
    return el("span", "word-sentence", before, el("mark", "", substitute || term), after);
  }
  function wordProgress(game) {
    const turn = game.current;
    const number = game.round.length + (turn.solved ? 0 : 1);
    const steps = el("span", "word-steps");
    steps.setAttribute("aria-hidden", "true");
    for (let i = 0; i < Words.roundSize; i++) steps.append(el("b", i < game.round.length ? "done" : i === number - 1 ? "now" : ""));
    return el("div", "task-meta", el("span", "category", icon(turn.choices ? "repeat" : "shapes"),
      turn.usage ? "Význam slova" : turn.choices ? "Slovo v novej vete" : "Skladačka"),
      el("span", "task-number", "Slovo " + number + " z " + Words.roundSize), steps);
  }
  function wordBook(game) {
    const known = Object.keys(game.seen);
    const count = known.filter(term => game.seen[term].mastered).length;
    const progress = el("progress", "book-progress");
    progress.max = Words.deck.length;
    progress.value = known.length;
    progress.setAttribute("aria-label", "Počet objavených slov");
    const openBook = button("Prelistovať slovník", "book", "btn", () => {
      const list = el("div", "word-list");
      for (const term of known.slice().reverse()) {
        if (term === game.current.term && !game.current.solved) continue;
        const card = Words.byTerm.get(term);
        list.append(el("details", "", el("summary", "", term + " – " + card.answer),
          el("p", "", card.meaning), wordSentence(card.sentence)));
      }
      openDialog("Môj slovník", list);
    });
    const panel = el("aside", "card word-book", el("h2", "side-title", icon("library"), "Môj slovník"),
      el("p", "word-count", el("strong", "", String(known.length)), " / " + Words.deck.length + " slov"), progress,
      el("p", "help", known.length ? "Samostatne v novej vete " + count + " z " + known.length + "." : "Za každú vyriešenú dvojicu získaš zápis v slovníku."));
    const reminder = Study.nextReview(game.seen);
    if (reminder) panel.append(el("p", "review-date", icon("repeat"), reminder));
    if (known.some(term => term !== game.current.term || game.current.solved)) panel.append(openBook);
    const pairs = el("ul", "round-words");
    for (const item of game.round) {
      if (item.term === game.current.term && !game.current.solved) continue;
      const card = Words.byTerm.get(item.term);
      pairs.append(el("li", "", icon("circle"), el("span", "", el("strong", "", item.term), " – " + card.answer)));
    }
    if (pairs.childElementCount) panel.append(el("h3", "side-sub", "V tomto kole"), pairs);
    else panel.append(el("p", "book-tip", "Slová, pri ktorých potrebuješ pomoc, sa vrátia skôr. Nabudúce ich skús nájsť v inej vete."));
    return panel;
  }
  function wordPage(game) {
    const turn = game.current;
    const card = Words.byTerm.get(turn.term);
    const sentence = turn.choices ? card.recall : card.sentence;
    const answer = turn.choices ? card.term : card.answer;
    const complete = game.round.length === Words.roundSize;
    const usage = turn.usage && BystroUsage[card.term];
    const heading = el("h2", "task-title", usage ? "V ktorej vete je slovo použité správne?" :
      turn.choices ? "Ktoré slovo sa sem hodí?" : "Poskladaj synonymum");
    heading.id = "word-title"; heading.tabIndex = -1;
    const body = el("div", "task-body", heading, !usage && wordSentence(sentence));
    const section = el("section", "card task-card word-card", wordProgress(game), body);
    if (turn.solved) {
      heading.textContent = complete ? "Kolo je hotové!" : "Správne!";
      const learned = note("good", card.term + " – " + card.answer, "circle", card.meaning);
      if (usage) learned.append(wordSentence(usage[0][0]), el("p", "", usage[0][1]));
      else learned.append(wordSentence(sentence, answer));
      body.append(learned);
      if (usage) {
        const why = el("details", "usage-why", el("summary", "", "Prečo ostatné vety nesedia?"));
        for (const [text, reason] of usage.slice(1)) why.append(wordSentence(text), el("p", "", reason));
        why.open = !!turn.misses;
        body.append(why);
      }
      if (complete) body.append(el("p", "round-result", "Na prvý pokus bez pomoci ",
        el("strong", "", game.round.filter(r => r.independent).length + " z " + Words.roundSize), ". Kolo nájdeš v záznamoch."));
      else if (turn.hints || turn.misses) body.append(el("p", "help", "Toto slovo si ešte zopakujeme."));
      body.append(reasoning(turn, "Čo vo vete ti pomohlo?"));
      const nextWord = button(complete ? "Nové kolo" : "Ďalšie slovo", null, "btn primary", () => {
        Words.next(game);
        updatePage("word-title");
      });
      nextWord.id = "next-word";
      body.append(el("div", "word-next", nextWord));
    } else {
      body.append(el("p", "intro", usage ? "Vyber vetu, v ktorej dáva slovo „" + card.term + "“ zmysel." :
        turn.choices ? "Vyber náhradu za zvýraznené slovo. Význam vety sa musí zachovať."
        : turn.tiles.length > turn.slots.length ? "Nahraď zvýraznené slovo. Jedno písmeno zostane navyše."
        : "Nahraď zvýraznené slovo. Ťukaj na písmená alebo píš na klávesnici."));
      if (turn.hints) {
        const help = note("hint-note", "Nápoveda", "bulb", card.clue);
        if (turn.hints > 1) help.append(el("p", "", usage ? card.meaning : turn.choices ? "Hľadané slovo začína na „" + card.term[0].toUpperCase() + "“." : "Zelené písmená sú na správnom mieste."));
        body.append(help);
      }
      if (turn.last) {
        const feedback = usage ? usage.find(([text]) => text === turn.last)[1]
          : turn.choices ? "Dosadíš „" + turn.last + "“. Znamená veta stále to isté?"
          : turn.locked.length ? "Zelené písmená sedia. Preskup zvyšné písmená." : "Žiadne písmeno nebolo na správnom mieste. Skús začať iným.";
        body.append(note("error", "Skús to znova", "pen", feedback));
      }
      body.append(turn.choices ? recallOptions(turn) : wordBoard(turn));
      if (!turn.choices) {
        const clear = button("Vrátiť písmená", "repeat", "text-btn", () => {
          turn.slots.forEach((_, i) => Words.remove(turn, i));
          updatePage("word-board");
        });
        clear.disabled = turn.slots.every((tile, i) => tile === null || turn.locked.includes(i));
        body.append(el("div", "word-undo", clear));
      }
      const help = button(!turn.hints ? "Malá nápoveda" : usage ? "Význam slova" : turn.choices ? "Prvé písmeno" : "Odkryť písmeno", "bulb", "text-btn tool hint", () => {
        Words.hint(turn);
        updatePage("word-hint", turn.hints === 1 ? card.clue : usage ? card.meaning : "Písmeno je odkryté.");
      });
      help.id = "word-hint";
      help.disabled = !Words.canHint(turn);
      const check = button("Skontrolovať", "check", "btn primary", () => {
        if (!Words.ready(turn)) return;
        Words.check(game);
        if (turn.solved && game.round.length === Words.roundSize) {
          state.history.unshift({ words: true, date: Date.now(), report: Words.report(game) });
        }
        updatePage(turn.solved ? "next-word" : "word-title",
          turn.solved ? "Správne. " + card.meaning : "Skús to znova.");
      });
      check.id = "check-word";
      check.disabled = !Words.ready(turn);
      section.append(el("div", "task-tools", help, check));
    }
    return el("div", "train-grid", section, wordBook(game));
  }
  function caseList() {
    const list = el("div", "case-list");
    BystroCases.forEach((_, id) => {
      const story = Study.storyFor(state, id);
      const game = state.cases?.[id];
      const count = game ? game.solved.length + Number(!!game.current?.solved) : 0;
      const complete = count === story.steps.length;
      const status = complete ? "Vyriešené" : game ? "Stopy " + count + " zo " + story.steps.length : story.steps.length + " stopy";
      const open = button(complete ? "Pozrieť rozuzlenie" : game ? "Pokračovať" : "Začať pátranie",
        complete ? "book" : "review", complete ? "btn" : "btn primary", () => {
          Study.startCase(state, id);
          if (complete) Study.advanceCase(state);
          updatePage("case-heading");
        });
      open.id = "case-" + id;
      const file = el("section", "card case-file",
        el("div", "eyebrow", icon("folder"), "Prípad 0" + (id + 1), el("span", "", status)),
        el("h2", "", story.title), el("p", "", story.intro), open);
      if (complete && !game.edition) file.append(button("Skúsiť ťažšiu verziu", "review", "text-btn", () => restartCase(id)));
      list.append(file);
    });
    return list;
  }
  function restartCase(id) {
    delete state.cases[id];
    Study.startCase(state, id);
    updatePage("case-heading");
  }
  function casePage() {
    const id = state.caseId;
    const story = Study.storyFor(state, id), game = state.cases?.[id];
    if (!story || !game) return caseList();
    const progress = game.current, number = game.solved.length;
    const step = story.steps[number];
    const count = number + Number(!!progress?.solved);
    const heading = el("h2", "task-title", story.title);
    heading.id = "case-heading"; heading.tabIndex = -1;
    const body = el("div", "task-body", heading);
    const back = button("Všetky záhady", "folder", "text-btn", () => {
      delete state.caseId;
      updatePage("case-" + id);
    });
    const section = el("section", "card task-card case-card",
      el("div", "task-meta", back, el("span", "category", progress ?
        "Stopa " + (number + 1) + " zo " + story.steps.length : "Prípad vyriešený")), body);
    if (!progress) {
      body.append(note("good", "Rozuzlenie", "circle", story.ending),
        el("p", "intro", "Ktorá stopa ti najviac pomohla? V zápisníku si môžeš pripomenúť celý postup."));
      const replay = button(game.edition ? "Vyriešiť znova" : "Skúsiť ťažšiu verziu", "repeat", "btn", () => restartCase(id));
      const other = BystroCases.findIndex((_, i) => !state.cases[i] || state.cases[i].current);
      if (other < 0) body.append(replay);
      else body.append(el("div", "next-actions", replay, button("Ďalší prípad", "folder", "btn primary", () => {
        Study.startCase(state, other);
        updatePage("case-heading");
      })));
    } else {
      if (!number) body.append(el("p", "intro", story.intro));
      else if (game.edition) body.append(el("p", "intro", "Ak potrebuješ staršiu stopu, pozri do zápisníka."));
      body.append(el("p", "passage", step.story));
      if (progress.hints) body.append(note("hint-note", "Nápoveda", "bulb", step.hints.slice(0, progress.hints).join(" ")));
      body.append(quickQuestion(step, progress, index => Study.caseAnswer(state, index)));
      if (progress.solved) {
        body.append(button(count === story.steps.length ? "Odhaliť rozuzlenie" : "Ďalšia stopa", "compass", "btn primary", () => {
          Study.advanceCase(state);
          updatePage("case-heading");
        }));
      } else {
        const hint = button(progress.hints ? "Ďalšia nápoveda" : "Malá nápoveda", "bulb", "text-btn tool hint", () => {
          const message = step.hints[progress.hints++];
          updatePage("follow-up", message);
        });
        hint.disabled = progress.hints >= step.hints.length;
        body.append(hint);
      }
    }
    const notes = el("aside", "card notebook", el("h2", "side-title", icon("notebook"), "Zápisník"),
      el("p", "help", count ? "Získané stopy · " + count + " zo " + story.steps.length : "Sem sa zapíše každá odhalená stopa."));
    for (const clue of story.steps.slice(0, count)) {
      notes.append(el("details", "", el("summary", "", clue.evidence), el("p", "", clue.options[0][1])));
    }
    return el("div", "train-grid", section, notes);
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
      const details = el("details", "record-details", el("summary", "", day + " · " + time +
        (item.words ? " · Synonymá" : item.mystery ? " · " + item.report.types : "")),
        el("dl", "report", ...rows.map(([label, value]) => el("div", "report-row", el("dt", "", label), el("dd", "", value)))));
      if (item.logs) {
        const breakdown = el("details", "breakdown", el("summary", "", "Ako mi išli jednotlivé typy úloh?"));
        for (const type of E.types) {
          const attempts = item.logs.filter(e => !e.own && e.type === type.id && e.tried);
          if (!attempts.length) continue;
          const levels = [1, 2, 3].map(level => {
            const tasks = attempts.filter(e => e.level === level);
            return tasks.length ? levelNames[level] + " " + tasks.filter(S.independent).length + "/" + tasks.length : "";
          }).filter(Boolean);
          breakdown.append(el("p", "", el("strong", "", type.name), " · " + levels.join(" · ")));
        }
        if (breakdown.childElementCount > 1) {
          breakdown.append(el("p", "help", "Samostatne na prvý pokus / všetky skúšané úlohy na danej úrovni."));
          details.append(breakdown);
        }
      }
      details.open = i === 0;
      wrap.append(el("article", "card record-card", details));
    });
    return wrap;
  }
  function render() {
    if (view === "cases") {
      workspace.replaceChildren(casePage());
      return;
    }
    if (view === "words") {
      workspace.replaceChildren(wordPage(state.words));
      return;
    }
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
    for (const [value, label] of [["", "Vyber pravidlo"], ["step", "Stály rozdiel"], ["ratio", "Stály násobok"],
      ["growing", "Rozdiely sa menia rovnomerne"], ["woven", "Dva preložené rady so stálymi rozdielmi"],
      ["sum", "Súčet dvoch predchádzajúcich čísel"], ["scale", "Násobenie a stála úprava"]]) {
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
  $(".skip").addEventListener("click", e => {
    e.preventDefault();
    workspace.focus();
  });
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
    if (view === "words" && !dialog.open) {
      wordKey(e);
      return;
    }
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
