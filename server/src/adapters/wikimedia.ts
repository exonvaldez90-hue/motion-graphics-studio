import type { AssetAdapter, Candidate } from "./types.ts";
import { downloadFile, getJson, stripHtml } from "./http.ts";

// Wikimedia Commons: metadata licence z extmetadata (LicenseShortName, Artist, LicenseUrl).
type Page = { pageid: number; title: string; imageinfo?: { url: string; thumburl?: string; width: number; height: number; mime: string; descriptionurl: string; extmetadata?: Record<string, { value: string }> }[] };

export const wikimedia: AssetAdapter = {
  id: "wikimedia", kinds: ["photo", "illustration", "footage"],
  async search({ query, limit, kind }) {
    const u = new URL("https://commons.wikimedia.org/w/api.php");
    Object.entries({ action: "query", format: "json", generator: "search", gsrnamespace: "6", gsrsearch: `${query} filetype:${kind === "footage" ? "video" : "bitmap"}`, gsrlimit: String(limit), prop: "imageinfo", iiprop: "url|size|mime|extmetadata", iiurlwidth: "480", origin: "*" }).forEach(([k, v]) => u.searchParams.set(k, v));
    const r = await getJson<{ query?: { pages: Record<string, Page> } }>(u.toString());
    return Object.values(r.query?.pages ?? {}).flatMap<Candidate>((p) => {
      const ii = p.imageinfo?.[0]; if (!ii) return [];
      const m = ii.extmetadata ?? {}; const lic = m.LicenseShortName?.value ?? "neznámá";
      const free = /^(CC0|CC BY|CC BY-SA|Public domain|PD)/i.test(lic) || /public domain/i.test(lic);
      return [{
        id: String(p.pageid), source: "wikimedia", kind, title: p.title.replace(/^File:/, ""), previewUrl: ii.thumburl ?? ii.url, url: ii.url, width: ii.width, height: ii.height,
        author: stripHtml(m.Artist?.value), license: lic, licenseUrl: m.LicenseUrl?.value, attributionRequired: !/public domain|CC0|PD/i.test(lic),
        commercialOk: free && !/NC/i.test(lic), pageUrl: ii.descriptionurl,
      }];
    });
  },
  download: (c, d, s) => downloadFile(c, d, s, "jpg"),
};
