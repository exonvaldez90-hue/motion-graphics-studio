# Knihovny grafických prvků a assetů

Princip: **nejdřív hotové kvalitní prvky z knihoven, AI generace až potom.** Každý stažený asset se zapíše do `projects/<slug>/assets/assets.json`: `id, slot, kind, source, url, author, license, licenseUrl, attributionRequired, file, sha256, downloadedAt`. Bez licence se asset nepoužije. Kandidáty hledá `server/adapters/<zdroj>.ts`, každý adaptér má stejné rozhraní:

```ts
interface AssetAdapter {
  id: string; kinds: AssetKind[];            // icon | photo | footage | map | lottie | illustration | font | sfx | music
  requiresKey?: string;                       // název proměnné v .env
  search(q: { query: string; kind: AssetKind; orientation?: 'portrait'|'landscape'; limit: number }): Promise<Candidate[]>;
  download(c: Candidate, destDir: string): Promise<AssetRecord>;   // zapisuje licenci
}
```

## 1. Komponenty pro Remotion (kód scén)

| Knihovna | Licence | Co z ní vzít | Jak |
|---|---|---|---|
| Oficiální `@remotion/*` | Remotion licence (zdarma pro jednotlivce a firmy do 3 lidí; jinak firemní licence – ověřit) | transitions, paths (DrawPath, morph), shapes, noise (zrno, drift), lottie, google-fonts, captions, layout-utils (fitText, measureText), motion-blur, three | npm |
| **Remocn** (`github.com/Remocn/remocn`) | MIT | 935 komponent (blur-reveal, text efekty, UI scény); také Claude Code plugin a MCP `remocn.dev/mcp` pro hledání | `npx shadcn@latest add @remocn/<name>` → zkopíruje zdroják → **přepsat na tokeny** |
| **@curvable/motion** | MIT | 14 prémiových deterministických scén (FloatingStack, PromptInput, StatsGrid, Typewriter, GrainientBg) – vhodné pro dark-tech | npm; obalit adaptérem, který mapuje `primary` ← `style.palette.accent` |
| **Clippkit** (`reactvideoeditor/clippkit`) | volná, atribuce dobrovolná | intro, text efekty, split-screen šablony | kopírovat zdroják |
| **remotion-bits** (`github.com/av/remotion-bits`) | ověřit v repu | drobné animační bloky | kopírovat zdroják |
| GSAP 3.13+ | od 2025 zdarma včetně SplitText, MorphSVG, DrawSVG | jen pokud je potřeba MorphSVG nebo složitý split textu; v Remotion řídit přes `timeline.seek(frame/fps)` | npm `gsap` |

Pravidlo převzetí: komponenta smí do `engine/src/scenes` nebo `primitives` až když (1) nečte žádnou pevnou barvu/font/easing, (2) je deterministická (žádné `Math.random()` bez seedu, žádné `Date`), (3) má zod schéma props a stills test.

## 2. Ikony

| Zdroj | Počet | Licence | Pozn. |
|---|---|---|---|
| **Iconify** (`api.iconify.design`, offline balík `@iconify/json`) | 200 000+ ikon ze 150+ sad | podle sady (většina MIT/Apache/CC BY) – licence je v metadatech sady | jedno API pro všechny sady; hledání `GET /search?query=rocket&prefixes=lucide,ph,tabler` |
| Lucide | ~1 600 | ISC | swiss-editorial, dark-tech |
| Phosphor | ~9 000 (6 vah) | MIT | vox-editorial (bold), kosmo (duotone) |
| Tabler | ~5 900 | MIT | neo-brutal |
| game-icons.net | ~4 000 siluet | CC BY 3.0 (atribuce!) | war-room (zbraně, lodě, letadla) |
| Simple Icons | 3 000+ log značek | CC0 (ochranné známky platí) | loga produktů v tech videích |
| Brandfetch MCP | loga a barvy značek | podle značky | oficiální logo místo kreslení |

Sada ikon je ve `style.assets.icons.set`. Adaptér vrací SVG; engine je obarví přes `currentColor` z palety.

## 3. Animované prvky (Lottie)

