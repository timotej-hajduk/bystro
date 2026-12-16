(() => {
  "use strict";
  const { shuffled, norm } = BystroEngine;
  const roundSize = 5;

  // The second sentence reverses the question. Both distractors fit the same grammatical slot.
  function word(sentence, answer, clue, meaning, recall, other, another) {
    const [, term] = sentence.split("*");
    return { term, sentence, answer, clue, meaning, recall, choices: [term, other, another] };
  }
  const deck = [
    word("V našej hre by *novelizácia* zákona predĺžila prázdniny o týždeň.", "zmena",
      "Zákon už existuje. Poslanci v ňom prepíšu jeden odsek.",
      "Novelizácia zákona je zmena alebo doplnenie už platného zákona. Môže sa upraviť hoci len jedna veta.",
      "V príbehu umožnila *zmena* zákona voliť už od šestnástich rokov.", "citácia", "kritika"),
    word("Nikto netušil, aký je *zámer* záhadného návštevníka.", "cieľ",
      "Čo chce návštevník dosiahnuť?",
      "Zámer je to, čo chce niekto urobiť alebo dosiahnuť.",
      "Náš *cieľ* bol vyčistiť potok.", "zvyk", "postoj"),
    word("Pred testom si prečítaj *inštrukcie*.", "pokyny",
      "Dozvieš sa z nich, ako máš postupovať.",
      "Inštrukcie hovoria, čo a ako treba urobiť.",
      "Tréner nám pred štartom zopakoval *pokyny*.", "výsledky", "zážitky"),
    word("Pred cestou nám mama pripravila *výdatný* obed.", "sýty",
      "Po takom obede dlho nepocítiš hlad.",
      "Výdatné jedlo človeka dobre zasýti.",
      "Po túre nás čakal *sýty* olovrant.", "vlažný", "slávnostný"),
    word("V povesti vystupuje *udatný* rytier.", "odvážny",
      "Ako sa správa zoči-voči nebezpečenstvu?",
      "Udatný človek sa aj napriek strachu postaví nebezpečenstvu.",
      "Dedinu pred drakom zachránil *odvážny* pastier.", "zámožný", "obozretný"),
    word("V jaskyni vládlo *šero*.", "prítmie",
      "Svetla bolo málo, ale ešte sme videli obrysy skál.",
      "Šero je slabé svetlo medzi jasom a tmou.",
      "Keď sa zotmievalo, v izbe už bolo *prítmie*.", "ticho", "napätie"),
    word("Riaditeľka vyriešila *konflikt* medzi dvoma triedami.", "spor",
      "Obe triedy chceli mať telocvičňu v rovnakom čase.",
      "Konflikt vzniká, keď sa stretnú protichodné záujmy alebo názory.",
      "Rozhodca urovnal *spor* medzi hráčmi.", "rozdiel", "úraz"),
    word("Na strmom chodníku treba kráčať *obozretne*.", "opatrne",
      "Pod nohami sú voľné kamene. Na čo si dávaš pozor?",
      "Kto koná obozretne, všíma si možné nebezpečenstvo.",
      "Cez zľadovatený most sme prešli *opatrne*.", "náhlivo", "mlčky"),
    word("Zranený chlapec potreboval *okamžitú* pomoc.", "rýchlu",
      "Na pomoc sa nedalo čakať.",
      "Okamžitý znamená taký, ktorý príde hneď, bez čakania.",
      "Situácia si vyžadovala *rýchlu* odpoveď.", "úprimnú", "písomnú"),
    word("Vietor *skomplikoval* pristátie lietadla.", "sťažil",
      "Pilota čakala väčšia námaha ako zvyčajne.",
      "Ak niečo skomplikuješ, bude to ťažšie zvládnuť.",
      "Pokazený výťah nám *sťažil* sťahovanie.", "urýchlil", "umožnil"),
    word("Jeho *precízny* nákres zachytáva aj najmenšie detaily.", "presný",
      "Na nákrese sedí každý milimeter.",
      "Precízny znamená starostlivo a presne vypracovaný.",
      "Hodinár potreboval *presný* postup opravy.", "zdĺhavý", "náhodný"),
    word("Zápas sme sledovali celkom *bezplatne*.", "zadarmo",
      "Koľko eur stál lístok?",
      "Ak je niečo bezplatné, nemusíš za to platiť.",
      "Knižnica nám požičala knihy *zadarmo*.", "dočasne", "spoločne"),

    word("Pri plánovaní výletu máme ešte jednu *alternatívu*.", "možnosť",
      "Čo sa ti zíde, ak prvý plán nevyjde?",
      "Alternatíva je iná možnosť, ktorú si môžeš vybrať.",
      "Ak ti tento termín nevyhovuje, navrhnem ti inú *možnosť*.", "prekážku", "povinnosť"),
    word("V škole sa učíme *separovať* odpad podľa materiálu.", "triediť",
      "Čo robíš s papierom, plastom a sklom pri farebných nádobách?",
      "Separovať znamená oddeľovať od seba rôzne druhy vecí.",
      "V dielni sme sa učili *triediť* rôzne druhy kovov.", "spájať", "vážiť"),
    word("Táto *lokalita* je známa výskytom vzácnych motýľov.", "oblasť",
      "Môžeš ju vyznačiť na mape.",
      "Lokalita je miesto alebo územie, kde sa niečo nachádza.",
      "Horská *oblasť* láka turistov aj v zime.", "rastlina", "výprava"),
    word("Mesto plánuje *rekonštrukciu* starého mosta.", "obnovu",
      "Most má zostať na svojom mieste a opäť bezpečne slúžiť.",
      "Rekonštrukcia stavby je rozsiahlejšia oprava alebo prestavba.",
      "Počas prázdnin začali *obnovu* telocvične.", "prehliadku", "demoláciu"),
    word("Po zápase sme sa rozhodli *analyzovať* našu hru.", "rozobrať",
      "Skús sa na hru pozrieť po jednotlivých častiach.",
      "Analyzovať znamená podrobne skúmať jednotlivé časti a ich súvislosti.",
      "Na slovenčine sme sa učili *rozobrať* báseň.", "predniesť", "preložiť"),
    word("Pokus ukázal *účinok* svetla na rast rastlín.", "vplyv",
      "Čo zisťuješ, keď jednu rastlinu dáš do tmy a druhú na slnko?",
      "Účinok vyjadruje, ako niečo pôsobí na inú vec.",
      "Vedci skúmali *vplyv* hluku na sústredenie.", "pôvod", "objem"),
    word("Mestská rada náš návrh *zamietla*.", "odmietla",
      "Za návrh nehlasoval nikto.",
      "Zamietnuť návrh alebo žiadosť znamená rozhodnúť, že sa neprijme.",
      "Komisia *odmietla* žiadosť o výnimku.", "schválila", "preskúmala"),
    word("Pred opravou treba *identifikovať* príčinu poruchy.", "určiť",
      "Mechanik zisťuje, čo presne sa pokazilo.",
      "Identifikovať znamená rozpoznať, o koho alebo o čo ide.",
      "Podľa stopy sme vedeli *určiť* druh zvieraťa.", "chrániť", "vyhubiť"),
    word("Ako prvý prehovoril *autor* návrhu.", "tvorca",
      "Čo má tento človek spoločné so spisovateľom a jeho knihou?",
      "Autor je ten, kto niečo vytvoril alebo vymyslel.",
      "Cenu si prevzal *tvorca* komiksu.", "čitateľ", "predajca"),
    word("Škola kúpila *unikátny* ďalekohľad. Druhý taký na svete neexistuje.", "jedinečný",
      "Skús si predstaviť niečo, čo nemá páru.",
      "Unikátny znamená výnimočný, jediný svojho druhu.",
      "Vedci v jaskyni objavili *jedinečný* druh hmyzu.", "nebezpečný", "rozšírený"),
    word("Silná *reakcia* publika prekvapila aj speváka.", "odozva",
      "Za potleskom aj piskotom sa skrýva odpoveď publika na vystúpenie.",
      "Reakcia je odpoveď na nejaký podnet.",
      "Na náš článok prišla nečakaná *odozva* čitateľov.", "prehliadka", "návšteva"),

    word("Celá sála čakala na *verdikt* súdu.", "rozsudok",
      "Sudkyňa už rozhodla. Čo teraz vyhlási?",
      "Verdikt je konečné rozhodnutie, napríklad rozhodnutie súdu alebo poroty.",
      "Obhajca si vypočul *rozsudok* súdu.", "návrh", "odklad"),
    word("Výdavky mesta presiahli príjmy. Vznikol *deficit*.", "schodok",
      "V rozpočte chýba časť peňazí.",
      "Deficit znamená, že niečoho je menej, než treba.",
      "Obec chce znížiť *schodok* v rozpočte.", "prebytok", "poplatok"),
    word("Po dlhej diskusii dosiahli členovia rady *konsenzus*.", "zhodu",
      "Nakoniec všetci súhlasili s tým istým návrhom.",
      "Konsenzus je zhoda názorov, ku ktorej ľudia dospejú spoločne.",
      "Ani po hodine rokovania sme nedosiahli *zhodu*.", "rekord", "zisk"),
    word("Pravidlá majú *garantovať* rovnaké šance pre všetkých.", "zaručiť",
      "Na čo sa majú účastníci vďaka pravidlám spoľahnúť?",
      "Garantovať znamená dať istotu, že niečo bude platiť.",
      "Organizátor nevie *zaručiť* miesto každému záujemcovi.", "odoprieť", "ponúknuť"),
    word("Ochranári budú *monitorovať* pohyb vlkov.", "sledovať",
      "Priebežne sa pozerajú, kde sú vlky a kam sa presúvajú.",
      "Monitorovať znamená priebežne sledovať, čo sa deje alebo mení.",
      "Senzory pomáhajú *sledovať* kvalitu ovzdušia.", "zlepšovať", "ovplyvniť"),
    word("Pre menší rozpočet musíme *redukovať* výdavky.", "znížiť",
      "Ako sa musí zmeniť suma, ktorú minieme?",
      "Redukovať znamená zmenšiť množstvo alebo rozsah niečoho.",
      "Cieľom projektu je *znížiť* množstvo odpadu.", "zdvojnásobiť", "odhadnúť"),
    word("Tento vzácny vták sa u nás objavuje *sporadicky*.", "zriedka",
      "Za celý rok ho uvidíš možno raz či dvakrát.",
      "Sporadicky znamená iba občas, v nepravidelných odstupoch.",
      "Po presťahovaní sme sa stretávali už len *zriedka*.", "tajne", "pravidelne"),
    word("Podľa stanov má predseda *kompetenciu* zvolať schôdzu.", "právomoc",
      "Kto smie podľa pravidiel urobiť toto rozhodnutie?",
      "Kompetencia tu znamená oprávnenie konať alebo rozhodovať v určitej veci.",
      "Kto má v našom klube *právomoc* schváliť výdavky?", "povinnosť", "odvahu"),
    word("Správa vyvolala medzi žiakmi *polemiku*. Jedni návrh obhajovali, druhí ho odmietali.", "diskusiu",
      "Dvaja žiaci mali odlišné názory. Každý ten svoj obhajoval.",
      "Polemika je diskusia, v ktorej si ľudia navzájom oponujú.",
      "Článok vyvolal medzi vedcami ostrú *diskusiu*, v ktorej si oponovali.", "paniku", "rivalitu"),
    word("Pre úspech pokusu je *esenciálny* správny pomer látok.", "zásadný",
      "Bez tejto podmienky sa pokus nepodarí.",
      "Esenciálny znamená podstatný alebo nevyhnutný.",
      "Pre život na Zemi má voda *zásadný* význam.", "okrajový", "dočasný"),
    word("Rozhodca *promptne* zareagoval na faul.", "rýchlo",
      "Medzi faulom a hvizdom píšťalky ubehla len sekunda.",
      "Promptne znamená pohotovo, bez zbytočného čakania.",
      "Na náš e-mail odpovedali veľmi *rýchlo*.", "zdvorilo", "vyhýbavo"),
    word("Pred odchodom treba *eliminovať* všetky zdroje rizika.", "odstrániť",
      "Cieľom je, aby už žiadny zdroj rizika nezostal.",
      "Eliminovať v tejto vete znamená úplne odstrániť.",
      "Nový filter má *odstrániť* nečistoty z vody.", "zachovať", "odhaliť"),
    word("V závere uveď údaje *relevantné* pre výskum.", "dôležité",
      "Ktoré údaje priamo súvisia s tým, čo skúmaš?",
      "Relevantné sú také informácie, ktoré majú pre danú otázku význam.",
      "Komisia zvažovala všetky *dôležité* okolnosti prípadu.", "vedľajšie", "náhodné")
  ];

  const byTerm = new Map(deck.map(entry => [entry.term, entry]));
  const newGame = () => ({ count: 0, reviews: 0, seen: {}, round: [], current: null });

  function next(game, day = BystroStudy.today()) {
    if (game.current && !game.current.solved) return;
    if (game.round.length === roundSize) game.round = [];
    const due = deck.filter(w => game.seen[w.term]).sort((a, b) => game.seen[a.term].due - game.seen[b.term].due);
    const overdue = due.filter(w => game.seen[w.term].dueDay <= day)
      .sort((a, b) => game.seen[a.term].dueDay - game.seen[b.term].dueDay)[0];
    const fresh = deck.find(w => !game.seen[w.term]);
    const repeat = due.find(w => game.seen[w.term].due <= game.count);
    const card = (game.reviews >= 2 && fresh) || overdue || repeat || fresh || due[0];
    const previous = game.seen[card.term];
    const turn = { term: card.term, hints: 0, misses: 0, solved: false, last: "", reason: "" };
    const mode = previous?.modes?.[0] || (previous?.review && "recall");
    if (mode) {
      turn.usage = mode === "usage";
      const options = turn.usage ? BystroUsage[card.term].map(([sentence]) => sentence) : card.choices;
      turn.choices = shuffled(options, Math.random);
      turn.guess = "";
    } else {
      turn.tiles = shuffled([...card.answer], Math.random);
      // A lucky shuffle must never reveal the answer.
      if (turn.tiles.join("") === card.answer) turn.tiles.push(turn.tiles.shift());
      turn.slots = Array(turn.tiles.length).fill(null);
      turn.locked = [];
    }
    game.current = turn;
  }

  function place(turn, tile) {
    const space = turn.slots.indexOf(null);
    if (turn.solved || space < 0 || !turn.tiles[tile] || turn.slots.includes(tile)) return;
    turn.slots[space] = tile;
  }

  function remove(turn, position) {
    if (turn.solved || turn.locked.includes(position) || turn.slots[position] == null) return;
    turn.slots[position] = null;
  }

  function typeLetter(turn, letter) {
    const pos = turn.slots.indexOf(null);
    if (pos < 0) return;
    // On a plain keyboard, the two y's in "syty" must use different tiles.
    const expected = byTerm.get(turn.term).answer[pos];
    const preferred = norm(expected) === letter ? expected : letter;
    const unused = i => !turn.slots.includes(i);
    let tile = turn.tiles.findIndex((c, i) => unused(i) && c === preferred);
    if (tile < 0) tile = turn.tiles.findIndex((c, i) => unused(i) && norm(c) === letter);
    if (tile >= 0) place(turn, tile);
  }

  function canHint(turn) {
    if (turn.solved) return false;
    return turn.choices ? turn.hints < 2 : turn.locked.length < turn.slots.length - 1;
  }
  function hint(turn) {
    if (!canHint(turn)) return;
    turn.hints++;
    if (turn.hints === 1 || turn.choices) return;
    const card = byTerm.get(turn.term);
    const pos = turn.slots.findIndex((_, i) => !turn.locked.includes(i));
    const tile = turn.tiles.findIndex((c, i) => c === card.answer[pos] && !turn.locked.includes(turn.slots.indexOf(i)));
    const from = turn.slots.indexOf(tile);
    if (from >= 0) turn.slots[from] = turn.slots[pos];
    turn.slots[pos] = tile;
    turn.locked.push(pos);
  }

  function ready(turn) {
    return !turn.solved && (turn.choices ? turn.choices.includes(turn.guess) : !turn.slots.includes(null));
  }
  function check(game, day = BystroStudy.today()) {
    const turn = game.current;
    if (!ready(turn)) return;
    const card = byTerm.get(turn.term);
    const recall = !!turn.choices;
    turn.last = recall ? turn.guess : turn.slots.map(i => turn.tiles[i]).join("");
    turn.solved = turn.last === (turn.usage ? BystroUsage[card.term][0][0] : recall ? card.term : card.answer);
    if (!turn.solved) {
      turn.misses++;
      if (recall) turn.guess = "";
      else {
        turn.locked = [];
        turn.slots.forEach((tile, i) => {
          if (turn.tiles[tile] === card.answer[i]) turn.locked.push(i);
          else turn.slots[i] = null;
        });
      }
      return;
    }
    const independent = !turn.misses && !turn.hints;
    const previous = game.seen[turn.term];
    const mastered = independent && (recall || !!previous?.mastered);
    game.reviews = game.seen[turn.term] ? game.reviews + 1 : 0;
    game.count++;
    // Count intervening puzzles, even across a round boundary.
    // Let confident solvers try the meaning first. After help, start with the simpler recall.
    const modes = recall ? (previous?.modes || ["recall", "usage"]).slice(1)
      : independent ? ["usage", "recall"] : ["recall", "usage"];
    const interval = !modes.length && mastered ? deck.length - 1 : independent ? 3 : 2;
    game.seen[turn.term] = { ...BystroStudy.schedule(previous, independent, day),
      due: game.count + interval, modes, mastered };
    game.round.push({ term: turn.term, independent, misses: turn.misses, recall, usage: !!turn.usage });
  }

  function report(game) {
    const independent = game.round.filter(r => r.independent);
    const repeated = game.round.filter((r, i, all) => r.misses && all.slice(0, i).some(earlier => earlier.term === r.term && earlier.misses));
    const practice = [...new Set(game.round.filter(r => !r.independent).map(r => r.term))];
    const pairs = [...new Set(game.round.map(r => r.term))].map(term => term + " – " + byTerm.get(term).answer);
    return {
      types: "Lov na synonymá",
      success: "Na prvý pokus bez pomoci " + independent.length + " z " + game.round.length + ". " + pairs.join(", ") + ".",
      repeated: repeated.length ? "Viackrát robilo problém slovo „" + repeated[0].term + "“." : "Zatiaľ sa neukázala.",
      next: practice.length ? "Skús použiť vo vlastnej vete " + practice.join(", ") + "." : "Skús vo vlastnej vete použiť jedno nové slovo."
    };
  }
  globalThis.BystroWords = { deck, byTerm, roundSize, newGame, next, place, remove, typeLetter, canHint, hint, ready, check, report };
})();
