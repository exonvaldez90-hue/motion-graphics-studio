import React from "react";
import { AbsoluteFill } from "remotion";
import { z } from "zod";
import { StyleBackground, Text, Em, Label, useLayout } from "../primitives";
import { useStyle } from "../style/StyleProvider";

export type Rect = { x: number; y: number; w: number; h: number }; // normalizováno 0–1
export type SceneDef<S extends z.ZodType = z.ZodType> = {
  name: string;
  summary: string;
  schema: S;
  defaults: z.infer<S>;
  component: React.FC<z.infer<S>>;
  /** Styly, ve kterých scéna smí být ("all" = všechny schválené 2D). */
  styles: "all" | string[];
  /** Volné plochy po rozložení (pro filler MG, docs/spec/07 §4). */
  freeRects: (ratio: "9:16" | "16:9") => Rect[];
};
export const defineScene = <S extends z.ZodType>(d: SceneDef<S>) => d;

/** Rám scény: pozadí stylu + okraje + safe zóna platformy (9:16). */
export const Shell: React.FC<{ children: React.ReactNode; justify?: "center" | "flex-start" | "flex-end"; gap?: number }> = ({ children, justify = "center", gap = 0 }) => {
  const { m, safe, vertical } = useLayout();
  return (
    <StyleBackground>
      <AbsoluteFill style={{ padding: `${vertical ? safe.top : m}px ${vertical ? safe.right : m}px ${vertical ? safe.bottom : m}px ${m}px`, justifyContent: justify, gap }}>{children}</AbsoluteFill>
    </StyleBackground>
  );
};

/** Text se zvýrazněním: `*slovo*` → <Em>. */
export const Rich: React.FC<{ text: string }> = ({ text }) => (
  <>{text.split(/(\*[^*]+\*)/g).map((part, i) => (part.startsWith("*") && part.endsWith("*") ? <Em key={i}>{part.slice(1, -1)}</Em> : <React.Fragment key={i}>{part}</React.Fragment>))}</>
);

export const Kicker: React.FC<{ children: React.ReactNode; color?: string }> = ({ children, color = "accent" }) => <Label color={color}>{children}</Label>;

export const Source: React.FC<{ children?: string }> = ({ children }) => (children ? <Label style={{ marginTop: 28, fontSize: 20 }}>Zdroj: {children}</Label> : null);

export { Text, useStyle };
