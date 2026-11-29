# Plán fáze 2 (pro implementujícího agenta)

Pracuješ podle tohoto souboru krok za krokem. Každý krok má **akceptační kritérium**; dokud neplatí, nepokračuj. Po každém milníku: commit + push do větve `video-factory` v repu `exonvaldez90-hue/motion-graphics-studio` a krátké hlášení Jirkovi (co hotovo, čím ověřeno, odkaz na snímky). Nic nenechávej jen v sandboxu.

**Pevná pravidla:**
- Valdez styl a Valdez Video design system **nepoužívat** (Jirkovo rozhodnutí). Žádné tokeny, šablony ani fonty z nich.
- Produkt se jmenuje **VALDEZ STUDIO**: název v UI Studia (titulek okna, hlavička), v `package.json` `"description"`, v README repa a v SKILL.md. Je to jen jméno; vzhled Studia je neutrální tmavé UI podle M7, žádné Valdez barvy ani logo.
- Všechny hodnoty vzhledu jen ze `style.json` (viz `03-styly.md` §2). Lint `no-raw-style-values` musí projít.
- Před napsáním Remotion kódu načti skill `remotion-motion-graphics` a `remotion:remotion-best-practices`; dodrž jejich pravidla.
- Žádná placená generace (ElevenLabs, Higgsfield, Shutterstock…) bez Jirkova výslovného souhlasu v konverzaci.
- Nepřidávej závislosti mimo seznam níže bez vysvětlení.
- Když si nejsi jistý vzhledem, vyrenderuj still a podívej se na něj (Read obrázku). Nikdy nehlas „hotovo“ bez stillů.

Stack: Node 22 LTS, pnpm workspaces, TypeScript strict, Remotion (poslední stabilní 4.x), React 19, zod, Vite, Hono, Playwright (už v prostředí), ffmpeg. Balíčky engine: `remotion @remotion/cli @remotion/player @remotion/renderer @remotion/transitions @remotion/paths @remotion/shapes @remotion/noise @remotion/lottie @remotion/google-fonts @remotion/captions @remotion/layout-utils @remotion/motion-blur d3-geo topojson-client world-atlas zod`.

---

## M0 · Repo a kostra (½ dne)

1. Naklonuj repo, vytvoř větev `video-factory` z `main`. Mergni do ní `origin/add-paper-thread-profile` (bez konfliktů – jen přidává soubory). Do `docs/spec/` zkopíruj celou tuto specifikaci (`/mnt/project-files/video-factory/`).
2. Založ pnpm workspace `engine/ studio/ server/ cli/ qa/ styles/ projects/` podle `01-architektura.md` §3. `projects/*/` kromě `project.json`, `storyboard.json`, `script.md`, `brief.md` do `.gitignore`.
3. Zkopíruj `styly/*.json` do `styles/<id>/style.json`, bible z `03-styly.md` do `styles/<id>/bible.md`, `styly/refs/*` do `styles/<id>/refs/`.
4. **Akceptace:** `pnpm i && pnpm -r build` projde; `pnpm --filter engine remotion compositions` vypíše `StyleGallery`.

## M1 · Stylový systém (2 dny)