| Zdroj | Pozn. |
|---|---|
| LottieFiles (free animations, Lottie Simple License – volné komerční použití) | stovky tisíc animací; API/GraphQL pro hledání; ve Studiu náhled přes `lottie-web` |
| IconScout Lottie (část zdarma) | 1,4 M+ animací, licence per položka |
| `@remotion/lottie` | přehrávání synchronizované s framem |

Pravidlo: Lottie se **přebarví na paletu stylu** (skript `qa/recolor-lottie.ts` nahradí barvy ve `c.k` podle nejbližšího tónu palety). Bez přebarvení se nepoužije – cizí barvy jsou okamžitě vidět.

## 4. Ilustrace

| Zdroj | Licence | Styl |
|---|---|---|
| unDraw | volná (vlastní licence, bez atribuce) | plochá, jedna akcentová barva (měnitelná) – neo-brutal po přidání obrysu |
| Open Peeps / Humaaans (Pablo Stanley) | CC0 | ručně kreslení lidé – vox/neo-brutal |
| Storyset (Freepik) | zdarma s atribucí | i animované; kosmo/explainer |
| Kenney.nl | CC0 | pixel art a herní assety – neo-brutal maskot |
| Vlastní SVG z primitiv | – | kosmo (preferováno) |
| AI obrázek → vektor (`vtracer` / potrace) | vlastní | kosmo, když knihovna nestačí |

## 5. Mapy a geo data

| Zdroj | Licence | Použití |
|---|---|---|
| **Natural Earth** (1:10m, 1:50m, 1:110m) | public domain | pevnina, hranice, řeky, města – war-room, vox |
| **world-atlas** (TopoJSON z Natural Earth, npm) | ISC/PD | rychlé vektorové mapy pro d3-geo |
| **d3-geo** + `d3-geo-projection` | ISC | projekce, interpolace kamery (`MapFly`), trasy po velké kružnici |
| OpenStreetMap přes **OpenFreeMap** / MapTiler (klíč) | ODbL (atribuce) | detailní městské mapy jako statické dlaždice |
| Satelitní: Sentinel-2 (Copernicus, zdarma), NASA GIBS | volné | „reálné“ záběry krajiny pro dokument |
| skill `remotion:remotion-maps` | – | reference pro mapy v Remotion |

Mapová komponenta (`MapCanvas`) kreslí SVG/Canvas z TopoJSON, barvy ze stylu (`palette.land`, `bg`, `line`).

## 6. Fotky a záběry (dokument, b-roll)

| Zdroj | Licence | Klíč | Pozn. |
|---|---|---|---|
| Wikimedia Commons API | různé CC/PD (číst metadata) | ne | archiv, portréty historických osob |
| Openverse API (WordPress) | CC (filtr `license_type=commercial`) | ne | agreguje 800 M obrázků |
| NASA Image and Video Library | většinou PD | ne | vesmír |
| Library of Congress, NARA, Internet Archive (Prelinger) | často PD | ne | historie, válka |
| Europeana | různé | ano (zdarma) | evropská historie |
| Pexels API | Pexels licence (volná) | ano (zdarma) | moderní b-roll foto i video 4K, portrait |
| Pixabay API | Pixabay licence | ano (zdarma) | foto, video, hudba, SFX |
| Shutterstock MCP (dostupný) | placená | konektor | jen se souhlasem, když volné zdroje selžou |
| AI: Higgsfield (Seedance, Kling, nano banana), creative-claw, ElevenLabs | vlastní | konektory | 💰 až po bráně |

Adaptéry vrací náhled + rozměry + délku (video) + licenci; Studio ukazuje mřížku kandidátů a Jirka vybírá.

## 7. Fonty

Všechny písma ze stylů jsou na Google Fonts s podporou latin-ext (čeština): Instrument Serif, Inter Tight, JetBrains Mono, Archivo, Source Serif 4, IBM Plex Mono, Nunito, Geist, Geist Mono, Space Grotesk, Space Mono, Fraunces, Barlow, Barlow Condensed. Načítat přes `@remotion/google-fonts/<Font>` se `subsets: ['latin', 'latin-ext']`. QA test glyfů: „Příliš žluťoučký kůň úpěl ďábelské ódy – 1 234,5 % „uvozovky““ se vyrenderuje každým fontem stylu a porovná se šířka náhradních glyfů (tofu → chyba). Fontshare (Clash Display, Satoshi, General Sans) jen po ověření češtiny.

