# Systém stylů

## 1. Čtyři nezávislé osy volby

| Osa | Hodnoty | Kde se volí | Co určuje |
|---|---|---|---|
| **Obsahový formát** | `explainer`, `documentary`, `tutorial`, `story` (+ podvolby `presenter` a `structure`) | Studio krok 1 | strukturu skriptu (beaty), mix typů scén, délku, tón VO |
| **Grafický styl** | 13 stylů ve 3 druzích (`2d`, `3d`, `character`) + libovolně další (registr, §4) | Studio krok 2 | VŠECHNY vizuální a zvukové hodnoty (`styly/<id>.json`) |
| **Rozložení** | `full`, `split` (50/50, 55/45), `window`, `bubble`, `alternating` | Studio krok 3 (a per scéna) | kde je mluvčí/avatar a kde grafika |
| **Poměr** | `9:16`, `16:9`, `both` | Studio krok 3 | rozměry, typografická škála, bezpečné zóny |

Kombinace se validují tabulkou kompatibility (`style.formats`, `style.scenes.forbidden`). Studio nekompatibilní kombinace zašedí s vysvětlením.

### Obsahové formáty (struktura)

| Formát | Struktura beatů | Mix scén | Délka |
|---|---|---|---|
| `explainer` | Hook (otázka/paradox) → kontext → 3–5 vysvětlujících beatů → payoff (číslo/odhalení) → shrnutí/CTA | 70 % grafika, 30 % mluvčí/postava nebo nic | 45–90 s reel, 6–12 min YT |
| `documentary` | Studená úvodní scéna → kdo/kde/kdy → eskalace v kapitolách → zlom → následky → proč to dnes záleží | mapy, archiv/AI záběry, portréty, časová osa | 60–120 s reel, 10–20 min YT |
| `tutorial` | Hook → problém → kroky s ukázkou (UI) → výsledek → CTA | split mluvčí + grafika, střídání | 30–90 s |
| `story` | Postava → touha → překážka → zvrat → pointa | záběry + typografie | 30–60 s |

**Faceless už není samostatný formát** (Jirkovo rozhodnutí 29. 11. 2026). Je to kterýkoli formát s `presenter: none`. Dvě podvolby se vybírají ve stejném kroku průvodce:

| Podvolba | Hodnoty | Význam |
|---|---|---|
| `presenter` | `none` (faceless) · `avatar` (HeyGen/lipsync) · `real` (natočený Jirka) · `character` (animovaná postava stylu, např. `jirka-toon`) | kdo je na obrazovce; `character` jde jen se styly druhu `character` |
| `structure` | `classic` · `list` (bývalý faceless výčet: hook se slibem čísla → položky 1…N s důkazem → bonus → CTA, 30–60 s) · `compare` · `myth-vs-fact` | šablona beatů uvnitř formátu |

## 2. Jak se style.json používá (pravidla pro engine)

1. **Žádná hodnota vzhledu v komponentě.** Barvy, písma, velikosti, radiusy, stíny, easing, délky ve snímcích, textury: vždy `const s = useStyle()` → `s.palette.accent`, `s.motion.frames30.enter` atd. Lint (`no-raw-style-values`) hledá hex barvy, `px` velikosti písma a čísla framů v `src/scenes/**`.
2. **Easing jen pojmenovaný**: `s.motion.easing.enter.bezier` → `Easing.bezier(...)`. Nikdy `linear` kromě tickerů a scrollu.
3. **Délky ve snímcích se přepočítají** podle fps projektu: `f(n) = Math.round(n * fps / 30)`.
4. **Textury vždy**: `<StyleBackground/>` vykreslí `texture.base` + `overlay` + `grain` + `vignette` podle stylu. Scéna bez `StyleBackground` neprojde lintem.
5. **Typografie přes `<Text variant="h1|hero|label|…">`**, která čte `type.scale9x16/16x9` podle poměru a aplikuje `case`, `tracking`, `prefix`. Zvýraznění jednoho slova: `<Text variant="h1">the most <Em>useful</Em> add-on</Text>` → `displayAccent`.
6. **signatureMoves** jsou implementované jako primitiva (např. `DrawStrike`, `DofTransition`, `HardShadowDrop`, `MapFly`). Každý styl musí mít všechny své signature moves jako komponenty, než se prohlásí za hotový.
7. **forbiddenMoves a scenes.forbidden** kontroluje validace storyboardu.
8. **AI prompty** pro obrázky a záběry vždy končí `style.aiPromptSuffix`.
9. **Druh stylu (`kind`)** určuje, co engine potřebuje navíc: `2d` jen tokeny; `3d` má blok `render3d` (kde a čím se renderuje, světla, materiály, kamera; viz `02-pipeline.md` „Fotorealismus a 3D“); `character` má blok `character` (character sheet, invarianty, pózy, výrazy, visemy, rig).
10. **Stav (`status`)**: `draft` (tokeny navržené, chybí schválený hero still) → `ready-for-build` (tokeny změřené z referencí) → `approved` (Jirka schválil hero still a 4s loop). Studio ukazuje `draft` styly s odznakem „návrh“; do produkce smí jen `approved`.

