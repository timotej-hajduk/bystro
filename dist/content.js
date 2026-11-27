(() => {
  "use strict";

  const types = [
    { id: "series", name: "Číselné rady", icon: "numbers", practice: "Pri číselnom rade si zapíš rozdiely medzi susednými členmi." },
    { id: "order", name: "Slovná logika", icon: "route", practice: "Nakresli si miesta v rade a skontroluj každú podmienku." },
    { id: "truth", name: "Pravdovravci a klamári", icon: "masks", practice: "Pri každom výroku porovnaj jeho pravdivosť s tým, kto ho hovorí." },
    { id: "analogy", name: "Analógie", icon: "shapes", practice: "Pomenuj vzťah v prvej dvojici a použi ho v rovnakom smere." },
    { id: "reading", name: "Porozumenie textu", icon: "book", practice: "Podčiarkni v otázke podmienky a nájdi vetu, ktorá podporí tvoju voľbu." }
  ];

  // Each edge has a direction. Distractors are checked against the same relation as the example pair.
  const relations = {
    home: { cue: "Kde živočích býva?", edges: [["vták", "hniezdo"], ["včela", "úľ"], ["líška", "brloh"]] },
    tool: { cue: "Ktorá pomôcka slúži pri tejto činnosti?", edges: [["písať", "pero"], ["strihať", "nožnice"], ["zametať", "metla"]] },
    part: { cue: "Ku ktorému celku patrí táto časť?", edges: [["strana", "kniha"], ["vagón", "vlak"], ["kláves", "klavír"]] },
    material: { cue: "Z akej suroviny výrobok vzniká?", edges: [["chlieb", "múka"], ["syr", "mlieko"], ["zošit", "papier"]] },
    measure: { cue: "Ktorú veličinu prístroj meria?", edges: [["teplomer", "teplota"], ["stopky", "čas"], ["silomer", "sila"]] },
    maker: { cue: "Kto vytvoril dané dielo?", edges: [["román", "spisovateľ"], ["symfónia", "skladateľ"], ["socha", "sochár"]] },
    convert: { cue: "V akom vzťahu je dej k opačnému deju?", edges: [["mrznutie", "topenie"], ["vyparovanie", "kondenzácia"], ["rozťahovanie", "zmršťovanie"]] },
    unit: { cue: "Aká jednotka patrí k veličine?", edges: [["dĺžka", "meter"], ["tlak", "pascal"], ["výkon", "watt"]] },
    science: { cue: "Čím sa zaoberá daný odbor?", edges: [["ornitológia", "vtáky"], ["botanika", "rastliny"], ["entomológia", "hmyz"]] }
  };
  const analogies = [
    ["home", 0, 1, ["med", "krídlo", "kvet"]], ["tool", 0, 1, ["papier", "čiara", "látka"]],
    ["part", 0, 1, ["stanica", "výhybka", "cestujúci"]], ["home", 1, 2, ["srsť", "stopa", "myš"]],
    ["measure", 0, 1, ["rýchlosť", "dĺžka", "hmotnosť"]], ["material", 0, 1, ["nôž", "tanier", "chladnička"]],
    ["maker", 0, 1, ["dirigent", "poslucháč", "huslista"]], ["measure", 1, 2, ["čas", "objem", "teplota"]],
    ["unit", 0, 1, ["watt", "liter", "volt"]], ["convert", 0, 1, ["sublimácia", "topenie", "mrznutie"]],
    ["science", 0, 2, ["huby", "kamene", "plazy"]], ["unit", 1, 2, ["joule", "ampér", "newton"]]
  ];

  // The conditions belong to the question. The attributes of each option come from the passage.
  const readings = [
    {
      text: "V stredu sa šachový krúžok zvyčajne stretáva v knižnici. Tento týždeň tam menia okná. Vedúca preto na stredajší tréning rezervovala jedáleň.",
      question: "Kde bude tento týždeň šachový tréning?", need: ["tento týždeň"],
      options: [["V knižnici", "zvyčajne"], ["V jedálni", "tento týždeň"], ["V triede"], ["V telocvični"]],
      hint: "Všimni si rozdiel medzi zvykom a zmenou plánu.", proof: "Vedúca rezervovala na tento tréning jedáleň."
    }, {
      text: "Ema si na výlet zbalila jablko aj rožok. Jablko zjedla počas cesty vlakom. Na rozhľadni si potom rozbalila rožok a s kamarátkou sa podelila o čaj.",
      question: "Čo zjedla Ema už vo vlaku?", need: ["vo vlaku"],
      options: [["Jablko", "vo vlaku"], ["Rožok", "na rozhľadni"], ["Sušienku"], ["Hrušku"]],
      hint: "Sleduj, kde bola Ema pri každom jedle.", proof: "Počas cesty vlakom zjedla jablko."
    }, {
      text: "Na nástenke stálo, že zbierka kníh potrvá do utorka. V pondelok triedna oznámila predĺženie do štvrtka. Knihy odvezú v piatok.",
      question: "Ktorý deň je posledný na odovzdanie kníh?", need: ["nový koniec"],
      options: [["Pondelok", "oznam"], ["Utorok", "pôvodný koniec"], ["Štvrtok", "nový koniec"], ["Piatok", "odvoz"]],
      hint: "Nájdi oznámenie, ktoré zmenilo termín.", proof: "Triedna predĺžila zbierku do štvrtka."
    }, {
      text: "Marek chcel nahrať spev vtákov. Ráno si nabitý rekordér odložil do batoha. Pri rybníku zistil, že pamäťovú kartu nechal doma. Bez nej sa nahrávka nedala uložiť.",
      question: "Prečo Marek nemohol uložiť nahrávku?", need: ["príčina"],
      options: [["Chýbala karta", "príčina"], ["Vybil sa rekordér"], ["Pršalo"], ["Vtáky odleteli"]],
      hint: "Hľadaj príčinu priamo v texte.", proof: "Nahrávku nemal na čo uložiť, lebo karta ostala doma."
    }, {
      text: "Do dielne môžu prísť aj začiatočníci, ale každý potrebuje rezerváciu. Lea ide prvýkrát a miesto má potvrdené. Nina už v dielni bola, no dnes má len poradové číslo na čakacej listine.",
      question: "Kto má podľa textu istý vstup?", need: ["rezervácia"],
      options: [["Iba Lea", "rezervácia"], ["Iba Nina", "čakacia listina"], ["Obe dievčatá"], ["Nikto"]],
      hint: "Rozlíš skúsenosť od podmienky vstupu.", proof: "Lea má potvrdené miesto. Nina ešte na miesto čaká."
    }, {
      text: "Za dažďa ide výprava do múzea, inak na hrad. Meteorológovia včera predpovedali dážď, ale dnes ráno pri odchode nepršalo. Vedúci rozhodol podľa počasia pri odchode.",
      question: "Kam zamierila výprava?", need: ["sucho"],
      options: [["Na hrad", "sucho"], ["Do múzea", "dážď"], ["Na stanicu"], ["Do školy"]],
      hint: "Podľa ktorého okamihu rozhodol vedúci?", proof: "Pri odchode nepršalo, takže platil plán s hradom."
    }, {
      text: "Pri pondelkovom čítaní vítajú všetkých žiakov. Vo štvrtok sa stretnú len tí, čo poslali vlastnú poviedku. Adam poviedku poslal, jeho brat Hugo sa príde iba započúvať.",
      question: "V ktorý deň môžu na čítanie prísť obaja bratia?", need: ["Adam", "Hugo"],
      options: [["V pondelok", "Adam", "Hugo"], ["Vo štvrtok", "Adam"], ["V piatok"], ["V utorok"]],
      hint: "Skontroluj pravidlá účasti pre každého brata.", proof: "Pondelkové čítanie je otvorené všetkým žiakom."
    }, {
      text: "Pozorovatelia rátali vtáky len ráno. V sobotu ich zapísali viac ako v piatok. Počet vtákov, ktoré prileteli popoludní, nikto nesledoval.",
      question: "Ktoré porovnanie údaje naozaj podporujú?", need: ["zmerané"],
      options: [["V sobotu ráno zapísali viac vtákov", "zmerané"], ["V sobotu prišlo za celý deň viac vtákov"], ["Popoludní neprišli vtáky"], ["V piatok bolo horšie počasie"]],
      hint: "V ktorej časti dňa sa zbierali údaje?", proof: "Záznamy porovnávajú iba ranné pozorovania."
    }, {
      text: "Do finále ide tím s aspoň dvoma bodmi od poroty aj s hlasom publika. Javor získal tri body bez hlasu publika. Lipa má dva body a hlas publika. Buk má jeden bod a hlas publika. Dub má jeden bod bez hlasu publika.",
      question: "Ktorý tím splnil obe podmienky?", need: ["body", "hlas"],
      options: [["Javor", "body"], ["Lipa", "body", "hlas"], ["Buk", "hlas"], ["Dub"]],
      hint: "Najprv vyraď tímy podľa jednej podmienky.", proof: "Lipa získala dva body od poroty aj hlas publika."
    }, {
      text: "Každá zásielka musí doraziť do piatka vrátane. Sklenené predmety navyše vyžadujú pevnú škatuľu. Váza v pevnej škatuli príde v sobotu. Sklenený pohár vo vrecku príde vo štvrtok. Papierová mapa v obálke príde v piatok. Plagát v tube príde v nedeľu.",
      question: "Ktorá zásielka spĺňa všetky pravidlá?", need: ["včas", "vhodný obal"],
      options: [["Váza", "vhodný obal"], ["Pohár", "včas"], ["Mapa", "včas", "vhodný obal"], ["Plagát", "vhodný obal"]],
      hint: "Zisti, pre ktoré predmety platí pravidlo o škatuli.", proof: "Mapa dorazí včas a povinná pevná škatuľa sa týka iba skla."
    }, {
      text: "Klub si vyberá chodník do 5 km vrátane. Ak chodník vedie lesom, musí mať aj značenie. Zelený má 4 km, vedie lesom a nemá značky. Modrý má 6 km a značky má. Žltý má 5 km a vedie po lúke. Červený má 7 km a vedie po lúke.",
      question: "Ktorý chodník môže klub vybrať?", need: ["dĺžka", "podmienka značenia"],
      options: [["Zelený", "dĺžka"], ["Modrý", "podmienka značenia"], ["Žltý", "dĺžka", "podmienka značenia"], ["Červený", "podmienka značenia"]],
      hint: "Sleduj, kedy značenie musí byť na chodníku.", proof: "Žltý chodník má presne 5 km a vedie po lúke."
    }, {
      text: "V súťaži uznajú iba vlastnú fotografiu, ktorú ešte nikde nezverejnili. Maja pošle vlastný záber zverejnený v časopise. Teo má nezverejnenú fotografiu od brata. Zoja zhotovila záber sama a zatiaľ ho nikde nezverejnila. Oto posiela snímku z novín.",
      question: "Komu môžu fotografiu uznať?", need: ["vlastná", "nezverejnená"],
      options: [["Maji", "vlastná"], ["Teovi", "nezverejnená"], ["Zoji", "vlastná", "nezverejnená"], ["Otovi"]],
      hint: "Pre každého súťažiaceho over obe pravidlá.", proof: "Zoja je autorkou svojho záberu a záber zatiaľ nezverejnila."
    }
  ];

  globalThis.BystroContent = { types, relations, analogies, readings };
})();