1. `engine/src/style/types.ts`: TypeScript typ `StyleTokens` + zod `StyleSchema` přesně podle `03-styly.md` §2 (včetně `kind`, `status`, `extends`, `variants`, `character`, `render3d`). `engine/src/style/registry.ts` načte `styles/*/style.json` globem a vygeneruje `styles.index.json` (03 §4). `pnpm test:schema` validuje všech 13 souborů.
2. `StyleProvider` + `useStyle()` + `useRatio()` (vrací `'9:16'|'16:9'` z rozměrů) + `f(frames30)` převod snímků + `ease(name)` → `Easing.bezier`.
3. Načítání fontů: mapování `family` → `@remotion/google-fonts/<Font>` s `latin-ext`; `waitUntilDone` přes `delayRender`.
4. Primitiva textu: `<Text variant>`, `<Em>`, `<Label>` (prefix, case, tracking).
5. `StyleBackground` se všemi texturami: `radial-light`, `paper`, `deep-gradient`, `solid+vignette`, `map`, overlaye `dotgrid`, `halftone-dots`, `halftone-on-photos` (filtr), `stars`, `latlong-grid`, `perspectiveGrid`, `bokeh`, `grain` (seedované), `vignette`, `glow`.
6. Composition `StyleGallery` (9:16 a 16:9, 4 s na styl): pro každý styl `kind: 2d` jedna „hero“ kompozice (styly `3d` a `character` mají vlastní milníky M10 a M11): label + titulek se zvýrazněným slovem + jedna karta/prvek + titulky + pozadí. Obsah: „Proč *černé díry* nejsou díry“ (stejný text pro všechny styly, ať jde porovnat).
7. **Akceptace:** `pnpm gallery` vyrenderuje `out/style-gallery-9x16.mp4` a 6 hero stillů. Kontaktní arch stillů vedle referenčních snímků (sežeň je z referencí v `00-rozbor-referenci.md` – Jirka je může poslat) pošli Jirkovi a **počkej na schválení vzhledu stylů** (style frame first). Pořadí: nejdřív 6 stylů `ready-for-build`, pak 4 z OpenMontage (`draft`). Úpravy jen v `style.json`.

## M2 · Primitiva pohybu (2 dny)

Implementuj (každé jako komponenta s props a zod schématem, deterministické):
`Reveal` (opacity+y+blur/scale dle stylu), `Stagger`, `WordReveal`, `Typewriter`, `Counter` (tabular-nums), `DrawPath` (stroke-dashoffset, volitelný jitter pro „ruční“ čáru), `DrawStrike`, `Highlighter`, `Circle`/`HandCircle`, `Arrow` (čárkovaná se šipkou), `KenBurns`, `Breathe` (idle), `Glow`, `Card` (varianty podle stylu: glass, paperCut, hardShadow, window, flat3tone), `Pill`, `ChapterBar`, `Frame3D` (CSS 3D karta), `Key3D`, `RadarSweep`, `DateStamp`, `PixelSprite`, a přechody `blurDof`, `blurCross`, `slideStack`, `paperSlide`, `tearReveal`, `zoomThrough`, `circleIris`, `mapFly` (placeholder do M4), `hardCut`, `tabSwitch`, `dissolve`.
**Akceptace:** composition `PrimitiveCatalog` ukáže každé primitivum ve všech kompatibilních stylech; stills test projde; žádné porušení lintu kódu (M6 lint napiš už teď jako ESLint pravidla, viz `05-kvalita.md` §2).

## M3 · Katalog scén + rozložení (4 dny)

Každá scéna v `engine/src/scenes/<Name>/`: `index.tsx`, `schema.ts` (zod, včetně popisů polí – Studio z nich generuje formulář), `defaults.ts`, `README.md` (k čemu, které styly, ukázkový JSON). Seznam a props:

| Scéna | Props (zkráceně) | Styly |
|---|---|---|
| `TitleCard` | label?, title (s `*slovo*` = zvýraznění), subtitle? | vše |
| `ChapterTitle` | index, title, total | dark-tech, swiss, war-room |
| `Stat` | value (číslo), prefix?, suffix?, label, source | vše |
| `DialStat` | value, unit, label | dark-tech |
| `StatSerif` | value, label | neo-brutal, swiss |
| `BarChart` / `LineChart` | series[], unit, source, highlightIndex | vše (vzhled dle stylu) |
| `CompareCards` | left{title,items}, right{…}, verdict | vše |
| `CompareSlider` | beforeAsset, afterAsset, labels | swiss, dark-tech |
| `Checklist` / `StrikeList` | items[{text, state: on|off|struck}] | swiss, neo-brutal |
| `ToggleList` | header, items[{name, on}] | swiss |
| `ChatBubbles` | messages[{side, text}] | swiss, dark-tech |
| `UIMock` | asset (screenshot/video), highlights[{x,y,w,h,label}], cursorPath? | swiss, dark-tech, neo-brutal |
| `TerminalPrompt` | prompt, output?, typingSpeed | dark-tech, neo-brutal |
| `NodeFlow` | nodes[{id, label, icon}], edges[[a,b]], activeOrder[] | dark-tech, kosmo |
| `KeyCombo` | keys[] | dark-tech |
| `BentoGrid` | tiles[{asset|icon, title, size}] | dark-tech, neo-brutal |
| `PerspectiveStage` | cards[{asset, title}], cameraPath | dark-tech |
| `TabPanel` | tabs[], active, content (vnořená scéna) | neo-brutal |
| `WeekCalendar` / `ThumbnailWall` | items[] | neo-brutal |
| `PixelMascot` | pose, text? | neo-brutal |
| `CollageBoard` | pieces[{asset, x, y, rot, note?}], cameraPath | vox |
| `DocumentZoom` | asset, focusRect, highlightText | vox, war-room |
| `PhotoCutout` | asset (s odstraněným pozadím), caption | vox |
| `QuoteCard` | quote, author, role, portrait? | vox, swiss, war-room |
| `MapAnnotate` | region (ISO kódy / bbox), markers[], labels[], highlight[] | vox, war-room, kosmo |
| `MapFly` | keyframes[{center:[lon,lat], scale}], layers | war-room, vox |
| `MapRoute` | path[[lon,lat]], side?, label, arrow | war-room, vox |
| `RadarHUD` | center, targets[], date? | war-room |
| `PortraitCallout` | asset, name, role, side | war-room, vox |
| `ForceCompare` | sideA{name, items[{icon,count}]}, sideB{…} | war-room |
| `Timeline` | events[{date, label, asset?}], active | vše |
| `ArchiveFootage` | asset, inMs, outMs, label (vč. „ilustrační rekonstrukce“) | war-room, vox, documentary |
| `LowerThird` | name, role, side? | vše |
| `CosmicScene` / `PlanetIntro` / `ScaleCompare` | objects[{shape, color, size, label}] | kosmo |
| `ProcessFlow` | steps[{icon, label}] | kosmo, swiss, neo-brutal |
| `CharacterExplain` | character (vlastní SVG postava), speech | kosmo |
| `FullMedia` | asset (foto/video/AI), overlayTitle?, kenBurns | vše |
| `Speaker` | jen mluvčí přes plochu (avatar/real), titulky | vše |
| `EndCard` | title, cta, handle | vše |

Rozložení (`engine/src/layouts/`): `Full`, `SplitV` (ratio ze stylu, šev s klíčovým slovem nebo titulky), `SplitH` (16:9: grafika vlevo 60 %, mluvčí vpravo), `Window`, `Bubble`, `Alternating`. Rozložení obalí scénu a vrstvu mluvčího (`assets/avatar.mp4`, `focusY`).

Composition `SceneCatalog`: každá scéna × každý kompatibilní styl × oba poměry, 3 s.
**Akceptace:** `pnpm test:stills` projde; kontaktní arch `SceneCatalog` pro 2 styly pošli Jirkovi; Claude nejdřív sám ohodnotí arch podle `05-kvalita.md` §5 a opraví vše < 4.

## M4 · Assety a mapy (3 dny)

1. `server/adapters/`: `iconify`, `lottiefiles`, `openverse`, `wikimedia`, `nasa`, `loc`, `pexels` (klíč), `pixabay` (klíč), `localBroll` (složka na disku s CSV katalogem), `upload`. Rozhraní viz `04-knihovny-assetu.md`. Každý `download` zapisuje licenci do `assets.json`.
2. `qa/recolor-lottie.ts`, `qa/recolor-svg.ts` (přebarvení na paletu), `qa/halftone.ts` (rastr na fotky), odstranění pozadí přes `rembg` (Python, volitelné).
3. `MapCanvas` + `MapFly` + `MapRoute` + `MapAnnotate` nad world-atlas/Natural Earth a d3-geo. Kamera = interpolace `center`/`scale` s easingem stylu.
4. `vf assets search <slug>` naplní `candidates.json` pro každý slot (≥ 6 kandidátů, nebo poznámka).
5. **Akceptace:** demo storyboard `projects/demo-war-room/` (Bitva o Midway, 45 s, 9:16) má všechny sloty s kandidáty z volných zdrojů a licencemi; still `MapRoute` vypadá jako taktická mapa podle bible.