### Schéma `style.json` v2 (zkráceně)

`id, name, version, kind (2d|3d|character), status (draft|ready-for-build|approved), origin, extends?, variants?{<id>:{částečné přepsání tokenů}}, character?{…}, render3d?{…}, summary, references[], bestFor[], poorFit[], formats[], palette{…}, paletteRules[], type{display, displayAccent?, body, label, mono, scale9x16, scale16x9}, layout{grid, margin9x16, margin16x9, safe9x16, split?, radius, stroke, shadow, …}, texture{base, grain, overlay, vignette, …}, motion{easing{enter,exit,move,emphasis}, springs, frames30{enter,exit,hold,stagger,transition,…}, signatureMoves[], forbiddenMoves[], camera, idle}, transitions{default, allowed[], frames}, captions{variant, maxWords, font}, scenes{recommended[], forbidden[]}, assets{icons, illustration, photo, footageGradeCss, map?}, audio{music, sfx[], vo}, aiPromptSuffix, qa{…}, fps, ratios, timing{leadInMs, tailMs, minSceneMs}`

Fáze 2 z toho napíše TypeScript typ `StyleTokens` a zod schéma a všechny soubory ve `styles/` proti němu validuje (dnes 13).

## 3. Style bible (co JSON neřekne)

### swiss-editorial – Swiss Editorial
- **Pocit:** knihovna, kvalitní časopis, klid. Hodně prázdného místa (≥ 40 % plochy volné).
- **Kompozice:** levé zarovnání na mřížku 6 sloupců; titulek nahoře v horní třetině; jedna karta nebo jeden seznam uprostřed. Nikdy víc než 2 karty naráz.
- **Typografie:** věty malými písmeny se serifovým displayem; právě jedno slovo v italice a akcentu. Mono popisky NAD titulkem (např. `NO MORE`, `CLAUDE / SKILLS`).
- **Vždy:** skleněné karty s měkkým stínem, přeškrtnutí jako rétorický nástroj („ne tohle → ale tohle“).
- **Nikdy:** tmavé pozadí, sytá výplň ploch, emoji, víc než 1 akcent.
- **Ukázková scéna (9:16, split 50/50):** horní polovina: label `CLAUDE / SKILLS` → titulek „the most *useful* add-on“ → karta se 3 přepínači, prostřední se zapne (akcent). Šev: `IT` v label fontu. Dolní polovina: mluvčí.

### vox-editorial – Collage Explainer
- **Pocit:** pracovní stůl novináře; důkazy na papíře.
- **Kompozice:** jedna velká koláž (2–3× větší než snímek), kamera po ní cestuje. Výstřižky mírně natočené (−3…3°), lepicí páska, stíny.
- **Typografie:** tučný zúžený grotesk pro titulky, serif pro citace a body, mono pro zdroje („ZDROJ: ČSÚ 2025“ vždy dole).
- **Vždy:** zdroj u každého čísla; žlutý zvýrazňovač za klíčovou frází; červené ruční kroužky a šipky.
- **Nikdy:** sklo, záře, ploché pozadí bez papíru, barevné fotky všude.

### kurzgesagt-inspired – Kosmo Flat
- **Pocit:** zvídavost, úžas, měřítko.
- **Kompozice:** centrální objekt, kolem 2–3 vrstvy paralaxy, hvězdy/částice. Scény na sebe navazují zoomem (žádné střihy uvnitř kapitoly).
- **Kresba:** každý tvar ve 3 tónech (stín, základ, světlo) bez obrysů; zaoblené rohy; vlastní jednoduché postavy (oválná hlava, tečky očí) – **nikdy nekopírovat existující postavy** (ptáci, typické Kurzgesagt bytosti).
- **Vždy:** sekundární animace (mrkání, dýchání, částice); srovnání měřítka.
- **Nikdy:** fotky, UI, ostré hrany, šedé barvy.

