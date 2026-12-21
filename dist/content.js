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
    home: {
      cue: "Kde živočích býva?",
      proof: "Pri každom živočíchovi je uvedené jeho typické obydlie.",
      edges: [["vták", "hniezdo"], ["včela", "úľ"], ["líška", "brloh"]]
    },
    tool: {
      cue: "Ktorá pomôcka slúži pri tejto činnosti?",
      proof: "Druhé slovo označuje nástroj, ktorým vykonávame danú činnosť.",
      edges: [["písať", "pero"], ["strihať", "nožnice"], ["zametať", "metla"]]
    },
    part: {
      cue: "Ku ktorému celku patrí táto časť?",
      proof: "Naľavo je súčasť, napravo celok, do ktorého patrí.",
      edges: [["strana", "kniha"], ["vagón", "vlak"], ["kláves", "klavír"], ["kapitola", "román"], ["dejstvo", "divadelná hra"]]
    },
    material: {
      cue: "Z akej suroviny výrobok vzniká?",
      proof: "Druhé slovo označuje surovinu, z ktorej sa vyrába daný výrobok.",
      edges: [["chlieb", "múka"], ["syr", "mlieko"], ["zošit", "papier"]]
    },
    measure: {
      cue: "Ktorú veličinu prístroj meria?",
      proof: "Po prístroji nasleduje meraná veličina. Jednotka by vyjadrovala, v čom výsledok uvádzame.",
      edges: [["teplomer", "teplota"], ["stopky", "čas"], ["silomer", "sila"]]
    },
    maker: {
      cue: "Kto vytvoril dané dielo?",
      proof: "Ku každému dielu patrí jeho autor. Pri hudbe rozhoduje, kto ju zložil, pri texte, kto ho napísal.",
      edges: [["román", "spisovateľ"], ["symfónia", "skladateľ"], ["socha", "sochár"], ["text divadelnej hry", "dramatik"]]
    },
    convert: {
      cue: "V akom vzťahu je dej k opačnému deju?",
      proof: "Pri mrznutí a topení sa látka mení medzi kvapalným a tuhým skupenstvom. Vyparovanie mení kvapalinu na plyn, kondenzácia mení plyn späť na kvapalinu.",
      edges: [["mrznutie", "topenie"], ["vyparovanie", "kondenzácia"], ["rozťahovanie", "zmršťovanie"]]
    },
    unit: {
      cue: "Aká jednotka patrí k veličine?",
      proof: "Ku každej veličine je priradená jednotka, v ktorej možno vyjadriť jej nameranú hodnotu.",
      edges: [["dĺžka", "meter"], ["tlak", "pascal"], ["výkon", "watt"]]
    },
    science: {
      cue: "Čím sa zaoberá daný odbor? Entomológ skúma napríklad vážky a motýle.",
      proof: "Ornitológia skúma vtáky. Entomológia sa zaoberá hmyzom vrátane vážok a motýľov.",
      edges: [["ornitológia", "vtáky"], ["botanika", "rastliny"], ["entomológia", "hmyz"]]
    },
    opposite: {
      cue: "Kto má presne opačný postoj?",
      proof: "Optimista a pesimista vidia vyhliadky opačne. Zástanca myšlienku podporuje a odporca sa proti nej stavia.",
      edges: [["zástanca", "odporca"], ["optimista", "pesimista"]]
    },
    synonym: {
      cue: "Ktorým slovom môžeš prvé slovo nahradiť? Skús vetu „Náš tím hráva vonku len sporadicky.“",
      proof: "Reagovať promptne znamená reagovať pohotovo. Čo sa deje sporadicky, stáva sa len občas.",
      edges: [["promptne", "pohotovo"], ["sporadicky", "občas"]]
    },
    thousand: {
      cue: "Koľko jednotiek na druhom mieste sa zmestí do jednej na prvom?",
      proof: "Jeden kilogram má 1 000 gramov a jeden meter má 1 000 milimetrov. Centimetrov by bolo iba 100.",
      edges: [["kilogram", "gram"], ["meter", "milimeter"]]
    },
    amendment: {
      cue: "Ktorý ďalší dokument upravuje už platný text?",
      proof: "Dodatok mení alebo dopĺňa zmluvu. Rovnakú úlohu pri zákone má novela.",
      edges: [["zmluva", "dodatok"], ["zákon", "novela"]]
    },
    meaning: {
      cue: "Čo presne znamená prídavné meno? Aj platená činnosť môže byť dobrovoľná.",
      proof: "Anonymný text neuvádza meno autora. Dobrovoľne sa človek rozhoduje sám. Môže si tak zvoliť aj platenú prácu.",
      edges: [["anonymný", "bez uvedenia mena"], ["dobrovoľný", "bez donútenia"]]
    },
    grammar: {
      cue: "Ako sa volá ohýbanie daného slovného druhu?",
      proof: "Slovesá časujeme podľa osoby, čísla a času. Podstatné mená skloňujeme podľa pádu a čísla.",
      edges: [["sloveso", "časovanie"], ["podstatné meno", "skloňovanie"]]
    },
    boundary: {
      cue: "Ide o celé počty. Porovnaj najväčší alebo najmenší možný počet v každej dvojici.",
      proof: "Menej než šesť ľudí je najviac päť. Viac než sedem ľudí znamená osem alebo viac, presne ako pri slove „aspoň“.",
      edges: [["najviac päť ľudí", "menej než šesť ľudí"], ["aspoň osem ľudí", "viac než sedem ľudí"]]
    },
    chronology: {
      cue: "Čo určuje poradie? Predstav si, ako sú podriadení a vedúci zoradení vo firme.",
      proof: "Chronológia zoraďuje udalosti podľa času. Hierarchia určuje, kto je komu nadriadený.",
      edges: [["chronológia", "časová postupnosť"], ["hierarchia", "vzťahy nadradenosti a podradenosti"]]
    },
    scale: {
      cue: "Vypočítaj skutočnú vzdialenosť v centimetroch a potom ju premeň na metre.",
      proof: "Jeden centimeter na druhej mape predstavuje v skutočnosti 5 000 cm. Po vydelení stovkou dostaneme 50 m.",
      edges: [["1 cm pri mierke 1 ∶ 200", "2 m"], ["1 cm pri mierke 1 ∶ 5 000", "50 m"]]
    },
    negation: {
      cue: "Hľadaj presné popretie výroku. Musí pokryť všetky prípady, v ktorých prvý výrok neplatí.",
      proof: "Výrok „nikto neodišiel“ prestáva platiť hneď, ako odíde prvý človek. Môže ich odísť aj viac. Všetky tieto prípady zahŕňa spojenie „aspoň jeden“.",
      edges: [["všetci prišli", "aspoň jeden neprišiel"], ["nikto neodišiel", "aspoň jeden odišiel"]]
    }
  };
  const analogies = [
    // Level 1. Everyday links with alternatives from the same topic.
    ["home", 0, 1, ["med", "roj", "kvet"]], ["tool", 0, 1, ["papier", "účes", "látka"]],
    ["part", 0, 1, ["rušeň", "výhybka", "koľajnica"]], ["home", 1, 2, ["srsť", "stopa", "myš"]],
    ["measure", 0, 1, ["rýchlosť", "sekunda", "vzdialenosť"]], ["material", 0, 1, ["strúhadlo", "syráreň", "mliekar"]],
    ["maker", 0, 1, ["dirigent", "poslucháč", "huslista"]], ["part", 1, 2, ["nota", "struna", "pedál"]],
    // Level 2. Differentiate the precise relationship from a plausible association.
    ["maker", 1, 3, ["režisér", "herec", "divadelný kritik"]], ["opposite", 1, 0, ["prívrženec", "obhajca", "pozorovateľ"]],
    ["part", 3, 4, ["výstup", "javisko", "prestávka"]], ["unit", 0, 1, ["newton", "barometer", "watt"]],
    ["synonym", 0, 1, ["pravidelne", "sústavne", "zámerne"]], ["convert", 0, 1, ["sublimácia", "var", "mrznutie"]],
    ["thousand", 0, 1, ["kilometer", "centimeter", "decimeter"]], ["science", 0, 2, ["huby", "plazy", "ryby"]],
    // Level 3. Preserve exact meaning, direction or a quantitative relationship.
    ["amendment", 0, 1, ["paragraf", "rozsudok", "preambula"]], ["boundary", 0, 1, ["viac než osem ľudí", "najviac osem ľudí", "presne osem ľudí"]],
    ["meaning", 0, 1, ["bez nároku na odmenu", "bez prípravy", "bez pomoci"]], ["grammar", 0, 1, ["stupňovanie", "časovanie", "odvodzovanie"]],
    ["negation", 0, 1, ["všetci odišli", "práve jeden odišiel", "aspoň jeden zostal"]], ["unit", 1, 2, ["joule", "ampér", "newton"]],
    ["chronology", 0, 1, ["časové rozostupy", "abecedné poradie", "zemepisná poloha"]], ["scale", 0, 1, ["5 m", "500 m", "5 000 m"]]
  ];

  // The conditions belong to the question. The attributes of each option come from the passage.
  const readings = [
    // Level 1. Find the decisive detail or distinguish a plan from what happened.
    {
      text: "V stredu šachisti zvyčajne trénujú v knižnici. Tento týždeň tam menia okná. Vedúca požiadala o triedu aj o jedáleň. Správca jej na stredu potvrdil iba druhú z týchto miestností. Tam sa teda zíde krúžok.",
      question: "Kde bude tento týždeň šachový tréning?", need: ["tento týždeň"],
      options: [["V knižnici", "zvyčajne"], ["V jedálni", "tento týždeň"], ["V triede"], ["V telocvični"]],
      hint: "Všimni si rozdiel medzi žiadosťou a potvrdením.", proof: "Vedúca žiadala najprv o triedu a potom o jedáleň. Správca potvrdil druhú možnosť, teda jedáleň."
    }, {
      text: "Ema si na výlet zbalila jablko a rožok. Jedno z týchto dvoch jedál zjedla celé vo vlaku. Na rozhľadni sa podelila o svoj dosiaľ nedotknutý rožok s Miou, ktorá jej na oplátku dala hrušku a sušienku.",
      question: "Čo zjedla Ema už vo vlaku?", need: ["vo vlaku"],
      options: [["Jablko", "vo vlaku"], ["Rožok", "na rozhľadni"], ["Sušienku"], ["Hrušku"]],
      hint: "Ktoré jedlo mala Ema celé aj po ceste vlakom?", proof: "Rožok mala na rozhľadni ešte celý. Z dvojice jedál teda vo vlaku zjedla jablko."
    }, {
      text: "Na nástenke stálo, že zbierka kníh potrvá do utorka. V pondelok triedna oznámila predĺženie do štvrtka. Knihy odvezú v piatok.",
      question: "Ktorý deň je posledný na odovzdanie kníh?", need: ["nový koniec"],
      options: [["Pondelok", "oznam"], ["Utorok", "pôvodný koniec"], ["Štvrtok", "nový koniec"], ["Piatok", "odvoz"]],
      hint: "Nájdi oznámenie, ktoré zmenilo termín.", proof: "Triedna predĺžila zbierku do štvrtka."
    }, {
      text: "Marek chcel nahrať spev vtákov. Dážď ustal ešte pred jeho príchodom k rybníku. Keď vtáky začali spievať, zapol nabitý rekordér. Prístroj však nedokázal uložiť zvuk bez pamäťovej karty. Tá zostala na stole doma.",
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
      text: "Škola organizuje tento týždeň dve čítania. V pondelok vítajú všetkých žiakov, vo štvrtok iba tých, čo poslali vlastnú poviedku. Na školu chodia aj bratia Adam a Hugo. Poviedku z nich poslal iba Adam.",
      question: "V ktorý deň môžu na čítanie prísť obaja bratia?", need: ["Adam", "Hugo"],
      options: [["V pondelok", "Adam", "Hugo"], ["Vo štvrtok", "Adam"], ["V piatok"], ["V utorok"]],
      hint: "Skontroluj pravidlá účasti pre každého brata.", proof: "Pondelkové čítanie je otvorené všetkým žiakom."
    }, {
      text: "Pozorovatelia rátali vtáky len ráno. V sobotu ich zapísali viac ako v piatok. Počet vtákov, ktoré prileteli popoludní, nikto nesledoval.",
      question: "Ktoré porovnanie údaje naozaj podporujú?", need: ["zmerané"],
      options: [["V sobotu ráno zapísali viac vtákov", "zmerané"], ["V sobotu prišlo za celý deň viac vtákov"], ["Popoludní neprišli vtáky"], ["V piatok bolo horšie počasie"]],
      hint: "V ktorej časti dňa sa zbierali údaje?", proof: "Záznamy porovnávajú iba ranné pozorovania."
    },
    // Level 2. Combine details, interpret a qualifier or compare accounts.
    {
      text: "Nela príde na zastávku pri škole o 15.40. S kamarátkou sa dohodli, že sa pri kine stretnú aspoň desať minút pred začiatkom filmu o 16.20. Od výstupnej zastávky trvá Nele cesta ku kinu osem minút. Pri každom spoji je uvedený čas odchodu od školy a príchodu na výstupnú zastávku.",
      question: "Ktorým spojom stihne Nela stretnutie podľa dohody?",
      need: ["odchod od školy", "príchod ku kinu"],
      options: [["15.38 – 15.56", "príchod ku kinu"], ["15.42 – 16.02", "odchod od školy", "príchod ku kinu"], ["15.45 – 16.05", "odchod od školy"], ["15.51 – 16.10", "odchod od školy"]],
      hint: "Čas príchodu autobusu a čas stretnutia sú dva rôzne údaje.", proof: "Pri kine musí byť najneskôr o 16.10. Z autobusu teda musí vystúpiť do 16.02. Skorší spoj odišiel skôr, ako Nela prišla na zastávku."
    }, {
      text: "Do finále ide tím s aspoň dvoma bodmi od poroty aj s hlasom publika. Javor získal tri body bez hlasu publika. Lipa má dva body a hlas publika. Buk má jeden bod a hlas publika. Dub má jeden bod bez hlasu publika.",
      question: "Ktorý tím splnil obe podmienky?", need: ["body", "hlas"],
      options: [["Javor", "body"], ["Lipa", "body", "hlas"], ["Buk", "hlas"], ["Dub"]],
      hint: "Najprv vyraď tímy podľa jednej podmienky.", proof: "Lipa získala dva body od poroty aj hlas publika."
    }, {
      text: "Pri skúške divadelnej hry sa Tamara spýtala režiséra, či má svoju poslednú vetu povedať hlasnejšie. „Aj diváci vzadu počujú každé tvoje slovo,“ odpovedal jej. „Len čo však skončíš, hneď začne hrať hudba. Dopraj divákom chvíľu, aby si tvoje slová premysleli.“",
      question: "Ktorá úprava najlepšie vystihuje režisérovu radu?", need: ["prestávka po vete"],
      options: [["Po poslednej vete chvíľu počkať s hudbou.", "prestávka po vete"], ["Pred poslednou vetou na chvíľu stíšiť hudbu."], ["Poslednú vetu nahlas zopakovať."], ["Medzi slovami poslednej vety robiť dlhšie prestávky."]],
      hint: "Všimni si, v ktorom okamihu majú diváci získať čas na premýšľanie.", proof: "Diváci Tamare rozumejú. Režisérovi prekáža, že sa hudba začne hneď po vete, takže chce krátke ticho práve tam."
    }, {
      text: "Každá zásielka musí doraziť do piatka vrátane. Sklenené predmety navyše vyžadujú pevnú škatuľu. Váza v pevnej škatuli príde v sobotu. Sklenený pohár vo vrecku príde vo štvrtok. Papierová mapa v obálke príde v piatok. Plagát v tube príde v nedeľu.",
      question: "Ktorá zásielka spĺňa všetky pravidlá?", need: ["včas", "vhodný obal"],
      options: [["Váza", "vhodný obal"], ["Pohár", "včas"], ["Mapa", "včas", "vhodný obal"], ["Plagát", "vhodný obal"]],
      hint: "Zisti, pre ktoré predmety platí pravidlo o škatuli.", proof: "Mapa dorazí včas a povinná pevná škatuľa sa týka iba skla."
    }, {
      text: "„Tento mesiac si žiaci požičali o 30 kníh viac ako minulý mesiac,“ oznámil školský časopis. Knihovníčka vysvetlila, že do súčtu započítava každú výpožičku zvlášť. Ak si niekto požičia štyri knihy, v štatistike pribudnú štyri záznamy.",
      question: "Ktorý titulok je podložený touto štatistikou?", need: ["výpožičky"],
      options: [["Školská knižnica má o 30 čitateľov viac."], ["Žiaci tento mesiac dočítali o 30 kníh viac."], ["V knižnici pribudlo 30 nových titulov."], ["Počet výpožičiek stúpol o 30.", "výpožičky"]],
      hint: "Čo presne znamená jeden záznam?", proof: "Záznam pribúda za každú požičanú knihu. Zo zmeny počtu výpožičiek nezistíme počet čitateľov, dočítaných kníh ani nových titulov."
    }, {
      text: "Klub si vyberá chodník do 5 km vrátane. Ak chodník vedie lesom, musí mať aj značenie. Zelený má 4 km, vedie lesom a nemá značky. Modrý má 6 km a značky má. Žltý má 5 km a vedie po lúke. Červený má 7 km a vedie po lúke.",
      question: "Ktorý chodník môže klub vybrať?", need: ["dĺžka", "podmienka značenia"],
      options: [["Zelený", "dĺžka"], ["Modrý", "podmienka značenia"], ["Žltý", "dĺžka", "podmienka značenia"], ["Červený", "podmienka značenia"]],
      hint: "Sleduj, kedy značenie musí byť na chodníku.", proof: "Žltý chodník má presne 5 km a vedie po lúke."
    }, {
      text: "„Zajtrajší tréning presúvam o dva dni neskôr. Čas začiatku sa nemení,“ napísala trénerka v pondelok ráno. „Zmenený deň platí, začneme však o pol hodiny skôr,“ dodala v stredu. Pôvodný plán uvádzal začiatok o 16.15.",
      question: "Kedy sa má tím zísť podľa posledných správ?", need: ["presunutý deň", "skorší začiatok"],
      options: [["V stredu o 15.45", "skorší začiatok"], ["Vo štvrtok o 16.15", "presunutý deň"], ["Vo štvrtok o 15.45", "presunutý deň", "skorší začiatok"], ["V utorok o 16.15"]],
      hint: "Ktorý deň označovalo slovo „zajtrajší“ v prvej správe?", proof: "V pondelok bol zajtrajším dňom utorok. O dva dni po utorku je štvrtok. Pol hodiny pred 16.15 je 15.45."
    }, {
      text: "V súťaži uznajú iba fotografiu, ktorú zhotovil sám súťažiaci a ktorá ešte nikde nebola zverejnená. Maja pošle vlastný záber zverejnený v časopise. Teo má nezverejnenú fotografiu od brata. Zoja zhotovila záber sama a zatiaľ ho nikde nezverejnila. Oto posiela cudziu snímku z novín.",
      question: "Komu môžu fotografiu uznať?", need: ["vlastná", "nezverejnená"],
      options: [["Maji", "vlastná"], ["Teovi", "nezverejnená"], ["Zoji", "vlastná", "nezverejnená"], ["Otovi"]],
      hint: "Pre každého súťažiaceho over obe pravidlá.", proof: "Zoja je autorkou svojho záberu a záber zatiaľ nezverejnila."
    },
    // Level 3. Apply exceptions, test inferences or reconcile two sources.
    {
      text: "Na nočné pozorovanie hviezd môžu žiaci od 14 rokov prísť sami, mladší iba s dospelým sprievodom. Každý musí odovzdať prihlášku do stredy vrátane a pred vstupom doložiť aj súhlas rodiča. Nina má 14 rokov a oba doklady odovzdala vo štvrtok. Trinásťročný Filip ich odovzdal v utorok a príde s otcom. Jeho rovesníčka Lea ich priniesla v stredu a príde sama. Pätnásťročný Boris v pondelok odovzdal iba prihlášku a súhlas nedodal.",
      question: "Kto splnil všetky podmienky účasti?", need: ["vek alebo sprievod", "súhlas", "prihláška načas"],
      options: [["Nina", "vek alebo sprievod", "súhlas"], ["Filip", "vek alebo sprievod", "súhlas", "prihláška načas"], ["Lea", "súhlas", "prihláška načas"], ["Boris", "vek alebo sprievod", "prihláška načas"]],
      hint: "Jedna výnimka sa týka veku. Zisti, ktoré povinnosti platia aj pri tejto výnimke.", proof: "Filip môže ako mladší prísť s otcom. Oba doklady odovzdal včas. Nina zmeškala termín, Lea nemá sprievod a Borisovi chýba súhlas."
    }, {
      text: "Na jeseň sa ankety o novom ihrisku zúčastnilo 20 žiakov. Za lezeckú stenu hlasovalo osem z nich. Na jar vyplnilo rovnakú anketu 30 žiakov a za stenu ich hlasovalo dvanásť. Z každého obdobia poznáme iba tieto súčty.",
      question: "Ako sa od jesene do jari zmenila podpora steny medzi účastníkmi ankety?", need: ["počet hlasov", "podiel hlasov"],
      options: [["Počet aj podiel stúpli.", "počet hlasov"], ["Počet sa nezmenil, podiel klesol."], ["Počet stúpol, podiel sa nezmenil.", "počet hlasov", "podiel hlasov"], ["Počet aj podiel sa nezmenili.", "podiel hlasov"]],
      hint: "Predstav si výsledky každej ankety ako zlomok. Ktoré číslo bude v menovateli?", proof: "Hlasov pribudlo o štyri. Zlomky 8/20 aj 12/30 sa však skrátia na 2/5. V oboch anketách teda stenu podporilo 40 % účastníkov."
    }, {
      text: "Školské noviny uverejnia iba články s písomným súhlasom autora. Ani súhlas však uverejnenie nezaručuje. Redakcia už výber uzavrela. Katkin článok vyšiel, Alexov nevyšiel. Ben súhlas udelil a Lea ho odmietla. Každý zo štvorice poslal jeden článok.",
      question: "V ktorej možnosti musia platiť oba závery?", need: ["záver o súhlase", "záver o vydaní"],
      options: [["Katka dala súhlas. Benov článok vyšiel.", "záver o súhlase"], ["Alex nedal súhlas. Lein článok nevyšiel.", "záver o vydaní"], ["Alex nedal súhlas. Benov článok vyšiel."], ["Katka dala súhlas. Lein článok nevyšiel.", "záver o súhlase", "záver o vydaní"]],
      hint: "Predstav si, že dvaja autori súhlasili, no zostalo miesto iba pre jeden článok.", proof: "Katkin článok vyšiel, takže musela dať súhlas. Bez Leinho súhlasu jej článok vyjsť nemohol. Alex mohol súhlasiť aj bez uverejnenia a Benov súhlas nestačí na istotu."
    }, {
      text: "Kronikár dostal dve správy o výlete. „Hneď po obede sme si pozreli hrad. Keď sme odtiaľ zišli k rieke, začalo pršať,“ napísala Maja. „Na hrad sme vyšli po obede. Dážď nás zastihol už na nádvorí. Potom sme zišli k rieke,“ spomína Filip.",
      question: "Ktorú vetu možno zaradiť do kroniky tak, aby ju potvrdzovali obe správy?", need: ["prvá správa", "druhá správa"],
      options: [["Po obede sme navštívili hrad a potom sme zišli k rieke.", "prvá správa", "druhá správa"], ["Pršať začalo až pri rieke.", "prvá správa"], ["Na hrade nás zastihol dážď.", "druhá správa"], ["Od rieky sme po obede vyšli na hrad."]],
      hint: "Porovnaj zvlášť poradie zastávok a miesto, kde začalo pršať.", proof: "V oboch správach nasleduje po obede hrad a potom rieka. Správy sa rozchádzajú v tom, kde výpravu zastihol dážď."
    }, {
      text: "Škola hľadá dielňu pre všetkých 18 členov krúžku. Na prenájom má najviac 90 eur vrátane príplatkov. V ateliéri s kapacitou 20 osôb pýtajú 4 eurá za osobu a spolu 20 eur za materiál. Štúdio pre 16 osôb stojí spolu 75 eur. V klube s 18 miestami je cena 5 eur na osobu vrátane materiálu. V hale pre 30 osôb stojí prenájom 80 eur a materiál ďalšie euro na osobu.",
      question: "Kde sa zmestí celý krúžok a zároveň dodrží rozpočet?", need: ["kapacita", "celková cena"],
      options: [["V ateliéri", "kapacita"], ["V štúdiu", "celková cena"], ["V klube", "kapacita", "celková cena"], ["V hale", "kapacita"]],
      hint: "Čo sa účtuje celej skupine raz a čo treba započítať za každého účastníka?", proof: "Klub má presne 18 miest a stojí 18 × 5 = 90 eur. Ateliér stojí 92 eur a hala 98 eur. Štúdio má o dve miesta menej, než treba."
    }, {
      text: "Žiacka rada predložila riaditeľke návrh, aby sa veľká prestávka predĺžila o desať minút. Podľa zápisnice riaditeľka nevylúčila, že prestávka bude dlhšia. K návrhu sa vyjadrí až po tom, čo dopravca oznámi nový cestovný poriadok. Dovtedy platí doterajší rozvrh.",
      question: "Ktorá správa do školského rozhlasu najpresnejšie zachová význam zápisnice?", need: ["odklad rozhodnutia"],
      options: [["Po zverejnení cestovného poriadku bude prestávka dlhšia."], ["Prestávka sa zatiaľ nemení, o predĺžení sa ešte rozhodne.", "odklad rozhodnutia"], ["Riaditeľka súhlasí s predĺžením, otvorená zostáva len jeho dĺžka."], ["Návrh zamietli, lebo dopravca ešte nezverejnil zmeny."]],
      hint: "Ak niekto možnosť nevylúči, čo už sľúbil a čo ešte môže odmietnuť?", proof: "Riaditeľka ponechala predĺženie otvorené. Až po správe od dopravcu sa k nemu vyjadrí. Zatiaľ sa pokračuje podľa starého rozvrhu."
    }, {
      text: "Do súťaže prijímajú nezverejnené poviedky od 500 do 800 slov vrátane. Čítanie na uzavretom stretnutí triedy sa za zverejnenie nepovažuje. Porota vynecháva z počtu slov názov, počítadlo ho však zahŕňa. Kláre ukázalo 503 slov a Tomášovi 804. Obaja majú štvorslovný názov. Eva má 710 slov s dvojslovným názvom a Pavol 805 s trojslovným. Tomáš čítal text iba na uzavretom stretnutí triedy. Eva svoju poviedku uverejnila na verejnom blogu. Klára a Pavol texty nikomu neukázali.",
      question: "Čiu poviedku smie porota zaradiť?", need: ["rozsah bez názvu", "pravidlo o zverejnení"],
      options: [["Klárinu", "pravidlo o zverejnení"], ["Tomášovu", "rozsah bez názvu", "pravidlo o zverejnení"], ["Evinu", "rozsah bez názvu"], ["Pavlovu", "pravidlo o zverejnení"]],
      hint: "Skontroluj, či počítadlo a porota rátajú tie isté slová.", proof: "Tomášovi zostáva presne 800 slov. Čítanie pred triedou je prípustné. Klára má bez názvu 499 slov a Pavol 802. Eva už text zverejnila."
    }, {
      text: "Na pozemku pri škole zasiali dve rovnaké skupiny semien. Prvú zalievali denne a nechali ju na slnku. Druhú zalievali každý tretí deň a nechali ju v tieni. Po týždni vyklíčilo v prvej skupine viac semien. Hana tvrdí, že rozdiel spôsobilo výlučne častejšie zalievanie.",
      question: "Ktorá úprava pokusu by najlepšie pomohla overiť vplyv samotnej frekvencie zalievania?", need: ["rovnaké svetlo", "rôzna frekvencia", "rovnaké množstvo vody"],
      options: [["Rovnaké svetlo, rovnaká frekvencia, rôzny celkový objem vody.", "rovnaké svetlo"], ["Rôzne svetlo, rôzna frekvencia, rovnaký celkový objem vody.", "rôzna frekvencia", "rovnaké množstvo vody"], ["Rovnaké svetlo, rôzna frekvencia, rôzny celkový objem vody.", "rovnaké svetlo", "rôzna frekvencia"], ["Rovnaké svetlo, rôzna frekvencia, rovnaký celkový objem vody.", "rovnaké svetlo", "rôzna frekvencia", "rovnaké množstvo vody"]],
      hint: "Čo okrem toho, ako často sa zalieva, môže ovplyvniť výsledok?", proof: "Ak sa zmení iba frekvencia, obe skupiny musia dostať za celý čas rovnaký objem vody a mať rovnaké svetlo. V pôvodnom pokuse sa líšilo aj osvetlenie."
    }
  ];

  globalThis.BystroContent = { types, relations, analogies, readings };
})();
