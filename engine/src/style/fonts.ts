import * as Archivo from "@remotion/google-fonts/Archivo";
import * as Barlow from "@remotion/google-fonts/Barlow";
import * as BarlowCondensed from "@remotion/google-fonts/BarlowCondensed";
import * as Caveat from "@remotion/google-fonts/Caveat";
import * as FiraCode from "@remotion/google-fonts/FiraCode";
import * as Fraunces from "@remotion/google-fonts/Fraunces";
import * as Geist from "@remotion/google-fonts/Geist";
import * as GeistMono from "@remotion/google-fonts/GeistMono";
import * as IBMPlexMono from "@remotion/google-fonts/IBMPlexMono";
import * as IBMPlexSans from "@remotion/google-fonts/IBMPlexSans";
import * as InstrumentSerif from "@remotion/google-fonts/InstrumentSerif";
import * as Inter from "@remotion/google-fonts/Inter";
import * as InterTight from "@remotion/google-fonts/InterTight";
import * as JetBrainsMono from "@remotion/google-fonts/JetBrainsMono";
import * as Kalam from "@remotion/google-fonts/Kalam";
import * as Nunito from "@remotion/google-fonts/Nunito";
import * as PlusJakartaSans from "@remotion/google-fonts/PlusJakartaSans";
import * as Poppins from "@remotion/google-fonts/Poppins";
import * as SourceSerif4 from "@remotion/google-fonts/SourceSerif4";
import * as SpaceGrotesk from "@remotion/google-fonts/SpaceGrotesk";
import * as SpaceMono from "@remotion/google-fonts/SpaceMono";
import type { StyleTokens } from "./schema";
import { STYLES } from "./registry";

// Rodina z tokenů (type.<role>.family) → modul @remotion/google-fonts.
// Nová rodina ve style.json = přidat sem jeden řádek (build-registry na to upozorní).
type FontModule = { loadFont: (...a: any[]) => { fontFamily: string }; getInfo: () => { fonts: Record<string, Record<string, unknown>> } };
const MODULES: Record<string, FontModule> = {
  "Archivo": Archivo, "Barlow": Barlow, "Barlow Condensed": BarlowCondensed, "Caveat": Caveat,
  "Fira Code": FiraCode, "Fraunces": Fraunces, "Geist": Geist, "Geist Mono": GeistMono,
  "IBM Plex Mono": IBMPlexMono, "IBM Plex Sans": IBMPlexSans, "Instrument Serif": InstrumentSerif,
  "Inter": Inter, "Inter Tight": InterTight, "JetBrains Mono": JetBrainsMono, "Kalam": Kalam,
  "Nunito": Nunito, "Plus Jakarta Sans": PlusJakartaSans, "Poppins": Poppins,
  "Source Serif 4": SourceSerif4, "Space Grotesk": SpaceGrotesk, "Space Mono": SpaceMono,
};
export const KNOWN_FAMILIES = Object.keys(MODULES);

type Role = { family: string; weight?: number; style?: string };
const roles = (s: StyleTokens): Role[] =>
  Object.values(s.type).filter((v): v is Role => typeof v === "object" && v !== null && "family" in v);

// Posbírá všechny (rodina, řez, váha) ze všech stylů a načte je jednou, s češtinou (latin-ext).
const want = new Map<string, Map<string, Set<string>>>();
const add = (family: string, style: string, weight: string) => {
  const byStyle = want.get(family) ?? new Map<string, Set<string>>();
  const w = byStyle.get(style) ?? new Set<string>();
  w.add(weight); byStyle.set(style, w); want.set(family, byStyle);
};
for (const s of Object.values(STYLES)) {
  const r = roles(s);
  const fallbackWeight = (fam: string) => r.find((x) => x.family === fam && x.weight)?.weight ?? 400;
  for (const role of r) {
    const style = role.style === "italic" ? "italic" : "normal";
    add(role.family, style, String(role.weight ?? fallbackWeight(role.family)));
    // primitivy používají i tučnější řez body a 700 pro zvýraznění
    add(role.family, "normal", "700");
  }
}

const FAMILY_CSS: Record<string, string> = {};
for (const [family, byStyle] of want) {
  const mod = MODULES[family];
  if (!mod) throw new Error(`Font "${family}" není v engine/src/style/fonts.ts (MODULES).`);
  const info = mod.getInfo().fonts;
  for (const [style, weights] of byStyle) {
    const avail = info[style] ? Object.keys(info[style]!) : [];
    const ws = [...weights].filter((w) => avail.includes(w));
    const use = ws.length ? ws : avail.slice(0, 1);
    const { fontFamily } = mod.loadFont(style, { weights: use, subsets: ["latin", "latin-ext"] });
    FAMILY_CSS[family] = fontFamily;
  }
}

/** CSS font-family pro rodinu z tokenů (načtenou výše). */
export const cssFamily = (family: string): string => FAMILY_CSS[family] ?? family;
