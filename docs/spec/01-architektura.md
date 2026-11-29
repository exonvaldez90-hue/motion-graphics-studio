# Architektura (VALDEZ STUDIO)

## 1. Části systému

```
┌──────────────────────────── Jirkův počítač (nebo cloudová session s repozitářem) ────────────────────────────┐
│                                                                                                              │
│  STUDIO (webová appka, localhost:5173)          STUDIO-SERVER (Node, localhost:5174)                          │
│  ─ průvodce: formát → styl → poměr → téma       ─ čte/zapisuje projects/<slug>/project.json                  │
│  ─ galerie stylů (živé náhledy)                 ─ hledání assetů (Iconify, Pexels, Pixabay, Openverse,        │
│  ─ editor storyboardu po scénách                   Wikimedia, NASA, LoC, Lottie) → kandidáti                  │
│  ─ výběr grafiky ke scéně (mřížka kandidátů)    ─ stahování vybraných assetů do projektu + licence           │
│  ─ @remotion/player: živý náhled                ─ spouští: stills, kontaktní arch, render, QA lint            │
│  ─ QA panel, schválení, render                  ─ volitelně přímé API (ElevenLabs TTS s časy) přes .env      │
│                 │  REST/JSON                                  │ spawn                                         │
│                 └───────────────┬─────────────────────────────┘                                               │
│                                 ▼                                                                             │
│  ENGINE (Remotion projekt)                                                                                    │
│  ─ styles/<id>/style.json  → useStyle() hook (jediný zdroj vzhledu)                                           │
│  ─ primitives/  (animace, textury, rámy, titulky)  ← čtou tokeny                                              │
│  ─ scenes/      (~24 typovaných scén: Title, Stat, MapRoute, UIMock, Quote, Timeline…)                        │
│  ─ layouts/     (Full, Split 50/50 a 55/45, Okno, Bublina, Střídání)                                  │
│  ─ Composition "Video" = f(project.json, storyboard.json, timings.json)                                       │
│                                                                                                              │
│  CLAUDE (skill `video-factory`, Claude Code)                                                                  │
│  ─ rešerše, skript, storyboard (píše storyboard.json), prompty pro generace                                   │
│  ─ MCP: ElevenLabs (hlas, SFX, hudba), Higgsfield / Kling / creative-claw (AI záběry, obrázky, lipsync),     │
│         HeyGen (avatar), Shutterstock (stock), vidIQ (rozbor referencí)                                       │
│  ─ CLI `vf` (stejné příkazy jako tlačítka ve Studiu) → reprodukovatelnost                                     │
└──────────────────────────────────────────────────────────────────────────────────────────────────────────────┘
```

**Rozdělení rolí.** Claude rozhoduje o obsahu a navrhuje; Jirka ve Studiu vybírá a schvaluje; engine deterministicky renderuje. Všechny tři části sdílejí stav jen přes soubory v `projects/<slug>/` – nikdy přes paměť konverzace. Díky tomu může výrobu dojet slabší model a Jirka může kdykoli zasáhnout ve Studiu.

## 2. Proč Remotion jako jádro

- Jirka s ním už pracuje (skill `remotion-motion-graphics`, Remotion plugin) a existující repo `exonvaldez90-hue/motion-graphics-studio` už obsahuje knihovnu stylů. **Valdez Video design system a jeho šablony se záměrně nepoužívají** (Jirkovo rozhodnutí 28. 11. 2026).
- Deterministický render po snímcích, `@remotion/player` pro živý náhled v prohlížeči, oficiální balíčky: `@remotion/lottie`, `@remotion/transitions`, `@remotion/paths`, `@remotion/shapes`, `@remotion/noise`, `@remotion/three`, `@remotion/google-fonts`, `@remotion/captions`, `@remotion/layout-utils`, `@remotion/motion-blur`, `@remotion/media-utils`.
- Hotové knihovny komponent (MIT) se dají vzít jako výchozí bod: **Remocn** (935 komponent, shadcn registry), **@curvable/motion** (14 prémiových scén, deterministické, jeden barevný knob), **Clippkit**, **remotion-bits**. Pravidlo: komponenta se převezme, **přepíše na tokeny stylu** a teprve pak smí do knihovny.
- Ostatní nástroje mají místo, ale ne jako jádro: `motion-reel` a `animation-studio` (canvas filmy) zůstávají pro samostatné promo/hudební věci; HyperFrames (HeyGen) jen pokud Jirka chce sdílený projekt v HeyGen cloudu.

## 3. Adresářová struktura

