# Bystro

Slovenský tréner VŠP pre ôsmakov. Zadáva jednu úlohu, čaká na odpoveď a náročnosť upravuje pre každý z piatich typov zvlášť. Rozpracovaný tréning aj denník ukladá v prehliadači. Slovo **koniec** uzavrie tréning.

## Spustenie

Na počítači otvor [aplikáciu](dist/index.html). Na lokálny vývoj spusti z koreňa projektu `npm start` a otvor adresu, ktorú vypíše server. Stačí Node.js 18 alebo novší.

Na iPhone otvor aplikáciu zo statického HTTPS hostingu. Na hosting sa nahráva obsah [priečinka dist](dist/). V Safari vyber **Zdieľať → Pridať na plochu**. Ak vidíš prepínač **Otvoriť ako webovú apku**, zapni ho. Po načítaní súborov sa v päte zobrazí informácia o pripravenosti na tréning bez internetu. [Návod od Apple](https://support.apple.com/sk-sk/guide/iphone/iphea86e5236/ios)

## Tréning po krokoch

Pri novom type úlohy začínaš na strednej úrovni. Samostatná správna odpoveď na prvý pokus posunie daný typ o úroveň vyššie. Pri opakovaných chybách alebo potrebe viacerých nápovied tréner náročnosť zníži. V denníku otvor **Ako mi išli jednotlivé typy úloh?** a porovnaj výsledky na jednotlivých úrovniach.

V číselných radoch na strednej a vyššej úrovni najprv odhaľ pravidlo. Zoznam **Možné pravidlá** ukáže, z čoho vyberáš. Tréner preverí všetky pravidlá v zozname. Pri úlohách s poradím a výrokmi preverí všetky možné poradia a rozdelenia rolí.

Pred prvým pokusom môžeš označiť **Viem to**, **Váham** alebo **Tipujem**. Keď odpoveď nesedí, zvoľ **Prejsť po krokoch**. Ak si označíš **Viem to** a pomýliš sa, prvá otázka sa otvorí sama. Tréner sa pýta na konkrétny krok a po odpovedi vysvetlí, čo treba skontrolovať. K pôvodnej úlohe sa môžeš kedykoľvek vrátiť.

Po správnom tipe alebo váhaní dostaneš doplňujúcu otázku. Občas sa úlohy vymenia a v časti **Teraz učíš ty** hľadáš chybu v cudzom postupe. Vlastný postup si môžeš zapísať a porovnať s riešením. Tréner vyhodnocuje odpovede na pripravené otázky. Voľný text poznámok nehodnotí.

## Záhady

V náročnejších verziách sa neskoršie otázky opierajú o stopy zo zápisníka. Starší rozpracovaný prípad môžeš dokončiť s pôvodnými otázkami. Potom zvoľ **Skúsiť ťažšiu verziu**.

Vyber si jeden z troch prípadov. Každý spája štyri stopy do príbehu. Ak sa zasekneš, môžeš si vypýtať jednu nápovedu za druhou. V zápisníku nájdeš odhalené stopy aj vysvetlenia. Rozpracované prípady ostanú uložené aj pri prepnutí na tréning. Vyriešený prípad sa zapíše do denníka.

## Lov na synonymá

Po samostatnom vyriešení môže byť v ďalšej skladačke jedno písmeno navyše. Vtedy ťa naň upozorní zadanie.

V záložke **Synonymá** poskladaj z písmen náhradu za zvýraznené slovo. Písmená vyberaj ťuknutím alebo píš na klávesnici aj bez diakritiky. Ťuknutím na vložené písmeno ho vrátiš. Po chybe ostanú správne písmená na mieste.

Pri každom z 36 slov ťa čaká aj hľadanie pôvodného slova v novej vete a výber jednej z troch viet, v ktorej slovo dáva zmysel. Po vyriešení si môžeš prečítať vysvetlenia ku všetkým trom vetám. Každé kolo má päť úloh a vlastný záznam.

## Opakovanie

Slová a typy úloh, pri ktorých si zaváhala, pomýlila sa alebo použila nápovedu, sa vracajú. Prvé opakovanie je na ďalší deň. Po samostatných odpovediach v plánovaných opakovaniach sa odstup predlžuje na 3, 7 a 30 dní. Nová chyba vráti odstup na jeden deň. Precvičovanie v ten istý deň ďalší termín neodsunie. Pri slovách sa striedajú krátke opakovania s novými slovami aj v rámci jedného dňa.

Termíny, rozpracované úlohy a záznamy zostávajú v tom istom prehliadači na danom zariadení. Aktualizácia zachová doterajší priebeh. Staršie slová získajú termín pri najbližšom vyriešení.

## Vlastné zadania

Aplikácia vie sama preveriť číselný rad so zvoleným pravidlom, poradie osôb, jednoduché výroky, známe slovné vzťahy a krátke texty s činnosťami. Príklady sú priamo vo formulári. Pri nejednoznačnom zadaní pomôže upresniť podmienky. Pri inom texte pripraví pôvodné zadanie s pravidlami tútora na skopírovanie do chatu.

## Overenie

Príkaz `npm test` preverí generované a vlastné úlohy, pomoc po chybe, prispôsobenie náročnosti, termíny opakovania, slovné úlohy, záhady, záznamy a dostupnosť súborov bez internetu.

Písmo DM Sans a ikony Lucide sa načítavajú lokálne. Licencie sú v [priečinku fonts](dist/fonts/). [Ilustráciu zošita](dist/icons/studium.webp) vytvoril vstavaný ImageGen.

<details><summary>Pôvodné zadanie ilustrácie</summary>

Horizontal editorial still life for a Slovak school practice app. Isolated, tactile paper-cut illustration of one half-open cream graph-paper exercise notebook with a dark jade green cover, one marigold yellow wooden pencil, and one coral-pink triangular set square laid across the lower right corner. Three-quarter overhead view, a rhythmic diagonal composition, charming vintage schoolbook print with subtle screen print grain and crisp broad flat shapes. Sophisticated friendly geometric art for teenagers. Dark green outlines used sparingly. All items grouped close together, centered, fully in frame. No letters, no numerals, no symbols or writing, no typography, no people, no backdrop. True transparent background; artwork will sit on pale mint green. Landscape, 3:2.

</details>
