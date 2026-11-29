import React from "react";
import { useStyle } from "../style/StyleProvider";
import { useAnim } from "./anim";
import { Label, Text, color } from "./Text";

type Lay = { radius?: Record<string, number>; shadow?: string; stroke?: number; glass?: { bg: string; blur: number; border: string }; border?: string };
const lay = (s: ReturnType<typeof useStyle>) => s.layout as unknown as Lay;

export type CardVariant = "glass" | "paperCut" | "hardShadow" | "window" | "flat3tone" | "outline";

/** Karta: variantu volí styl (glass/paperCut/hardShadow/window/flat3tone) nebo scéna výslovně. */
export const Card: React.FC<{ variant?: CardVariant; tone?: string; padding?: number | string; style?: React.CSSProperties; children: React.ReactNode }> = ({ variant, tone, padding = 32, style, children }) => {
  const s = useStyle(); const l = lay(s);
  const v: CardVariant = variant ?? (l.glass ? "glass" : l.shadow?.includes("0 #") || l.shadow?.match(/^\d+px \d+px 0/) ? "hardShadow" : "flat3tone");
  const r = l.radius?.card ?? 16;
  const base: React.CSSProperties = { borderRadius: r, padding, position: "relative" };
  const css: Record<CardVariant, React.CSSProperties> = {
    glass: { background: l.glass?.bg ?? s.palette.surface, backdropFilter: `blur(${l.glass?.blur ?? 16}px)`, border: l.glass?.border ?? `1px solid ${s.palette.line}`, boxShadow: l.shadow },
    paperCut: { background: s.palette.surface, boxShadow: l.shadow, rotate: "-1.2deg", borderRadius: 2 },
    hardShadow: { background: s.palette.surface, border: `${l.stroke ?? 2}px solid ${s.palette.ink}`, boxShadow: l.shadow },
    window: { background: s.palette.surface, border: `1px solid ${s.palette.line}`, boxShadow: l.shadow, paddingTop: 0, overflow: "hidden" },
    flat3tone: { background: color(s, tone ?? "surface"), boxShadow: `0 8px 0 ${s.palette.bgAlt ?? s.palette.line}` },
    outline: { border: `${l.stroke ?? 2}px solid ${color(s, tone ?? "line")}` },
  };
  return (
    <div style={{ ...base, ...css[v], ...style }}>
      {v === "window" && (
        <div style={{ display: "flex", gap: 10, alignItems: "center", padding: "16px 20px", margin: `0 -${padding}px 24px`, borderBottom: `1px solid ${s.palette.line}` }}>
          {[s.palette.line, s.palette.line, s.palette.line].map((c, i) => <span key={i} style={{ width: 14, height: 14, borderRadius: 14, background: c }} />)}
        </div>
      )}
      {children}
    </div>
  );
};

export const Pill: React.FC<{ tone?: string; ink?: string; outline?: boolean; children: React.ReactNode; style?: React.CSSProperties }> = ({ tone = "accent", ink = "bg", outline, children, style }) => {
  const s = useStyle();
  return (
    <span style={{ display: "inline-flex", alignItems: "center", padding: "8px 22px", borderRadius: 999, background: outline ? "transparent" : color(s, tone), border: outline ? `2px solid ${color(s, tone)}` : undefined, ...style }}>
      <Label color={outline ? tone : ink} style={{ fontWeight: 700 }}>{children}</Label>
    </span>
  );
};

/** Lišta kapitol: aktivní segment se plní podle průběhu scény. */
export const ChapterBar: React.FC<{ chapters: string[]; active: number; progress?: number; width?: number }> = ({ chapters, active, progress = 0.5, width = 760 }) => {
  const s = useStyle();
  return (
    <div style={{ display: "flex", gap: 10, width }}>
      {chapters.map((c, i) => (
        <div key={c} style={{ flex: 1 }}>
          <div style={{ height: 6, borderRadius: 6, background: s.palette.line, overflow: "hidden" }}>
            <div style={{ height: "100%", width: `${i < active ? 100 : i === active ? progress * 100 : 0}%`, background: s.palette.accent }} />
          </div>
          <Label color={i === active ? "ink" : "inkMuted"} style={{ marginTop: 10, fontSize: 18 }}>{c}</Label>
        </div>
      ))}
    </div>
  );
};

/** Karta ve 3D (CSS 3D): rotateY/rotateX a hloubka, perspektiva na rodiči. */
export const Frame3D: React.FC<{ rotateY?: number; rotateX?: number; to?: number; at?: number; dur?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ rotateY = 25, rotateX = 6, to = 8, at = 0, dur = 24, children, style }) => {
  const { p } = useAnim();
  const k = p(at, dur, "move");
  const ry = rotateY + (to - rotateY) * k;
  return (
    <div style={{ perspective: 1800 }}>
      <div style={{ transform: `rotateY(${ry}deg) rotateX(${rotateX}deg)`, transformStyle: "preserve-3d", boxShadow: "0 40px 80px rgba(0,0,0,.35)", ...style }}>{children}</div>
    </div>
  );
};

