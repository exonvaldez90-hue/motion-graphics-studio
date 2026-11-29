import type { AssetAdapter, Candidate } from "./types.ts";
import { downloadFile, getJson } from "./http.ts";

// Pixabay licence: volné komerční použití. Klíč: PIXABAY_API_KEY.
type Hit = { id: number; tags: string; user: string; pageURL: string; previewURL: string; largeImageURL?: string; imageWidth?: number; imageHeight?: number };
type VHit = { id: number; tags: string; user: string; pageURL: string; duration: number; videos: { large?: { url: string; width: number; height: number }; medium: { url: string; width: number; height: number; thumbnail?: string } } };
const LIC = { license: "Pixabay License", licenseUrl: "https://pixabay.com/service/license-summary/", attributionRequired: false, commercialOk: true };

export const pixabay: AssetAdapter = {
  id: "pixabay", kinds: ["photo", "footage", "illustration"], requiresKey: "PIXABAY_API_KEY",
  async search({ query, limit, kind, orientation }) {
    const key = process.env.PIXABAY_API_KEY; if (!key) throw new Error("Chybí PIXABAY_API_KEY v .env");
    const o = orientation ? `&orientation=${orientation === "portrait" ? "vertical" : "horizontal"}` : "";
    const base = `key=${key}&q=${encodeURIComponent(query)}&per_page=${Math.max(3, limit)}&safesearch=true${o}`;
    if (kind === "footage") {
      const r = await getJson<{ hits: VHit[] }>(`https://pixabay.com/api/videos/?${base}`);
      return r.hits.slice(0, limit).map<Candidate>((h) => { const v = h.videos.large ?? h.videos.medium; return { id: String(h.id), source: "pixabay", kind, title: h.tags, previewUrl: h.videos.medium.thumbnail ?? "", url: v.url, width: v.width, height: v.height, durationSec: h.duration, author: h.user, pageUrl: h.pageURL, ...LIC }; });
    }
    const r = await getJson<{ hits: Hit[] }>(`https://pixabay.com/api/?${base}${kind === "illustration" ? "&image_type=vector" : "&image_type=photo"}`);
    return r.hits.slice(0, limit).map<Candidate>((h) => ({ id: String(h.id), source: "pixabay", kind, title: h.tags, previewUrl: h.previewURL, url: h.largeImageURL ?? h.previewURL, width: h.imageWidth, height: h.imageHeight, author: h.user, pageUrl: h.pageURL, ...LIC }));
  },
  download: (c, d, s) => downloadFile(c, d, s, c.kind === "footage" ? "mp4" : "jpg"),
};