## 8. Textury

Generovat v kódu (deterministicky, bez souborů): zrno (`@remotion/noise` nebo SVG `feTurbulence` se seedem podle framu), tečková mřížka, rastr (halftone), síť poledníků, perspektivní podlaha, papírová vlákna (fBm šum). Fotografické textury papíru: Transparent Textures / textures.com (licence per položka) – volitelné.

## 9. Zvuk

| Co | Zdroj |
|---|---|
| VO | ElevenLabs (`creative_generate_speech`; čeština; přes API endpoint `with-timestamps` pro časy znaků) – Jirkův klon hlasu nebo hlas ze `creative_list_voices` |
| Časy slov z hotového audia | ElevenLabs `creative_transcribe_audio` / creative-claw `transcribe` |
| SFX | ElevenLabs SFX, Higgsfield `search_sound_effects`, Freesound API (CC0/CC BY, klíč), Pixabay SFX |
| Hudba | ElevenLabs music, creative-claw `generate_music`, Pixabay Music |
| Mix | ffmpeg `loudnorm` I=-14, TP=-1.5; sidechain duck hudby pod VO (−12 dB) |

## 10. Rozbor nových referencí

- YouTube: vidIQ `video_watch` (s promptem na motion design) – ověřeno 28. 11. 2026.
- Instagram/TikTok/Shorts: vidIQ `watch_shortform_content`. **Facebook reely vidIQ nebere** – snímky přes prohlížeč (Claude in Chrome: seek videa přes JS + zoom na oblast videa), nebo Jirka stáhne MP4.
- rea-video (`github.com/JuneYaooo/rea-video`, Python ≥ 3.10, běží v Claude Code): rozbor záběr po záběru (natočeno / AI / kódem) do formátu VIDEO.md – vhodné jako vstup pro nový styl.

## 11. Originální tematické assety („Asset Forge“)

Každé video potřebuje obrázky **toho, o čem mluví** (explainer o SpaceX → Starship, o Applu → iPhone, o bitvě → lodě a mapy). Knihovny ikon to nepokryjí. Proto má každý slot v storyboardu vedle `kind` i `subject` (co je na obrázku) a `accuracy`:

- `exact` – reálná věc, která musí odpovídat skutečnosti (konkrétní raketa, produkt, osoba, budova). Smí jen z ověřeného zdroje, z 3D modelu, nebo z AI **s referenčním obrázkem** a lidskou kontrolou.
- `representative` – typická věc (servery, laboratoř, dav). Knihovna nebo AI.
- `illustrative` – metafora, nálada, abstraktní věc. Hlavně AI nebo kód.

### Pořadí zdrojů pro `subject` (server ho prochází automaticky, Jirka vybírá z mřížky)

| # | Zdroj | Kdy | Licence |
|---|---|---|---|
| 1 | Oficiální a volné archivy: NASA, ESA, Wikimedia Commons, Openverse, LoC; tiskové sady firem | `exact`, reálné věci | číst metadata: PD a CC BY OK, **CC BY-NC jen pro nekomerční video**, tiskové sady jen „editorial“ |
| 2 | 3D model → render v Blenderu (Sketchfab CC, NASA 3D Resources PD, Poly Haven CC0, Kenney/Quaternius CC0) | věc se má otáčet, rozkládat, být ze 3 úhlů; styly `3d` | podle modelu, zapisuje se |
| 3 | AI obrázek s referencí (Nano Banana) | ve stylu videa (ilustrace, výstřižek, malba); `exact` jen s referencí | vlastní; u `exact` štítek „ilustrace“ |
| 4 | AI video (obraz → video) | jen hero momenty, po bráně | 💰 |

### Úprava podle stylu (`treatment`, automaticky po stažení)

1. Odstranění pozadí: `rembg` lokálně (zdarma), nebo Higgsfield / creative-claw `remove_background`.
2. Úprava: `cutout-paper` (bílý okraj 8 px + stín, jirka-toon, vox), `halftone` (neo-brutal, vox), `duotone` (swiss, flat-neon), `3d-render` (styly 3d), `none`.
3. Přebarvení stínů a světel k paletě (jemně, ΔE kontrola z QA R04 se na fotky nevztahuje).
4. Volitelně 2,5D: hloubková mapa (Depth Anything) → 2–3 vrstvy pro paralaxu (Starship se „vznáší“ před pozadím).
5. Upscale na ≥ 2× výšku slotu, když je zdroj malý.