Vše žije v repu `exonvaldez90-hue/motion-graphics-studio`, větev `video-factory` (stávající `.claude/skills/style/` zůstává a přechází na v2). **Pravidlo z handoffu:** kód se na konci každé session commitne a pushne do větve; nic nesmí zůstat jen v cloudovém sandboxu (HALCYON a VALDEZ V01 se tak ztratily).

```
motion-graphics-studio/
├── package.json              workspaces: engine, studio, server, cli
├── .env.example              PEXELS_API_KEY, PIXABAY_API_KEY, ELEVENLABS_API_KEY, HEYGEN_API_KEY (vše volitelné)
├── engine/                   Remotion projekt
│   ├── src/Root.tsx          registruje Composition "Video" (9:16 i 16:9) + "StyleGallery" + "SceneCatalog"
│   ├── src/style/            StyleProvider, useStyle(), načítání fontů, typy tokenů
│   ├── src/primitives/       Reveal, Stagger, Counter, DrawPath, KenBurns, Grain, Halftone, PaperTexture,
│   │                         DotGrid, PerspectiveGrid, Vignette, Glow, Frame, Pill, ChapterBar, Caption*, …
│   ├── src/scenes/           jedna složka na typ scény: index.tsx, schema.ts (zod), defaults.ts, README.md
│   ├── src/layouts/          Full, SplitV (50/50, 55/45), Window, Bubble, Alternating
│   ├── src/transitions/      podle stylu: blurDof, inkWipe, drawLine, mapFly, hardCut, slideStack, irisAvatar
│   └── public/               jen sdílené assety (fonty offline, textury); assety projektu jsou v projects/
├── styles/                   registr: <id>/style.json, bible.md, refs/, preview/, character/ (viz 03-styly.md §4)
├── blender/                  scene.py šablony pro 3D styly (spouští se na Jirkově PC přes Blender MCP)
├── studio/                   Vite + React + @remotion/player
├── server/                   Node (Hono/Express): REST API pro Studio, adaptéry assetů, spouštění renderu a QA
├── cli/                      `vf` příkazy (viz 02-pipeline.md), sdílí kód se serverem
├── qa/                       lint pravidla, kontaktní archy, hodnoticí tabulka
├── projects/<slug>/          stav jednoho videa (viz níže), mimo git kromě project.json a storyboard.json
└── skill/video-factory/      SKILL.md + references pro Claude (instaluje se jako skill)
```

### Složka projektu

```
projects/<slug>/
├── project.json        volby (formát, styl, poměr, jazyk, délka, hlas, avatar), stav fází, brána, log
├── brief.md            téma, cíl, publikum, zdroje (Claude)
├── script.md           skript rozdělený do beatů (Claude, Jirka schvaluje)
├── storyboard.json     scény: typ, props, assetové požadavky, přechody (zdroj pravdy pro render)
├── audio/vo.mp3        komentář; audio/vo.words.json (časy slov); audio/music.mp3; audio/sfx/*.mp3
├── timings.json        vypočtené začátky/konce scén ze slov VO
├── assets/             stažené a vygenerované soubory + assets.json (zdroj, licence, autor, URL, hash)
│   ├── inbox/          sem Jirka hází obrázky z Google Flow (Nano Banana); `vf assets ingest` je přiřadí ke slotům
│   └── 3d/<slot>/      PNG sekvence z Blenderu + scene.py
├── qa/                 contact-sheet-*.jpg, lint.json, rubric.json
└── out/                video-<ratio>.mp4, poster.jpg, captions.srt
```

## 4. Datový model (stručně, plná schémata v `schemata/`)

- **project.json**: `slug, title, language ("cs"), format, presenter, structure, style, ratio ("9:16"|"16:9"|"both"), layoutFamily ("A"|"F"|"K"), targetDuration, voice {provider, voiceId}, avatar {mode: none|heygen|lipsync|real, source}, brand {logo, ctaKeyword, overlay: bool}, gate {approved, quote, storyboardHash, creditLimit}, stages {<fáze>: pending|done|failed}, log[]`.
- **storyboard.json**: `scenes[]`, každá: `id, beat (odkaz do skriptu), vo (text), type (jeden z katalogu scén), layout, props (validováno zod schématem typu scény), assets[] {slot, kind: icon|photo|footage|map|lottie|ui|subject|model3d|render3d|character-pose|ai-image|ai-video|avatar, subject?, accuracy?: exact|representative|illustrative, treatment?, reference[]?, query, chosen?: assetId, prompt?}, transitionOut, emphasis[] (slova k zvýraznění), sfx[]`.
- **timings.json**: `scenes[] {id, startFrame, endFrame}`, `words[] {text, startMs, endMs}` – generuje `vf timing`, nikdy ručně.

## 5. Studio – obrazovky

