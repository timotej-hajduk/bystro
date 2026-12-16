(() => {
  "use strict";
  const { types, relations, analogies, readings } = BystroContent;
  const names = [
    ["Ema", "Emy"], ["Nina", "Niny"], ["Lea", "Ley"], ["Sára", "Sáry"],
    ["Mia", "Mie"], ["Nora", "Nory"], ["Hana", "Hany"], ["Táňa", "Táne"]
  ];
  const rules = {
    step: "Rozdiel medzi susednými číslami je vždy rovnaký.",
    ratio: "Každý člen vznikne vynásobením predošlého tým istým číslom.",
    growing: "Rozdiely medzi susednými číslami sa menia vždy o tú istú hodnotu.",
    woven: "Čísla na nepárnych miestach tvoria rad so stálym rozdielom. To isté platí pre párne miesta."
  };
  const hints = {
    step: ["Porovnaj prvé dve čísla.", "Zapíš si rozdiel v každej medzere.", "Urob od posledného čísla rovnaký krok."],
    ratio: ["Porovnaj druhé číslo s prvým.", "Vyskúšaj medzi susedmi delenie.", "Ten istý násobok musí platiť aj pre poslednú dvojicu."],
    growing: ["Zapíš si skoky medzi číslami.", "Porovnaj skoky medzi sebou.", "Predĺž najprv rad skokov a až potom pôvodný rad."],
    woven: ["Označ si každé druhé číslo.", "Napíš párne a nepárne miesta do dvoch riadkov.", "Do ktorého riadka patrí otáznik?"],
    order: ["Nakresli si voľné miesta v rade.", "Začni podmienkou, ktorá najviac obmedzí poradie.", "Skús jednu možnosť a postupne pri nej over všetky vety."],
    truth: ["Vyber si jednu osobu a skús jej prisúdiť úlohu.", "Podľa tejto úlohy otestuj jej výrok.", "Skontroluj aj počet pravdovravcov a klamárov."],
    analogy: ["Opíš prvú dvojicu jednou vetou.", "Použi tú istú vetu pri druhej dvojici."],
    reading: ["Prečítaj si otázku ešte raz.", "Pri každej možnosti hľadaj v texte vetu, ktorá ju podporí."]
  };
  const last = xs => xs[xs.length - 1];
  const differences = xs => xs.slice(1).map((x, i) => x - xs[i]);
  const constant = xs => xs.length > 0 && xs.every(x => x === xs[0]);
  const norm = value => String(value).normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim().replace(/[.!?]+$/, "").replace(/\s+/g, " ");
  const naturalList = xs => xs.length > 1 ? xs.slice(0, -1).join(", ") + " a " + last(xs) : xs.join("");
  const unique = xs => [...new Set(xs)];
  const shuffled = (items, rng) => {
    const copy = items.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };
  function random(seed) {
    let n = seed >>> 0;
    return () => {
      n = (Math.imul(n, 1664525) + 1013904223) >>> 0;
      return n / 4294967296;
    };
  }

  function seriesSolution(values, rule) {
    if (!values.every(Number.isSafeInteger)) return null;
    const gaps = differences(values);
    let result = null;
    if (rule === "step" && values.length >= 3 && constant(gaps)) result = last(values) + gaps[0];
    if (rule === "ratio" && values.length >= 3 && values[0] !== 0) {
      const factor = values[1] / values[0];
      if (values.slice(1).every((v, i) => v === values[i] * factor)) result = last(values) * factor;
    }
    if (rule === "growing" && values.length >= 4 && constant(differences(gaps))) {
      result = last(values) + last(gaps) + gaps[1] - gaps[0];
    }
    if (rule === "woven" && values.length >= 5) {
      const rows = [values.filter((_, i) => i % 2 === 0), values.filter((_, i) => i % 2 === 1)];
      if (rows.every(row => constant(differences(row)))) {
        const row = rows[values.length % 2];
        result = last(row) + row[1] - row[0];
      }
    }
    return Number.isSafeInteger(result) ? result : null;
  }
  function seriesTask(values, rule, level) {
    return { type: "series", level, values, rule, title: "Ktoré číslo nasleduje?", intro: rules[rule], hints: hints[rule] };
  }
  function makeSeries(level, rng, first) {
    if (first) return seriesTask([4, 7, 10, 13], "step", 1);
    const start = 2 + Math.floor(rng() * 13);
    const step = 2 + Math.floor(rng() * 6);
    if (level === 1) return seriesTask([0, 1, 2, 3].map(i => start + i * step), "step", level);
    if (level === 2) {
      const inc = 1 + Math.floor(rng() * 3);
      return seriesTask([0, 1, 2, 3, 4].map(i => start + i * step + inc * i * (i - 1) / 2), "growing", level);
    }
    const other = 38 + Math.floor(rng() * 16);
    return seriesTask([start, other, start + step, other - 3, start + step * 2, other - 6], "woven", level);
  }

  function permutations(xs) {
    if (!xs.length) return [[]];
    return xs.flatMap((x, i) => permutations(xs.filter((_, j) => i !== j)).map(tail => [x, ...tail]));
  }
  function fitsOrder(arrangement, clue) {
    const a = arrangement.indexOf(clue.a);
    const b = arrangement.indexOf(clue.b);
    switch (clue.op) {
      case "before": return a < b;
      case "next": return a + 1 === b;
      case "near": return Math.abs(a - b) === 1;
      case "apart": return Math.abs(a - b) === 2;
      case "at": return a === clue.pos;
      case "notAt": return a !== clue.pos;
      default: return false;
    }
  }
  const positions = ["prvom", "druhom", "treťom", "štvrtom", "piatom", "šiestom"];
  function makeOrder(level, rng) {
    const people = shuffled(names, rng).slice(0, level + 2);
    const keys = people.map(p => p[0]);
    const target = shuffled(keys, rng);
    const pool = [];
    for (const [a] of people) {
      for (const [b, gen] of people) {
        if (a === b) continue;
        pool.push({ op: "before", a, b, text: a + " sedí vľavo od " + gen + "." });
        if (level > 1) pool.push({ op: "next", a, b, text: a + " sedí hneď vľavo od " + gen + "." });
        if (level === 3) pool.push({ op: "apart", a, b, text: "Mená dvojice sú " + a + " a " + b + ". Medzi nimi sedí práve jedna osoba." });
      }
    }
    const all = permutations(keys);
    let remaining = all;
    let clues = [];
    for (const clue of shuffled(pool.filter(c => fitsOrder(target, c)), rng)) {
      const kept = remaining.filter(p => fitsOrder(p, clue));
      if (kept.length < remaining.length) {
        remaining = kept;
        clues.push(clue);
        if (kept.length === 1) break;
      }
    }
    // Remove conditions already implied by the other conditions.
    for (const clue of clues.slice()) {
      const rest = clues.filter(c => c !== clue);
      if (all.filter(p => rest.every(c => fitsOrder(p, c))).length === 1) clues = rest;
    }
    const pos = Math.floor(rng() * keys.length);
    return { type: "order", level, people: keys, pos, clues, choices: shuffled(keys, rng),
      title: "Kto sedí na " + positions[pos] + " mieste zľava?",
      intro: "V jednom rade sedia " + naturalList(keys) + ".", hints: hints.order };
  }

  function assignments(n) {
    return Array.from({ length: 2 ** n }, (_, mask) => Array.from({ length: n }, (_, i) => Boolean(mask & (1 << i))));
  }
  function statementValue(model, statement) {
    switch (statement.op) {
      case "yes": return model[statement.a];
      case "no": return !model[statement.a];
      case "same": return model[statement.a] === model[statement.b];
      case "different": return model[statement.a] !== model[statement.b];
      default: return undefined;
    }
  }
  function says(statement, people) {
    const a = people[statement.a], b = people[statement.b];
    if (statement.op === "yes") return a + " hovorí pravdu.";
    if (statement.op === "no") return a + " klame.";
    if (statement.op === "same") return a + " a " + b + " sú rovnakého typu.";
    return a + " a " + b + " sú rôzneho typu.";
  }
  function truthAnswer(task, model) {
    return naturalList(task.people.filter((_, i) => model[i] === task.wanted).sort((a,b) => a.localeCompare(b, "sk")));
  }
  function makeTruth(level, rng) {
    const n = level === 3 ? 4 : 3;
    const people = shuffled(names, rng).slice(0, n).map(p => p[0]);
    const truths = [0, 2, 1, 2][level];
    const wanted = truths !== n - 1;
    const all = assignments(n);
    const counted = all.filter(model => model.filter(Boolean).length === truths);
    const target = shuffled(counted, rng)[0];
    const pool = [];
    for (let a = 0; a < n; a++) {
      pool.push({ op: "yes", a }, { op: "no", a });
      if (level > 1) for (let b = a + 1; b < n; b++) pool.push({ op: "same", a, b }, { op: "different", a, b });
    }
    const options = people.map((_, i) => shuffled(pool.filter(s => s.a !== i && s.b !== i && statementValue(target, s) === target[i]), rng));
    // Exhaust the finite statement sets until only one full assignment survives.
    function select(i, candidates, chosen) {
      if (i === n) return candidates.length === 1 ? chosen : null;
      for (const s of options[i]) {
        const result = select(i + 1, candidates.filter(m => m[i] === statementValue(m, s)), [...chosen, s]);
        if (result) return result;
      }
      return null;
    }
    const statements = select(0, counted, []);
    if (!statements) throw new Error("Chýba jednoznačná sada výrokov.");
    const countText = n === 4 ? "Dve osoby hovoria pravdu a dve klamú." : wanted ? "Práve jedna osoba hovorí pravdu." : "Práve jedna osoba klame.";
    const task = { type: "truth", level, people, truths, statements, wanted, countText,
      title: n === 4 ? "Ktorá dvojica hovorí pravdu?" : wanted ? "Kto hovorí pravdu?" : "Kto klame?",
      intro: "Pravdovravci vždy hovoria pravdu a klamári vždy klamú. " + countText, hints: hints.truth };
    task.choices = shuffled(unique(counted.map(m => truthAnswer(task, m))), rng);
    return task;
  }

  function makeAnalogy(level, variant, rng) {
    const idx = (level - 1) * 4 + variant % 4;
    const [rel, example, target, others] = analogies[idx];
    const { edges, cue } = relations[rel];
    return { type: "analogy", level, pair: edges[example], word: edges[target][0],
      title: "Ktoré slovo doplní dvojicu?", intro: "Zachovaj rovnaký vzťah aj smer ako v prvej dvojici.",
      choices: shuffled([edges[target][1], ...others], rng), hints: [...hints.analogy, cue] };
  }
  function makeReading(level, variant, rng) {
    const story = readings[(level - 1) * 4 + variant % 4];
    return { type: "reading", level, story, title: story.question, choices: shuffled(story.options.map(o => o[0]), rng),
      hints: [story.hint, ...hints.reading] };
  }
  function audit(t) {
    let models = [], total = 0, answers = [];
    if (t.type === "series") {
      const result = seriesSolution(t.values, t.rule);
      if (result !== null) answers = [String(result)];
    } else if (t.type === "order") {
      const all = permutations(t.people);
      total = all.length;
      models = all.filter(p => t.clues.every(c => fitsOrder(p, c)));
      answers = models.map(p => p[t.pos]);
    } else if (t.type === "truth") {
      const all = assignments(t.people.length);
      total = all.length;
      models = all.filter(m => m.filter(Boolean).length === t.truths && t.statements.every((s, i) => m[i] === statementValue(m, s)));
      answers = models.map(m => truthAnswer(t, m));
    } else if (t.type === "analogy") {
      total = t.choices.length;
      const match = Object.values(relations).filter(r => r.edges.some(([a,b]) => a === t.pair[0] && b === t.pair[1]));
      answers = t.choices.filter(c => match.some(r => r.edges.some(([a,b]) => a === t.word && b === c)));
    } else if (t.type === "reading") {
      total = t.choices.length;
      answers = t.story.options.filter(([, ...facts]) => t.story.need.every(fact => facts.includes(fact))).map(o => o[0]);
    }
    return { total, models, answers: unique(answers) };
  }
  function generate(type, level, seed, variant = 0, first = false) {
    const rng = random(seed);
    let task;
    switch (type) {
      case "series": task = makeSeries(level, rng, first); break;
      case "order": task = makeOrder(level, rng); break;
      case "truth": task = makeTruth(level, rng); break;
      case "analogy": task = makeAnalogy(level, variant, rng); break;
      case "reading": task = makeReading(level, variant, rng); break;
      default: throw new Error("Neznámy typ úlohy.");
    }
    if (audit(task).answers.length !== 1) throw new Error("Zadanie potrebuje úpravu.");
    return task;
  }
  function matchChoice(t, raw) {
    const value = norm(raw);
    const direct = t.choices.find(c => norm(c) === value);
    if (direct) return direct;
    if (/^[a-f]\)?$/.test(value)) return t.choices[value.charCodeAt(0) - 97];
    if (t.type === "truth" && t.people.length > 2) {
      const parts = s => norm(s).split(/\s+a\s+|\s*[,;+&]\s*/).sort().join("|");
      return t.choices.find(c => parts(c) === parts(raw));
    }
    return undefined;
  }
  function grade(t, raw) {
    let answer;
    if (t.type === "series") {
      const s = String(raw).trim().replace("−", "-").replace(",", ".");
      if (!/^[+-]?\d+(\.\d+)?$/.test(s) || !Number.isFinite(Number(s))) return { invalid: "Napíš číslo, ktoré podľa teba patrí na koniec radu." };
      answer = String(Number(s));
    } else {
      answer = matchChoice(t, raw);
      if (!answer) return { invalid: "Vyber jednu z možností alebo napíš jej písmeno." };
    }
    const verified = audit(t);
    if (verified.answers.length !== 1) return { invalid: "Pri overení vyšlo viac možností alebo žiadna. Preverme zadanie." };
    return { answer, ok: answer === verified.answers[0] };
  }
  function feedback(t, answer) {
    if (t.type === "order") {
      let candidates = permutations(t.people).filter(p => p[t.pos] === answer);
      for (const c of t.clues) {
        candidates = candidates.filter(p => fitsOrder(p, c));
        if (!candidates.length) return "Umiestni osobu " + answer + " na zvolené miesto. Kde potom splníš podmienku „" + c.text + "“ spolu s ostatnými?";
      }
    }
    if (t.type === "truth") {
      const m = t.people.map(name => norm(answer).split(" a ").includes(norm(name)) === t.wanted);
      const i = t.statements.findIndex((s, j) => m[j] !== statementValue(m, s));
      if (i >= 0) return "Skontroluj výrok osoby " + t.people[i] + ". Sedí jeho pravdivosť s tým, či má táto osoba podľa teba klamať?";
    }
    if (t.type === "series") {
      if (t.rule === "step") return "Porovnaj krok z " + last(t.values) + " na " + answer + " s krokom medzi prvými dvoma číslami. Sú rovnako veľké?";
      return { ratio: "Vydeľ svoj návrh posledným členom. Sedí pomer aj na začiatku radu?", growing: "Pripíš svoj návrh a zapíš si rozdiely. Menia sa aj na konci rovnakým krokom?", woven: "Pripíš svoj návrh na koniec. Sedí krok medzi členmi na každom druhom mieste?" }[t.rule];
    }
    if (t.type === "analogy") return "Skús spojiť slová „" + t.word + "“ a „" + answer + "“ vetou. Platí tá veta aj pre prvú dvojicu?";
    return "Ktorá veta v texte podporuje možnosť „" + answer + "“? Skontroluj všetky podmienky otázky.";
  }
  function proof(t) {
    const solved = audit(t);
    if (t.type === "order") return "Podmienky spĺňa poradie " + solved.models[0].join(", ") + ".";
    if (t.type === "truth") {
      const model = solved.models[0];
      return t.people.map((p, i) => p + (model[i] ? " hovorí pravdu" : " klame")).join(", ") + ".";
    }
    if (t.type === "reading") return t.story.proof;
    if (t.type === "analogy") return t.pair.join(" – ") + ", " + t.word + " – " + solved.answers[0] + ". " + t.hints[t.hints.length - 1];
    if (t.rule === "step") return "Stály rozdiel je " + differences(t.values)[0] + ".";
    if (t.rule === "ratio") return "Stály násobok je " + t.values[1] / t.values[0] + ".";
    if (t.rule === "growing") return "Rozdiely sa pri každom ďalšom kroku zmenia o " + differences(differences(t.values))[0] + ".";
    return "Ďalšie číslo patrí do radu na " + (t.values.length % 2 === 0 ? "nepárnych" : "párnych") + " miestach.";
  }
  globalThis.BystroEngine = { types, rules, hints, norm, naturalList, seriesTask, generate, audit, grade, feedback, proof,
    says, fitsOrder, statementValue, positions, truthAnswer, assignments, unique, shuffled };
})();
