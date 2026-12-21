(() => {
  "use strict";
  const E = BystroEngine;

  // The UI shuffles the options and keeps each explanation with its answer.
  function ask(question, ...options) {
    return { question, options };
  }
  function yesNo(question, yes, explanation, retry) {
    return ask(question, [yes ? "Áno" : "Nie", explanation], [yes ? "Nie" : "Áno", retry]);
  }

  function compareSteps(question, answer, expected) {
    // Both differences start at the same value. Compare endpoints to preserve decimal guesses.
    const options = [
      ["Je menší.", "Na číselnej osi leží tvoj tip príliš vľavo. Skús ho posunúť doprava.", "Menší rozdiel leží na číselnej osi viac vľavo. Sedí to aj po započítaní znamienok?"],
      ["Je rovnaký.", "Krok k tvojmu tipu sedí. Skús teraz celé pravidlo vysvetliť vlastnými slovami.", "Zapíš si oba rozdiely aj so znamienkami. Zhodujú sa?"],
      ["Je väčší.", "Na číselnej osi leží tvoj tip príliš vpravo. Skús ho posunúť doľava.", "Väčší rozdiel leží na číselnej osi viac vpravo. V akom poradí vyšli tvoje rozdiely?"]
    ];
    const [[right, why]] = options.splice(1 + Math.sign(Number(answer) - Number(expected)), 1);
    return ask(question, [right, why], ...options.map(([label, , retry]) => [label, retry]));
  }

  function seriesSteps(t, answer) {
    const v = t.values;
    const [a, b, c] = v;
    const last = v[v.length - 1];
    const expected = E.audit(t).answers[0];
    if (t.rule === "sum") {
      return [
        ask("Ako vznikne tretie číslo " + c + " z dvojice " + a + " a " + b + "?",
          ["Sčítaním oboch čísel.", "Posuň sa o jedno miesto. Rovnaký vzťah má platiť aj v ďalšej trojici."],
          [a === 0 ? "K druhému číslu pridám 1." : "Odčítaním prvého čísla od druhého.", "Zapíš si výpočet vrátane znamienok. Skús ho aj na ďalšej trojici."]),
        yesNo("Keď od svojho tipu " + answer + " odčítaš " + last + ", zostane ti " + v.at(-2) + "?", answer === expected,
          answer === expected ? "Odčítaním jedného sčítanca overíš druhý." : "Skontroluj, či sčítavaš práve posledné dve čísla.",
          "Vezmi posledné dve čísla pred otáznikom a skús ich sčítať.")
      ];
    }
    if (t.rule === "scale") {
      const factor = (c - b) / (b - a);
      return [
        ask("Dĺžky prvých dvoch skokov sú " + Math.abs(b - a) + " a " + Math.abs(c - b) + ". Koľkokrát sa skok predĺžil?",
          [factor === 2 ? "Dvakrát" : "Trikrát", "Skús týmto číslom vynásobiť prvý člen a porovnaj výsledok s druhým členom."],
          [factor === 2 ? "Trikrát" : "Dvakrát", "Vydeľ druhý skok prvým. Zaujíma nás pomer skokov."]),
        yesNo("Porovnaj " + b + " − " + factor + " × " + a + " a " + answer + " − " + factor + " × " + last +
          ". Vyjde rovnaká oprava?", answer === expected,
          answer === expected ? "Násobenie aj následná úprava sedia." : "K poslednému násobku použi rovnakú opravu ako na začiatku. Daj pozor na znamienko.",
          "V oboch výpočtoch začni násobením. Potom porovnaj rozdiely.")
      ];
    }
    if (t.rule === "woven") {
      const odd = v.length % 2 === 0;
      const row = v.filter((_, i) => i % 2 === v.length % 2);
      return [
        ask("Otáznik je na " + (v.length + 1) + ". mieste. Ktorý rad pokračuje?",
          [odd ? "Rad na nepárnych miestach" : "Rad na párnych miestach", "Počítaj miesta od jednotky. Čítaj vždy každé druhé číslo."],
          [odd ? "Rad na párnych miestach" : "Rad na nepárnych miestach", "Rozhoduje číslo miesta. Hodnota na ňom môže byť párna aj nepárna."]),
        compareSteps("Pripíš svoj tip " + answer + " k radu " + row.join(", ") + ". Aký je posledný rozdiel oproti prvému?", answer, expected)
      ];
    }
    if (t.rule === "ratio") {
      const fits = answer === expected;
      return [
        ask("Ako pri ľubovoľnej dvojici s nenulovým prvým číslom vždy zistíš násobok?",
          ["Druhé vydelím prvým.", "Podiel hovorí, čím treba vynásobiť prvé číslo."],
          ["Od druhého odčítam prvé.", "Odčítaním zistíš rozdiel. Hľadáš číslo, ktorým násobíš."]),
        yesNo("Keď vynásobíš " + last + " tým istým číslom, vyjde tvoj tip?", fits,
          fits ? "Rovnaké násobenie funguje aj na konci radu." : "Skontroluj násobenie ešte raz. V každom kroku násobíš tým istým číslom.",
          "Vynásob najprv druhý člen nájdeným číslom. Dostaneš tretí?")
      ];
    }
    if (t.rule === "growing") {
      const firstJump = b - a, secondJump = c - b;
      return [
        ask("Prvé dva skoky sú " + firstJump + " a " + secondJump + ". Ktorý postup vždy ukáže zmenu skoku?",
          ["Od druhého skoku odčítam prvý.", "Rovnakým spôsobom porovnaj aj ďalšie skoky."],
          ["Oba skoky sčítam.", "Súčet ukáže celý posun od prvého čísla po tretie. Hľadáš zmenu medzi skokmi."]),
        compareSteps("Predĺž rad skokov o jeden člen. Porovnaj s ním skok z " + last + " na " + answer + ". Aký je tvoj skok?", answer, expected)
      ];
    }
    return [
      ask("Zober prvú dvojicu (" + a + ", " + b + "). Ktorý postup vždy ukáže krok od prvého čísla k druhému?",
        ["Druhé číslo mínus prvé", "Takto zistíš aj smer kroku. Pri klesaní vyjde záporné číslo."],
        ["Prvé číslo plus druhé", "Vyskúšaj tento postup na dvojici 3 a 5. Je ich súčet rovnaký ako krok medzi nimi?"]),
      compareSteps("Od svojho tipu " + answer + " odčítaj " + last + ". Aký je tento rozdiel oproti prvému?", answer, expected)
    ];
  }

  function orderSteps(t, answer) {
    // Keep the pupil's proposed seat and find the exact clue where that assumption breaks.
    let rows = E.audit({ ...t, clues: [] }).models.filter(row => row[t.pos] === answer);
    let clue = t.clues[0];
    for (const candidate of t.clues) {
      const remaining = rows.filter(row => E.fitsOrder(row, candidate));
      if (!remaining.length) { clue = candidate; break; }
      rows = remaining;
    }
    const steps = [];
    if (clue.op === "at" || clue.op === "notAt") {
      steps.push(yesNo("Podľa vety „" + clue.text + "“ môže byť " + clue.a + " na " + (clue.pos + 1) + ". mieste?", clue.op === "at",
        "Vyznač si túto podmienku na očíslovaných miestach.", "Skontroluj, či veta miesto prikazuje alebo zakazuje."));
    } else if (["near", "next", "apart"].includes(clue.op)) {
      const gap = clue.op === "apart";
      steps.push(ask("„" + clue.text + "“ Koľko osôb má byť medzi nimi?",
        [gap ? "Jedna" : "Žiadna", gap ? "Ich čísla miest sa preto líšia o dve." : "Ich čísla miest sa preto líšia o jedno."],
        [gap ? "Žiadna" : "Jedna", gap ? "Skús dať mená tesne vedľa seba. Kam sa potom zmestí osoba zo zadania?" : "Daj medzi ne ešte jedno meno. Sú pôvodné dve osoby stále susedmi?"]));
    } else {
      steps.push(ask("Ako zapíšeš vetu „" + clue.text + "“, ak miesta čísluješ od začiatku radu?",
        [clue.a + " má menšie číslo miesta ako " + clue.b + ".", "Kto je v rade skôr, má menšie číslo miesta."],
        [clue.b + " má menšie číslo miesta ako " + clue.a + ".", "Začni prvým miestom a skontroluj smer poradia."]));
    }
    const row = rows[0];
    if (row && !E.fitsOrder(row, clue)) {
      steps.push(yesNo("Skús poradie „" + row.join(", ") + "“. Platí v ňom veta „" + clue.text + "“?", false,
        "Táto veta odhalila rozpor. Skús pri ďalšom pokuse začať práve ňou.",
        "Očísluj si miesta od jednotky. Porovnaj polohu každého mena s vetou."));
    }
    return steps;
  }

  function truthSteps(t, answer) {
    const model = E.assignments(t.people.length).find(m => m.filter(Boolean).length === t.truths && E.truthAnswer(t, m) === answer);
    if (!model) return [];
    const mismatch = t.statements.findIndex((s, i) => E.statementValue(model, s) !== model[i]);
    const i = mismatch < 0 ? 0 : mismatch;
    const claim = t.statements[i];
    const value = E.statementValue(model, claim);
    const related = [claim.a, claim.b].filter(j => j !== undefined).map(j => t.people[j] + (model[j] ? " hovorí pravdu" : " klame"));
    return [
      ask("Podľa tvojho tipu " + related.join(" a ") + ". Aký je potom výrok „" + E.says(claim, t.people) + "“?",
        [value ? "Pravdivý" : "Nepravdivý", "Teraz skontroluj, kto túto vetu vyslovil."],
        [value ? "Nepravdivý" : "Pravdivý", related.length === 2 ? "Rovnaký typ znamená, že obe osoby klamú alebo obe hovoria pravdu." : "Porovnaj výrok s predpokladom. Zatiaľ posudzuj iba obsah vety."]),
      yesNo("Podľa tvojho tipu " + t.people[i] + (model[i] ? " hovorí pravdu." : " klame.") +
        " Môže teda vysloviť " + (value ? "pravdivý" : "nepravdivý") + " výrok „" + E.says(claim, t.people) + "“?", mismatch < 0,
        mismatch < 0 ? "Táto rola sedí. Rovnako treba overiť aj ostatné výroky." : "Vznikol rozpor. Skús iné rozdelenie rolí pri rovnakom počte pravdovravcov.",
        "Pravdovravec vždy vysloví pravdivú vetu. Klamár vždy vysloví nepravdivú.")
    ];
  }

  const relations = {
    home: ["Živočích a jeho obydlie", "Živočích a jeho potrava"],
    tool: ["Činnosť a pomôcka", "Činnosť a jej výsledok"],
    part: ["Časť a celok", "Celok a jeho časť"],
    material: ["Výrobok a surovina", "Výrobok a jeho výrobca"],
    measure: ["Prístroj a meraná veličina", "Prístroj a jednotka merania"],
    maker: ["Dielo a jeho tvorca", "Dielo a jeho publikum"],
    convert: ["Dva opačné deje", "Dve pomenovania toho istého deja"],
    unit: ["Veličina a jej jednotka", "Veličina a merací prístroj"],
    science: ["Veda a predmet jej skúmania", "Veda a jej zakladateľ"],
    opposite: ["Osoby s opačným postojom", "Dve pomenovania tej istej osoby s rovnakým postojom"],
    synonym: ["Slová s podobným významom", "Slová s opačným významom"],
    thousand: ["Tisíc menších jednotiek tvorí jednu väčšiu.", "Sto menších jednotiek tvorí jednu väčšiu."],
    amendment: ["Dokument a text, ktorý ho mení alebo dopĺňa", "Dokument a názov jeho prvej časti"],
    meaning: ["Slovo a vysvetlenie jeho významu", "Slovo a opis jeho opaku"],
    grammar: ["Slovný druh a spôsob jeho ohýbania", "Slovný druh a vetný člen"],
    boundary: ["Dve rovnaké hranice zapísané rôznymi slovami", "Hranice, ktoré sa líšia presne o jedného človeka"],
    chronology: ["Pojem a spôsob usporiadania, ktorý označuje", "Pojem a názov príslušnej meracej jednotky"],
    scale: ["Dĺžka na mape a skutočná vzdialenosť", "Tá istá dĺžka na mape vyjadrená v inej jednotke"],
    negation: ["Výrok a jeho presné popretie", "Dve vyjadrenia tej istej myšlienky"]
  };
  function analogySteps(t, answer) {
    const key = Object.keys(BystroContent.relations).find(k =>
      BystroContent.relations[k].edges.some(([a, b]) => t.pair[0] === a && t.pair[1] === b));
    if (!relations[key]) return [];
    const [match, other] = relations[key];
    const cue = BystroContent.relations[key].cue;
    const fits = E.audit(t).answers.includes(answer);
    return [
      ask("Aký vzťah vyjadruje dvojica „" + t.pair.join(" – ") + "“?",
        [match, "Pre slovo „" + t.word + "“ teraz použi ten istý vzťah."],
        [other, "Skús si pri prvej dvojici položiť otázku. " + cue]),
      yesNo("Skús dvojicu „" + t.word + " – " + answer + "“. Zachováva ten istý vzťah aj smer?", fits,
        fits ? "Na obe dvojice sedí ten istý opis." : "Samotná súvislosť nestačí. " + cue,
        "Pri oboch dvojiciach začni prvým slovom. " + cue)
    ];
  }

  const readingFocus = {
    "tento týždeň": ["Miesto v tomto týždni", "Obvyklé miesto"],
    "vo vlaku": ["Miesto, kde Ema jedla", "Všetko, čo si Ema zbalila"],
    "nový koniec": ["Posledný deň po predĺžení", "Deň odvozu kníh"],
    "príčina": ["Prekážka pri ukladaní nahrávky", "Cieľ výletu"],
    "rezervácia": ["Potvrdené miesto", "Skúsenosť z minulej návštevy"],
    "sucho": ["Počasie pri odchode", "Včerajšia predpoveď"],
    "Adam": ["Podmienky vstupu pre oboch bratov", "Podmienky vstupu iba pre autora poviedky", "Over vstup pre Adama.", "Over vstup pre Huga."],
    "zmerané": ["Čas, keď pozorovatelia rátali vtáky", "Odhad za celý deň"],
    "body": ["Počet bodov aj hlas publika", "Iba najvyšší počet bodov", "Porovnaj počet bodov s hranicou na postup.", "Skontroluj hlas publika."],
    "včas": ["Termín doručenia aj obal podľa materiálu", "Len to, ktorá zásielka príde najskôr", "Porovnaj deň doručenia s termínom.", "Over, či na tento materiál stačí daný obal."],
    "dĺžka": ["Dĺžka aj pravidlo pre les", "Iba dĺžka najkratšieho chodníka", "Porovnaj dĺžku s limitom.", "Over, či treba značenie a či ho chodník má."],
    "vlastná": ["Autorstvo aj doterajšie zverejnenie", "Iba to, kto fotku posiela", "Over, kto fotku vytvoril.", "Zisti, či už fotka niekde vyšla."],
    "odchod od školy": ["Čas pri škole aj čas pri kine po presune pešo", "Iba príchod autobusu pred začiatkom filmu", "Skontroluj, či Nela stihne odchod od školy.", "K príchodu autobusu pripočítaj čas chôdze a porovnaj výsledok s dohodnutým časom."],
    "prestávka po vete": ["Čo režisérovi prekáža pri prechode od slov k hudbe", "Iba to, čo navrhla Tamara"],
    "výpožičky": ["Čo knihovníčka počíta", "Koľko kníh žiaci naozaj dočítali"],
    "presunutý deň": ["Obe správy a pôvodný čas", "Len deň, keď prišla druhá správa", "Pripočítaj dva dni k pôvodnému dňu tréningu.", "Od pôvodného času odpočítaj pol hodiny."],
    "vek alebo sprievod": ["Vek so zohľadnením výnimky, súhlas a termín prihlášky", "Samotný vek bez výnimky", "Over, či pri tomto veku treba sprievod a či je zabezpečený.", "Skontroluj súhlas rodiča.", "Porovnaj deň odovzdania prihlášky s termínom."],
    "počet hlasov": ["Počty hlasov aj ich podiely v oboch anketách", "Iba rozdiel v počte hlasov", "Porovnaj počty hlasov za stenu.", "V každej ankete vydeľ počet hlasov za stenu počtom účastníkov."],
    "záver o súhlase": ["Čo z pravidla vyplýva s istotou", "Čo by si redakcia mohla vybrať", "Skús si predstaviť autora, ktorý súhlasil, ale jeho text nevyšiel.", "Skontroluj, či udelenie súhlasu zaručuje aj vydanie."],
    "prvá správa": ["Spoločná časť oboch správ", "Stačí, čo potvrdzuje jedna správa", "Porovnaj poradie udalostí s prvou správou.", "Porovnaj poradie udalostí s druhou správou."],
    "kapacita": ["Počet miest a konečná suma za všetkých", "Iba najnižšie nájomné", "Porovnaj počet miest s počtom členov.", "Pripočítaj všetky poplatky za celú skupinu."],
    "odklad rozhodnutia": ["Čo už bolo rozhodnuté a čo zostáva otvorené", "Iba to, čo navrhovala žiacka rada"],
    "rozsah bez názvu": ["Počet slov bez názvu a výnimka pri zverejnení", "Celkový údaj na počítadle", "Odpočítaj slová názvu a skontroluj obe hranice.", "Odliš zverejnenie na blogu od uzavretého čítania."],
    "rovnaké svetlo": ["Čo má zostať rovnaké a čo sa má meniť", "Počet semien, ktoré vyklíčili v pôvodnom pokuse", "Skontroluj osvetlenie oboch skupín.", "Over, či sa porovnávajú rôzne frekvencie zalievania.", "Porovnaj celkové množstvo vody za čas pokusu."]
  };
  function readingSteps(t, answer) {
    const { need, options } = t.story;
    const [focus, trap, ...checks] = readingFocus[need[0]] || [t.own ? "Činnosť z otázky" : "Údaj, na ktorý sa pýta otázka", "Najčastejšie slovo v texte"];
    const first = ask("Čo rozhoduje pri otázke „" + t.title + "“?", [focus, "Vráť sa k vete, ktorá obsahuje tento údaj."],
      [trap, t.story.hint || t.hints[0]]);
    if (need.length >= 2 && checks.length === need.length) {
      const [, ...facts] = options.find(([label]) => label === answer);
      const missed = checks.filter((_, i) => !facts.includes(need[i]));
      const labels = need.length === 2 ? ["Obe", "Iba jednu", "Ani jednu"] : ["Všetky tri", "Dve", "Jednu", "Ani jednu"];
      const correct = labels.splice(missed.length, 1)[0];
      return [first, ask("Koľko podmienok vieš pre možnosť „" + answer + "“ potvrdiť z textu?",
        [correct, missed.length ? missed.join(" ") : "Všetky podmienky sedia. Ktorá časť textu potvrdzuje každú z nich?"],
        ...labels.map(label => [label, checks.join(" ")]))];
    }
    const support = E.audit(t).answers.includes(answer);
    return [first,
      yesNo("Dokážeš možnosť „" + answer + "“ odôvodniť iba tým, čo sa píše v texte?", support,
        support ? "Tvoja voľba má oporu v texte. Skús vlastnými slovami pomenovať rozhodujúci údaj." : "Táto možnosť nemá v texte dostatočnú oporu. Pri ďalšom pokuse over každú podmienku.",
        "Doplň si vetu „Viem to, lebo v texte sa píše…“. Dokážeš ju dokončiť bez domýšľania?")
    ];
  }

  function steps(task, attemptedAnswer) {
    switch (task.type) {
      case "series": return seriesSteps(task, attemptedAnswer);
      case "order": return orderSteps(task, attemptedAnswer);
      case "truth": return truthSteps(task, attemptedAnswer);
      case "analogy": return analogySteps(task, attemptedAnswer);
      case "reading": return readingSteps(task, attemptedAnswer);
      default: return [];
    }
  }

  function challenge(task) {
    switch (task.rule || task.type) {
      case "sum": return ask("Každé číslo od tretieho je súčtom dvoch predchádzajúcich. V rade 3, 5, 8, 13 chce Erik ďalej sčítať 5 a 13. Kde sa pomýlil?",
        ["Preskočil číslo 8.", "Pre nový súčet vezmi susedné čísla tesne pred otáznikom."],
        ["Mal sčítať 5 a 8.", "Týmto súčtom získal už číslo 13. Ako sa posunie dvojica?"]);
      case "scale": return ask("Vždy zdvojnásob číslo a potom odčítaj 3. V rade 7, 11, 19 dostala Eva ako ďalšie číslo 32. Ktorý zápis vystihuje jej chybu?",
        ["(19 − 3) × 2", "Odčítala pred násobením. Tým zdvojnásobila aj odčítanú trojku."],
        ["19 × 2 − 3", "V tomto zápise sa násobí ako prvé. Vyjde ti naozaj 32?"]);
      case "step": return ask("V rade 21, 17, 13 má byť stály rozdiel. Filip chce k poslednému číslu pridať 4. Kde sa pomýlil?",
        ["Otočil smer kroku.", "Od 21 po 17 sa posunieš o štyri nadol. Aj ďalší krok musí klesať."],
        ["Zle určil veľkosť kroku.", "Vzdialenosť medzi 21 a 17 je presne štyri. Čo ešte treba určiť?"]);
      case "growing": return ask("Skoky v rade 3, 5, 9, 15 rastú vždy o rovnakú hodnotu. Mišo chce znova pridať 6. Čo prehliadol?",
        ["Aj ďalší skok musí narásť.", "Skoky sú 2, 4 a 6. Ďalší musí byť o dve väčší než šesť."],
        ["Prvý skok mal byť 3.", "Tri je začiatočné číslo. Prvý skok vedie od 3 po 5."]);
      case "woven": return ask("Laura rozdelila rad 2, 9, 5, 7, 8, 5 podľa párnosti čísel. Mala vybrať nepárne miesta. Ktorú skupinu potrebuje?",
        ["2, 5, 8", "Vyber prvé, tretie a piate miesto. Hodnota na mieste môže byť aj párna."],
        ["9, 5, 7, 5", "Toto sú všetky nepárne hodnoty. Skús namiesto toho očíslovať políčka."]);
      case "ratio": return ask("V rade 3, 9, 27 sa stále násobí tým istým číslom. Juro tvrdí, že stačí pridávať 6. Ktorá dvojica vyvráti jeho nápad?",
        ["9 a 27", "Ich rozdiel je 18. Pri oboch dvojiciach však funguje násobenie tromi."],
        ["3 a 9", "Práve pri tejto dvojici pridanie šiestich funguje. Vyskúšaj druhú."]);
      case "order": return ask("V rade stoja Ema, Lea a Nina. Ema je pred Leou. Tomáš tvrdí, že musia stáť vedľa seba. Ktoré poradie ho vyvráti?",
        ["Ema, Nina, Lea", "Ema je pred Leou a medzi nimi je Nina. Susedstvo by vyžadovalo slovo „hneď“."],
        ["Ema, Lea, Nina", "Takto sú pri sebe. Hľadáš poradie, v ktorom je niekto medzi nimi."],
        ["Lea, Nina, Ema", "Ema musí byť stále pred Leou. Skontroluj, kto je v tomto rade skôr."]);
      case "truth": return ask("Klamár povedal „Edo klame.“ Zuzka preto označila Eda za klamára. Kde je chyba?",
        ["Uverila výroku klamára.", "Klamárov výrok je nepravdivý. Edo teda hovorí pravdu."],
        ["Zabudla, že dvaja ľudia nemôžu klamať naraz.", "Aj viac ľudí môže klamať. Tu rozhoduje pravdivosť jednej konkrétnej vety."]);
      case "analogy": return ask("Lukáš vytvoril dvojice „maliar – obraz“ a „báseň – básnik“. Chce vždy uviesť tvorcu a potom dielo. Čo má opraviť?",
        ["Obrátiť iba druhú dvojicu.", "Básnik tvorí báseň, rovnako ako maliar tvorí obraz."],
        ["Obrátiť obe dvojice.", "Maliar už stojí na prvom mieste, presne podľa pravidla."],
        ["Vymeniť slovo „báseň“ za „verš“.", "Verš je stále výtvor. Kto má byť v dvojici prvý?"]);
      case "reading": return ask("Na ozname stojí „Deti do 12 rokov majú vstup zdarma.“ Katka tvrdí, že dospelí určite platia. Čo jej uniklo?",
        ["O cene pre dospelých sa tu nepíše.", "Vieme iba to, ktoré deti majú vstup zdarma. Cenník pre dospelých by sme museli dohľadať."],
        ["Oznam sľubuje vstup zdarma všetkým.", "Ktoré slová v ozname obmedzujú sľub na konkrétnu skupinu?"]);
    }
  }
  globalThis.BystroCoach = { steps, challenge };
})();
