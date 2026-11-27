# Bystro

Slovenský tréner VŠP pre ôsmakov. Zadáva jednu úlohu, čaká na odpoveď a náročnosť upravuje pre každý z piatich typov zvlášť. Rozpracovaný tréning aj denník ukladá v prehliadači. Slovo **koniec** uzavrie tréning.

## Spustenie

Na počítači otvor [aplikáciu](dist/index.html). Na lokálny vývoj spusti z koreňa projektu `npm start` a otvor adresu, ktorú vypíše server. Stačí Node.js 18 alebo novší.

Na iPhone otvor aplikáciu zo statického HTTPS hostingu. Na hosting sa nahráva obsah [priečinka dist](dist/). V Safari vyber **Zdieľať → Pridať na plochu**. Ak vidíš prepínač **Otvoriť ako webovú apku**, zapni ho. Po načítaní súborov sa v päte zobrazí informácia o pripravenosti na tréning bez internetu. [Návod od Apple](https://support.apple.com/sk-sk/guide/iphone/iphea86e5236/ios)

## Vlastné zadania

Aplikácia vie sama preveriť číselný rad so zvoleným pravidlom, poradie osôb, jednoduché výroky, známe slovné vzťahy a krátke texty s činnosťami. Príklady sú priamo vo formulári. Pri nejednoznačnom zadaní pomôže upresniť podmienky. Pri inom texte pripraví pôvodné zadanie s pravidlami tútora na skopírovanie do chatu.

## Overenie

Príkaz `npm test` preverí jednoznačnosť úloh, možnosti logických zadaní, vlastné úlohy, prispôsobenie náročnosti a uzavretie tréningu.

Písmo DM Sans a ikony Lucide sa načítavajú lokálne. Licencie sú v [priečinku fonts](dist/fonts/). [Ilustráciu zošita](dist/icons/studium.webp) vytvoril vstavaný ImageGen.

<details><summary>Pôvodné zadanie ilustrácie</summary>

Horizontal editorial still life for a Slovak school practice app. Isolated, tactile paper-cut illustration of one half-open cream graph-paper exercise notebook with a dark jade green cover, one marigold yellow wooden pencil, and one coral-pink triangular set square laid across the lower right corner. Three-quarter overhead view, a rhythmic diagonal composition, charming vintage schoolbook print with subtle screen print grain and crisp broad flat shapes. Sophisticated friendly geometric art for teenagers. Dark green outlines used sparingly. All items grouped close together, centered, fully in frame. No letters, no numerals, no symbols or writing, no typography, no people, no backdrop. True transparent background; artwork will sit on pale mint green. Landscape, 3:2.

</details>