## M5 · Pipeline CLI + hlas + časování (3 dny)

1. `cli/` příkazy: `init, script check, sb validate, sb render-md, assets search, stills, sheet, approve, gate, vo, timing, gen, audio, qa, render, rubric, status`. Stav v `project.json` (`stages`, `log`). Brána: `approve` uloží citaci, sha256 celého `storyboard.json`, limit kreditů; `gate` porovná hash a vrátí exit 1, pokud nesedí.
2. `vf vo`: přes ElevenLabs (MCP v konverzaci, nebo API klíč) – výstup `vo.mp3` + `vo.words.json`. Bez klíče: `--dry` použije odhad 2,6 slova/s.
3. `vf timing`: algoritmus z `02-pipeline.md`.
4. `Captions` se všemi variantami (`pill-word`, `karaoke-pill`, `seam-keyword`, `lower-sentence`) z `@remotion/captions`.
5. Composition `Video` = f(project, storyboard, timings) pro oba poměry. `vf render --ratio all`, export `captions.srt`, `poster.jpg`.
6. **Akceptace:** demo projekt v každém ze 3 stylů (swiss, dark-tech, war-room) dá kompletní video s dočasným VO (`--dry` nebo Jirkou schválený hlas) a titulky přesně na slova (R09).

## M6 · QA (2 dny)

Implementuj všechny kontroly z `05-kvalita.md` (SB01–SB11, lint kódu, R01–R12, kontaktní archy, rubric). `vf qa` vrací exit 1 při chybě.
**Akceptace:** záměrně rozbitý storyboard (text přes obličej, přetečení, lineární easing, nízký kontrast) vyhodí odpovídající chyby; demo projekty projdou.

## M7 · Studio (4 dny)

Vite + React + `@remotion/player`; server Hono na 5174. Obrazovky podle `01-architektura.md` §5:
1. Průvodce (formát → styl s živými náhledy ze `StyleGallery` → poměr/rozložení → téma/délka/hlas/avatar).
2. Skript editor po beatech + „požadavek pro Clauda“ (zapisuje `project.json.requests[]`).
3. Storyboard: časová osa karet se stillem; panel scény s formulářem ze zod schématu; **sloty assetů s mřížkou kandidátů** (výběr, nahrát vlastní, „vygenerovat AI“ = požadavek pro Clauda).
4. Náhled: Player s VO; přepínač poměru; porovnání stylu (neukládá).
5. Kontrola: QA výsledky se snímky; rubric formulář.
6. Schválení a render (volá CLI).
Vzhled Studia: neutrální tmavé UI (nesoutěží s náhledem), čeština.
**Akceptace:** Jirka založí projekt v průvodci, vybere grafiku ve 3 slotech a uvidí náhled bez zásahu do souborů. Playwright e2e test tohoto toku.

## M8 · Skill `video-factory` pro Clauda (1 den)

`skill/video-factory/SKILL.md` (česky): kdy se použije, fáze a jejich příkazy `vf`, brána, pravidla (hlas první, style frame first, licence, poctivost hlášení, commit+push), jak psát storyboard (odkaz na schémata a README scén), jak psát AI prompty (skilly `cinema-worldbuilder-pro-20`, `banana-pro-director-20`, `omni-video-director` + `aiPromptSuffix`). References: formáty (struktury beatů), katalog scén (generovaný z README scén skriptem), styly (generované ze `style.json`).
**Akceptace:** nová Claude session jen se skillem a repem vyrobí 30s explainer bez mluvčího (`presenter: none`, `structure: list`) v dark-tech od tématu po render (s VO `--dry`) bez dotazů na architekturu.

