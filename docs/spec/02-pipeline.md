# Pipeline: skript → VO → storyboard → assety → render → QA

Každá fáze má vstup, výstup, příkaz `vf` (stejný jako tlačítko ve Studiu) a podmínku dokončení. Fáze se zapisují do `project.json.stages`. Fáze označené 💰 stojí kredity a **vyžadují bránu** (`vf gate` vrací chybu, když schválení chybí nebo se storyboard od schválení změnil – princip převzatý z `valdez-reel-studio/scripts/projekt.py`, implementovat znovu v `cli/`).

| # | Fáze | Kdo | Příkaz | Výstup | Hotovo, když |
|---|---|---|---|---|---|
| 0 | Založení | Studio průvodce / Claude | `vf init <slug> --format explainer --style swiss-editorial --ratio 9:16` | `project.json` | soubor validní proti schématu |
| 1 | Brief a rešerše | Claude | – | `brief.md`, `fakta.md` (zdroj + datum u každého tvrzení) | Jirka nemá námitky (ne brána) |
| 2 | Skript | Claude → Jirka | `vf script check` | `script.md` | beaty mají 1 myšlenku, ≤ 22 slov, délka odhadnutá 2,6 slova/s v češtině |
| 3 | Storyboard (návrh) | Claude | `vf sb validate`, `vf sb render-md` | `storyboard.json` | validace bez chyb; každá scéna má typ z katalogu kompatibilní se stylem |
| 3b | Plán vlastních MG | Claude | `vf mg plan` | `mg[]` ve storyboardu (hero a fillery, viz `07`) | hero ≥ ⌈délka/20 s⌉; každá volná plocha > 18 % má filler |
| 3c | Prompty prvků MG pro Flow | Claude → Jirka | `vf mg prompts` | karty promptů po vrstvách; soubory v `assets/inbox/` | každý prvek má soubor nebo „vektorově z kitu“ |
| 3d | Stavba MG | Claude | `vf mg build <id>` | `projects/<slug>/mg/*.tsx`, still, 3s náhled | skládá Flow prvky + kit z tokenů stylu; náhled prošel testy z `07` §7 |
| 4 | Kandidáti assetů | server (zdarma) | `vf assets search` | `assets/candidates.json` | každý slot má ≥ 6 kandidátů nebo poznámku „generovat AI“; sloty se `subject` prošly řetězcem Asset Forge (`04` §11) |
| 4b | Prompty pro Flow (zdarma) | Claude → Jirka | `vf assets prompts`, `vf assets ingest` | karty promptů; soubory z `assets/inbox/` přiřazené ke slotům | každý AI slot má buď soubor z Flow, nebo je označený pro placenou generaci ve fázi 10 |
| 5 | Výběr grafiky | **Jirka ve Studiu** | – | `chosen` v každém slotu | žádný slot bez volby |
| 6 | Náhled zdarma | engine | `vf stills`, `vf sheet` | `qa/contact-sheet-*.jpg` | Jirka viděl arch |
| 6b | Schválení MG konceptů | **Jirka** | `vf mg sheet` | `qa/mg-sheet.jpg` | Jirka schválil, změnil nebo škrtl koncepty |
| 7 | **Schválení** | Jirka | `vf approve --quote "…" --limit 40` | `gate` v `project.json` | výslovný souhlas |
| 8 | 💰 Hlas | Claude/server | `vf vo` | `audio/vo.mp3`, `audio/vo.words.json` | časy slov existují |
| 9 | Časování | engine | `vf timing` | `timings.json` | každá scéna ≥ min. délka stylu; žádné mezery |
| 10 | 💰 AI assety, 3D a avatar | Claude | `vf gen <slot>` (zapisuje job ID), `vf 3d render <slot>` (Blender na PC) | soubory v `assets/` | `assets.json` má soubor + job ID / cestu renderu |
| 11 | 💰 Hudba a SFX | Claude/server | `vf audio` | `audio/music.mp3`, `audio/sfx/*` | mix −14 LUFS, VO −6 dB nad hudbou |
| 12 | QA lint | engine | `vf qa` | `qa/lint.json` | 0 chyb |
| 13 | Render | engine | `vf render --ratio all` | `out/video-9x16.mp4`, `out/video-16x9.mp4`, `captions.srt`, `poster.jpg` | soubory existují, ffprobe sedí |
| 14 | Finální kontrola | Claude + Jirka | `vf rubric` | `qa/rubric.json` | průměr ≥ 4,0 a žádné kritérium < 3 |