### dark-tech – Dark Tech Premium
- **Pocit:** high-end produktová prezentace.
- **Kompozice:** v 9:16 horních 55 % grafika, dolních 45 % mluvčí v okně (nebo grafika přes celek, když `presenter: none`). Kapitolová lišta nahoře (číslo v akcentu + název mono + segmenty průběhu vpravo).
- **Vždy:** skutečné screenshoty/nahrávky aplikace; jeden zářící prvek; tečková mřížka; DOF přechody.
- **Nikdy:** barevné gradienty, ilustrace postav, více září.

### neo-brutal – Neo-Brutal Sketchbook
- **Pocit:** chytrý zápisník tvůrce, hravě ale přesně.
- **Kompozice:** rámované „okno aplikace“ se záložkami 01–04, uvnitř karty v mřížce. Tvrdé stíny všech ploch.
- **Typografie:** nadpisy malými písmeny v Space Grotesk; čísla v oranžové serifové kurzívě; popisky `// mono`.
- **Vždy:** obrys 2 px + tvrdý stín; rastrová textura papíru; karaoke titulky.
- **Nikdy:** rozostření, měkké stíny, gradienty.

### war-room-doc – War Room Documentary
- **Pocit:** velitelský stůl, vážnost, autenticita.
- **Kompozice:** mapa jako hlavní plátno; HUD prvky (radar, zaměřovač, souřadnice) v rozích; lower third se stranovou barvou.
- **Data:** mapy jen z Natural Earth / world-atlas přes d3-geo – nikdy kreslené od ruky. Trasy a pozice z doložených souřadnic (do `fakta.md`).
- **Vždy:** datum a místo na obrazovce při každém posunu v čase; archiv s licencí; označení AI rekonstrukce.
- **Nikdy:** hravé animace, emoji, barvy stran k dekoraci.

### jirka-toon – Jirka Toon (vlastní postava) · `character` · návrh
Zdroj: Jirkův obrázek „Nejsilnější Claude skilly“ (`styly/refs/jirka-toon-thumbnail.png`).
- **Pocit:** osobní kanál s humorem; Jirka jako kreslená postava provází tématem, sebevědomě a s nadhledem.
- **Kompozice (9:16):** postava stojí dole (od 52 % výšky, oříznutá v pase), nad ní grafika: titulek na papírových štítcích, maskot nebo tematický výstřižek. V 16:9 postava vpravo ve třetině, grafika vlevo.
- **Kresba:** plochá ilustrace s měkkým stínováním, bez obrysových čar. Tematické objekty (Starship, logo, telefon) jako **papírové výstřižky**: bílý okraj 8 px, stín, natočení ±3°.
- **Typografie:** Poppins ExtraBold verzálkami na štítcích. Žlutý štítek-šipka = hlavní slovo, bílý štítek = doplněk, červený text = akcent.
- **Postava:** invarianty (kšiltovka dozadu, brýle, plnovous, kostkovaná košile, řetízek) se nikdy nemění. Pózy a výrazy jsou hotové kresby z character sheetu; animuje se výměnou póz (smear 2 snímky), dýcháním a cut-out rigem (paže, ústa). Mluvení: visemy na ústech podle `vo.words.json`, nebo lipsync video (viz `02-pipeline.md` „Postava stylu“).
- **Vždy:** natržený papírový okraj, maskot (SKILL kostka nebo nový) aspoň jednou za video, razítko na klíčové slovo.
- **Nikdy:** přebarvit nebo deformovat postavu, víc než 2 postavy naráz, fotka bez úpravy na výstřižek.
- **Ukázková scéna:** štítek „NEJSILNĚJŠÍ“ se přilepí, pod ním „Claude“ a červené „skilly“, maskot vyskočí zpoza okraje, Jirka dole zvedne palec (výměna pózy na slovo „skilly“).

