// Existing case files refer to the first edition's questions and answers by index.
globalThis.BystroOriginalCases = [
  {
    title: "Záhada školského pohára",
    intro: "O dvadsať minút sa začína školský turnaj. Vo vitríne po pohári zostal iba kruh v prachu. Na skle visí žltý lístok.",
    ending: "Pod vrstvou novín sa v debne A zaleskne pohár. Na ušku má stužku s nápisom „Prvá disciplína turnaja – pátranie“. Z telocvične sa ozve potlesk. Prvú disciplínu máte za sebou!",
    steps: [
      {
        story: "Na lístku stojí „Pohár sme dočasne premiestnili. Pozri si poslednú zo štyroch dnešných fotiek vitríny.“",
        question: "Čo prezrádza slovo „dočasne“?",
        options: [
          ["Pohár má byť inde len určitý čas.", "Dočasne znamená na obmedzený čas. Presnú dĺžku ešte nepoznáme."],
          ["Pohár odniesli iba pred chvíľou.", "Ako by si rozlíšila, kedy sa presun začal a ako dlho má trvať?"],
          ["Pohár sa vráti presne o dvadsať minút.", "Dvadsať minút zostáva do turnaja. Uvádza lístok aj čas návratu pohára?"]
        ],
        hints: ["Predstav si dočasnú zastávku počas opravy cesty.", "Oprava raz skončí. Čo to znamená pre zastávku?"],
        evidence: "Pohár má byť mimo vitríny len určitý čas."
      },
      {
        story: "Fotoaparát robil zábery v rovnakých časových odstupoch. Prvé tri vznikli o 9.05, 9.12 a 9.19. V albume sú fotky z celej školy zoradené podľa času.",
        question: "Pod ktorým časom nájdeš štvrtý záber vitríny?",
        options: [
          ["9.26", "Medzi zábermi uplynulo vždy sedem minút. K 9.19 pripočítame ďalších sedem minút."],
          ["9.24", "Od posledného záberu by uplynulo päť minút. Porovnaj to s prvými dvoma zábermi."],
          ["9.33", "Skontroluj počet krokov od tretej fotky po štvrtú. Koľko ich potrebuješ?"]
        ],
        hints: ["Sleduj iba minúty.", "Odpočítaj 5 od 12 a potom 12 od 19. Porovnaj výsledky."],
        evidence: "Posledný záber vitríny vznikol o 9.26."
      },
      {
        story: "Na fotke o 9.26 stojí pri prázdnej vitríne Nina so zatvorenou červenou taškou. Za ňou vidno tri debny. Tomáš vyhlási „Je to jasné. Pohár je v Nininej taške!“",
        question: "Čo Tomášovi vysvetlíš o jeho závere?",
        options: [
          ["Je to možné, ale obsah tašky nevidíme.", "Fotka dokazuje, že Nina bola pri vitríne. O obsahu zatvorenej tašky môžeme zatiaľ len hádať."],
          ["Má pravdu, lebo Nina stojí pri vitríne.", "Mohla by Nina stáť na tom istom mieste aj s prázdnou taškou?"],
          ["Určite sa mýli, lebo taška je zatvorená.", "Zatvorená taška môže byť plná aj prázdna. Čo z toho fotka vylučuje?"]
        ],
        hints: ["Čo je na fotke priamo viditeľné?", "Predstav si, že v taške sú iba tenisky. Vyzerala by fotka inak?"],
        evidence: "Obsah tašky nepoznáme. V pozadí sú tri debny."
      },
      {
        story: "Nina ukáže na debny a podá ti druhú polovicu lístka. „Pohár je v jednej z debien. Pravdu hovorí práve jeden nápis.“ Na A je „Pohár je v B.“ Na B je „Pohár nie je v B.“ Na C je „Pohár nie je v A.“",
        question: "Ktorú debnu otvoríš?",
        options: [
          ["Debnu A", "Nápisy na A a B si odporujú, takže jeden z nich vždy hovorí pravdu. Nápis na C preto musí klamať. Pohár je v A."],
          ["Debnu B", "Ak je pohár v B, skontroluj nápisy na A aj C. Koľko pravdivých nápisov vychádza?"],
          ["Debnu C", "Ak je pohár v C, prečítaj si oba nápisy so slovom „nie“. Môžu platiť naraz?"]
        ],
        hints: ["Nápis môže hovoriť aj o inej debne.", "Porovnaj nápisy na A a B. Dá sa, aby oba klamali?"],
        evidence: "Jediný pravdivý nápis je na B. Pohár je v debne A."
      }
    ]
  },
  {
    title: "Hlas z budúcnosti",
    intro: "Je streda. Zo školského rozhlasu zaznie smiech a veta „Hlásime sa zo štvrtkového finále!“ Potom sa vysielanie preruší. Ako môže niekto vysielať zo zajtrajška?",
    ending: "Divadelníci pustia zvyšok nahrávky. „A víťazom je náš školník na lietajúcom bicykli!“ Do vysielania sa dostal iba začiatok pozvánky na štvrtkovú rozhlasovú komédiu.",
    steps: [
      {
        story: "Vedúca rádia vysvetlí, že krátku úvodnú melódiu, teda zvučku, nahrali včera. Jakub si zapíše „Aj hlásenie o finále nahrali v utorok.“",
        question: "Čo by si mal Jakub overiť, aby jeho záver platil?",
        options: [
          ["Či zvučku aj hlásenie nahrali v ten istý deň.", "Včera bol utorok, ale dátum poznáme iba pri zvučke. K nej mohli pripojiť staršie hlásenie."],
          ["Či hlásenie počula celá škola.", "Počet poslucháčov nám nepovie, kedy vznikol záznam hlasu."],
          ["Či zvučka zaznela pred hlásením.", "Poradie pri vysielaní poznáme. Určuje aj dátum nahrávania?"]
        ],
        hints: ["Rozlišuj deň nahrávania a deň vysielania.", "Na ktorú časť vysielania sa vzťahuje slovo „včera“?"],
        evidence: "V utorok nahrali zvučku. Dátum nahratia hlasu zatiaľ nepoznáme."
      },
      {
        story: "Zvukár ukryl číslo priečinka s hlásením do hádanky. „Doplň ďalšie číslo v rade 2, 5, 9, 14, ?. Každý ďalší skok je o jeden väčší ako predošlý.“",
        question: "Ktorý priečinok otvoríš?",
        options: [
          ["20", "Skoky sú 3, 4 a 5. Nasleduje skok o 6, takže k 14 pripočítame 6."],
          ["19", "O koľko sa líšia čísla 9 a 14? Porovnaj tento skok so svojím."],
          ["21", "Tvoj skok má veľkosť 7. O koľko by bol väčší ako skok z 9 na 14?"]
        ],
        hints: ["Napíš si medzi každé dve čísla veľkosť skoku.", "Najskôr predĺž rad skokov. Až potom pripočítaj nový skok k 14."],
        evidence: "Hlásenie patrí do priečinka číslo 20."
      },
      {
        story: "V priečinku 20 sú tri dokumenty. Pri nahrávke je odkaz „Kto bol v štúdiu, zistíš z harmonogramu nahrávania.“",
        question: "Ktorý dokument je harmonogram?",
        options: [
          ["Časový rozpis vstupov do štúdia", "Harmonogram určuje, kedy majú jednotlivé činnosti prebehnúť."],
          ["Doslovný prepis odvysielaných viet", "Prepis zachytáva, čo odznelo. Potrebuješ zistiť aj to, kto mal kedy obsadené štúdio."],
          ["Abecedný zoznam členov rádia", "Zoznam ukazuje, kto je členom rádia. Vieš z neho zistiť poradie nahrávania?"]
        ],
        hints: ["Predstav si, že si chceš rezervovať štúdio na voľnú hodinu.", "V ktorom dokumente by si našla, kedy sa jedna skupina strieda s ďalšou?"],
        evidence: "Harmonogram ukazuje poradie skupín v štúdiu."
      },
      {
        story: "Harmonogram potvrdzuje, že hlásenie o finále vzniklo počas druhého z troch pondelkových vstupov. Kapela, divadelníci aj športovci mali po jednom vstupe. Kapela nahrávala hneď pred divadelníkmi. Športovci neboli prví.",
        question: "Kto nahral hlásenie o finále?",
        options: [
          ["Divadelníci", "Kapela a divadelníci museli ísť po sebe v tomto poradí. Keby mali druhý a tretí vstup, športovci by boli prví. Divadelníci teda mali druhý vstup."],
          ["Kapela", "Ak bola kapela druhá, kto musel ísť hneď po nej? Ktorá skupina by potom zostala na začiatku?"],
          ["Športovci", "Ak boli športovci uprostred, zostali pre kapelu a divadelníkov dve susedné miesta?"]
        ],
        hints: ["Nakresli tri políčka a označ prostredné.", "Dvojica kapela a divadelníci môže obsadiť buď prvé dve, alebo posledné dve miesta. Kam sa zmestia športovci?"],
        evidence: "V pondelok nahrávala kapela, po nej divadelníci a napokon športovci."
      }
    ]
  },
  {
    title: "Tajomstvo modrého zošita",
    intro: "Zo starej lavice vypadne modrý zošit. Na obale je rok 1986 a pod ním odkaz „Pre ôsmakov o štyridsať rokov. Schovali sme vám kúsok budúcnosti.“",
    ending: "V atlase pri mape vášho mesta je plán vysnívanej školy. Nad kresbou mikrofónu stojí „Raz tu chceme mať vlastné rádio.“ Vtom v triede zapraská reproduktor a začne sa školské vysielanie. Ich budúcnosť je tvoja prítomnosť.",
    steps: [
      {
        story: "Na prvej strane stojí „Hľadaj v pôvodnom sídle školskej knižnice.“ Knižnica postupne sídlila v troch rôznych miestnostiach.",
        question: "V ktorej miestnosti sa má začať pátranie?",
        options: [
          ["Tam, kde knižnica sídlila pri svojom vzniku.", "Pôvodné sídlo je miesto, kde knižnica začínala."],
          ["Tam, kam sa knižnica presťahovala prvýkrát.", "Pred prvým sťahovaním už knižnica niekde bola. Ako by si označila práve to miesto?"],
          ["Tam, kde je knižnica dnes po druhom sťahovaní.", "Dnešné sídlo je súčasné. Aký význam má v odkaze slovo „pôvodné“?"]
        ],
        hints: ["V slove „pôvodné“ skús nájsť kratšie príbuzné slovo.", "Predstav si tri miesta na časovej osi. Ktoré bolo na začiatku?"],
        evidence: "Hľadáme úplne prvé sídlo knižnice."
      },
      {
        story: "Podľa kroniky mala prvá knižnica na okne slnečné hodiny. Všetky okná so slnečnými hodinami smerovali na juh. Erik tvrdí „Zborovňa mala južné okná. Určite teda mala aj slnečné hodiny.“",
        question: "Kde urobil Erik chybu?",
        options: [
          ["Obrátil pravidlo. Aj južné okno mohlo byť bez hodín.", "Pravidlo určuje smer okien s hodinami. Nehovorí, že na každom južnom okne boli hodiny."],
          ["Predpokladal, že hodiny museli byť na severe.", "Erik spomenul iba južné okná. Skontroluj, čo z ich smeru vyvodil."],
          ["Zabudol, že zborovňa nemohla mať južné okná.", "Zadanie výslovne hovorí, že zborovňa ich mala. Čo ešte o oknách potrebujeme vedieť?"]
        ],
        hints: ["Skús podobnú vetu. Všetky mačky sú zvieratá. Platí to aj naopak?", "Predstav si dve južné okná a hodiny len na jednom z nich. Porušuje to pravidlo z kroniky?"],
        evidence: "Južná strana nestačí. Potrebujeme nájsť priamo slnečné hodiny."
      },
      {
        story: "Na fotke prvej knižnice spoznáš dnešnú učebňu hudby aj jej slnečné hodiny. Číslo police ukrýva rad 2, 20, 5, 18, 8, 16, ?. Na nepárnych miestach je stály rozdiel. Na párnych tiež, ale iný.",
        question: "Ktoré číslo má hľadaná polica?",
        options: [
          ["11", "Otáznik je na siedmom mieste. Nepárne miesta tvoria rad 2, 5, 8, 11 so stálym rozdielom 3."],
          ["14", "Takto pokračuje rad 20, 18, 16 na párnych miestach. Na ktorom mieste je otáznik?"],
          ["19", "K číslu 16 si pridala 3. Patria 16 a otáznik do toho istého radu?"]
        ],
        hints: ["Očísluj si miesta od 1 po 7.", "Vypíš si iba čísla z prvého, tretieho a piateho miesta. Ako na ne nadväzuje siedme miesto?"],
        evidence: "V dnešnej učebni hudby hľadáme policu číslo 11."
      },
      {
        story: "Na polici 11 sú v jednom rade atlas, spevník, kronika a zbierka básní. Názvy zakrýva papier. Zošit prezrádza, že atlas je hneď naľavo od spevníka. Kronika stojí naľavo od atlasu a nie je na kraji. Odkaz je v tretej knihe zľava.",
        question: "V ktorej knihe nájdeš odkaz?",
        options: [
          ["V atlase", "Napravo od kroniky musia byť aspoň dve knihy. Keďže nie je na kraji, je druhá. Za ňou stoja atlas a spevník. Atlas je tretí."],
          ["V spevníku", "Ak by bol spevník tretí, atlas by bol druhý. Zostalo by naľavo od neho miesto pre kroniku mimo kraja?"],
          ["V kronike", "Ak by bola kronika tretia, koľko miest by zostalo napravo od nej pre atlas a spevník?"]
        ],
        hints: ["Nakresli štyri miesta a vyznač dve, kde môže stáť kronika mimo kraja.", "Napravo od kroniky sa musia vedľa seba zmestiť atlas aj spevník."],
        evidence: "Zľava stoja zbierka básní, kronika, atlas a spevník. Odkaz je v atlase."
      }
    ]
  }
];
