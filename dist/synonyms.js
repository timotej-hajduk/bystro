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
      "V texte zákona teraz stojí sedem dní namiesto piatich. Lehotu predĺžila *zmena* zákona.", "analýza", "interpretácia"),
    word("Nikto netušil, aký je *zámer* záhadného návštevníka.", "cieľ",
      "Čo chce návštevník dosiahnuť?",
      "Zámer je to, čo chce niekto urobiť alebo dosiahnuť.",
      "Pri zakladaní školského rádia sme mali jeden *cieľ*. Chceli sme dať slovo aj mladším žiakom.", "podnet", "postup"),
    word("Pred testom si prečítaj *inštrukcie*.", "pokyny",
      "Dozvieš sa z nich, ako máš postupovať.",
      "Inštrukcie hovoria, čo a ako treba urobiť.",
      "Pred štartom nám tréner ešte raz prečítal *pokyny* pre bežcov.", "rozpisy", "oznamy"),
    word("Pred cestou nám mama pripravila *výdatný* obed.", "sýty",
      "Po takom obede dlho nepocítiš hlad.",
      "Výdatné jedlo človeka dobre zasýti.",
      "Olovrant bol taký *sýty*, že sme do večera nevyhladli.", "pestrý", "chutný"),
    word("V povesti vystupuje *udatný* rytier.", "odvážny",
      "Ako sa správa zoči-voči nebezpečenstvu?",
      "Udatný človek sa aj napriek strachu postaví nebezpečenstvu.",
      "Aj keď sa bál, *odvážny* plavec skočil do ľadovej vody za dieťaťom.", "zdatný", "rozvážny"),
    word("V jaskyni vládlo *šero*.", "prítmie",
      "Svetla bolo málo, ale ešte sme videli obrysy skál.",
      "Šero je slabé svetlo medzi jasom a tmou.",
      "Keď stlmili svetlá, v sále zavládlo *prítmie*.", "ticho", "napätie"),
    word("Riaditeľka vyriešila *konflikt* medzi dvoma triedami.", "spor",
      "Obe triedy chceli mať telocvičňu v rovnakom čase.",
      "Konflikt vzniká, keď sa stretnú protichodné záujmy alebo názory.",
      "Dve rôzne verzie dohody vyvolali medzi susedmi *spor*.", "rozruch", "zmätok"),
    word("Na strmom chodníku treba kráčať *obozretne*.", "opatrne",
      "Pod nohami sú voľné kamene. Na čo si dávaš pozor?",
      "Kto koná obozretne, všíma si možné nebezpečenstvo.",
      "Po uvoľnených kameňoch sme kráčali *opatrne*.", "pomaly", "neisto"),
    word("Zranený chlapec potreboval *okamžitú* pomoc.", "rýchlu",
      "Na pomoc sa nedalo čakať.",
      "Okamžitý znamená taký, ktorý príde hneď, bez čakania.",
      "Záchranári museli zabezpečiť *rýchlu* pomoc.", "odbornú", "účinnú"),
    word("Vietor *skomplikoval* pristátie lietadla.", "sťažil",
      "Pilota čakala väčšia námaha ako zvyčajne.",
      "Ak niečo skomplikuješ, bude to ťažšie zvládnuť.",
      "Náklad sme doručili včas, hoci sneh nám *sťažil* cestu.", "predĺžil", "znemožnil"),
    word("Jeho *precízny* nákres zachytáva aj najmenšie detaily.", "presný",
      "Na nákrese sedí každý milimeter.",
      "Precízny znamená starostlivo a presne vypracovaný.",
      "Hodinár potreboval *presný* nákres strojčeka.", "prehľadný", "zväčšený"),
    word("Zápas sme sledovali celkom *bezplatne*.", "zadarmo",
      "Koľko eur stál lístok?",
      "Ak je niečo bezplatné, nemusíš za to platiť.",
      "Počas festivalu môžu návštevníci cestovať električkou *zadarmo*.", "výhodne", "neobmedzene"),

    word("Pri plánovaní výletu máme ešte jednu *alternatívu*.", "možnosť",
      "Čo sa ti zíde, ak prvý plán nevyjde?",
      "Alternatíva je iná možnosť, ktorú si môžeš vybrať.",
      "Ak ti prvý termín nevyhovuje, ponúknem ti inú *možnosť*.", "výhodu", "službu"),
    word("V škole sa učíme *separovať* odpad podľa materiálu.", "triediť",
      "Čo robíš s papierom, plastom a sklom pri farebných nádobách?",
      "Separovať znamená oddeľovať od seba rôzne druhy vecí.",
      "V zbernom dvore musia *triediť* odpad podľa materiálu.", "evidovať", "vážiť"),
    word("Táto *lokalita* je známa výskytom vzácnych motýľov.", "oblasť",
      "Môžeš ju vyznačiť na mape.",
      "Lokalita je miesto alebo územie, kde sa niečo nachádza.",
      "Bývalá banská *oblasť* dnes láka turistov.", "šachta", "osada"),
    word("Mesto plánuje *rekonštrukciu* starého mosta.", "obnovu",
      "Most má zostať na svojom mieste a opäť bezpečne slúžiť.",
      "Rekonštrukcia stavby je rozsiahlejšia oprava alebo prestavba.",
      "Mesto zaplatilo *obnovu* poškodenej veže vrátane výmeny schodov a strechy.", "dostavbu", "prehliadku"),
    word("Po zápase sme sa rozhodli *analyzovať* našu hru.", "rozobrať",
      "Skús sa na hru pozrieť po jednotlivých častiach.",
      "Analyzovať znamená podrobne skúmať jednotlivé časti a ich súvislosti.",
      "Na hodine dejepisu sme mali *rozobrať* príčiny povstania a vzťahy medzi nimi.", "zhrnúť", "vymenovať"),
    word("Pokus ukázal *účinok* svetla na rast rastlín.", "vplyv",
      "Čo zisťuješ, keď jednu rastlinu dáš do tmy a druhú na slnko?",
      "Účinok vyjadruje, ako niečo pôsobí na inú vec.",
      "Po troch mesiacoch vedci vyhodnotili *vplyv* nového tréningu.", "priebeh", "rozsah"),
    word("Mestská rada náš návrh *zamietla*.", "odmietla",
      "Za návrh nehlasoval nikto.",
      "Zamietnuť návrh alebo žiadosť znamená rozhodnúť, že sa neprijme.",
      "Komisia po hlasovaní *odmietla* žiadosť o výnimku.", "odložila", "postúpila"),
    word("Pred opravou treba *identifikovať* príčinu poruchy.", "určiť",
      "Mechanik zisťuje, čo presne sa pokazilo.",
      "Identifikovať znamená rozpoznať, o koho alebo o čo ide.",
      "Pomocou vzorky dokážeme *určiť* neznámu látku.", "preskúmať", "izolovať"),
    word("Ako prvý prehovoril *autor* návrhu.", "tvorca",
      "Čo má tento človek spoločné so spisovateľom a jeho knihou?",
      "Autor je ten, kto niečo vytvoril alebo vymyslel.",
      "Cenu za príbeh si prevzal jeho *tvorca*.", "rozprávač", "prekladateľ"),
    word("Škola kúpila *unikátny* ďalekohľad. Druhý taký na svete neexistuje.", "jedinečný",
      "Skús si predstaviť niečo, čo nemá páru.",
      "Unikátny znamená výnimočný, jediný svojho druhu.",
      "Za sklom bol vystavený *jedinečný* exemplár mince.", "pôvodný", "cenný"),
    word("Silná *reakcia* publika prekvapila aj speváka.", "odozva",
      "Za potleskom aj piskotom sa skrýva odpoveď publika na vystúpenie.",
      "Reakcia je odpoveď na nejaký podnet.",
      "Speváčku prekvapila búrlivá *odozva* publika.", "podpora", "kritika"),

    word("Celá sála čakala na *verdikt* súdu.", "rozsudok",
      "Sudkyňa už rozhodla. Čo teraz vyhlási?",
      "Verdikt je konečné rozhodnutie, napríklad rozhodnutie súdu alebo poroty.",
      "Sudca verejne vyhlásil *rozsudok*.", "odklad", "prestávku"),
    word("Výdavky mesta presiahli príjmy. Vznikol *deficit*.", "schodok",
      "V rozpočte chýba časť peňazí.",
      "Deficit znamená, že niečoho je menej, než treba.",
      "Obec plánuje znížiť *schodok* v rozpočte.", "prebytok", "príspevok"),
    word("Po dlhej diskusii dosiahli členovia rady *konsenzus*.", "zhodu",
      "Nakoniec všetci súhlasili s tým istým návrhom.",
      "Konsenzus je zhoda názorov, ku ktorej ľudia dospejú spoločne.",
      "Po troch kolách rokovania sme konečne dosiahli *zhodu*.", "väčšinu", "pokrok"),
    word("Pravidlá majú *garantovať* rovnaké šance pre všetkých.", "zaručiť",
      "Na čo sa majú účastníci vďaka pravidlám spoľahnúť?",
      "Garantovať znamená dať istotu, že niečo bude platiť.",
      "Dokáže klub *zaručiť* účasť každému prihlásenému?", "sprostredkovať", "ponúknuť"),
    word("Ochranári budú *monitorovať* pohyb vlkov.", "sledovať",
      "Priebežne sa pozerajú, kde sú vlky a kam sa presúvajú.",
      "Monitorovať znamená priebežne sledovať, čo sa deje alebo mení.",
      "Prístroje majú počas letu *sledovať* teplotu v kabíne.", "regulovať", "stabilizovať"),
    word("Pre menší rozpočet musíme *redukovať* výdavky.", "znížiť",
      "Ako sa musí zmeniť suma, ktorú minieme?",
      "Redukovať znamená zmenšiť množstvo alebo rozsah niečoho.",
      "Škola plánuje *znížiť* spotrebu vody.", "monitorovať", "vyčísliť"),
    word("Tento vzácny vták sa u nás objavuje *sporadicky*.", "zriedka",
      "Za celý rok ho uvidíš možno raz či dvakrát.",
      "Sporadicky znamená iba občas, v nepravidelných odstupoch.",
      "Po presťahovaní sme sa stretávali už len *zriedka*.", "krátko", "osobne"),
    word("Podľa stanov má predseda *kompetenciu* zvolať schôdzu.", "právomoc",
      "Kto smie podľa pravidiel urobiť toto rozhodnutie?",
      "Kompetencia tu znamená oprávnenie konať alebo rozhodovať v určitej veci.",
      "Kto má v našom klube *právomoc* schváliť výdavky?", "povinnosť", "príležitosť"),
    word("Správa vyvolala medzi žiakmi *polemiku*. Jedni návrh obhajovali, druhí ho odmietali.", "diskusiu",
      "Dvaja žiaci mali odlišné názory. Každý ten svoj obhajoval.",
      "Polemika je diskusia, v ktorej si ľudia navzájom oponujú.",
      "Článok vyvolal medzi vedcami búrlivú *diskusiu*. Navzájom spochybňovali svoje dôkazy.", "kritiku", "odozvu"),
    word("Pre úspech pokusu je *esenciálny* správny pomer látok.", "zásadný",
      "Bez tejto podmienky sa pokus nepodarí.",
      "Esenciálny znamená podstatný alebo nevyhnutný.",
      "Pre výsledok výskumu mal výber vzorky *zásadný* význam.", "praktický", "dlhodobý"),
    word("Rozhodca *promptne* zareagoval na faul.", "rýchlo",
      "Medzi faulom a hvizdom píšťalky ubehla len sekunda.",
      "Promptne znamená pohotovo, bez zbytočného čakania.",
      "Na hlásenie o poruche zareagovali *rýchlo*.", "prednostne", "rozhodne"),
    word("Pred odchodom treba *eliminovať* všetky zdroje rizika.", "odstrániť",
      "Cieľom je, aby už žiadny zdroj rizika nezostal.",
      "Eliminovať v tejto vete znamená úplne odstrániť.",
      "Pri kontrole chceme *odstrániť* všetky zdroje chýb.", "identifikovať", "monitorovať"),
    word("V závere uveď údaje *relevantné* pre výskum.", "dôležité",
      "Ktoré údaje priamo súvisia s tým, čo skúmaš?",
      "Relevantné sú také informácie, ktoré majú pre danú otázku význam.",
      "Pri hlasovaní sme zvažovali všetky *dôležité* okolnosti prípadu.", "overené", "najnovšie")
  ];

  const byTerm = new Map(deck.map(entry => [entry.term, entry]));
  const newGame = () => ({ count: 0, reviews: 0, seen: {}, round: [], current: null });
  function refreshChoices(turn) {
    if (turn.solved || !turn.choices) return false;
    const options = turn.usage ? BystroUsage[turn.term].map(([sentence]) => sentence) : byTerm.get(turn.term).choices;
    if (options.length === turn.choices.length && options.every(text => turn.choices.includes(text))) return false;
    // Older versions saved the sentence itself as the answer. Preserve attempts, hints and round progress.
    turn.choices = shuffled(options, Math.random);
    turn.last = "";
    turn.guess = "";
    return true;
  }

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
      turn.choices = [];
      refreshChoices(turn);
    } else {
      const tiles = [...card.answer];
      if (tiles.length <= 7 && (previous ? previous.mastered : game.round.at(-1)?.independent)) {
        const extras = [..."rnlsptmkv"].filter(c => !norm(card.answer).includes(c));
        tiles.push(extras[Math.floor(Math.random() * extras.length)]);
      }
      turn.tiles = shuffled(tiles, Math.random);
      // A lucky shuffle must never reveal the answer.
      const start = turn.tiles.join("").indexOf(card.answer);
      if (start >= 0) {
        const [first] = turn.tiles.splice(start, 1);
        turn.tiles.splice(start + card.answer.length - 1, 0, first);
      }
      turn.slots = Array(card.answer.length).fill(null);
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
  globalThis.BystroWords = { deck, byTerm, roundSize, newGame, next, refreshChoices, place, remove, typeLetter, canHint, hint, ready, check, report };
})();