### Nano Banana přes Google Flow (zdarma) – ruční most

Google Flow nemá API, takže generuje Jirka a továrna dělá všechno okolo:

1. `vf assets prompts <slug>` vytvoří pro každý AI slot kartu: hotový prompt (téma + kompozice + `style.aiPromptSuffix`), poměr stran, referenční obrázky ke vložení (character sheet postavy, fotka reálného objektu), název souboru `s03-starship.png`. Ve Studiu je u slotu tlačítko „Kopírovat prompt“ a „Otevřít Flow“.
2. Jirka v Flow vygeneruje, stáhne a přetáhne soubor do Studia na slot, nebo uloží do `projects/<slug>/assets/inbox/`.
3. `vf assets ingest` (sleduje složku) přiřadí soubor ke slotu podle názvu, spustí `treatment`, zapíše do `assets.json`: `source: "flow-inbox"`, `generator: "Nano Banana (Google Flow)"`, `prompt`, `owner: "Jirka"`.
4. Dávka: Claude připraví všechny prompty najednou (typicky 10–25 na video), aby Jirka generoval jedním sezením.

Automatické alternativy (bez ruční práce, ale 💰 a jen po bráně): creative-claw `generate_image` (výchozí model nano-banana-2), Higgsfield `generate_image` (nano_banana), ElevenLabs `creative_generate_image`. Volí se v `project.json.assetSourcing.imageGen`.

**Konzistence:** postava (jirka-toon) se generuje vždy s character sheetem jako referencí; objekty, které se ve videu opakují (Starship v 5 scénách), se vygenerují jednou jako „hero“ a další scény z něj (úprava úhlu, ne nový objekt). Každý AI obrázek projde kontrolou: odpovídá `subject`? žádný text a loga v obraze? paleta?

## 12. Napojitelné knihovny hotových motion a 3D assetů

| Knihovna | Co | Napojení | Licence |
|---|---|---|---|
| **LottieFiles** | statisíce animací (ikony, ilustrace, přechody) | API / GraphQL → adaptér `lottiefiles` | Lottie Simple License (volné) |
| **IconScout** | Lottie, 3D ikony a ilustrace (2M+), sady ve stejném stylu | API (klíč) → adaptér `iconscout` | per položka, část zdarma |
| **Storyset** (Freepik) | animované ilustrace ve 5 stylech, přebarvitelné | ruční stažení SVG/Lottie do `assets/inbox` | zdarma s atribucí |
| **OpusClip AI Producer** (připojený konektor) | knihovna motion assetů (`list_motion_assets`, `get_motion_asset`) | MCP v konverzaci; kandidáti do mřížky | podle služby, ověřit |
| **Shutterstock** (připojený MCP) | foto, video, vektory | MCP, jen se souhlasem | placená |
| **Remocn / @curvable/motion / Clippkit** | hotové Remotion komponenty (text efekty, UI scény) | zdroják do engine, přepsat na tokeny | MIT |
| **Pexels / Pixabay** | video b-roll, i 4K na výšku | API (zdarma s klíčem) | volné |
| **Sketchfab** | 3D modely (i rakety, auta, budovy) | API (klíč), filtr CC licencí | podle modelu |
| **Poly Haven** | HDRI, materiály, modely | API bez klíče | CC0 |
| **NASA 3D Resources** | rakety, sondy, planety (glTF) | stažení | public domain |
| **Kenney, Quaternius** | stylizované 3D (low-poly, clay) | stažení | CC0 |
| AI 3D: Higgsfield `generate_3d`, creative-claw `image_to_3d` | model z obrázku (hrubý tvar) | MCP, 💰 | vlastní |

Envato Elements, Motion Array a Jitter šablony nemají použitelné API a jsou vázané na After Effects nebo vlastní editor; do továrny je nedoporučuji. Pravidlo z §3 platí pro všechno: Lottie a SVG se **přebarví na paletu**, jinak se nepoužijí.
