import { createHash } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import type { AssetRecord, Candidate } from "./types.ts";

const UA = "valdez-studio-asset-fetch/0.1 (+https://github.com/exonvaldez90-hue/motion-graphics-studio)";

export async function getJson<T>(url: string, init: RequestInit = {}): Promise<T> {
  const r = await fetch(url, { ...init, headers: { "User-Agent": UA, Accept: "application/json", ...(init.headers ?? {}) } });
  if (!r.ok) throw new Error(`${url} → HTTP ${r.status}`);
  return (await r.json()) as T;
}

const ext = (url: string, fallback: string) => { const m = new URL(url).pathname.match(/\.([a-z0-9]{2,5})$/i); return m ? m[1]!.toLowerCase() : fallback; };

/** Společné stažení: uloží soubor, spočítá sha256 a vrátí záznam s licencí. */
export async function downloadFile(c: Candidate, destDir: string, slot: string, fallbackExt = "bin"): Promise<AssetRecord> {
  const r = await fetch(c.url, { headers: { "User-Agent": UA } });
  if (!r.ok) throw new Error(`${c.url} → HTTP ${r.status}`);
  const buf = Buffer.from(await r.arrayBuffer());
  await mkdir(destDir, { recursive: true });
  const safe = c.id.replace(/[^a-z0-9._-]+/gi, "_").slice(0, 80);
  const file = path.join(destDir, `${c.source}-${safe}.${ext(c.url, fallbackExt)}`);
  await writeFile(file, buf);
  return {
    id: `${c.source}:${c.id}`, slot, kind: c.kind, source: c.source, url: c.pageUrl ?? c.url,
    author: c.author, license: c.license, licenseUrl: c.licenseUrl, attributionRequired: c.attributionRequired,
    file, sha256: createHash("sha256").update(buf).digest("hex"), downloadedAt: new Date().toISOString(),
  };
}

export const stripHtml = (s?: string) => (s ?? "").replace(/<[^>]*>/g, "").replace(/&amp;/g, "&").trim();
