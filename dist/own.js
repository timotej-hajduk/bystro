(() => {
  "use strict";
  const E = BystroEngine;
  const { relations } = BystroContent;
  const cap = s => s.charAt(0).toLocaleUpperCase("sk") + s.slice(1);
  const word = "[\\p{L}][\\p{L}’-]*";
  const rx = pattern => new RegExp(pattern, "iu");
  const splitSentences = text => text.split(/[.!?;\n]+/u).map(s => s.trim()).filter(Boolean);
  const clean = s => s.trim().replace(/^[„"“]|[“"”]$/gu, "").trim();
  const forms = [
    ["Ema", "Emou", "Emy"], ["Nina", "Ninou", "Niny"], ["Lea", "Leou", "Ley"],
    ["Sára", "Sárou", "Sáry"], ["Mia", "Miou", "Mie"], ["Nora", "Norou", "Nory"],
    ["Hana", "Hanou", "Hany"], ["Táňa", "Táňou", "Táne"], ["Eva", "Evou", "Evy"],
    ["Adam", "Adamom", "Adama"], ["Peter", "Petrom", "Petra"], ["Tomáš", "Tomášom", "Tomáša"],
    ["Jana", "Janou", "Jany"], ["Marek", "Marekom", "Mareka"], ["Ján", "Jánom", "Jána"],
    ["Zuzka", "Zuzkou", "Zuzky"], ["Lukáš", "Lukášom", "Lukáša"], ["Anna", "Annou", "Anny"]
  ];
  const exampleTasks = [
    ["Číselný rad", "5, 9, 13, 17, ?"],
    ["Poradie", "Ema stojí pred Ninou. Nina stojí pred Leou. Kto je prvý?"],
    ["Výroky", "Práve jedna osoba klame. Ema: Nina klame. Nina: Lea hovorí pravdu. Lea: Ema klame. Kto klame?"],
    ["Analógia", "vták : hniezdo = včela : ?"],
    ["Krátky text", "Nina kreslí. Ema číta. Lea píše. Kto číta?"]
  ];
  function checked(task) {
    const check = E.audit(task);
    if (check.answers.length === 0) return { error: "Žiadna odpoveď nespĺňa všetky podmienky. Ktorú podmienku môžeme opraviť?" };
    if (check.answers.length > 1) return { error: "Podmienkam vyhovuje viac odpovedí. Aká ďalšia podmienka by ich odlíšila?" };
    return { task: { ...task, own: true } };
  }
  function asSeries(text, rule) {
    const phrases = {
      step: ["stály rozdiel", "rozdiel je vždy rovnaký", "vždy pripočítaj rovnaké číslo"],
      ratio: ["stály násobok", "vždy vynásob rovnakým číslom"],
      growing: ["rozdiely sa menia rovnomerne"], woven: ["dva preložené rady so stálymi rozdielmi"],
      sum: ["súčet dvoch predchádzajúcich čísel"], scale: ["násobenie a stála úprava"]
    };
    const parts = text.trim().replace(/([.?!])\s+/gu, "$1\n").split(/\n+/u).map(s => s.trim()).filter(Boolean);
    const definitions = [];
    const content = parts.filter(part => {
      const term = E.norm(part.replace(/^pravidlo\s*:\s*/iu, ""));
      const found = Object.keys(phrases).find(k => [E.rules[k], ...phrases[k]].some(p => E.norm(p) === term));
      if (found) { definitions.push(found); return false; }
      return !["ktore cislo nasleduje", "ake cislo nasleduje", "ktore cislo chyba"].includes(term);
    });
    const list = content.join(" ").replace(/^(?:(?:doplň|doplňte)\s+)?(?:(?:číselný\s+)?rad|postupnosť|ďalšie číslo)\s*:\s*/iu, "")
      .replace(/[,;\s.…?]+$/u, "").trim();
    const values = list.split(/[,;\s]+/u);
    if (!values.length || !values.every(x => /^[+−-]?\d+$/.test(x))) return null;
    if (E.unique(definitions).length > 1 || (rule && definitions.length && !definitions.includes(rule))) {
      return { ruleNeeded: true, error: "V zadaní a vo výbere sú rôzne pravidlá. Ktoré má platiť?" };
    }
    rule = rule || definitions[0];
    if (values.length > 16) return { error: "Zadaj najviac 16 členov radu." };
    if (!Object.hasOwn(E.rules, rule)) return { ruleNeeded: true, error: "Konečný rad môže pokračovať rôzne. Vyber pravidlo, ktoré má platiť." };
    const minimum = { step: 3, ratio: 3, growing: 4, woven: 5, sum: 4, scale: 4 }[rule];
    if (values.length < minimum) return { ruleNeeded: true, error: "Na overenie tohto pravidla treba aspoň " + minimum + (minimum === 5 ? " členov." : " členy.") };
    const task = E.seriesTask(values.map(x => Number(x.replace("−", "-"))), rule,
      ["woven", "scale"].includes(rule) ? 3 : ["growing", "sum"].includes(rule) ? 2 : 1);
    if (!E.audit(task).answers.length) return { ruleNeeded: true, error: "Skontroluj členy aj pravidlo. Tento tréner spracúva rady celých čísel s celočíselným výsledkom." };
    return checked(task);
  }
  function canonical(name) {
    const row = forms.find(f => f.some(x => E.norm(x) === E.norm(name)));
    return row ? row[0] : cap(name);
  }
  function asOrder(text) {
    const sentences = splitSentences(text), question = sentences.pop() || "";
    const match = E.norm(question).match(/^kto (?:je|sedi|stoji) (?:na )?(prv[yáa]|prvom|druh[yáa]|druhom|tret[iía]|tretom|stvrty|stvrtom|piaty|piatom|posledn[yáa]|poslednom)(?: mieste)?(?: (?:v rade|zlava))?$/u);
    if (!match) return null;
    const people = [], clues = [];
    const remember = name => { if (!people.includes(name)) people.push(name); };
    for (const sentence of sentences) {
      const m = sentence.match(rx("^(" + word + ")\\s+(?:(?:je|stojí|sedí)\\s+)?(hneď pred|hneď za|pred|za|vedľa|<|>)\\s+(" + word + ")$"));
      if (!m) return null;
      const a = canonical(m[1]), b = canonical(m[3]), link = E.norm(m[2]);
      remember(a); remember(b);
      const reverse = ["za", "hned za", ">"].includes(link);
      clues.push({ a: reverse ? b : a, b: reverse ? a : b, op: link.includes("hned") ? "next" : link === "vedla" ? "near" : "before", text: sentence + "." });
    }
    if (people.length < 2 || people.length > 6) return { error: "Na preverenie poradia potrebujem dve až šesť rôznych osôb." };
    const pos = ["prv", "druh", "tret", "stvrt", "piat"].findIndex(k => match[1].startsWith(k));
    const index = pos === -1 ? people.length - 1 : pos;
    if (index >= people.length) return { error: "Pýtaš sa na miesto za koncom radu. Skontroluj počet osôb." };
    return checked({ type: "order", level: people.length > 3 ? 2 : 1, people, pos: index, clues,
      choices: people, title: question + "?", intro: "V rade sú " + E.naturalList(people) + ".", hints: E.hints.order });
  }
  function asTruth(text) {
    const sentences = splitSentences(text);
    const question = sentences.pop() || "";
    const query = E.norm(question).match(/^kto (klame|hovori pravdu)$/);
    if (!query) return null;
    let count, countIsTruth, countText;
    const lines = [];
    for (const sentence of sentences) {
      let m = E.norm(sentence).match(/^(?:prave |presne )?(jedna|dve|tri|[1-5]) (?:osoba|osoby|osob) (klame|klamu|hovori pravdu|hovoria pravdu)$/);
      if (m) {
        if (count !== undefined) return null;
        count = ({ jedna: 1, dve: 2, tri: 3 })[m[1]] || Number(m[1]);
        countIsTruth = m[2].includes("pravdu");
        countText = sentence + ".";
      } else {
        m = sentence.match(rx("^(" + word + ")(?: hovorí)?\\s*:\\s*(.+)$"));
        if (!m) return null;
        const claim = clean(m[2]).match(rx("^(" + word + ") (klame|hovorí pravdu)$"));
        if (!claim) return null;
        lines.push({ name: canonical(m[1]), target: canonical(claim[1]), op: E.norm(claim[2]) === "klame" ? "no" : "yes" });
      }
    }
    const people = lines.map(l => l.name);
    if (count === undefined || people.length < 2 || people.length > 5 || E.unique(people).length !== people.length) return null;
    const statements = lines.map(l => ({ a: people.indexOf(l.target), op: l.op }));
    if (statements.some(s => s.a < 0)) return { error: "Vo výroku je meno bez vlastného výroku. Doplň, čo hovorí táto osoba." };
    const truths = countIsTruth ? count : people.length - count;
    if (truths <= 0 || truths >= people.length) return { error: "Pre tento typ úlohy treba aspoň jedného pravdovravcu a jedného klamára." };
    const t = { type: "truth", level: people.length > 3 ? 2 : 1, people, truths, statements,
      wanted: query[1] !== "klame", countText, title: question + "?",
      intro: "Každá osoba buď vždy hovorí pravdu, alebo vždy klame. " + countText, hints: E.hints.truth };
    t.choices = E.assignments(people.length).filter(m => m.filter(Boolean).length === truths).map(m => E.truthAnswer(t, m));
    return checked(t);
  }
  function asAnalogy(text) {
    const m = text.toLocaleLowerCase("sk").trim().match(rx("^(" + word + ")\\s*[:–-]\\s*(" + word + ")\\s*(?:=|::)\\s*(" + word + ")\\s*[:–-]\\s*\\?\\s*$"));
    if (!m) return null;
    const lookup = Object.values(relations).filter(rel => rel.edges.some(([a,b]) => E.norm(a) === E.norm(m[1]) && E.norm(b) === E.norm(m[2])));
    if (lookup.length !== 1) return null;
    const rel = lookup[0], pair = rel.edges.find(([a,b]) => E.norm(a) === E.norm(m[1]) && E.norm(b) === E.norm(m[2]));
    const target = rel.edges.find(([a]) => E.norm(a) === E.norm(m[3]));
    if (!target) return null;
    const distractors = Object.values(relations).filter(r => r !== rel).map(r => r.edges[0][1]).filter(x => x !== target[1]);
    const choices = [target[1], ...distractors.slice(0, 3)].sort((a,b) => a.localeCompare(b, "sk"));
    return checked({ type: "analogy", level: 1, pair, word: target[0], choices, title: "Ktoré slovo doplní dvojicu?",
      intro: "Zachovaj rovnaký vzťah aj smer ako v prvej dvojici.", hints: [...E.hints.analogy, rel.cue] });
  }
  function asReading(text) {
    const sentences = splitSentences(text), question = sentences.pop() || "";
    const q = question.match(/^kto (.+)$/iu);
    if (!q || sentences.length < 2 || sentences.length > 6) return null;
    // A closed set of present-tense predicates keeps paraphrases, negations and ambiguous sentences out.
    const verbs = ["číta", "kreslí", "píše", "behá", "pláva", "spieva", "hrá", "tancuje", "maľuje", "varí"];
    const allowed = s => verbs.some(v => E.norm(s) === E.norm(v) || E.norm(s).startsWith(E.norm(v) + " "));
    if (!allowed(q[1])) return null;
    const facts = sentences.map(s => s.match(rx("^(" + word + ") (" + word + "(?: " + word + "){0,3})$")));
    if (facts.some(m => !m || !allowed(m[2]) || /\b(a|aj|alebo|ale|iba|len|nie)\b/i.test(E.norm(m[2])))) return null;
    const people = E.unique(facts.map(m => m[1]));
    if (people.length < 2) return null;
    const predicate = E.norm(q[1]);
    const supports = m => E.norm(m[2]) === predicate || E.norm(m[2]).startsWith(predicate + " ");
    const options = people.map(p => [p, ...facts.filter(m => m[1] === p && supports(m)).map(() => predicate)]);
    const support = facts.find(supports);
    const story = { text: sentences.join(". ") + ".", question: question + "?", need: [predicate], options,
      proof: support ? support[0] + "." : "" };
    return checked({ type: "reading", level: 1, story, choices: people, title: story.question,
      hints: ["Nájdi v otázke činnosť, na ktorú sa pýta.", ...E.hints.reading] });
  }
  function parse(text, rule) {
    if (!text.trim()) return { error: "Najprv napíš zadanie." };
    return asSeries(text, rule) || asTruth(text) || asOrder(text) || asAnalogy(text) || asReading(text) || { handoff: true };
  }
  function chatPrompt(text) {
    return "Som v 8. ročníku a pripravujem sa na VŠP na bilingválne gymnázium. Prever moju úlohu. Vyrieš ju najprv potichu. Pri logike vyskúšaj všetky možnosti. Ak je odpoveď jednoznačná, nechaj ma odpovedať. Ak nie, pomôž mi upresniť zadanie bez prezradenia výsledku. Píš po slovensky a krátko. Spýtaj sa ma, ako som rozmýšľal. Pri chybe ma veď otázkou. Daj vždy iba jednu malú nápovedu, keď o ňu požiadam. Pri slove koniec vypíš Dátum / Typy úloh / Čo išlo / Opakovaná chyba / Nabudúce.\n\nMoja úloha\n" + text.trim();
  }
  globalThis.BystroOwn = { parse, exampleTasks, chatPrompt };
})();
