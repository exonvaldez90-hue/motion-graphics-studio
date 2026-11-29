import { copyFile, mkdir, readFile, stat } from "node:fs/promises";
import { createHash } from "node:crypto";
import path from "node:path";
import type { AssetAdapter, AssetKind, AssetRecord, Candidate } from "./types.ts";

/** Jirkův vlastní archiv: složka s `catalog.csv` (file,kind,title,tags,author,license,licenseUrl). Cesta v LOCAL_BROLL_DIR. */
const parseCsv = (txt: string) => {
  const [head, ...rows] = txt.trim().split(/\r?\n/); const cols = head!.split(",").map((s) => s.trim());
  return rows.map((r) => Object.fromEntries(r.split(",").map((v, i) => [cols[i], v.trim()])) as Record<string, string>);
};

export const localBroll: AssetAdapter = {
  id: "local", kinds: ["photo", "footage", "illustration", "music", "sfx"],
  async search({ query, limit, kind }) {
    const dir = process.env.LOCAL_BROLL_DIR; if (!dir) throw new Error("Chybí LOCAL_BROLL_DIR v .env");
    const rows = parseCsv(await readFile(path.join(dir, "catalog.csv"), "utf8"));
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    return rows
      .filter((r) => r.kind === kind && words.every((w) => `${r.title} ${r.tags}`.toLowerCase().includes(w)))
      .slice(0, limit)
      .map<Candidate>((r) => ({ id: r.file!, source: "local", kind: r.kind as AssetKind, title: r.title!, previewUrl: path.join(dir, r.file!), url: path.join(dir, r.file!), author: r.author, license: r.license || "vlastní", licenseUrl: r.licenseUrl, attributionRequired: false, commercialOk: true }));
  },
  async download(c, destDir, slot): Promise<AssetRecord> { return copyIn(c, destDir, slot); },
};

/** Soubor nahraný ručně (Studio drag&drop, `vf assets ingest`): licence se zadává při nahrání. */
export const upload: AssetAdapter = {
  id: "upload", kinds: ["photo", "footage", "illustration", "icon", "lottie", "music", "sfx", "model3d"],
  async search() { return []; },
  async download(c, destDir, slot) { return copyIn(c, destDir, slot); },
};

async function copyIn(c: Candidate, destDir: string, slot: string): Promise<AssetRecord> {
  await stat(c.url); await mkdir(destDir, { recursive: true });
  const file = path.join(destDir, `${c.source}-${path.basename(c.url)}`);
  await copyFile(c.url, file);
  const sha256 = createHash("sha256").update(await readFile(file)).digest("hex");
  return { id: `${c.source}:${c.id}`, slot, kind: c.kind, source: c.source, url: c.url, author: c.author, license: c.license, licenseUrl: c.licenseUrl, attributionRequired: c.attributionRequired, file, sha256, downloadedAt: new Date().toISOString() };
}
