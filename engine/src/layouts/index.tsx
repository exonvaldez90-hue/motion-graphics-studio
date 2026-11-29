import React from "react";
import { AbsoluteFill } from "remotion";
import { useLayout } from "../primitives";
import { useStyle } from "../style/StyleProvider";

type Lay = { split?: { ratio?: number }; radius?: { window?: number } };
const speakerPlaceholder = (label: string) => <div style={{ width: "100%", height: "100%", display: "grid", placeItems: "center", background: "rgba(127,127,127,.15)", fontFamily: "monospace", opacity: 0.6 }}>{label}</div>;

/** Celá plocha pro scénu (výchozí). */
export const Full: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;

/** 9:16 – grafika nahoře, mluvčí dole (poměr ze stylu). */
export const SplitV: React.FC<{ children: React.ReactNode; speaker?: React.ReactNode }> = ({ children, speaker }) => {
  const s = useStyle(); const ratio = (s.layout as Lay).split?.ratio ?? 0.55;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: `${ratio * 100}%`, overflow: "hidden" }}>{children}</div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, top: `${ratio * 100}%` }}>{speaker ?? speakerPlaceholder("mluvčí")}</div>
    </AbsoluteFill>
  );
};

/** 16:9 – grafika vlevo 60 %, mluvčí vpravo. */
export const SplitH: React.FC<{ children: React.ReactNode; speaker?: React.ReactNode; ratio?: number }> = ({ children, speaker, ratio = 0.6 }) => (
  <AbsoluteFill>
    <div style={{ position: "absolute", top: 0, bottom: 0, left: 0, width: `${ratio * 100}%`, overflow: "hidden" }}>{children}</div>
    <div style={{ position: "absolute", top: 0, bottom: 0, right: 0, left: `${ratio * 100}%` }}>{speaker ?? speakerPlaceholder("mluvčí")}</div>
  </AbsoluteFill>
);

/** Mluvčí v okně se zaoblením přes celou grafiku. */
export const Window: React.FC<{ children: React.ReactNode; speaker?: React.ReactNode }> = ({ children, speaker }) => {
  const s = useStyle(); const { vertical, W } = useLayout(); const r = (s.layout as Lay).radius?.window ?? 24;
  const w = vertical ? W * 0.42 : W * 0.24;
  return (
    <AbsoluteFill>
      {children}
      <div style={{ position: "absolute", right: 40, bottom: vertical ? 360 : 40, width: w, aspectRatio: "3 / 4", borderRadius: r, overflow: "hidden", boxShadow: "0 24px 60px rgba(0,0,0,.35)" }}>{speaker ?? speakerPlaceholder("mluvčí")}</div>
    </AbsoluteFill>
  );
};

/** Mluvčí v kruhu v rohu. */
export const Bubble: React.FC<{ children: React.ReactNode; speaker?: React.ReactNode }> = ({ children, speaker }) => {
  const { vertical, W } = useLayout(); const d = vertical ? W * 0.3 : W * 0.14;
  return (
    <AbsoluteFill>
      {children}
      <div style={{ position: "absolute", left: 48, bottom: vertical ? 380 : 48, width: d, height: d, borderRadius: "50%", overflow: "hidden", boxShadow: "0 16px 40px rgba(0,0,0,.35)" }}>{speaker ?? speakerPlaceholder("")}</div>
    </AbsoluteFill>
  );
};

export const LAYOUTS = { full: Full, splitV: SplitV, splitH: SplitH, window: Window, bubble: Bubble } as const;
export type LayoutName = keyof typeof LAYOUTS;

/** Umístí potomka (např. filler MG) do volného obdélníku zadaného ve zlomcích snímku. */
export const MGSlot: React.FC<{ rect: { x: number; y: number; w: number; h: number }; opacity?: number; children: React.ReactNode }> = ({ rect, opacity = 0.7, children }) => (
  <div style={{ position: "absolute", left: `${rect.x * 100}%`, top: `${rect.y * 100}%`, width: `${rect.w * 100}%`, height: `${rect.h * 100}%`, opacity, pointerEvents: "none", overflow: "hidden" }}>{children}</div>
);
