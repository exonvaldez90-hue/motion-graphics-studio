import type { AssetAdapter, Candidate } from "./types.ts";
import { downloadFile, getJson } from "./http.ts";

// Iconify: jedno API pro 150+ sad ikon. Licence je v metadatech sady (collections?prefixes=).
const API = "https://api.iconify.design";
type Collection = Record<string, { license?: { title: string; spdx?: string; url?: string } }>;

export const iconify: AssetAdapter = {
  id: "iconify", kinds: ["icon"],
  async search({ query, limit }) {
    const prefixes = process.env.ICONIFY_SETS ?? "lucide,ph,tabler,game-icons,simple-icons";
    const r = await getJson<{ icons: string[] }>(`${API}/search?query=${encodeURIComponent(query)}&limit=${limit}&prefixes=${prefixes}`);
    const sets = [...new Set(r.icons.map((i) => i.split(":")[0]!))];
    const meta = sets.length ? await getJson<Collection>(`${API}/collections?prefixes=${sets.join(",")}`) : {};
    return r.icons.map<Candidate>((full) => {
      const [prefix, name] = full.split(":") as [string, string];
      const lic = meta[prefix]?.license;
      const title = lic?.title ?? "neznámá";
      return {
        id: full.replace(":", "_"), source: "iconify", kind: "icon", title: name,
        previewUrl: `${API}/${prefix}/${name}.svg?height=96`, url: `${API}/${prefix}/${name}.svg`,
        license: title, licenseUrl: lic?.url, attributionRequired: /CC BY(?!-)/i.test(title) && !/CC0/i.test(title),
        commercialOk: !/NC/i.test(title),
      };
    });
  },
  download: (c, dir, slot) => downloadFile(c, dir, slot, "svg"),
};
