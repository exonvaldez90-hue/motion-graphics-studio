# Valdez Video – brand v1 (2026)

Sjednocený brand pro videa **Valdez Video**: dva styly, oba formáty, šablony v [HyperFrames](https://hyperframes.heygen.com) (HTML + GSAP → MP4).
Schváleno: barvy a fonty (12. 12. 2026), šablony, kompozice a styl animace (14. 12. 2026). Skilly valdez-motion-fx, valdez-reel-studio a valdez-tutorial-studio berou brand odsud; v reel-studiu se styl DARK / VINTAGE volí jednou pro celé video (`"styl"` ve storyboardu).

## Barvy (jádro)
| Token | HEX | Použití |
|---|---|---|
| Černá | `#0B0B0C` | pozadí DARK, inkoust (logo zůstává `#000000`) |
| Oranžová | `#FE5A05` | sekundární DARK / akcent VINTAGE (změřeno z loga) |
| Papír | `#F4EEE1` | karty DARK, papír VINTAGE |
| Bílá | `#FFFFFF` | akcent DARK, text |

Doplňkové odstíny a mapování starých barev (`#FA8003` → `#FE5A05` atd.) jsou v [`tokens.json`](tokens.json).

## Fonty (Google Fonts, OFL – lokální kopie v `shared/fonts/`)
- **DARK_NEW**: nadpisy a text Inter Tight · titulky Barlow Condensed · mono JetBrains Mono
- **VINTAGE_LIGHT**: titulky/plakát Anton · hlavní Gabarito · akcent Instrument Serif Italic · mono JetBrains Mono

## Šablony (`templates/`)
| Šablona | Formát | Popis |
|---|---|---|
| `dark-split-16x9` | 1920×1080 | Médium + lišta moderátora + karta promptu + karta nástroje s přepínačem. Rozvržení 1:1 podle originálu, varianta `glass` / `classic` / `stone`. |
| `dark-stack-9x16` | 1080×1920 | Médium + karta nástroje + panel moderátora s titulky a výřezem osoby. Rozvržení podle originálu REEL, `glass` / `classic` / `stone`. |
| `vintage-poster-16x9`, `vintage-poster-9x16` | oba | Plakátový titulek (Anton) + ČB výřez s oranžovou konturou + bubliny + serif akcent. |
| `editor/` | prohlížeč | Editor plakátu: přesouvání, zvětšování a otáčení prvků, texty; vygeneruje proměnné `layout` pro šablony vintage-poster. |
| `vintage-torn-16x9`, `vintage-torn-9x16` | oba | Titulek + roztržený papírový pás se serif větou + patička. Pozadí `orange` / `paper`. |

Texty ve výchozích hodnotách jsou jen ilustrativní, vše se mění přes proměnné.

### Geometrie DARK (šikmá hrana 6°)
- 16:9 – médium `19,27 → 1079,737`, lišta `19,761 → 1079,1053`, avatar Ø316 se středem `202,891`, prompt `1098,27 → 1899,540/624`, nástroj `1098,648/564 → 1899,1053`, mezery 24 px, rádius 44.
- 9:16 – médium `53,53 → 1027,700/802`, nástroj `53,728/830 → 1027,1157`, moderátor `53,1190 → 1027,1598`, pod ním oranžová podlaha a výřez osoby, rádius 52.

## Použití
```bash
cd valdez-brand/templates/dark-split-16x9
npm run dev        # sync sdílených souborů + náhled v prohlížeči
npm run render -- --variables '{"variant":"classic","prompt":"…","toolName":"Kling"}'
```
`npm run sync` (spouští se automaticky) zkopíruje `shared/` a `assets/` do šablony – HyperFrames servíruje jen složku projektu. Zkopírované složky se necommitují.

## Pohybový jazyk
**DARK_NEW** (30 fps, plynule): panely najíždí zespodu s rozostřením (`expo.out`, 0,7 s, rozestup 0,08 s) · světelný přejezd přes sklo · prompt se píše po znacích s oranžovým kurzorem · přepínač naskočí s `back.out` · titulky vyskakují po slovech, klíčové slovo oranžově · odchod zoom + rozostření.
**VINTAGE_LIGHT** (krokově, 12 fps): slova dopadají jako razítka (`steps(3)`) · výstřižky vyjedou s přetažením · papír se chvěje (boil, deterministický) · roztržení papíru · psaní serif akcentu.
**Přechod mezi záběry**: šikmý wipe pod úhlem brandu 6° – oranžový v DARK, černý/oranžový krokový ve VINTAGE.

Sdílené funkce: [`shared/valdez-motion.js`](shared/valdez-motion.js) (`shapePanel`, `panelsIn/Out`, `sweep`, `typeText`, `toggleOn`, `wordsPop`, `slantWipe`, `boil`, `stamp`, `cutIn`, `tornClip`, `swapWord`).

## Assety
`assets/placeholder/` obsahuje jen dočasné ukázky z Jirkových podkladů. Finální assety (textury papíru, výřezy, 3D objekty, ikony) se generují v Google Flow (Nano Banana 3) podle samostatného návodu s prompty.

## Vzhled „kámen“ (`variant: "stone"`, jen DARK_NEW)

Podle UI kitu „kámen + kouř + rose gold“ převedeného do brand barev: grafit `#0B0B0C` / `#161618` / `#232326`, rose gold → oranžový kov `#FE5A05` / `#FF8A3D`.

- Panely mají kamennou texturu (`assets/stone/stone-dark.jpg`, karta nástroje `stone-light.jpg`), tmavý stín pod hranou a kovovou oranžovou hranu se žárem.
- Lišta moderátora je „roztavený kov“ zasazený v kameni, avatar má kamenný prstenec s oranžovým lemem.
- Pohyb: hrany se při nástupu „rozžhaví“ (tah se vykreslí dokola), kouř (`assets/stone/smoke.png`) pomalu stoupá, na konci jen mikropohyb.
- UI komponenty z kitu (tlačítko normal/stisk/nedostupné, checkbox, přepínač, slider, progress, záložky, kroky procesu, karta s grafem, notifikace) jsou v `shared/stone-ui.css` (kořen s třídou `sui stone`). Animovaná ukázka a knihovna: `templates/dark-stone-ui-16x9`.
- Textury a kouř jsou zatím zástupné (generované kódem); finální verze dodají prompty pro Google Flow se stejnými názvy souborů.

## Kompozice (titulní karta, před/po, data, seznam, závěr)

Každá je v 16:9 i 9:16, DARK kompozice mají proměnnou `variant` (`glass | classic | stone`).

| Šablona | Co dělá | Hlavní proměnné |
|---|---|---|
| `dark-title-*` / `vintage-title-*` | úvodní titulní karta dílu | `kicker`, `title` (`*slovo*` = oranžově), `sub` / `accent`, `pill`, `cutout` |
| `dark-compare-*` / `vintage-compare-*` | před/po: DARK šikmý posuvník 6°, VINTAGE dvě fotky s razítky a šipkou | `before`, `after`, `beforeLabel`, `afterLabel` |
| `dark-data-*` / `vintage-data-*` | velké číslo s odpočtem + sloupcový graf (poslední sloupec oranžový) | `stat`, `unit`, `bars` (`popisek:hodnota|…`), `source` |
| `dark-list-*` / `vintage-list-*` | číslovaný seznam 3–6 položek | `items` (`název~popis|…`), VINTAGE 16:9 i `cutout` |
| `dark-end-*` / `vintage-end-*` | závěrečná karta: logo, výzva, tlačítko odběru, další díl | `cta`/`title`, `button`, `nextTitle`, `nextImg` |

- Loga: `assets/logo-wordmark.png` (světlé na tmavé) a `assets/logo-wordmark-ink.png` (tmavé na papír) jsou průhledné ořezy `logo.png`.
- Konec každé kompozice: jen mikropohyb (`Valdez.drift`), pak šikmý oranžový přechod.
- VINTAGE kompozice se generují z `../gen`-skriptu mimo repo; zdrojem pravdy je `index.html` v každé šabloně.
- 9:16: hlavní texty začínají od y ≈ 250 px. Kontrola HyperFrames hlásí přísné sjednocené bezpečné zóny TikTok + Reels + Shorts jako varování; rozvržení je referenční.

## Flow assety (`assets/flow/`)
Vygenerované v Google Flow (Nano Banana) podle návodu s prompty.
- `dark/`: `stone-cracks.png` + `embers.png` (screen blend, `Valdez.stoneFx`), `molten-drip-clean.png` (kapka z hrany, `Valdez.drip`, jen 16:9 u závěru), `smoke-wide.png`, `stone-orb.png` (zatím nepoužité).
- `vintage/`: `paper.jpg` (podklad všech VINTAGE), `torn-edge.png` (okraj trhaného papíru), `tape-1..3.png`, `scrap-1..5.png` (vymaskované útržky), `torn-flap.png`.
- `host/cutout-01.png` má už vlastní oranžový obrys, šablony by ho zdvojily; výchozí výřez zůstává.

## Knihovna motion graphics (`assets/library/`)
Zmenšené kopie (1280 / 720 px, 24 fps, bez zvuku) z knihovny `Knihovna motion graphics/export`. V šabloně jako `<video class="clip bgv" data-op="…">`, `Valdez.bgVideo` je pomalu prolne, mírně zvětšuje a před stěrkou schová. Ve verzi 9:16 se automaticky použije soubor `-9x16`.

| Klip | Původ | Kde | Proč |
|---|---|---|---|
| `planeta` | BRD05 | dark-title (glass, classic) | téměř statický srpek světla za titulkem (vybral Jirka); 9:16 je výřez ze 16:9 |
| `jiskry` | PZD04 | dark-title a dark-end (stone) | živé jiskry místo statických žhavých uhlíků |
| `teren` | DAT03 | dark-data | drátěný terén = „data, růst“, tlumený na 30 % |
| `sit-uzlu` | DAT01 | dark-list | síť uzlů = propojené nástroje |
| `bokeh` | PZD06 | dark-end (glass, classic) | měkké pozadí pro výzvu k odběru |
| `papir-svetlo` | PZD05 | všechny VINTAGE kompozice | pohyb světla z okna přes papír (multiply) |

dark-compare záměrně bez videa: pozornost patří porovnávanému obsahu.

**Přechody mezi scénami** (nevkládat do šablon, dávat do střihu): PRE01 světelný záblesk (rychlý střih v DARK), PRE02 kouřová stěrka (mezi DARK kapitolami), PRE03 filmový propal a PRE05 inkoustová stěrka (VINTAGE), PRE04 jiskry (přechod do/z „kamene“).
**Do slotu média** v dark-split/stack se hodí např. UIH05 prázdný monitor nebo RUC01 klávesnice (nahradit `<img id="mediaImg">` za `<video class="clip">`).