/** Klávesa, která se stiskne v čase `press` (posun dolů, zkrácení stínu). */
export const Key3D: React.FC<{ label: string; press?: number; size?: number }> = ({ label, press = 20, size = 120 }) => {
  const s = useStyle(); const { p, f, frame } = useAnim();
  const down = frame >= f(press) && frame < f(press + 8) ? p(press, 4, "emphasis") : frame >= f(press + 8) ? 1 - p(press + 8, 6) : 0;
  const depth = 12 * (1 - down);
  return (
    <div style={{ width: size, height: size, borderRadius: 18, background: s.palette.surface, border: `1px solid ${s.palette.line}`, display: "grid", placeItems: "center", translate: `0 ${12 - depth}px`, boxShadow: `0 ${depth}px 0 ${s.palette.line}, 0 ${depth + 8}px 22px rgba(0,0,0,.3)` }}>
      <Text role="mono" px={size * 0.34}>{label}</Text>
    </div>
  );
};

/** Radar: otáčející se výseč + soustředné kruhy (1 otáčka za `period` s). */
export const RadarSweep: React.FC<{ size?: number; period?: number; tone?: string; rings?: number }> = ({ size = 600, period = 3, tone = "ink", rings = 3 }) => {
  const s = useStyle(); const { t } = useAnim();
  const c = color(s, tone)!; const r = size / 2;
  return (
    <svg width={size} height={size} viewBox={`${-r} ${-r} ${size} ${size}`}>
      {Array.from({ length: rings }, (_, i) => <circle key={i} r={(r * (i + 1)) / rings} fill="none" stroke={c} strokeWidth={2} opacity={0.35 - i * 0.07} />)}
      <line x1={-r} x2={r} stroke={c} opacity={0.15} /><line y1={-r} y2={r} stroke={c} opacity={0.15} />
      <g transform={`rotate(${(t / period) * 360})`}>
        <path d={`M0 0 L${r} 0 A${r} ${r} 0 0 0 ${r * Math.cos(-0.55)} ${r * Math.sin(-0.55)} Z`} fill={c} opacity={0.2} />
        <line x2={r} stroke={c} strokeWidth={3} />
      </g>
    </svg>
  );
};

/** Datumové razítko v kruhovém prstenci. */
export const DateStamp: React.FC<{ text: string; size?: number; tone?: string; at?: number }> = ({ text, size = 240, tone = "accent", at = 0 }) => {
  const s = useStyle(); const { pop, t } = useAnim();
  const k = pop(at); const c = color(s, tone)!; const r = size / 2 - 22;
  const reps = Math.max(1, Math.round((2 * Math.PI * r) / (text.length * 15)));
  return (
    <svg width={size} height={size} viewBox={`${-size / 2} ${-size / 2} ${size} ${size}`} style={{ scale: String(0.6 + 0.4 * k), opacity: Math.min(1, k) }}>
      <circle r={size / 2 - 6} fill="none" stroke={c} strokeWidth={4} /><circle r={size / 2 - 40} fill="none" stroke={c} strokeWidth={2} />
      <defs><path id={`ring-${text}`} d={`M ${-r} 0 a ${r} ${r} 0 1 1 ${2 * r} 0 a ${r} ${r} 0 1 1 ${-2 * r} 0`} /></defs>
      <g transform={`rotate(${t * 12})`}><text fill={c} fontSize={24} fontWeight={700} letterSpacing="0.2em" style={{ fontFamily: (s.type.label as { family: string }).family }}><textPath href={`#ring-${text}`}>{Array(reps).fill(text.toUpperCase() + " · ").join("")}</textPath></text></g>
    </svg>
  );
};

/** Pixelový sprite z mřížky řetězců ('.' = průhledné, znak = klíč v palette), skáče na 8 fps. */
export const PixelSprite: React.FC<{ rows: string[]; palette: Record<string, string>; px?: number; bounce?: number }> = ({ rows, palette, px = 14, bounce = 10 }) => {
  const { stepped } = useAnim();
  const up = stepped(8) % 2 === 0 ? 0 : -bounce;
  return (
    <svg width={rows[0]!.length * px} height={rows.length * px} style={{ translate: `0 ${up}px`, imageRendering: "pixelated" }}>
      {rows.flatMap((row, y) => [...row].map((ch, x) => (ch === "." ? null : <rect key={`${x}-${y}`} x={x * px} y={y * px} width={px} height={px} fill={palette[ch] ?? ch} />)))}
    </svg>
  );
};
