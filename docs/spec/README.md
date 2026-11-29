# VALDEZ STUDIO: specifikace (fáze 1)

Návrh „továrny na motion videa“ pro Jirku. **Produkt se jmenuje VALDEZ STUDIO** (Jirkovo rozhodnutí 29. 11. 2026). Jde jen o jméno: Valdez vizuální styl a Valdez Video design system se dál nepoužívají. Technické názvy zůstávají (`vf` CLI, větev a skill `video-factory`, složka `video-factory/`). Tahle složka je **jediný vstup pro fázi 2**: model, který bude stavět (Sonnet), nepotřebuje žádný další kontext z konverzace. Čti soubory v tomto pořadí:

| Soubor | Obsah |
|---|---|
| `00-rozbor-referenci.md` | Co přesně dělá referenční videa profesionálními. Z toho vychází všechno ostatní. |
| `01-architektura.md` | Části systému, kde co běží, adresářová struktura, rozhraní mezi částmi. |
| `02-pipeline.md` | Fáze skript → VO → storyboard → assety → render → QA, vstupy/výstupy každé fáze, brány. |
| `03-styly.md` | Systém stylů (grafický styl × obsahový formát × rozložení × poměr stran) a pravidla, jak style bible používat. |
| `styly/*.json` | Tokeny (style.json v2) 13 grafických stylů (2D, 3D, s postavou). Zdroj pravdy pro barvy, písmo, pohyb, textury, zvuk. Bible jsou v `03-styly.md`, referenční obrázky v `styly/refs/`. |
| `04-knihovny-assetu.md` | Knihovny grafických prvků, ikon, map, záběrů, fontů, zvuků a jak se na ně napojit. |
| `05-kvalita.md` | Automatické kontroly (lint) a lidská hodnoticí tabulka. Bez jejich průchodu se nic nepředává. |
| `06-plan-faze-2.md` | Krok za krokem, s akceptačními kritérii. **Tohle fáze 2 vykonává.** |
| `schemata/*.json` | JSON Schema pro `project.json` a `storyboard.json`. |
| `poc-pruvodce.html` | Proof-of-concept průvodce Studia (formát → styl s živými náhledy z tokenů → poměr → `project.json`). Publikováno jako artefakt. Vizuální reference pro M1 a M7. |

## Změny 29. 11. 2026

- Faceless už není formát: je to kterýkoli formát s `presenter: none`; výčet je `structure: list`. Formáty: explainer, dokument, tutoriál, příběh.
- Knihovna stylů je registr (složka = styl, `vf style new|import`), viz `03-styly.md` §4.
- Nové styly: `jirka-toon` (Jirkova animovaná postava), `product-3d-noir` (podle HALCYON ONE), `soft-3d-clay`, a ze složky OpenMontage `ink-sketch`, `watercolor-storybook`, `blueprint-diagram`, `flat-neon`. Všechny `status: draft` do schválení hero stillu.
- Tvorba originálních tematických assetů (Asset Forge, Google Flow most, 3D modely) v `04` §11–12 a `02`; 3D render přes Blender na Jirkově PC.
- Plán fáze 2 rozšířen o M10–M13.

## Shrnutí v jedné odstavci

Továrna je lokální webová aplikace **Studio** (React + Remotion Player) nad jedním **Remotion projektem** s knihovnou typovaných scén. Každá scéna čte vzhled výhradně z **tokenů zvoleného stylu**, takže styl se mění jedním přepínačem a nikdy se neimprovizuje. Claude (skill `video-factory`) dělá chytré kroky (rešerše, skript, storyboard, prompty, generace), Studio dává Jirkovi kontrolu nad rozhodnutími (styl, formát, výběr grafiky a záběrů ke každé scéně, schválení) a hned ukazuje náhled. Pipeline má brány: nic placeného se nespustí bez schváleného storyboardu. Kvalitu hlídá automatický lint + kontaktní archy + hodnoticí tabulka.

## Proč předchozí pokusy nevypadaly profesionálně (diagnóza)

1. **Jeden „brand“ místo stylového systému.** Barvy a fonty byly, ale chyběla pravidla pohybu, textur, hustoty, rytmu a kompozice pro konkrétní žánr. Model pak improvizoval a improvizace = generický vzhled.
2. **Grafika kreslená od nuly v kódu.** Ikony, mapy, ilustrace a UI makety se „kreslily“ divy a SVG od ruky. Profesionální videa stojí na hotových, kvalitních prvcích (ikonové sady, mapová data, archivní foto, Lottie) a teprve ty se animují.
3. **Chybějící vrstvení a textura.** Referenční videa mají vždy 4–6 vrstev (pozadí s texturou, střední plán, hlavní prvek, popisky, grade, zrno). Ploché pozadí je nejčastější znak amatérského videa.
4. **Rytmus bez kontrastu.** Konstantní pohyb, stejné délky, nic nedrží. Profesionálové střídají rychlý nástup → klid → další úder a vše časují k hlasu po slovech.
5. **Žádná kontrola výstupu.** Render se nepodíval nikdo, kdo by měl měřítko. Proto lint + kontaktní arch + tabulka se skóre.
