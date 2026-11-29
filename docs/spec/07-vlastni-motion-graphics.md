# Vlastní motion graphics (podpis kanálu)

Jirka 29. 11. 2026: *„V každém videu se na vhodných místech objeví custom motion graphics, kterou lze navíc vyplnit prázdná místa. Tuto fázi nepodceňuj, často právě prvky odliší kanál od podobných.“*

Katalog scén (`Title`, `List`, `Stat`…) dělá video **čitelné**. Vlastní motion graphics (dále **MG**) dělá video **jeho**: animace vyrobená na míru tématu, kterou nikdo jiný nemá. Proto je to samostatná fáze pipeline s vlastním plánem, náhledem, schválením a knihovnou, která s každým videem roste.

## 1. Dva druhy MG

| Druh | Co to je | Kdy | Délka | Příklady |
|---|---|---|---|---|
| **hero** | Animace, která *vysvětlí* myšlenku, kterou by slova nebo stock záběr zvládly hůř | nejméně 1 na každých 20 s videa; vždy u abstraktní nebo mechanické pasáže | 2–8 s, přes celou plochu nebo půlku | horizont událostí jako „jednosměrná membrána“; funnel s uživateli; hodiny zpomalující u černé díry; stroj, který z textu dělá výstup |
| **filler** | Menší animace, která *vyplní prázdné místo* ve scéně a drží oko, zatímco běží text nebo mluvčí | všude, kde layout hlásí volnou plochu větší než 18 % snímku | smyčka 2–4 s nebo navázaná na beat | orbitující tečky okolo čísla, pulzující tok dat vedle titulku, pomalu se kreslící konstrukční čáry, malé „živé“ ikonky tématu, smyčka s drobným příběhem |

Filler nikdy nekonkuruje textu: je o 30–50 % tlumenější (opacity, barva `inkMuted`/`line`), pohyb pomalejší, stojí mimo titulkovou zónu a mimo safe zónu platformy.

## 2. Typy MG (slovník pro plán)

`mechanism` (stroj, ventil, převod, filtr) · `metaphor` (vizuální přirovnání) · `process` (kroky s tokem) · `data` (graf, počitadlo, měřítko, srovnání velikostí) · `spatial` (mapa, orbit, řez, zoom do vnitřku) · `timeline` (osa, odpočet, růst) · `compare` (dva stavy, slider) · `mascot` (postava nebo pixel maskot reaguje) · `ambient` (jen filler: částice, mřížka, tok).

## 2b. Odkud se berou prvky: Google Flow (Jirkovo rozhodnutí 29. 11.)

Vizuální **prvky** MG (části stroje, těleso, membrána, postavička, textury, předměty tématu) se generují v **Google Flow** (Nano Banana, zdarma), stejnou ručně-souborovou cestou jako Asset Forge (`04` §11). Remotion je potom **animuje a skládá**: pohyb, časování, kreslení čar, částice, kamera a přizpůsobení stylu dělá engine, ne Flow.

Rozdělení práce:

| Dělá Flow (Jirka) | Dělá engine (Remotion) |
|---|---|
| obrázky prvků na čistém pozadí, po vrstvách (např. „horní polovina stroje“, „membrána“, „částice A/B“), ve stylu projektu | vyříznutí (`rembg`), úprava barev do palety, rozdělení na vrstvy, parallax, pohyb, morph mezi dvěma obrázky přes křížové prolnutí a warp |
| volitelně krátké smyčky (Veo ve Flow), použijí se jako filler s `mix-blend-mode: screen` na tmavých stylech | časování na beat, smyčkování, maskování do `freeRect`, zeslabení fillerů |
| obrázek „klíčového stavu“ A a B pro vysvětlení změny | `Morph`/`Reveal3D`/`Flow` z kitu (§5) nad těmito vrstvami |

Pravidla:
1. Claude píše **prompty po vrstvách** (každý prvek zvlášť, stejný `aiPromptSuffix` stylu, stejný seed/popis světla), aby se daly skládat. Název souboru = `<mg-id>__<prvek>.png`.
2. Jirka pustí prompty ve Flow a soubory hodí do `projects/<slug>/assets/inbox/`; `vf assets ingest` je přiřadí k MG a provede vyříznutí. Pro Flow se tentýž řetězec použije jako u assetů: bez Flow (např. noc, jiný zdroj) lze prvek nahradit vektorovým z kitu (`Mechanism`, `Morph`) – MG se tím nezastaví.
3. Co jde nakreslit čistě vektorově (diagram, čísla, čáry, šipky, grafy), se **negeneruje**; Flow se používá na prvky, které by ručně vypadaly amatérsky (organické tvary, materiály, předměty, postavy).
4. Konzistence: první prvek MG se schválí jako reference; další prvky se generují s ním jako referenčním obrázkem (Flow to podporuje).

## 3. Fáze pipeline: 3b „Plán MG“ a 6b „Náhled MG“

