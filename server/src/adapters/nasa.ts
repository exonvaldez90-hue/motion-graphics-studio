import type { AssetAdapter, Candidate } from "./types.ts";
import { downloadFile, getJson } from "./http.ts";

// NASA Image and Video Library: většinou public domain; u snímků třetích stran je v `secondary_creator`/`copyright` upozornění.
type Item = { data: { nasa_id: string; title: string; photographer?: string; secondary_creator?: string; center?: string; media_type: string }[]; links?: { href: string }[] };

export const nasa: AssetAdapter = {
  id: "nasa", kinds: ["photo", "footage"],
  async search({ query, limit, kind }) {
    const type = kind === "footage" ? "video" : "image";
    const r = await getJson<{ collection: { items: Item[] } }>(`https://images-api.nasa.gov/search?q=${encodeURIComponent(query)}&media_type=${type}&page_size=${limit}`);
    return r.collection.items.slice(0, limit).flatMap<Candidate>((it) => {
      const d = it.data[0]; const prev = it.links?.[0]?.href; if (!d || !prev) return [];
      return [{
        id: d.nasa_id, source: "nasa", kind, title: d.title, previewUrl: prev,
        url: kind === "footage" ? `https://images-api.nasa.gov/asset/${d.nasa_id}` : prev.replace("~thumb", "~orig"),
        author: d.photographer ?? d.secondary_creator ?? d.center ?? "NASA", license: "Public domain (NASA)", licenseUrl: "https://www.nasa.gov/nasa-brand-center/images-and-media/",
        attributionRequired: false, commercialOk: true, pageUrl: `https://images.nasa.gov/details/${d.nasa_id}`,
      }];
    });
  },
  download: (c, d, s) => downloadFile(c, d, s, "jpg"),
};
