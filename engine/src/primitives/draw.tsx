import React from "react";
import { useStyle } from "../style/StyleProvider";
import { useAnim } from "./anim";
import { color } from "./Text";
import { jitter } from "./motion";

type Pt = [number, number];
const pathLength = (pts: Pt[]) => pts.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - pts[i]![0], p[1] - pts[i]![1]), 0);

/** Čára z bodů, která se kreslí; jitter = „ruční“ čára boil při krokovaném čase. */
export const DrawPath: React.FC<{ d: string; len?: number; at?: number; dur?: number; tone?: string; width?: number; dash?: string; fill?: string; w: number; h: number; style?: React.CSSProperties; ease?: "enter" | "move" | "emphasis" }> = ({
  d, len = 1000, at = 0, dur = 20, tone = "ink", width, dash, fill = "none", w, h, style, ease = "move",
}) => {
  const s = useStyle(); const { p } = useAnim();
  const k = p(at, dur, ease);
  const sw = width ?? (s.layout as { stroke?: number }).stroke ?? 3;
  const dashed = dash ? { strokeDasharray: dash, strokeDashoffset: 0, clipPath: `inset(0 ${(1 - k) * 100}% 0 0)` } : { strokeDasharray: len, strokeDashoffset: len * (1 - k) };
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ overflow: "visible", ...style }}>
      <path d={d} fill={fill} stroke={color(s, tone)} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" {...dashed} />
    </svg>
  );
};

/** Přeškrtnutí slova zleva (signal barva z tokenů). Obalí potomka. */
export const DrawStrike: React.FC<{ at?: number; dur?: number; tone?: string; thickness?: number; children: React.ReactNode }> = ({ at = 0, dur = 12, tone = "signal", thickness = 6, children }) => {
  const s = useStyle(); const { p } = useAnim();
  const k = p(at, dur, "move");
  return (
    <span style={{ position: "relative", display: "inline-block" }}>
      {children}
      <span style={{ position: "absolute", left: "-2%", top: "52%", height: thickness, width: `${104 * k}%`, background: color(s, s.palette.signal ? tone : "accent"), borderRadius: thickness, rotate: "-1.2deg" }} />
    </span>
  );
};

/** Zvýrazňovač: pruh za textem roste zleva (scaleX). */
export const Highlighter: React.FC<{ at?: number; dur?: number; tone?: string; opacity?: number; children: React.ReactNode }> = ({ at = 0, dur = 10, tone = "accent", opacity = 1, children }) => {
  const s = useStyle(); const { p } = useAnim();
  const k = p(at, dur, "emphasis");
  return (
    <span style={{ position: "relative", display: "inline-block" }}>
      <span style={{ position: "absolute", left: -6, right: -6, top: "10%", bottom: "4%", background: color(s, tone), opacity, transformOrigin: "left", scale: `${k} 1`, zIndex: 0, borderRadius: 3 }} />
      <span style={{ position: "relative", zIndex: 1 }}>{children}</span>
    </span>
  );
};

/** Ručně dokreslený kroužek kolem potomka (elipsa s jitterem, kreslí se jedním tahem). */
export const HandCircle: React.FC<{ at?: number; dur?: number; tone?: string; width?: number; rough?: number; pad?: number; children: React.ReactNode }> = ({ at = 0, dur = 16, tone = "accent", width = 4, rough = 1.5, pad = 22, children }) => {
  const s = useStyle(); const { p, stepped } = useAnim();
  const k = p(at, dur, "move");
  const st = stepped(9);
  const pts = Array.from({ length: 13 }, (_, i) => {
    const a = (i / 12) * Math.PI * 2.15 - 0.4;
    return [50 + Math.cos(a) * (50 + jitter(i, st, rough)), 50 + Math.sin(a) * (46 + jitter(i + 20, st, rough))] as Pt;
  });
  const d = pts.map((q, i) => `${i ? "L" : "M"}${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join(" ");
  const L = pathLength(pts) * 1.02;
  return (
    <span style={{ position: "relative", display: "inline-block", padding: `0 ${pad}px` }}>
      {children}
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: "absolute", inset: `-${pad * 0.6}px -${pad * 0.4}px`, width: `calc(100% + ${pad * 0.8}px)`, height: `calc(100% + ${pad * 1.2}px)`, overflow: "visible" }}>
        <path d={d} fill="none" stroke={color(s, tone)} strokeWidth={width} vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={L} strokeDashoffset={L * (1 - k)} />
      </svg>
    </span>
  );
};

/** Čárkovaná šipka z A do B s hrotem; kreslí se a nakonec naskočí hrot. */
export const Arrow: React.FC<{ from: Pt; to: Pt; w: number; h: number; at?: number; dur?: number; tone?: string; width?: number; curve?: number }> = ({ from, to, w, h, at = 0, dur = 18, tone = "ink", width = 4, curve = 0.2 }) => {
  const s = useStyle(); const { p } = useAnim();
  const k = p(at, dur, "move"); const head = p(at + dur - 4, 6, "emphasis");
  const [x1, y1] = from; const [x2, y2] = to;
  const mx = (x1 + x2) / 2 - (y2 - y1) * curve, my = (y1 + y2) / 2 + (x2 - x1) * curve;
  const L = Math.hypot(x2 - x1, y2 - y1) * 1.25;
  const ang = Math.atan2(y2 - my, x2 - mx);
  const c = color(s, tone);
  return (
    <svg width={w} height={h} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <path d={`M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}`} fill="none" stroke={c} strokeWidth={width} strokeLinecap="round" strokeDasharray={`${width * 3} ${width * 2.2}`} style={{ clipPath: `inset(0 ${(1 - k) * 100}% 0 0)` }} opacity={1} />
      <g transform={`translate(${x2} ${y2}) rotate(${(ang * 180) / Math.PI})`} opacity={head} style={{ scale: String(head) }}>
        <path d={`M0 0 L${-width * 4.5} ${-width * 2.4} M0 0 L${-width * 4.5} ${width * 2.4}`} stroke={c} strokeWidth={width} strokeLinecap="round" fill="none" />
      </g>
      <title>{String(L)}</title>
    </svg>
  );
};
