# Průběh stavby (fáze 2)

Jednotka odhadu je sezení (viz `docs/spec/06-plan-faze-2.md`, „Odhad“). Po každém milníku přidej řádek.

| Datum | Milník | Sezení | Aktivní čas | Ověřeno | Co brzdilo / poznámky |
|---|---|---|---|---|---|
| 2026-11-29 | M0 Repo a kostra | 1 | ~25 min | `pnpm i && pnpm -r build` projde; registr validuje 13 stylů; `remotion compositions` vypíše `StyleGallery` (9:16) a `StyleGallery-16x9`; testovací still se vyrenderoval | Validace odhalila chybějící `palette.accent` ve `war-room-doc` (doplněno #C82835). Větev `add-paper-thread-profile` mergnuta (fast-forward). Remotion pinnut na 4.0.540, React 19.3.1, zod 4.6.7. |
| M1 | fonty z tokenů (latin-ext), Text/Em/Label, StyleBackground, 10 hero 2D stylů | hotovo, vzhled 10 2D stylů schválen Jirkou 29. 11. (status approved); požadavek: vlastní MG z Flow → M14 (07-vlastni-motion-graphics.md) |
| M2 | primitiva pohybu (text, kreslení, karty, přechody), PrimitiveCatalog + TransitionDemo | hotovo; mapFly až v M4, ESLint pravidla kódu v M6 |
| M3 (1. dávka) | registr scén (zod schémata, defaults, freeRects), rozložení Full/SplitV/SplitH/Window/Bubble, MGSlot, 17 scén, SceneCatalog/SceneStill, scripts/scene-sheet.sh | hotovo; zbývá ~20 scén (mapy v M4), čeká na schválení archu (Jirka) |
| M3 (2. dávka) | +15 scén (DialStat, ToggleList, BentoGrid, CollageBoard, DocumentZoom, PhotoCutout, PortraitCallout, RadarHUD, ForceCompare, ArchiveFootage, ScaleCompare, UIMock, PerspectiveStage, TabPanel, Speaker), Media zástupce, scripts/stills.ts | hotovo; zbývá StatSerif, CompareSlider, WeekCalendar/ThumbnailWall, PixelMascot, CosmicScene/PlanetIntro, CharacterExplain; mapové scény v M4 |
