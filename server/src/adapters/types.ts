export type AssetKind = "icon" | "photo" | "footage" | "map" | "lottie" | "illustration" | "font" | "sfx" | "music" | "model3d";
export type Orientation = "portrait" | "landscape";

export interface Candidate {
  id: string;                // stabilní id v rámci adaptéru
  source: string;            // id adaptéru
  kind: AssetKind;
  title: string;
  previewUrl: string;
  url: string;               // adresa souboru ke stažení
  width?: number; height?: number; durationSec?: number;
  author?: string;
  license: string;           // např. "CC BY 4.0", "Public domain", "Pexels License"
  licenseUrl?: string;
  attributionRequired: boolean;
  commercialOk: boolean;     // false = jen nekomerční video (CC BY-NC…)
  pageUrl?: string;
}

/** Záznam v projects/<slug>/assets/assets.json (docs/spec/04). Bez licence se asset nepoužije. */
export interface AssetRecord {
  id: string; slot: string; kind: AssetKind; source: string; url: string;
  author?: string; license: string; licenseUrl?: string; attributionRequired: boolean;
  file: string; sha256: string; downloadedAt: string;
}

export interface SearchQuery { query: string; kind: AssetKind; orientation?: Orientation; limit: number }

export interface AssetAdapter {
  id: string;
  kinds: AssetKind[];
  requiresKey?: string;      // název proměnné v .env
  search(q: SearchQuery): Promise<Candidate[]>;
  /** Stáhne soubor do destDir a vrátí záznam s licencí (volá se přes `downloadCandidate`). */
  download(c: Candidate, destDir: string, slot: string): Promise<AssetRecord>;
}
