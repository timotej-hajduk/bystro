globalThis.BystroCases = [
  {
    title: "Záhada školského pohára",
    intro: "Je 9.40. O dvadsať minút sa začína školský turnaj. Vo vitríne po pohári zostal iba kruh v prachu. Na skle visí žltý lístok.",
    ending: "Pod vrstvou novín sa v debne A zaleskne pohár. Na ušku má stužku s nápisom „Prvá disciplína turnaja – pátranie“. Z telocvične sa ozve potlesk. Prvú disciplínu máte za sebou!",
    steps: [
      {
        story: "Na lístku stojí „Pohár sme dočasne premiestnili. Vrátime ho najskôr štvrť hodiny pred začiatkom turnaja a najneskôr päť minút pred ním.“",
        question: "Ktorý čas návratu pohára by bol v súlade s lístkom?",
        options: [
          ["9.48", "Turnaj je o 10.00. Štvrť hodiny pred ním je 9.45 a päť minút pred ním je 9.55. Čas 9.48 patrí do tohto intervalu."],
          ["9.44", "Spočítaj, koľko minút by ešte zostávalo do turnaja. Dovoľuje lístok vrátiť pohár tak skoro?"],
          ["9.56", "Koľko minút pred začiatkom turnaja musí byť pohár už určite na mieste?"]
        ],
        hints: ["Najprv zisti, o koľkej sa začne turnaj.", "Oba časové údaje na lístku odpočítaj od začiatku turnaja. Hľadaj čas medzi výsledkami."],
        evidence: "Podľa žltého lístka smú pohár vrátiť od 9.45 do 9.55 vrátane."
      },
      {
        story: "Fotoaparát snímal vitrínu v rovnakých časových odstupoch. Prvá fotka má čas 8.53, tretia 9.11. Na tretej je pohár ešte na mieste, na štvrtej už chýba. Hodiny fotoaparátu celý čas meškali šesť minút.",
        question: "O koľkej v skutočnosti vznikla štvrtá fotka?",
        options: [
          ["9.26", "Od prvej po tretiu fotku uplynulo 18 minút. Jeden odstup je 9 minút. Na štvrtej fotke je čas 9.20. V skutočnosti už bolo 9.26."],
          ["9.20", "Tento čas by ukazoval fotoaparát. Čo treba ešte urobiť s údajom z jeho hodín?"],
          ["9.14", "Ak hodiny meškajú, ukazujú skorší čas, než v skutočnosti je. Ktorým smerom ich treba posunúť?"]
        ],
        hints: ["Od prvej fotky po tretiu sú dva rovnaké časové odstupy.", "Najprv zisti čas na štvrtej fotke podľa fotoaparátu. Potom oprav meškanie jeho hodín."],
        evidence: "Po oprave času na fotkách vieme, že o 9.17 bol pohár vo vitríne a o 9.26 už chýbal."
      },
      {
        story: "Pohár z vitríny vybrala osoba, ktorá práve mala jediný kľúč. V knihe výpožičiek sú presné časy. Do 9.16 mal kľúč Samo, potom až do 9.27 Nina a po nej Lea. Tomáš porovnal zápisy s časmi priamo na fotkách a podozrieva aj Sama.",
        question: "Kto mal kľúč počas celého obdobia, keď mohol pohár zmiznúť?",
        options: [
          ["Nina", "Tomáš zabudol opraviť čas na fotkách. Od 9.17 do 9.26 mala kľúč iba Nina. Presnú minútu vybratia pohára nepoznáme."],
          ["Samo", "Kedy Samo odovzdal kľúč? Pozri v zápisníku, či bol pohár vo vitríne aj po tomto čase."],
          ["Lea", "Porovnaj čas, keď Lea dostala kľúč, so skutočným časom fotky prázdnej vitríny."]
        ],
        hints: ["Použi skutočné časy oboch fotiek zo zápisníka.", "Na časovej osi vyznač odovzdania kľúča. Medzi ktoré dve odovzdania sa zmestia obe fotky?"],
        evidence: "Pohár vybrala Nina. Kľúč mala od 9.16 do 9.27."
      },
      {
        story: "Nina ukáže na tri debny. Zľava stoja A, B a C. „Pohár je v jednej z nich. Pravdivý je práve jeden nápis.“ Na A je „Pohár je v B.“ Na B je „Podľa žltého lístka smieme pohár vrátiť o 9.45.“ Na C je „Pohár je v niektorej z debien napravo od A.“",
        question: "Ktorú debnu otvoríš?",
        options: [
          ["Debnu A", "Čas 9.45 je povolený, takže nápis na B hovorí pravdu. Nápis na C musí klamať. Tým vylúčime obe debny napravo od A."],
          ["Debnu B", "Ak je pohár v B, skontroluj nápisy na A a C. Môžu byť oba pravdivé?"],
          ["Debnu C", "Aj samotná debna C je napravo od A. Porovnaj jej nápis s tým, čo vieš o čase návratu."]
        ],
        hints: ["Jeden nápis vieš overiť bez otvárania debien. Pomôže ti zápisník.", "Skontroluj, či čas na debne B patrí do povoleného intervalu. Potom rozhodni, čo musí platiť o nápise na C."],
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
        story: "Vedúca rádia hovorí „Zvučku, teda úvodnú melódiu, sme nahrali včera. Hlas bol vtedy nahratý už aspoň 24 hodín. Obe nahrávky vznikli tento týždeň.“ Jakub si zapíše, že celé hlásenie vzniklo včera.",
        question: "Z ktorého dňa naozaj pochádza nahrávka hlasu?",
        options: [
          ["Z pondelka", "Včera bol utorok. Z tohto týždňa zostáva pred utorkom iba pondelok. Jakub si pomýlil nahrávanie hlasu s nahrávaním zvučky."],
          ["Z utorka", "V utorok vznikla zvučka. Mohli by dve nahrávky vzniknúť v ten istý deň s odstupom aspoň 24 hodín?"],
          ["Z nedele", "Odstup by bol dostatočný. Patrí však posledná nedeľa do týždňa, v ktorom je dnes streda?"]
        ],
        hints: ["Vyznač si dni od začiatku tohto týždňa po dnešok.", "Označ deň nahrávania zvučky. Ktorý skorší deň ešte patrí do toho istého týždňa?"],
        evidence: "Hlas nahrali v pondelok, zvučku v utorok a vysielanie sme počuli v stredu."
      },
      {
        story: "Zvukár ukryl číslo priečinka s hlásením do radu 2, 5, □, 14, □, 27. Každý štvorec zakrýva jedno celé číslo. Skoky medzi susednými číslami sa vždy zväčšia o rovnakú hodnotu. Číslo priečinka je väčšie zo zakrytých čísel.",
        question: "Ktorý priečinok otvoríš?",
        options: [
          ["20", "Prvý skok je 3. Z 5 na 14 sa dostaneme skokmi 4 a 5. Skoky teda rastú o 1. Po skoku o 6 sme na čísle 20 a po skoku o 7 na čísle 27."],
          ["19", "Skoky zo 14 na 19 a z 19 na 27 sú 5 a 8. Ak by všetky skoky rástli o toľko, ako by si sa dostala z 5 na 14?"],
          ["21", "Porovnaj skok zo 14 na 21 so skokom z 21 na 27. Sú skoky stále väčšie?"]
        ],
        hints: ["Od čísla 5 po číslo 14 treba urobiť dva skoky. Aký je ich súčet?", "Prvý skok je 3. Ďalšie dva sú väčšie a spolu dajú 9. Ktoré dve rôzne celé čísla to môžu byť?"],
        evidence: "V priečinku číslo 20 je nahrávka hlasu."
      },
      {
        story: "Na nahrávke chýba dátum, ale pri vete o finále svieti presný čas nahrávania 10.25. Podľa harmonogramu sa v pondelok začínalo o 10.00 a v utorok o 9.45. Každá zo štyroch skupín mala 12 minút. Medzi vstupmi boli trojminútové prestávky. Rozpis dodržali presne.",
        question: "Počas ktorého vstupu nahrali vetu o finále?",
        options: [
          ["Druhého", "Hlas nahrali v pondelok. Prvý vstup sa skončil o 10.12. Po prestávke trval druhý vstup od 10.15 do 10.27."],
          ["Tretieho", "Skontroluj deň nahrávania hlasu v zápisníku. Započítala si aj prestávky medzi vstupmi?"],
          ["Štvrtého", "Koľko času muselo od začiatku nahrávania uplynúť, aby sa vystriedali tri skupiny aj s prestávkami?"]
        ],
        hints: ["Harmonogram je časový rozpis. V zápisníku si najprv over, ktorý deň potrebuješ.", "Medzi začiatkami dvoch susedných vstupov uplynie 12 minút nahrávania a ešte jedna prestávka."],
        evidence: "Veta zaznela o 10.25 počas druhého pondelkového vstupu."
      },
      {
        story: "Z pondelkového rozpisu sa zotreli názvy skupín. Kapela, divadelníci, športovci a redaktori mali po jednom vstupe. Kapela nahrávala skôr ako divadelníci. Medzi kapelou a športovcami bol práve jeden vstup. Redaktori nahrávali až po kapele aj po športovcoch.",
        question: "Kto nahral hlásenie o finále?",
        options: [
          ["Divadelníci", "Kapela a športovci museli mať prvý a tretí vstup, aby sa za nich zmestili redaktori. Kapela nemohla byť tretia, lebo po nej museli ísť ešte aj divadelníci. Tí teda mali druhý vstup."],
          ["Kapela", "Ak by mala kapela druhý vstup, kde by boli športovci? Zostalo by po nich miesto pre redaktorov?"],
          ["Športovci", "Ak by mali športovci druhý vstup, kam by si zaradila kapelu, aby bol medzi nimi práve jeden vstup? Kto musí ísť ešte po kapele?"]
        ],
        hints: ["Nakresli štyri políčka a označ hľadaný vstup podľa zápisníka.", "Kapela a športovci môžu obsadiť miesta 1 a 3 alebo 2 a 4. Pri ktorej dvojici zostane miesto pre redaktorov až za oboma?"],
        evidence: "V pondelok nahrávali postupne kapela, divadelníci, športovci a redaktori. Hlas patrí divadelníkom."
      }
    ]
  },
  {
    title: "Tajomstvo modrého zošita",
    intro: "Zo starej lavice vypadne modrý zošit. Na obale je rok 1986 a pod ním odkaz „Pre ôsmakov o štyridsať rokov. Schovali sme vám kúsok budúcnosti.“",
    ending: "V atlase pri mape vášho mesta je plán vysnívanej školy. Nad kresbou mikrofónu stojí „Raz tu chceme mať vlastné rádio.“ Vtom v triede zapraská reproduktor a začne sa školské vysielanie. Ich budúcnosť je tvoja prítomnosť.",
    steps: [
      {
        story: "V zošite stojí „Z troch fotiek v archíve vyber tú, ktorá zachytáva knižnicu v jej pôvodnom sídle.“ Knižnica vznikla v roku 1975. V roku uvedenom na obale zošita sa sťahovala druhýkrát, presne šesť rokov po prvom sťahovaní. Všetky tri sídla boli v rôznych miestnostiach.",
        question: "Z ktorého roku môže byť hľadaná fotka?",
        options: [
          ["1979", "Prvé sťahovanie bolo v roku 1980, šesť rokov pred rokom 1986. V roku 1979 už knižnica fungovala a stále bola v prvom sídle."],
          ["1974", "V tom čase sa síce knižnica ešte nesťahovala, ale mohol ju už niekto odfotiť?"],
          ["1981", "Pôvodné sídlo je to úplne prvé. Odpočítaj od roku na obale šesť rokov. Je rok 1981 pred prvým sťahovaním alebo po ňom?"]
        ],
        hints: ["Na časovej osi vyznač vznik knižnice a druhé sťahovanie.", "Doplň rok prvého sťahovania. Fotka musela vzniknúť po založení knižnice, ale ešte pred prvým sťahovaním."],
        evidence: "Fotka pôvodnej knižnice má v archíve rok 1979."
      },
      {
        story: "Na fotke má knižnica na okne slnečné hodiny. V škole ich montovali iba na južné okná. Tie boli len na prvom poschodí. Hľadáš jednu z troch miestností. Dnešná učebňa hudby mala južné okná. Klubovňa je na prvom poschodí, zborovňa na druhom. Erik už uteká do učebne hudby.",
        question: "Čo sa už dá s istotou vyvodiť?",
        options: [
          ["Zborovňa je vylúčená. Ostatné dve miestnosti ešte prichádzajú do úvahy.", "Hodiny vyžadujú južné okno, a teda prvé poschodie. Aj klubovňa mohla mať južné okno. Samotné južné okno v učebni hudby hodiny nezaručuje."],
          ["Zostáva len učebňa hudby. Ako jediná mala určite južné okná.", "Je učebňa hudby jediná, o ktorej to vieš, alebo jediná, ktorá také okná mohla mať?"],
          ["Do úvahy prichádzajú všetky tri. Smer okien zborovne nepoznáme.", "Čo sa dá o oknách zborovne zistiť z poschodia, na ktorom bola?"]
        ],
        hints: ["Postupuj od slnečných hodín cez smer okna až po poschodie.", "Každé južné okno bolo na prvom poschodí. Muselo byť každé okno na prvom poschodí južné?"],
        evidence: "Knižnica bola na prvom poschodí. Treba ešte rozlíšiť učebňu hudby a klubovňu."
      },
      {
        story: "Podľa starého plánu mala klubovňa všetky okná na sever. V učebni hudby nájdeš šifru „3, 23, 5, 20, 7, 17, …“. Striedajú sa v nej dva rady, každý s vlastným stálym krokom. Posledná číslica roku na fotke z archívu určuje, na ktorom mieste v šifre je číslo police. Miesta počítaj od jednotky.",
        question: "Ktorú policu preskúmaš?",
        options: [
          ["11", "Rok 1979 určuje deviate miesto. Nepárne miesta postupne obsadia čísla 3, 5, 7, 9 a 11. Na deviatom je teda 11."],
          ["9", "Deviatka nasleduje hneď za zobrazenými číslami. Na koľkom mieste v celom rade sa tam ocitne?"],
          ["14", "Takto pokračuje rad 23, 20, 17. Ktoré miesta obsadzuje tento rad a ktoré miesto hľadáš?"]
        ],
        hints: ["V zápisníku nájdi rok na fotke. Jeho posledná číslica určuje miesto, nie hodnotu na ňom.", "Očísluj si políčka od jednotky. Do prvého, tretieho a piateho patria 3, 5 a 7. Pokračuj až po hľadané miesto."],
        evidence: "V dnešnej učebni hudby hľadáme policu číslo 11."
      },
      {
        story: "Na polici sú v jednom rade atlas, spevník, kronika, slovník a zbierka básní. Názvy zakrýva papier. Atlas je hneď naľavo od spevníka. Medzi kronikou a spevníkom je jedna kniha, medzi kronikou a slovníkom sú dve. Zbierka básní stojí hneď vedľa kroniky. Odkaz je v tretej knihe zľava.",
        question: "V ktorej knihe nájdeš odkaz?",
        options: [
          ["V atlase", "Ak by spevník stál naľavo od kroniky, atlas by zabral jediné možné miesto slovníka. Napravo od kroniky teda stoja atlas, spevník a slovník. Zbierke zostáva miesto naľavo od kroniky. Atlas je tretí."],
          ["V spevníku", "Ak je spevník tretí, kronika musí byť na jednom z krajov. Kam sa v každom z týchto dvoch prípadov zmestia ostatné knihy?"],
          ["V kronike", "Ak je kronika v strede, koľko kníh môže byť najviac medzi ňou a slovníkom?"]
        ],
        hints: ["Nakresli päť miest. Ak sú medzi dvoma knihami dve ďalšie, o koľko sa líšia čísla ich miest?", "Označ kroniku. Skús dať spevník o dve miesta naľavo od nej a atlas tesne pred spevník. Ostane miesto pre slovník?"],
        evidence: "Zľava stoja zbierka básní, kronika, atlas, spevník a slovník. Odkaz je v atlase."
      }
    ]
  }
];
