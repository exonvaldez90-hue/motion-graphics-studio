import type { AssetAdapter, Candidate } from "./types.ts";
import { downloadFile, getJson } from "./http.ts";

// Pexels licence: volné komerční použití, atribuce není povinná. Klíč: PEXELS_API_KEY.
type Photo = { id: number; alt: string; photographer: string; url: string; width: number; height: number; src: { original: string; large2x: string; medium: string } };
type Video = { id: number; url: string; duration: number; width: number; height: number; user: { name: string }; image: string; video_files: { link: string; width: number; height: number; file_type: string }[] };
const LIC = { license: "Pexels License", licenseUrl: "https://www.pexels.com/license/", attributionRequired: false, commercialOk: true };

export const pexels: AssetAdapter = {
  id: "pexels", kinds: ["photo", "footage"], requiresKey: "PEXELS_API_KEY",
  async search({ query, limit, kind, orientation }) {
    const key = process.env.PEXELS_API_KEY; if (!key) throw new Error("Chybí PEXELS_API_KEY v .env");
    const h = { Authorization: key }; const o = orientation ? `&orientation=${orientation}` : "";
    if (kind === "footage") {
      const r = await getJson<{ videos: Video[] }>(`https://api.pexels.com/videos/search?query=${encodeURIComponent(query)}&per_page=${limit}${o}`, { headers: h });
      return r.videos.flatMap<Candidate>((v) => { const f = [...v.video_files].filter((x) => x.file_type === "video/mp4").sort((a, b) => b.width - a.width)[0]; return f ? [{ id: String(v.id), source: "pexels", kind, title: v.url.split("/").filter(Boolean).pop() ?? String(v.id), previewUrl: v.image, url: f.link, width: f.width, height: f.height, durationSec: v.duration, author: v.user.name, pageUrl: v.url, ...LIC }] : []; });
    }
    const r = await getJson<{ photos: Photo[] }>(`https://api.pexels.com/v1/search?query=${encodeURIComponent(query)}&per_page=${limit}${o}`, { headers: h });
    return r.photos.map<Candidate>((p) => ({ id: String(p.id), source: "pexels", kind: "photo", title: p.alt || String(p.id), previewUrl: p.src.medium, url: p.src.large2x, width: p.width, height: p.height, author: p.photographer, pageUrl: p.url, ...LIC }));
  },
  download: (c, d, s) => downloadFile(c, d, s, c.kind === "footage" ? "mp4" : "jpg"),
};