## M9 · Převod zbylých profilů (volitelné, 2 dny)

`paper-thread` → v2 (beze změny identity). `data-visualization`, `kinetic-typography`, `isometric` z `main` mají jen obecné tokeny – buď je dopracovat stejně podrobně jako 6 stylů zde (rozbor reference, měřené hodnoty), nebo je označit `status: draft` a ve Studiu skrýt.

## M10 · Asset Forge: tematické assety (3 dny)

1. Řetězec pro sloty se `subject` (`04-knihovny-assetu.md` §11): adaptéry archivů → 3D modely → AI; `accuracy` určuje povolené zdroje.
2. `vf assets prompts` (karty promptů pro Google Flow, název souboru = slot) a `vf assets ingest` (watcher `assets/inbox/`, přiřazení, licence, `treatment`).
3. Úpravy: `rembg`, `cutout-paper`, `halftone`, `duotone`, upscale, volitelně Depth Anything → 2,5D vrstvy (`ParallaxCutout` scéna).
4. Adaptéry `iconscout` (klíč), `sketchfab` (klíč, filtr CC), `polyhaven`, `nasa3d`; OpusClip motion assets jen přes MCP v konverzaci.
5. Studio: u slotu tlačítka „Kopírovat prompt“, „Otevřít Flow“, drag&drop souboru.
6. **Akceptace:** demo „Jak SpaceX přistává se Starshipem“ (45 s, 9:16, swiss-editorial): 6 slotů se Starshipem/Falconem má kandidáty z NASA/Wikimedia s licencí + 3 obrázky přes Flow inbox; všechny prošly `treatment`; SB12 projde.

## M11 · Styl s postavou `jirka-toon` (3 dny)

1. Character sheet: prompty pro Flow (reference = `styly/refs/jirka-toon-thumbnail.png`), Jirka vygeneruje 12 póz, 6 výrazů, 6 visem; uložit do `styles/jirka-toon/character/`. **Bez Jirkova schválení sheetu dál nepokračuj.**
2. `vf character rig`: rembg, vyříznutí hlavy/paží/úst, `rig.json` s pivoty.
3. Primitiva: `PaperTag` (štítek a štítek-šipka), `TornEdge`, `Stamp`, `MascotPop`, `PoseSwap` (smear 2 snímky), `MouthVisemes` (z `vo.words.json`), `Breathe`. Scény: `CharacterTalk`, `CharacterReact`, `TagTitle`, `RankList`, `ProductCutout`.
4. **Akceptace:** hero still a 4s loop podle ukázkové scény v bibli vedle původního obrázku na kontaktním archu; Jirka schválí (`status: approved`); 30s demo „3 nejsilnější Claude skilly“ s `--dry` VO.

## M12 · 3D styly (4 dny)

1. `blender/` šablony: `product_noir.py` (černá prázdnota, softbox, kov, perforace, emisní záře, explodovaný pohled podle seznamu dílů, orbit kamera) a `clay_iso.py`. Spouští se na Jirkově PC přes Blender MCP (`execute_blender_code`); render PNG s alfou, resume.
2. `vf 3d scene|preview|render <slot>`; časy kamery z `timings.json`.
3. Engine: `ImageSequence` vrstva, `Bloom` (jen na akcent), `PartCallout`, `Wordmark` (rozestup písmen); `soft-3d-clay` scény v `@remotion/three` (`IsoIsland`, `Object3DPop`, `Bar3D`).
4. **Akceptace:** 10s ukázka v `product-3d-noir` (vlastní jednoduchý produkt, ne kopie HALCYON) a 10s `soft-3d-clay`; stills vedle `refs/product-3d-noir-halcyon-sheet.jpg`; Jirka schválí.

## M14 · Vlastní motion graphics (4 dny, klíčová fáze)

Podle `07-vlastni-motion-graphics.md`. Jirka: odliší kanál od ostatních, nepodceňovat.

