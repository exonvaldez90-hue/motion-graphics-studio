# Kvalita: automatické kontroly a hodnocení

Nic se nepředává, dokud `vf qa` nevrátí 0 chyb a hodnoticí tabulka nemá průměr ≥ 4,0 bez kritéria pod 3. „Renderuje se“ neznamená „odpovídá zadání“ – hlášení vždy říká, co bylo ověřeno a čím.

## 1. Lint storyboardu (`vf sb validate`, před renderem, zdarma)

| Kód | Kontrola | Úroveň |
|---|---|---|
| SB01 | Props každé scény projdou zod schématem jejího typu | chyba |
| SB02 | Typ scény není v `style.scenes.forbidden` a je kompatibilní s formátem | chyba |
| SB03 | Každý slot assetu má `chosen` nebo `prompt` (AI) | chyba (před renderem) |
| SB04 | Text na obrazovce ≤ `qa.maxWordsOnScreen`, řádků ≤ `maxTextLines*` | chyba |
| SB05 | Čtecí čas: slova na obrazovce / délka scény ≤ `qa.readingWordsPerSecond` | chyba |
| SB06 | Délka scény ≥ `timing.minSceneMs` | varování → automatické sloučení |
| SB07 | Žádné 2 stejné typy scén za sebou víc než 2× (monotónnost) | varování |
| SB08 | Nový vizuální prvek alespoň každých `qa.maxStaticMs` | chyba |
| SB09 | Každé číslo/tvrzení ve VO má záznam ve `fakta.md` se zdrojem | varování (chyba u `documentary`) |
| SB10 | AI záběr historické/reálné události má štítek „ilustrační rekonstrukce“ | chyba |
| SB11 | Hook: první scéna má pohyb do 15. snímku a text ≤ 8 slov | chyba |
| SB12 | Slot s `accuracy: exact` má zdroj s licencí, 3D model, nebo AI s `reference[]` a štítkem „ilustrace“ | chyba |
| SB13 | `presenter: character` jen se stylem `kind: character`; každá `character-pose` existuje v character sheetu | chyba |
| SB15 | Počet `mg[]` s rolí hero ≥ ⌈délka videa / 20 s⌉; každá scéna s volnou plochou > 18 % má filler nebo `negativeSpace: true` s důvodem | chyba |
| SB16 | Každé MG má `concept` (1 věta), `beat`, `type` a `status: approved` před renderem; stejný koncept není ve 3 po sobě jdoucích videích | chyba |
| SB14 | Styl projektu má `status: approved` (výjimka: `--allow-draft` pro testy) | chyba |

## 2. Lint kódu (`vf qa code`, ESLint pravidla + grep)

- `no-raw-style-values`: v `scenes/` a `primitives/` žádné hex barvy, `fontSize` čísla, `fontFamily` řetězce, čísla framů > 3 mimo výpočty ze `style`.
- `no-linear-easing`: `interpolate` bez `easing` je chyba (výjimka: komponenty `Ticker`, `Scroll` s komentářem `// linear-ok`).
- `clamp-required`: každé `interpolate` má `extrapolateLeft/Right: 'clamp'`.
- `offthread-video`: `<Video>` zakázáno, jen `<OffthreadVideo>`.
- `deterministic`: zakázané `Math.random`, `Date.now`, `new Date()` v engine (použít `random(seed)` z remotion).
- `background-required`: každá scéna renderuje `<StyleBackground/>` (kontrola testem stillu: žádný snímek nemá > 92 % pixelů jedné barvy).

## 3. Lint renderu (`vf qa render`, na stillech a finálním videu)

Snímky se vzorkují: každá scéna na 15 %, 50 % a 90 % délky + každý přechod uprostřed.

