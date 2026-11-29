import type { AssetAdapter, Candidate } from "./types.ts";
import { downloadFile, getJson } from "./http.ts";

type Hit = { id: string; title: string; url: string; thumbnail: string; creator?: string; license: string; license_version?: string; license_url?: string; width?: number; height?: number; foreign_landing_url?: string };

export const openverse: AssetAdapter = {
  id: "openverse", kinds: ["photo", "illustration"],
  async search({ query, limit }) {
    const r = await getJson<{ results: Hit[] }>(`https://api.openverse.org/v1/images/?q=${encodeURIComponent(query)}&page_size=${limit}&license_type=commercial&mature=false`);
    return r.results.map<Candidate>((h) => {
      const lic = `${h.license.toUpperCase()}${h.license_version ? ` ${h.license_version}` : ""}`.replace(/^CC0 .*/, "CC0").replace(/^PDM.*/, "Public domain");
      return { id: h.id, source: "openverse", kind: "photo", title: h.title, previewUrl: h.thumbnail, url: h.url, width: h.width, height: h.height, author: h.creator, license: lic, licenseUrl: h.license_url, attributionRequired: !/^(CC0|Public)/i.test(lic), commercialOk: !/nc/i.test(h.license), pageUrl: h.foreign_landing_url };
    });
  },
  download: (c, d, s) => downloadFile(c, d, s, "jpg"),
};