| # | Fáze | Kdo | Příkaz | Výstup | Hotovo, když |
|---|---|---|---|---|---|
| 3b | Plán MG | Claude | `vf mg plan` | blok `mg[]` ve `storyboard.json` | každá abstraktní/mechanická pasáž má hero; počet hero ≥ ⌈délka/20 s⌉; každá scéna s volnou plochou > 18 % má filler nebo `negativeSpace: true` s důvodem |
| 3c | Prompty prvků pro Flow | Claude → **Jirka** | `vf mg prompts` | karty promptů po vrstvách (`<mg-id>__<prvek>.png`) → soubory v `assets/inbox/` | každý prvek MG má soubor, nebo je označen „vektorově z kitu“ |
| 3d | Stavba MG | Claude | `vf mg build <id>` | `projects/<slug>/mg/<id>.tsx` + still + 3 s náhled | komponenta skládá Flow prvky a kit z tokenů stylu; nic nového mimo `mg/` |
| 6b | Schválení konceptů | **Jirka** | `vf mg sheet` | `qa/mg-sheet.jpg` (koncept větou + still + čas ve videu) | Jirka řekl „beru“, nebo škrtl/změnil; bez toho se hero nerenderuje |
| 12b | Povýšení do knihovny | Claude | `vf mg promote <id>` | `engine/src/mg/<id>.tsx` + řádek v `docs/mg-library.md` | opakovaně použitelné MG je parametrizované (barvy z tokenů, text, hodnoty) |

Položka v `storyboard.json`:

```json
"mg": [{
  "id": "mg-horizont-membrana",
  "role": "hero",                 // hero | filler
  "beat": "b04",                  // beat skriptu, ke kterému patří
  "type": "metaphor",
  "concept": "Horizont jako jednosměrná membrána: částice projdou dovnitř, zpátky se žádná nevrátí.",
  "area": "full",                 // full | half-left | half-right | freeRect:<scene>.<rect>
  "durationMs": 5200,
  "elements": [                  // prvky z Flow (nebo "vector:<blok>")
    { "name": "membrana", "prompt": "…", "file": "assets/inbox/mg-horizont-membrana__membrana.png", "state": "ingested" }
  ],
  "inputs": { "particles": 40 },  // parametry knihovní komponenty
  "source": "new",                // new | library:<id>
  "status": "planned"             // planned | built | approved | rejected
}]
```

## 4. Prázdná místa: jak je engine najde

Každá scéna z katalogu při layoutu vrací `freeRects[]` (obdélníky ve snímku, bez textu, titulků, safe zón a mluvčího, s okrajem ≥ 24 px). Postup:

1. `vf mg plan` načte `freeRects` ze `vf sb render-md` a pro každý větší než 18 % snímku navrhne filler odpovídající tématu beatu.
2. Filler se vykreslí **do toho obdélníku** přes `<MGSlot rect=…>`; sám se přizpůsobí poměru (9:16 vs 16:9) – komponenty berou `width`/`height` a neposouvají se pevnými pixely.
3. Když scéna prázdno *chce* (klid před úderem), nese `negativeSpace: true` a důvod; lint pak filler nežádá.

## 5. Knihovna stavebních kamenů (`engine/src/mg/kit/`)

Z nich se MG skládá, aby vzniklo rychle a stejně kvalitně. Všechna přebírají tokeny stylu (barvy, easing, tloušťka čar, textura).

| Blok | Umí |
|---|---|
| `Morph` | plynulá změna tvaru A→B (`@remotion/paths`, interpolace cest) |
| `Flow` | tok částic po cestě (potrubí, síť, tok dat), hustota z hodnoty |
| `Orbit` | tělesa po drahách, rychlost podle parametru |
| `Mechanism` | ozubená kola, ventil, páka, trychtýř, filtr (SVG, parametrické) |
| `Counter`, `Bars`, `Dial` | čísla, sloupce, číselníky s tabulkovými číslicemi |
| `DrawGroup` | postupné kreslení skupiny čar (DrawPath), vodicí linky, kóty |
| `Field` | pole bodů/čar reagující na bod (gravitace, vlny, šum z `@remotion/noise`) |
| `Reveal3D` | řez, explodovaný pohled, 2,5D paralaxa z `ParallaxCutout` |
| `MapZoom` | zoom na místo, trasa, vektor |
| `Sidekick` | maskot nebo ikona reagující na beat (u `jirka-toon` postava) |

Pravidlo kanálu: **žádný blok nesmí vypadat jako šablona z internetu.** Každý hero musí mít aspoň jeden prvek, který je specifický pro dané téma (vlastní tvar, vlastní mechanika), ne jen stock ikonu v pohybu.

## 6. Originalita a růst knihovny

- Po každém videu `vf mg promote` přidá nové MG do `docs/mg-library.md` (název, téma, typ, náhled, parametry).
- Pravidlo nového: stejné MG (stejný koncept) se nepoužije ve 3 po sobě jdoucích videích, jen v nové parametrizaci. Lint `vf qa mg-repeat`.
- Citlivost na téma: plán MG vychází z toho, co je v tématu **nejméně vidět na běžných záznamech** (vnitřek, měřítko, čas, neviditelný proces).
- Valdez design se nepoužívá (viz README); MG se staví výhradně z tokenů vybraného stylu.

## 7. Kvalita

Nové kontroly jsou v `05-kvalita.md` (SB15, SB16, R14, kritérium „Vlastní grafika“). Pro každé hero platí tři testy ještě před zobrazením Jirkovi:

1. **Test 1,5 s:** po prvních 1,5 s je jasné, *co* se děje, i bez zvuku.
2. **Test jedné věty:** MG se dá popsat větou v `concept`, a ta odpovídá tomu, co se vidí.
3. **Test „vyměň téma“:** kdyby se v MG vyměnilo téma, přestalo by dávat smysl (jinak je to generická výplň, patří do `filler`).

## 8. Co to znamená pro implementaci

Do **M3** patří pole `freeRects`, `<MGSlot>` a `mg[]` ve schématu. Vlastní fáze je **M14** v `06-plan-faze-2.md`; prvky z Flow používají `assets/inbox/` a `vf assets ingest` z M10, takže M14 jde po M10 (pořadí upraveno). Studio (M7) ukáže u každé scény plán MG s tlačítky „vybrat“/„přegenerovat koncept“.