## Klíčová pravidla toku

0. **Style frame first** (poučení z handoffu: V01 sluchátek postavil 300 snímků na neověřeném vzhledu). Před animací se schvalují statické klíčové snímky (fáze 6). U nového stylu nebo nového typu scény nejdřív 1 hero still → schválení → teprve pak pohyb.

1. **Hlas první, pak vše ostatní.** Skutečné časy slov z VO určují délky scén (`vf timing`). Scény se nikdy nečasují odhadem po vygenerování hlasu.
2. **Dvoufázové assety.** Nejdřív kandidáti zdarma (knihovny), Jirka vybírá. AI generace jen tam, kde knihovna nemá vhodný prvek nebo to Jirka chce. Generovaný obrázek vždy s `style.aiPromptSuffix`.
3. **Storyboard je jediný zdroj pravdy.** Studio i Claude zapisují do stejného `storyboard.json`; každý zápis zvedá `revision`. Claude nikdy nemění `chosen` nastavené Jirkou.
4. **Náhled bez kreditů před schválením:** stills z engine se zástupnými assety (šedé bloky s popiskem slotu) a s dočasným TTS (systémový nebo žádný – časování podle 2,6 slova/s).
5. **Dva poměry z jednoho storyboardu.** Scény jsou psané responzivně: rozměry z `useVideoConfig()`, rozložení podle `ratio` (9:16 → SplitV, 16:9 → SplitH nebo Full). Storyboard může mít `overrides["16:9"]` na úrovni scény.

## Časování VO → scény (algoritmus `vf timing`)

1. ElevenLabs TTS s časovými značkami (endpoint `with-timestamps`, nebo `creative_transcribe_audio` na hotovém MP3) → `vo.words.json` (`text, startMs, endMs`).
2. Každá scéna má v `vo` přesný úsek skriptu. Zarovnej slova scény na slova VO (normalizace: malá písmena, bez interpunkce; tolerantní porovnání Levenshtein ≤ 1 na slovo).
3. `start = první slovo scény − style.timing.leadInMs` (výchozí 150 ms), `end = start další scény`. Poslední scéna `+ style.timing.tailMs`.
4. Pokud scéna < `style.timing.minSceneMs`, sluč ji s následující (varování v lintu).
5. Zvýrazněná slova (`emphasis[]`) dostanou framy jejich startu → scény na ně časují údery (pop, podtržení, číslo).

## Titulky

- Jedna komponenta `Captions` s variantami podle stylu (`style.captions.variant`): `pill-word` (R2), `karaoke-pill` (R5), `seam-keyword` (R3), `lower-sentence`, `none`.
- Zdroj: `vo.words.json` → `@remotion/captions` `createTikTokStyleCaptions` (skupiny po `style.captions.maxWords` slovech).
- Export `captions.srt` vždy (i když jsou titulky vypálené).

## Avatar a mluvčí

- `avatar.mode = heygen`: Claude připraví skript scén s mluvčím, Jirka vygeneruje v HeyGen (nebo přes API s klíčem v `.env`), soubor nahraje do `assets/avatar.mp4`. Avatar je **jeden souvislý klip přes celé VO**, rozložení ho jen ořezává/přesouvá.
- `avatar.mode = lipsync`: creative-claw `lip_sync_video` na existujícím záběru + VO.
- `avatar.mode = real`: Jirkovo natočené video; VO = zvuk videa; časy slov přepisem.
- Vrstva mluvčího v rozložení SplitV: `objectFit: cover`, obličej ve vodorovné třetině (ruční `focusY` v project.json), nikdy text přes obličej (lint kontroluje bbox obličeje z MediaPipe, viz QA).

## Fotorealismus a 3D

