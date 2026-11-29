import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { AssetAdapter, AssetKind, AssetRecord, Candidate, Orientation } from "./types.ts";
import { iconify } from "./iconify.ts";
import { wikimedia } from "./wikimedia.ts";
import { nasa } from "./nasa.ts";
import { openverse } from "./openverse.ts";
import { pexels } from "./pexels.ts";
import { pixabay } from "./pixabay.ts";
import { localBroll, upload } from "./local.ts";

export * from "./types.ts";
export const ADAPTERS: Record<string, AssetAdapter> = { iconify, wikimedia, nasa, openverse, pexels, pixabay, local: localBroll, upload };

/** Pořadí zdrojů podle druhu (docs/spec/04 §11): archivy → knihovny. */
const ORDER: Partial<Record<AssetKind, string[]>> = {
  icon: ["iconify"], photo: ["nasa", "wikimedia", "openverse", "pexels", "pixabay", "local"], footage: ["nasa", "pexels", "pixabay", "wikimedia", "local"],
  illustration: ["openverse", "pixabay", "wikimedia"], music: ["local"], sfx: ["local"],
};

/** Kandidáti pro slot ze všech dostupných adaptérů; adaptér bez klíče se přeskočí a ohlásí. Jen komerčně použitelné licence. */
export async function searchSlot(q: { query: string; kind: AssetKind; orientation?: Orientation; limit?: number; commercialOnly?: boolean }) {
  const want = q.limit ?? 8; const out: Candidate[] = []; const skipped: { adapter: string; reason: string }[] = [];
  for (const id of ORDER[q.kind] ?? []) {
    const a = ADAPTERS[id]!;
    if (a.requiresKey && !process.env[a.requiresKey]) { skipped.push({ adapter: id, reason: `chybí ${a.requiresKey}` }); continue; }
    try { out.push(...(await a.search({ query: q.query, kind: q.kind, orientation: q.orientation, limit: want }))); }
    catch (e) { skipped.push({ adapter: id, reason: (e as Error).message }); }
  }
  const ok = out.filter((c) => c.license && (q.commercialOnly === false || c.commercialOk));
  return { candidates: ok, skipped, enough: ok.length >= 6 };
}

/** Stáhne kandidáta a zapíše licenci do assets.json projektu. */
export async function downloadCandidate(projectDir: string, slot: string, c: Candidate): Promise<AssetRecord> {
  const dir = path.join(projectDir, "assets"); await mkdir(dir, { recursive: true });
  const rec = await ADAPTERS[c.source]!.download(c, dir, slot);
  const jsonPath = path.join(dir, "assets.json");
  const cur: AssetRecord[] = await readFile(jsonPath, "utf8").then((t) => JSON.parse(t), () => []);
  await writeFile(jsonPath, JSON.stringify([...cur.filter((r) => r.id !== rec.id || r.slot !== rec.slot), rec], null, 2));
  return rec;
}