1. **Nový projekt** (průvodce, 4 kroky): *Obsahový formát* (karty: Explainer, Dokument, Tutoriál, Příběh; pod kartou volba „Kdo je na obrazovce“: nikdo (faceless) / avatar / natočený Jirka / animovaná postava, a „Struktura“: klasická / výčet / srovnání) → *Grafický styl* (galerie ze `styles.index.json`, dnes 13 stylů ve skupinách 2D / 3D / s postavou, poslední karta „+ Nový styl“, každá karta = živý 4s loop z `StyleGallery`, u formátu jsou doporučené styly zvýrazněné) → *Poměr a rozložení* (9:16 / 16:9 / obojí; rodina A/F/K s náhledem) → *Téma, délka, hlas, avatar*. Výsledek: `project.json`.
2. **Skript**: text po beatech, Jirka edituje, tlačítko „Požádat Clauda o úpravu“ zapíše požadavek do `project.json.requests[]`.
3. **Storyboard**: časová osa scén (karty s náhledem stillu), u každé scény: typ scény (výběr z katalogu, kompatibilní se stylem), text VO, props formulář vygenerovaný ze zod schématu, **sloty assetů** s mřížkou kandidátů (8–12 z knihoven + „vygenerovat AI“ + „nahrát vlastní“). Výběr kandidáta = rozhodnutí Jirky, Claude ho nepřepisuje.
4. **Náhled**: `@remotion/player` celého videa s VO; přepínač 9:16/16:9; přepínač stylu (pro porovnání, nemění projekt dokud se nepotvrdí).
5. **Kontrola**: výsledky lintu (chyby/varování s odkazem na scénu a snímek), kontaktní arch, hodnoticí tabulka.
6. **Schválení a render**: tlačítko Schválit zapíše bránu (citace, hash storyboardu, limit kreditů); Render spustí finální render obou poměrů.

## 6. Napojení na stávající skilly

| Stávající | Role v továrně |
|---|---|
| repo `motion-graphics-studio` (skill `/style`) | **Domov továrny.** Továrna se staví v tomto repu na nové větvi. 7 profilů na `main` má jen obecné „starter tokens“ (všechny stejné 4 barvy, font „Project display sans“) – to je hlavní příčina generického vzhledu. Nahradí je `style.json` v2 z této specifikace (stejná ID kde se kryjí). Profil `paper-thread` (větev `add-paper-thread-profile`) je podrobný a kvalitní: doporučuji mergnout a převést do v2. |
| `valdez-reel-studio` | Jen technický princip: brána schválení s hashem storyboardu a zápis assetu „hotovo“ jen s existujícím souborem a job ID. Jeho šablony, tokeny a brand se **nepoužívají**. |
| `remotion-motion-graphics` | Jeho 10 nepřekročitelných pravidel jde do lintu (`05-kvalita.md`) a do pravidel pro psaní scén. |
| `omni-video-director`, `cinema-worldbuilder-pro-20`, `banana-pro-director-20` | Psaní promptů pro AI záběry a obrázky ve slotech `ai-video` / `ai-image`. Prompt musí obsahovat stylový dodatek ze `style.json.aiPromptSuffix`. |
| `remotion:*` plugin, `remotion:remotion-maps` | Reference API při psaní engine. |
| ElevenLabs MCP | VO (`creative_generate_speech`), přepis s časy slov (`creative_transcribe_audio`), SFX, hudba. |
| Higgsfield / Kling / creative-claw | AI záběry a obrázky; creative-claw `lip_sync_video` jako záloha avatara. |
| HeyGen (API/web) | Avatar Jirky (Exon). HyperFrames MCP je jiný produkt – na avatara se nepoužívá. |
| **OpenMontage** (`C:\Users\PC\OpenMontage`) | Zdroj 4 stylů (převedeny do v2 jako `draft`: ink-sketch, watercolor-storybook, blueprint-diagram, flat-neon), engine Ink Theater (převést do Remotion), syntetické UI/terminál scény, postup 3D světů. Jeho pipeline ani YAML formát se nepřebírá; import přes `vf style import openmontage`. |
| Blender MCP (na Jirkově PC) | Render 3D stylů (`product-3d-noir`, hero objekty), viz `02-pipeline.md` „Fotorealismus a 3D“. |
| Google Flow (Nano Banana, zdarma) | Hlavní generátor obrázků a póz postavy; ruční most přes `assets/inbox/` (`04` §11). |
| `kontrola-videa` | Finální lidská kontrola, napojit na `qa/rubric`. |
| rea-video (GitHub JuneYaooo/rea-video) | Volitelně: rozbor nové reference „záběr po záběru“ do VIDEO.md → podklad pro nový styl. |