| Kód | Kontrola | Jak | Úroveň |
|---|---|---|---|
| R01 | Bezpečné zóny | bbox všech textových uzlů (Remotion `data-qa="text"` + Playwright `getBoundingClientRect` při renderu stillu přes `@remotion/renderer` `renderStill` s `--log`), žádný mimo `layout.safe*` | chyba |
| R02 | Přetečení textu | `measureText` vs. šířka kontejneru; `scrollWidth > clientWidth` | chyba |
| R03 | Kontrast | WCAG poměr textu proti průměru pixelů pod jeho bbox ≥ `qa.minContrastText` (velký text ≥ 3.0) | chyba |
| R04 | Paleta | k-means (k=6) na každém vzorku; podíl pixelů mimo ΔE 12 od palety (bez fotek/záběrů – maska podle `data-qa="media"`) ≤ 8 % | varování |
| R05 | Akcent | plocha akcentu ≤ 10 % snímku a nejvýš `maxAccentElementsPerFrame` souvislých oblastí | varování |
| R06 | Text přes obličej | MediaPipe Face Detection na vrstvě mluvčího; průnik s bbox textu = 0 | chyba |
| R07 | Glyfy | test věty s diakritikou v každém fontu stylu: žádné tofu | chyba |
| R08 | Prázdný snímek | žádný vzorek s entropií obrazu < prah (černé/prázdné snímky) mimo záměrné | chyba |
| R09 | Synchronizace titulků | rozdíl začátku titulku a slova ve `vo.words.json` ≤ 80 ms | chyba |
| R10 | Audio | ffmpeg `ebur128`: integrated −14 ±1 LUFS, true peak ≤ −1 dBTP; VO srozumitelné (hudba pod VO ≥ 10 dB níž) | chyba |
| R11 | Technika | ffprobe: 1080×1920 nebo 1920×1080, 30 fps, H.264 high, yuv420p, AAC 48 kHz, délka = timings ± 1 snímek | chyba |
| R13 | Postava | invarianty postavy viditelné (lidská kontrola na kontaktním archu + podobnost embeddingu s character sheetem ≥ 0,8) | chyba |
| R12 | Zamrznutí | žádný úsek > `qa.maxStaticMs`, kde se mezi snímky nic nemění (rozdíl < 0,5 %), kromě záměrných „hold“ | varování |

Výstup: `qa/lint.json` (`{code, level, sceneId, frame, message, screenshot}`) + Studio panel s náhledy problémových snímků.

## 4. Kontaktní arch (`vf sheet`)

Mřížka 4×N stillů (snímek 50 % každé scény) + pás přechodů, se jménem scény, časem a typem. Druhý arch „vedle reference“: 3 naše snímky vedle 3 snímků z `styles/<id>/refs/`. Claude se na arch **podívá** (Read obrázku) a vyplní hodnocení; teprve pak ukáže Jirkovi.

## 5. Hodnoticí tabulka (`qa/rubric.json`, 1–5)

| Kritérium | 5 = | 1 = |
|---|---|---|
| Věrnost stylu | nerozeznatelné od reference v principech (paleta, typo, textura, pohyb) | generický vzhled, mix stylů |
| Typografie | jasná hierarchie, 1 zvýraznění, rytmus řádků | víc velikostí bez systému, vdovy, přetékání |
| Kompozice | mřížka, vyvážené prázdno, ohnisko jasné | přeplácané nebo prázdné bez záměru |
| Pohyb | nástupy se stagger, kontrast pohyb/klid, vše s easingem | lineární, vše naráz, neustálý pohyb |
| Synchronizace s hlasem | údery na zvýrazněná slova, scény mění s větou | grafika mimo řeč |
| Assety | kvalitní, licencované, konzistentní | rozmazané, cizí barvy, vodoznaky |
| Vlastní grafika | hero MG vysvětlují téma a nejde je přenést na jiné téma; fillery drží oko, ale nekonkurují textu | generická výplň, stock ikony, MG žádné nebo nesouvisí s řečí |
| Zvuk | čistý mix, SFX podtrhují pohyb | hudba přehlušuje, SFX chybí nebo ruší |
| Obsah a fakta | ověřené, srozumitelné, hook drží | nepřesnosti, nuda |

Prahy: průměr ≥ 4,0 a žádné < 3. Claude hodnotí jako první (poctivě, s odůvodněním jednou větou u každého kritéria), Jirka může skóre přepsat; jeho skóre platí.

## 6. Smoke testy engine (CI v repu)

- `npm run test:stills`: každá scéna v katalogu × každý kompatibilní styl × oba poměry → still bez chyby (Remotion `renderStill`).
- `npm run test:gallery`: `StyleGallery` vyrenderuje všechny styly z registru; snapshot porovnání (pixelmatch ≤ 2 % rozdíl proti schválenému) chrání schválený vzhled před regresí.
- `npm run test:schema`: všechny `styly/*.json` a ukázkové storyboardy validní.
