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
    woven: "Čísla na nepárnych miestach tvoria rad so stálym rozdielom a to isté platí pre párne miesta.",
    sum: "Od tretieho miesta je každé číslo súčtom dvoch predchádzajúcich čísel.",
    scale: "Vždy vynásob rovnakým číslom (2 alebo 3) a potom vždy pripočítaj to isté nenulové číslo, ktoré môže byť aj záporné."
  };
  const hints = {
    step: ["Porovnaj prvé dve čísla.", "Zapíš si rozdiel v každej medzere.", "Urob od posledného čísla rovnaký krok."],
    ratio: ["Porovnaj druhé číslo s prvým.", "Vyskúšaj medzi susedmi delenie.", "Ten istý násobok musí platiť aj pre poslednú dvojicu."],
    growing: ["Zapíš si skoky medzi číslami.", "Porovnaj skoky medzi sebou.", "Predĺž najprv rad skokov a až potom pôvodný rad."],
    woven: ["Označ si každé druhé číslo.", "Napíš párne a nepárne miesta do dvoch riadkov.", "Do ktorého riadka patrí otáznik?"],
    sum: ["Pozri sa na prvú trojicu.", "Čo dostaneš, keď spočítaš prvé dve čísla?", "Posuň sa o jedno miesto. Over, či súčet platí aj v ďalšej trojici."],
    scale: ["Porovnaj veľkosti prvých troch skokov.", "Skús prvé číslo zdvojnásobiť alebo strojnásobiť. Čo treba ešte upraviť?", "Pri správnom násobku je oprava v každom kroku rovnaká."],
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

  function scaleFactor(values) {
    return [2, 3].find(k => {
      const offset = values[1] - k * values[0];
      return offset !== 0 && values.slice(1).every((v, i) => v === k * values[i] + offset);
    });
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
    if (rule === "sum" && values.length >= 4 && values.slice(2).every((n, i) => n === values[i] + values[i + 1])) {
      result = last(values) + values.at(-2);
    }
    if (rule === "scale" && values.length >= 4) {
      const k = scaleFactor(values);
      if (k && values[0] !== values[1]) result = k * (last(values) - values[0]) + values[1];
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
  function makeSeries(level, rng, variant, first, reviewRule) {
    if (first && level === 1) return seriesTask([4, 7, 10, 13], "step", 1);
    const start = 2 + Math.floor(rng() * 13);
    const step = 2 + Math.floor(rng() * 6);
    if (level === 1) {
      const direction = variant % 2 ? -1 : 1;
      return seriesTask([0, 1, 2, 3].map(i => start + (direction < 0 ? 4 - i : i) * step), "step", level);
    }
    const cycle = level === 2 ? ["growing", "sum", "ratio", "woven"] : ["woven", "scale", "growing", "scale", "sum"];
    const rule = cycle.includes(reviewRule) ? reviewRule : cycle[variant % cycle.length];
    let values;
    if (rule === "growing") {
      const inc = 1 + Math.floor(rng() * 3);
      values = [0, 1, 2, 3, 4].map(i => start + i * step + inc * i * (i - 1) / 2);
      if (first) values = [5, 9, 15, 23, 33];
      if (level === 3) values = values.map((v, i) => v - i * (step + 2 * inc + 1));
    } else if (rule === "sum") {
      values = [level === 3 ? -start : start, start + step];
      while (values.length < 6) values.push(last(values) + values.at(-2));
    } else if (rule === "woven") {
      const other = level === 2 ? 40 + start : start + 2 * step + 1;
      const down = 2 + Math.floor(rng() * 5);
      values = Array.from({ length: level === 2 ? 6 : 7 }, (_, i) =>
        i % 2 ? other - down * ((i - 1) / 2) : start + step * (i / 2));
      if (level === 3 && rng() < .5) values.reverse();
    } else {
      const k = rng() < .5 ? 2 : 3;
      const offset = rule === "ratio" ? 0 : (rng() < .5 ? -1 : 1) * (step - 1);
      values = [rule === "ratio" ? step : step + 1];
      while (values.length < (k === 3 ? 4 : 5)) values.push(k * last(values) + offset);
    }
    const task = seriesTask(values, rule, level);
    task.intro = "Ktoré pravidlo zo zoznamu platí v celom rade? Doplň číslo.";
    task.ruleOptions = Object.keys(rules).filter(key => level === 3 || key !== "scale");
    return task;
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
  function makeOrder(level, rng, variant) {
    const people = shuffled(names, rng).slice(0, level + 2);
    const keys = people.map(p => p[0]);
    const target = shuffled(keys, rng);
    const recital = level > 1 && variant % 2 === 1;
    const pool = [];
    for (const [a] of people) {
      if (level === 3) {
        const pos = Math.floor(rng() * keys.length);
        pool.push({ op: "notAt", a, pos, text: a + (recital ? " nevystúpi" : " nesedí") + " na " + positions[pos] + " mieste." });
      }
      for (const [b, gen] of people) {
        if (a === b) continue;
        pool.push({ op: "before", a, b, text: recital ? a + " vystúpi skôr ako " + b + "." : a + " sedí vľavo od " + gen + "." });
        if (level > 1) {
          pool.push({ op: "next", a, b, text: recital ? a + " vystúpi skôr ako " + b + " a nikto nevystúpi medzi nimi." : a + " sedí hneď vľavo od " + gen + "." });
          pool.push({ op: "near", a, b, text: a + " a " + b + (recital ? " vystúpia tesne po sebe v neznámom poradí." : " sedia vedľa seba.") });
          pool.push({ op: "apart", a, b, text: a + " a " + b + (recital ? " majú medzi sebou práve jedno vystúpenie." : " majú medzi sebou práve jednu osobu.") });
        }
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
    // Ask about the position that needs the most clues, not a seat given away by one clue.
    const needed = keys.map(() => 0);
    for (const clue of clues) {
      const alternatives = all.filter(p => clues.every(c => c === clue || fitsOrder(p, c)));
      keys.forEach((_, i) => { if (alternatives.some(row => row[i] !== target[i])) needed[i]++; });
    }
    const hardest = target.filter((_, i) => needed[i] === Math.max(...needed));
    const pos = target.indexOf(shuffled(hardest, rng)[0]);
    return { type: "order", level, people: keys, pos, clues, choices: shuffled(keys, rng),
      title: recital ? "Kto vystúpi na " + positions[pos] + " mieste?" : "Kto sedí na " + positions[pos] + " mieste zľava?",
      intro: recital ? "Na koncerte vystúpia po jednej " + naturalList(keys) + ". Každá práve raz." :
        "V jednom rade sedia " + naturalList(keys) + ".", hints: hints.order };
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
  function makeTruth(level, rng, variant) {
    const n = level + 2;
    const people = shuffled(names, rng).slice(0, n).map(p => p[0]);
    const wanted = level > 1 && variant % 2 === 0;
    const truths = wanted ? 2 : n - (level === 1 ? 1 : 2);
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
      if (i === n) {
        const paired = chosen.filter(s => s.b !== undefined).length;
        if (paired < level - 1 || paired === n) return null;
        return candidates.length === 1 ? chosen : null;
      }
      for (const s of options[i]) {
        // Higher levels require combining at least two or three different statements.
        if (level === 3 && chosen.some((prev, j) => counted.filter(m =>
          m[j] === statementValue(m, prev) && m[i] === statementValue(m, s)).length === 1)) continue;
        const result = select(i + 1, candidates.filter(m => m[i] === statementValue(m, s)), [...chosen, s]);
        if (result) return result;
      }
      return null;
    }
    const statements = select(0, counted, []);
    if (!statements) throw new Error("Chýba jednoznačná sada výrokov.");
    const countText = level === 1 ? "Práve jedna osoba klame." : level === 2 ? "Dve osoby hovoria pravdu a dve klamú." :
      wanted ? "Dve osoby hovoria pravdu a tri klamú." : "Tri osoby hovoria pravdu a dve klamú.";
    const task = { type: "truth", level, people, truths, statements, wanted, countText,
      title: level === 1 ? "Kto klame?" : wanted ? "Ktorá dvojica hovorí pravdu?" : "Ktorá dvojica klame?",
      intro: "Pravdovravci vždy hovoria pravdu a klamári vždy klamú. " + countText, hints: hints.truth };
    task.choices = shuffled(unique(counted.map(m => truthAnswer(task, m))), rng);
    return task;
  }

  function makeAnalogy(level, variant, rng) {
    const size = analogies.length / 3;
    const idx = (level - 1) * size + variant % size;
    const [rel, example, target, others] = analogies[idx];
    const { edges, cue, proof } = relations[rel];
    const intro = rel === "thousand" ? "Zachovaj presný pomer medzi jednotkami aj jeho smer." :
      rel === "amendment" ? "Zachovaj vzťah medzi dokumentom a jeho úpravou." :
      "Zachovaj rovnaký vzťah aj smer ako v prvej dvojici.";
    return { type: "analogy", level, pair: edges[example], word: edges[target][0],
      title: "Ktorá možnosť doplní dvojicu?", intro, explanation: proof,
      choices: shuffled([edges[target][1], ...others], rng), hints: [...hints.analogy, cue] };
  }
  function makeReading(level, variant, rng) {
    const size = readings.length / 3;
    const story = readings[(level - 1) * size + variant % size];
    return { type: "reading", level, story, title: story.question, choices: shuffled(story.options.map(o => o[0]), rng),
      hints: [story.hint, ...hints.reading] };
  }
  function audit(t) {
    let models = [], total = 0, answers = [];
    if (t.type === "series") {
      const candidates = t.ruleOptions || [t.rule];
      total = candidates.length;
      for (const rule of candidates) {
        const result = seriesSolution(t.values, rule);
        if (result !== null) answers.push(String(result));
      }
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
  function generate(type, level, seed, variant = 0, first = false, reviewRule) {
    const rng = random(seed);
    let task;
    switch (type) {
      case "series": task = makeSeries(level, rng, variant, first, reviewRule); break;
      case "order": task = makeOrder(level, rng, variant); break;
      case "truth": task = makeTruth(level, rng, variant); break;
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
    if (/^[a-j]\)?$/.test(value)) return t.choices[value.charCodeAt(0) - 97];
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
      const selected = norm(answer).split(/,\s*|\s+a\s+/);
      const m = t.people.map(name => selected.includes(norm(name)) === t.wanted);
      const i = t.statements.findIndex((s, j) => m[j] !== statementValue(m, s));
      if (i >= 0) return "Skontroluj výrok osoby " + t.people[i] + ". Sedí jeho pravdivosť s tým, či má táto osoba podľa teba klamať?";
    }
    if (t.type === "series") {
      if (t.rule === "sum") return "Porovnaj prvú trojicu s poslednou trojicou vrátane svojho tipu. Ako z prvých dvoch čísel vzniká tretie?";
      if (t.rule === "scale") return "Po násobení treba ešte niečo pridať alebo ubrať. Je táto úprava pri tvojom tipe rovnaká ako na začiatku?";
      if (t.rule === "step") return "Porovnaj krok z " + last(t.values) + " na " + answer + " s krokom medzi prvými dvoma číslami. Sú rovnako veľké?";
      return { ratio: "Zisti násobok z prvých dvoch čísel. Vynásob ním posledné číslo a porovnaj výsledok so svojím tipom.", growing: "Pripíš svoj návrh a zapíš si rozdiely. Menia sa aj na konci rovnakým krokom?", woven: "Pripíš svoj návrh na koniec. Sedí krok medzi členmi na každom druhom mieste?" }[t.rule];
    }
    if (t.type === "analogy") return "Opíš vzťah v dvojici „" + t.word + " – " + answer + "“. Sedí aj na prvú dvojicu v rovnakom smere?";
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
    if (t.type === "analogy") return t.pair.join(" – ") + ", " + t.word + " – " + solved.answers[0] + ". " + (t.explanation || t.hints.at(-1));
    if (t.rule === "step") return "Stály rozdiel je " + differences(t.values)[0] + ".";
    if (t.rule === "ratio") return "Stály násobok je " + t.values[1] / t.values[0] + ".";
    const values = t.values, end = " = " + solved.answers[0] + ".";
    if (t.rule === "sum") return "V každej trojici spočítaj prvé dve čísla. Na konci " + values.at(-2) + " + " + last(values) + end;
    if (t.rule === "scale") {
      const k = scaleFactor(values), d = values[1] - k * values[0];
      const change = " × " + k + (d < 0 ? " − " : " + ") + Math.abs(d);
      return values[0] + change + " = " + values[1] + ". Rovnaký postup na konci dáva " + last(values) + change + end;
    }
    if (t.rule === "growing") {
      const gaps = differences(values), inc = gaps[1] - gaps[0];
      return "Rozdiely " + gaps.join(", ") + " sa menia vždy o " + inc + ". Ďalší rozdiel je " + (last(gaps) + inc) + ".";
    }
    const row = values.filter((_, i) => i % 2 === values.length % 2);
    return "Pokračuje rad na " + (values.length % 2 === 0 ? "nepárnych" : "párnych") + " miestach – " +
      row.join(", ") + ". Jeho krok je " + (row[1] - row[0]) + ".";
  }
  globalThis.BystroEngine = { types, rules, hints, norm, naturalList, seriesTask, generate, audit, grade, feedback, proof,
    says, fitsOrder, statementValue, positions, truthAnswer, assignments, unique, shuffled };
})();
