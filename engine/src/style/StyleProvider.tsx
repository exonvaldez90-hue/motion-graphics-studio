import React, { createContext, useContext } from "react";
import { useVideoConfig } from "remotion";
import type { StyleTokens } from "./schema";
import { getStyle } from "./registry";

const Ctx = createContext<StyleTokens | null>(null);

export const StyleProvider: React.FC<{ id: string; children: React.ReactNode }> = ({ id, children }) => (
  <Ctx.Provider value={getStyle(id)}>{children}</Ctx.Provider>
);

/** Jediný zdroj vzhledu ve scénách a primitivech (docs/spec/03-styly.md §2). */
export const useStyle = (): StyleTokens => {
  const s = useContext(Ctx);
  if (!s) throw new Error("useStyle() mimo <StyleProvider>");
  return s;
};

export type Ratio = "9:16" | "16:9";
export const useRatio = (): Ratio => {
  const { width, height } = useVideoConfig();
  return height > width ? "9:16" : "16:9";
};

/** Převod délky zadané pro 30 fps na fps kompozice. */
export const useFrames = () => {
  const { fps } = useVideoConfig();
  return (n30: number) => Math.round((n30 * fps) / 30);
};
