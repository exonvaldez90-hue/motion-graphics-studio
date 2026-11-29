import index from "./styles.index.json";
import type { StyleTokens } from "./schema";

// styles.index.json generuje `pnpm registry` (scripts/build-registry.ts) při každém buildu.
export const STYLES = index as unknown as Record<string, StyleTokens>;
export const STYLE_IDS = Object.keys(STYLES);
export const getStyle = (id: string): StyleTokens => {
  const s = STYLES[id];
  if (!s) throw new Error(`Neznámý styl "${id}". Dostupné: ${STYLE_IDS.join(", ")}`);
  return s;
};
