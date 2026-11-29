import React from "react";
import { useStyle } from "../style/StyleProvider";
import { cssFamily } from "../style/fonts";
import type { StyleTokens } from "../style/schema";
import { useLayout } from "./anim";

export type TypeRole = "display" | "displayAccent" | "body" | "label" | "mono" | string;
export type TypeSize = "hero" | "h1" | "h2" | "body" | "label" | "caption";

type RoleTok = { family: string; weight?: number; style?: string; tracking?: string; lineHeight?: number; case?: string; color?: string };

const roleTok = (s: StyleTokens, role: TypeRole): RoleTok | undefined => (s.type as Record<string, unknown>)[role] as RoleTok | undefined;

/** Barva z tokenu: název klíče palety ("accent") nebo přímo barva. */
export const color = (s: StyleTokens, c?: string): string | undefined =>
  c === undefined ? undefined : (s.palette as Record<string, string>)[c] ?? c;

/** CSS pro typografickou roli ze style.json (rodina, řez, prostrkání, verzálky). */
export const typeCss = (s: StyleTokens, role: TypeRole, fontSize?: number): React.CSSProperties => {
  const r = roleTok(s, role) ?? roleTok(s, "body")!;
  // displayAccent dědí z display, co sám neurčuje
  const base = role === "displayAccent" ? { ...roleTok(s, "display"), ...r } : r;
  return {
    fontFamily: cssFamily(base.family),
    fontWeight: base.weight ?? (role === "displayAccent" ? roleTok(s, "display")?.weight : undefined),
    fontStyle: base.style === "italic" ? "italic" : "normal",
    letterSpacing: base.tracking,
    lineHeight: base.lineHeight ?? (role.startsWith("display") ? 1.04 : 1.3),
    textTransform: base.case === "upper" ? "uppercase" : undefined,
    fontSize,
    fontFeatureSettings: role === "mono" || role === "label" ? '"tnum" 1' : undefined,
  };
};

type TextProps = { role?: TypeRole; size?: TypeSize; px?: number; color?: string; style?: React.CSSProperties; children: React.ReactNode; as?: "div" | "span" };

/** Text v roli a velikosti stylu. Velikost se bere z type.scale9x16/16x9. */
export const Text: React.FC<TextProps> = ({ role = "body", size, px, color: c, style, children, as = "div" }) => {
  const s = useStyle();
  const { sc } = useLayout();
  const fontSize = px ?? (size ? sc[size] : sc.body);
  const Tag = as;
  return <Tag style={{ ...typeCss(s, role, fontSize), color: color(s, c) ?? s.palette.ink, ...style }}>{children}</Tag>;
};

/** Popisek: role label, velikost label, barva inkMuted (pokud není řečeno jinak). */
export const Label: React.FC<Omit<TextProps, "role" | "size">> = ({ color: c = "inkMuted", ...p }) => (
  <Text role="label" size="label" color={c} {...p} />
);

/**
 * Zvýrazněné slovo podle type.displayAccent (rodina/řez/barva). Bez displayAccent jen barva akcentu.
 * Doplňkové efekty (zvýrazňovač, rámeček…) řeší hero/scény kolem <Em>.
 */
export const Em: React.FC<{ children: React.ReactNode; color?: string; style?: React.CSSProperties }> = ({ children, color: c, style }) => {
  const s = useStyle();
  const acc = roleTok(s, "displayAccent");
  const css = acc ? typeCss(s, "displayAccent") : {};
  return (
    <span style={{ fontFamily: css.fontFamily, fontStyle: css.fontStyle, fontWeight: css.fontWeight, letterSpacing: css.letterSpacing,
      color: color(s, c ?? acc?.color ?? "accent"), ...style }}>
      {children}
    </span>
  );
};