### product-3d-noir – Product 3D Noir · `3d` · návrh
Zdroj: Jirkovo video `halcyon-one.mp4` (`styly/refs/product-3d-noir-halcyon-sheet.jpg`).
- **Pocit:** prémiový hardware, „inženýrství ve vrstvách“, ticho a přesnost.
- **Kompozice:** produkt uprostřed v černé prázdnotě, slabý kužel světla, nad ním wordmark s velkým prostrkáním a pod ním serifová kurzíva (tagline).
- **3D:** renderuje Blender (Cycles) na Jirkově PC přes Blender MCP; Remotion dostane PNG sekvenci s alfou a přidá typografii, popisky, zrno a zvuk. Explodovaný pohled po svislé ose, vnitřní oranžová záře s bloomem, pomalý orbit.
- **Vždy:** jeden světelný akcent (#FF7A1A), popisky dílů tenkou linkou, žádný střih kratší než 1,5 s.
- **Nikdy:** barevné pozadí, UI karty, bounce, fotoreal v three.js.

### soft-3d-clay – Soft 3D Clay · `3d` · návrh
- **Pocit:** hravá stavebnice, srozumitelné a přátelské.
- **Kompozice:** izometrické „ostrůvky“, kamera mezi nimi panuje místo střihů; jeden hlavní objekt v akcentu.
- **3D:** jednoduché matné scény přímo v `@remotion/three` (izometrie a matné materiály three.js zvládne dobře); hero objekty Blender nebo 3D ikony z knihoven.
- **Vždy:** squash při dopadu, objekty se vznáší, měkké stíny.
- **Nikdy:** fotoreal, tmavé pozadí, ostré stíny.

### ink-sketch – Ink Sketch · `2d` · návrh (z OpenMontage)
- **Pocit:** chytrá kresba tuší, absurdní mašinky vysvětlují abstraktní myšlenku.
- **Zdroj:** engine `ink-theater/` v OpenMontage (tahy štětcem, „vaření“ čar, pružiny, IK maskota, skladebné díly mašinek). Běží v HyperFrames; pro továrnu se primitiva převedou do Remotion (licence MIT, zachovat credit z `THIRD_PARTY_NOTICES.md`).
- **Vždy:** černá tuš na papíře, jedna červená věc, čáry se vaří i v klidu. **Nikdy:** fotky, barevné plochy, AI obrázky.

### watercolor-storybook – Watercolor Storybook · `2d` · návrh (z OpenMontage)
- **Pocit:** poetické vyprávění, malované krajiny, zlaté světlo.
- **Zdroj:** playbook `anime-ghibli.yaml`, přejmenovaný a očištěný: prompty nejmenují žádné studio ani jeho postavy.
- **Vždy:** 2–3 varianty obrazu na scénu se prolínají, paralaxa 3 vrstev, částice. **Nikdy:** rychlé střihy, UI, neon.

### blueprint-diagram – Blueprint Diagram · `2d` · návrh (z OpenMontage)
- **Pocit:** technická přesnost, profesorský klid.
- **Zdroj:** playbook `minimalist-diagram.yaml`, doplněný o mřížku a pravidla kreslení.
- **Vždy:** diagram se kreslí postupně, jediný červený akcent, ≥ 30 % prázdné plochy, kontrast textu 7:1. **Nikdy:** barevné výplně, 3D, bounce.

### flat-neon – Flat Neon · `2d` · návrh (z OpenMontage)
- **Pocit:** rychlé, energické tipy pro sociální sítě.
- **Zdroj:** playbook `flat-motion-graphics.yaml`; vlastní `sky-spectrum.yaml` je tu jako **varianta palety** (`variants.sky-spectrum`), ne samostatný styl.
- **Vždy:** překmit při nástupu, max 4 barvy na snímku. **Nikdy:** papír, akvarel, pomalé prolínání.

**Co z OpenMontage nepřebírám:** `clean-professional` (obecný korporátní vzhled – přesně ten generický look, který chceme opustit) a `premium-minimalist` (pokrývá ho `swiss-editorial`; z jeho „taste profile“ beru do bible pravidla anti-patternů a „jeden fokální objekt na snímek“). Z OpenMontage dále beru techniky, ne styly: syntetické nahrávky terminálu a UI (`TerminalScene`, `ScreenshotScene` → scény `UIMock`, `TerminalMock`), postup 3D světů (Blender/three.js) a „animated drawing“ (rozpohybování kresby přes mocap).

### paper-thread (převzít z větve `add-paper-thread-profile`)
Profil má vlastní `STYLE.md`, `STORY.md`, `ADAPTATION.md`, `tokens.json`, `motion.json`. Fáze 2 je převede do `style.json` v2 beze změny identity (jedna nekonečná papírová plocha, jedna červená nit, halftone výstřižky, zúžené verzálky, „hold, then travel“).

## 4. Rozšiřitelná knihovna stylů (registr)

Knihovna stylů je **otevřená složka**, ne seznam v kódu. Nový styl = nová složka; engine, Studio i lint ho najdou samy.

```
styles/<id>/
├── style.json        tokeny v2 (povinné, validuje zod)
├── bible.md          pocit, kompozice, typografie, vždy, nikdy, ukázková scéna (povinné)
├── refs/             6–10 referenčních snímků (povinné pro status ≥ ready-for-build)
├── preview/          hero-9x16.png, hero-16x9.png, loop.mp4 (generuje `vf style preview`)
├── character/        jen kind=character: sheet.png, pózy/*.png, výrazy/*.png, visemy/*.png, rig.json
├── scenes/           volitelné: scény specifické pro styl (registrují se jako `<id>/<Scene>`)
└── primitives/       volitelné: signature moves, které nejsou v sdílené knihovně
```

**Registr:** `engine/src/style/registry.ts` při buildu projde `styles/*/style.json` (glob), validuje je a vygeneruje `styles.index.json` (id, název, druh, stav, formáty, náhled). Studio galerie i `vf` čtou jen tento index. Žádný import stylu se nepíše ručně.

**Dědění a varianty:** `extends: "<id>"` = nový styl přebírá vše a přepisuje jen uvedené klíče (hluboké sloučení). `variants` = barevné nebo texturové varianty jednoho stylu (např. `flat-neon` → `sky-spectrum`); ve Studiu se vybírají jako „barevná varianta“ pod kartou stylu.

**Jak přidat styl (3 cesty, všechny končí stejně):**

| Cesta | Příkaz | Co udělá |
|---|---|---|
| Z reference (video, reel, obrázky) | `vf style new <id> --from-ref <soubor|URL…>` | Claude udělá rozbor (vidIQ / snímky / rea-video), změří barvy pipetou, navrhne `style.json` + `bible.md` se `status: draft` |
| Z OpenMontage playbooku | `vf style import openmontage <cesta.yaml>` | převod YAML → v2 podle tabulky níže; chybějící pole označí `TODO` a styl zůstane `draft` |
| Z existujícího stylu | `vf style new <id> --extends <id>` | kopie s dědičností; mění se jen to, co se liší |

Pak vždy: `vf style validate <id>` → `vf style preview <id>` (hero still + 4s loop „Proč *černé díry* nejsou díry“) → Claude porovná náhled s `refs/` na kontaktním archu → Jirka schválí ve Studiu (`status: approved`). Chybějící signature moves se implementují jako primitiva dřív, než styl smí do produkce.

**Převod OpenMontage YAML → style.json v2:**

| OpenMontage | style.json v2 |
|---|---|
| `identity.name/mood/best_for` | `name`, `summary`, `bestFor` |
| `visual_language.color_palette` | `palette` (`background→bg`, `text→ink`, `muted→inkMuted`, `primary[0]→surface/ink podle jasu`, `accent[0..]→accent, accent2…`) |
| `visual_language.composition/texture` | text do `bible.md`; `texture.base` ručně (TODO) |
| `typography.headings/body/code` | `type.display/body/mono`; `scale_system` → přepočet `scale9x16/16x9` z body 40 px |
| `motion.animation_style` | `motion.springs` (spring(m, s, d) → mass/stiffness/damping) nebo `easing` |
| `motion.pacing_rules` | `qa.minSceneMs`, `qa.maxStaticMs`, `frames30.hold`, `transitions.frames` |
| `motion.entrance/exit/transitions` | `signatureMoves` (návrh), `transitions.allowed` |
| `audio.*` | `audio.music/sfx/vo` |
| `asset_generation.image_prompt_prefix` + `consistency_anchors` | `aiPromptSuffix` (přesunout na konec promptu) + `paletteRules` |
| `quality_rules`, `color_rules` | `qa` + `paletteRules` |
| chybí v OM | `signatureMoves`, `forbiddenMoves`, `layout.safe*`, `captions.variant`, `scenes.recommended/forbidden` → TODO pro Clauda + Jirkovo schválení |

**Ve Studiu:** poslední karta galerie je „+ Nový styl“: nahraj referenci (video/obrázky) nebo vyber existující styl k odvození. Studio zapíše požadavek do `project.json.requests[]` a Claude spustí `vf style new`. Do schválení se styl ukazuje s odznakem „návrh“.
