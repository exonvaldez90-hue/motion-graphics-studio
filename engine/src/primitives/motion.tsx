import React from "react";
import { AbsoluteFill, Img, interpolate, random, staticFile } from "remotion";
import { useStyle } from "../style/StyleProvider";
import { Reveal } from "./Reveal";
import { useAnim } from "./anim";
import { color } from "./Text";

type RevealProps = Omit<React.ComponentProps<typeof Reveal>, "children" | "at">;

/** Postupný nástup potomků; odstup z motion.frames30.stagger. */
export const Stagger: React.FC<{ at?: number; gap?: number; children: React.ReactNode } & RevealProps> = ({ at = 0, gap, children, ...rest }) => {
  const { fr } = useAnim();
  const step = gap ?? fr.stagger;
  return <>{React.Children.map(children, (c, i) => <Reveal at={at + i * step} {...rest}>{c}</Reveal>)}</>;
};

/** Slovo po slově (wordReveal z tokenů), volitelně zaostření z blur. */
export const WordReveal: React.FC<{ text: string; at?: number; blur?: number; highlight?: number[]; style?: React.CSSProperties }> = ({ text, at = 0, blur = 10, highlight = [], style }) => {
  const s = useStyle(); const { p, fr } = useAnim();
  const words = text.split(" ");
  const step = (s.motion.frames30 as Record<string, number>).wordReveal ?? 5;
  return (
    <span style={style}>
      {words.map((w, i) => {
        const k = p(at + i * step, fr.enter);
        return <span key={i} style={{ display: "inline-block", opacity: k, translate: `0 ${(1 - k) * 22}px`, filter: `blur(${(1 - k) * blur}px)`, color: highlight.includes(i) ? s.palette.accent : undefined, marginRight: "0.28em" }}>{w}</span>;
      })}
    </span>
  );
};

/** Psací stroj s kurzorem; rychlost ve znacích za sekundu. */
export const Typewriter: React.FC<{ text: string; at?: number; cps?: number; cursor?: boolean; style?: React.CSSProperties }> = ({ text, at = 0, cps = 22, cursor = true, style }) => {
  const { frame, fps, f } = useAnim();
  const n = Math.max(0, Math.min(text.length, Math.floor(((frame - f(at)) / fps) * cps)));
  const blink = Math.floor(frame / (fps / 2)) % 2 === 0;
  return <span style={{ whiteSpace: "pre-wrap", ...style }}>{text.slice(0, n)}{cursor && <span style={{ opacity: blink || n < text.length ? 1 : 0 }}>▍</span>}</span>;
};

/** Číslo, které se dopočítá. Tabulkové číslice, desetinná čárka česky. */
export const Counter: React.FC<{ to: number; from?: number; at?: number; dur?: number; decimals?: number; prefix?: string; suffix?: string; style?: React.CSSProperties }> = ({ to, from = 0, at = 0, dur = 36, decimals = 0, prefix = "", suffix = "", style }) => {
  const { p } = useAnim();
  const v = from + (to - from) * p(at, dur, "emphasis");
  const txt = v.toLocaleString("cs-CZ", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  return <span style={{ fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap", ...style }}>{prefix}{txt}{suffix}</span>;
};

/** Klidový pohyb: jemné dýchání měřítka a plování (±amp px). */
export const Breathe: React.FC<{ amp?: number; period?: number; scaleAmp?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ amp = 2, period = 3, scaleAmp = 0.006, children, style }) => {
  const { t } = useAnim();
  const w = Math.sin((t / period) * Math.PI * 2);
  return <div style={{ translate: `0 ${w * amp}px`, scale: String(1 + w * scaleAmp), ...style }}>{children}</div>;
};

/** Záře za prvkem (barva z palety), pulzuje volitelně. */
export const Glow: React.FC<{ tone?: string; size?: number; opacity?: number; pulse?: boolean; style?: React.CSSProperties }> = ({ tone = "accent", size = 600, opacity = 0.5, pulse = true, style }) => {
  const s = useStyle(); const { t } = useAnim();
  const k = pulse ? 0.85 + 0.15 * Math.sin(t * 2) : 1;
  return <div style={{ width: size, height: size, borderRadius: "50%", background: `radial-gradient(circle, ${color(s, tone)}, transparent 68%)`, opacity: opacity * k, filter: "blur(30px)", ...style }} />;
};

/** Pomalý zoom a posun fotografie (Ken Burns). */
export const KenBurns: React.FC<{ src: string; from?: number; to?: number; dx?: number; dy?: number; dur?: number; style?: React.CSSProperties }> = ({ src, from = 1, to = 1.08, dx = 0, dy = 0, dur = 150, style }) => {
  const { frame } = useAnim();
  const k = interpolate(frame, [0, dur], [0, 1], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ overflow: "hidden", ...style }}>
      <Img src={src.startsWith("http") ? src : staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover", scale: String(from + (to - from) * k), translate: `${dx * k}px ${dy * k}px` }} />
    </AbsoluteFill>
  );
};

/** Jemný „ruční“ chvěj pro boil (krokovaný čas). */
export const jitter = (i: number, step: number, amp: number) => (random(`j${i}-${step}`) - 0.5) * 2 * amp;