**3D jde a má v továrně dva druhy stylů** (`kind: 3d`): `product-3d-noir` (podle videa HALCYON ONE) a `soft-3d-clay`. Kudy se renderuje:

| Co | Čím | Proč |
|---|---|---|
| Fotoreal / prémiový produkt, explodovaný pohled, sklo, kov, záře | **Blender Cycles na Jirkově PC** – Blender MCP je na jeho počítači připojený; Claude staví scénu Python kódem (`execute_blender_code`), renderuje PNG sekvenci s alfou | plošná světla, GI, odrazy, bloom; na PC je GPU |
| Stylizované 3D (izometrie, clay, karty, perspektivní podlaha) | `@remotion/three` nebo CSS 3D přímo v engine | matné materiály a jednoduché světlo three.js zvládne, render je deterministický |
| Reálný objekt (Starship) ve 3D | model ze Sketchfab / NASA 3D → Blender | přesnost tvaru |
| Rychlý 3D dojem bez modelu | AI obraz → AI video (orbit), nebo Higgsfield `generate_3d` | 💰, jen hero momenty |

Postup 3D slotu: `vf 3d scene <slot>` (Claude napíše `scene.py` pro Blender: model, materiály ze `style.render3d`, světla, kamera s klíčovými snímky podle `timings.json`) → `vf 3d preview` (1 still, **style frame first**) → schválení → `vf 3d render` (PNG s alfou do `assets/3d/<slot>/`, resume po přerušení) → Remotion `<Img>` sekvence + typografie. `.blend` a `scene.py` se commitují, aby šel render zopakovat.


three.js v Remotion **nepoužívat na fotoreal** (post-mortem V01: chybí plošná světla, GI, odrazy; sandbox bez GPU). Stylizované 3D (karty, klávesy, perspektivní podlaha) přes CSS 3D transformace nebo `@remotion/three` s jednoduchými materiály je v pořádku. Fotoreal produkt → Blender (Cycles) na Jirkově PC nebo AI obraz/video, Remotion jen kompozice, grade, typo, zvuk.

## Postava stylu (`presenter: character`, např. jirka-toon)

1. **Character sheet jednou:** z Jirkova obrázku Claude připraví prompty a Jirka v Google Flow (Nano Banana, reference = původní obrázek) vygeneruje sheet: 12 póz, 6 výrazů, 6 visem úst, vše na čistém pozadí. Po schválení se uloží do `styles/jirka-toon/character/` a **už se negeneruje znovu**.
2. **Rozřezání na rig:** `vf character rig jirka` odstraní pozadí, z póz vyřízne hlavu, paže a ústa (poloautomaticky; Jirka/Claude doladí pivoty v `rig.json`).
3. **Animace v Remotion (zdarma, deterministicky):** výměna póz na zvýrazněná slova, dýchání, gesta paží přes rig, ústa podle visem z `vo.words.json` (fonémy z textu → visema, 60–90 ms na slovo).
4. **Volitelně lipsync video (💰):** pro dlouhé mluvení v detailu: póza → creative-claw `lip_sync_video` / Higgsfield s Jirkovým klonovaným hlasem. Výsledek se vloží jako vrstva postavy.
5. **Nové pózy** (jen když v sheetu chybí): Flow s character sheetem jako referencí → kontrola invariantů (kšiltovka, brýle, košile, řetízek) → přidání do sheetu.

## Dokument se záběry

- Sloty `footage` hledají postupně: Wikimedia Commons → NASA/LoC/Internet Archive (public domain archiv) → Pexels/Pixabay → Shutterstock MCP (placené, jen se souhlasem) → AI video (Higgsfield/Kling, prompt přes `cinema-worldbuilder-pro-20` / `omni-video-director`).
- Každý záběr projde `style.footageGrade` (LUT/CSS filtr: kontrast, saturace, tón) a dostane rámování stylu (papírová fotka, okno, plné).
- Archiv a generované záběry se **v jednom videu nemíchají bez označení**: AI záběr historické události dostane štítek „ilustrační rekonstrukce“ (pravidlo poctivosti).