1. `engine/src/mg/kit/`: `Morph`, `Flow`, `Orbit`, `Mechanism`, `Counter`/`Bars`/`Dial`, `DrawGroup`, `Field`, `Reveal3D`, `MapZoom`, `Sidekick`, všechna z tokenů stylu a poměr-agnostická.
2. **Prvky z Google Flow:** `vf mg prompts` (prompty po vrstvách, referenční obrázek první vrstvy, `aiPromptSuffix`), ingest přes `assets/inbox/` z M10, vyříznutí a skládání do vrstev (`LayerStack`, parallax, křížový morph).
3. `<MGSlot rect>` a `freeRects[]` z layoutu scén (základ položen v M3); `vf mg plan|build|sheet|promote`; lint SB15/SB16, R14 (měření prázdné plochy na stillech), `qa mg-repeat`.
4. `docs/mg-library.md` (generovaný), šablona `projects/<slug>/mg/<id>.tsx`.
5. Skill `video-factory`: jak psát plán MG, tři testy z §7, slovník typů.
6. **Akceptace:** 40s video „Proč černé díry nejsou díry“ ve 2 stylech (9:16 a 16:9): ≥ 2 hero MG (koncept „jednosměrná membrána“ a „zpomalené hodiny“) a ≥ 4 fillery do skutečných volných ploch; Jirka schválí koncepty na `mg-sheet.jpg` (⏸) a výsledné video.

## M13 · Registr stylů a import (1 den)

`vf style new|import|validate|preview`, převod OpenMontage YAML podle tabulky v `03-styly.md` §4, Studio karta „+ Nový styl“. **Akceptace:** `vf style import openmontage C:/Users/PC/OpenMontage/styles/premium-minimalist.yaml` vytvoří validní `draft` s `TODO` jen u polí, která OpenMontage nemá; nový styl se bez úpravy kódu objeví ve Studiu.

---

## Odhad: sezení a kontrolní body (ne „dny“)

Jednotka je **sezení** = jedna session Claude Code s jedním milníkem nebo jeho částí, typicky 1–3 hodiny aktivní práce agenta, končí commitem a pushem. Odhady jsou hrubé; po M0 a M1 se přepočítají podle skutečně naměřeného času (zapisuj do `docs/progress.md`: milník, počet sezení, hodiny, co brzdilo).

| Milník | Sezení (odhad) | Kontrolní bod Jirky (⏸ = čeká se na něj) |
|---|---|---|
| M0 Repo a kostra | 1 | – |
| M1 Stylový systém | 2–3 | ⏸ schválení hero stillů 2D stylů |
| M2 Primitiva | 2 | – |
| M3 Katalog scén | 3–4 | ⏸ schválení kontaktního archu scén |
| M4 Assety a mapy | 2–3 | API klíče Pexels/Pixabay (volitelné) |
| M5 CLI, hlas, časování | 2–3 | ⏸ souhlas s placeným VO (jinak `--dry`) |
| M6 QA | 2 | – |
| M7 Studio | 3–4 | ⏸ vyzkoušet průvodce |
| M8 Skill | 1 | – |
| M9 Převod profilů | 1–2 | – |
| M10 Asset Forge | 2–3 | ⏸ vygenerovat obrázky ve Flow podle promptů |
| M11 jirka-toon | 2–3 | ⏸ character sheet ve Flow + schválení |
| M12 3D styly | 3–4 | ⏸ PC zapnutý s Blenderem při renderu; schválení stillů |
| M13 Registr stylů | 1 | – |
| M14 Vlastní motion graphics | 3–4 | ⏸ vygenerovat prvky MG ve Flow; schválení konceptů a ukázkového videa |
| **Celkem** | **~27–37 sezení** | ~9 zastávek |

Kalendářní délku určují hlavně zastávky ⏸, ne strojový čas. Pořadí dodávek: M0 → M1 (⏸ styly) → M2 → M3 (⏸ scény) → M4 → M5 (první celé video) → M6 → M10 → M14 (vlastní MG) → M11 → M7 → M8 → M12 → M13 → M9.
