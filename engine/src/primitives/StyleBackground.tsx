import React from "react";
import { AbsoluteFill, random, useVideoConfig } from "remotion";
import { useStyle } from "../style/StyleProvider";
import { color } from "./Text";
import { useAnim } from "./anim";

type Tx = Record<string, any>;

const Grain: React.FC<{ opacity: number; scale: number; seed: number }> = ({ opacity, scale, seed }) => {
  const { width, height } = useVideoConfig();
  const id = `g${seed}`;
  return (
    <svg width={width} height={height} style={{ position: "absolute", inset: 0, opacity, mixBlendMode: "multiply" }}>
      <filter id={id}>
        <feTurbulence type="fractalNoise" baseFrequency={0.8 / scale} numOctaves={2} seed={seed} stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter={`url(#${id})`} />
    </svg>
  );
};

const Stars: React.FC<{ count: number; twinkle: boolean }> = ({ count, twinkle }) => {
  const { width, height } = useVideoConfig();
  const { t } = useAnim();
  return (
    <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
      {Array.from({ length: count }, (_, i) => {
        const x = random(`sx${i}`) * width, y = random(`sy${i}`) * height;
        const r = 1 + random(`sr${i}`) * 2.6;
        const o = twinkle ? 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * (1 + random(`sf${i}`) * 2.5) + i)) : 0.8;
        return <circle key={i} cx={x} cy={y} r={r} fill="#fff" opacity={o * (0.4 + random(`so${i}`) * 0.6)} />;
      })}
    </svg>
  );
};

const Bokeh: React.FC<{ count: number; blur: number; opacity: number; tint: string }> = ({ count, blur, opacity, tint }) => {
  const { width, height } = useVideoConfig();
  const { t } = useAnim();
  return (
    <AbsoluteFill style={{ filter: `blur(${blur}px)`, opacity }}>
      {Array.from({ length: count }, (_, i) => {
        const r = 40 + random(`br${i}`) * 110;
        const x = random(`bx${i}`) * width + Math.sin(t * 0.3 + i) * 30;
        const y = random(`by${i}`) * height + Math.cos(t * 0.25 + i) * 24;
        return <div key={i} style={{ position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: "50%", background: tint }} />;
      })}
    </AbsoluteFill>
  );
};

/** Pozadí podle style.json → texture. Čte base/overlay/grain/vignette; žádné pevné barvy. */
export const StyleBackground: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const s = useStyle();
  const tx = s.texture as Tx;
  const { width, height } = useVideoConfig();
  const { stepped } = useAnim();
  const bg = s.palette.bg;
  let base: React.CSSProperties = { background: bg };

  if (tx.base === "radial-light") {
    const [cx, cy] = tx.radialLight.center;
    base = { background: `radial-gradient(ellipse at ${cx * 100}% ${cy * 100}%, ${tx.radialLight.from}, ${tx.radialLight.to})` };
  } else if (tx.base === "deep-gradient" || tx.base === "soft-gradient") {
    const g = tx.gradient;
    base = { background: `linear-gradient(${g.angle}deg, ${g.from}, ${g.to})` };
  } else if (tx.base === "black-void") {
    const sp = tx.spot;
    base = { background: `radial-gradient(circle at ${sp.center[0] * 100}% ${sp.center[1] * 100}%, ${sp.from}, ${sp.to} ${sp.radius * 160}%)` };
  } else if (tx.base === "paper") {
    base = { background: tx.paper?.color ?? bg };
  } else if (tx.base === "map") {
    base = { background: `linear-gradient(180deg, ${s.palette.bg}, ${s.palette.bgAlt ?? s.palette.bg})` };
  }

  const overlay = String(tx.overlay ?? "");
  const grain = tx.grain as { opacity: number; scale: number } | undefined;
  const vig = (tx.vignette as number) ?? 0;
  const seedBoil = overlay.startsWith("line-boil") ? stepped(9) : 1;

  return (
    <AbsoluteFill style={base}>
      {tx.base === "grid" && (
        <AbsoluteFill style={{
          backgroundImage: `linear-gradient(${tx.grid.color} 1.5px, transparent 1.5px), linear-gradient(90deg, ${tx.grid.color} 1.5px, transparent 1.5px)`,
          backgroundSize: `${tx.grid.step}px ${tx.grid.step}px`,
        }} />
      )}
      {tx.base === "map" && (
        <svg width={width} height={height} style={{ position: "absolute", inset: 0, opacity: tx.latlong.opacity }}>
          {Array.from({ length: Math.ceil(height / 130) }, (_, i) => (
            <line key={`h${i}`} x1={0} x2={width} y1={i * 130 + 40} y2={i * 130 + 40} stroke={s.palette.line} strokeWidth={2} strokeDasharray={tx.latlong.dash.join(" ")} />
          ))}
          {Array.from({ length: Math.ceil(width / 130) }, (_, i) => (
            <line key={`v${i}`} y1={0} y2={height} x1={i * 130 + 40} x2={i * 130 + 40} stroke={s.palette.line} strokeWidth={2} strokeDasharray={tx.latlong.dash.join(" ")} />
          ))}
        </svg>
      )}
      {tx.paper?.fiber ? <Grain opacity={tx.paper.fiber * 3} scale={0.6} seed={7} /> : null}
      {overlay === "stars" && <Stars count={tx.stars.count} twinkle={tx.stars.twinkle} />}
      {overlay === "dotgrid" && (
        <AbsoluteFill style={{
          opacity: tx.dotgrid.opacity,
          backgroundImage: `radial-gradient(${s.palette.ink} ${tx.dotgrid.dot}px, transparent ${tx.dotgrid.dot + 0.5}px)`,
          backgroundSize: `${tx.dotgrid.spacing}px ${tx.dotgrid.spacing}px`,
        }} />
      )}
      {overlay === "dotgrid" && tx.bokeh && <Bokeh count={tx.bokeh.count} blur={tx.bokeh.blur} opacity={tx.bokeh.opacity} tint={s.palette.accent ?? "#fff"} />}
      {overlay === "halftone-dots" && (
        <AbsoluteFill style={{
          opacity: tx.halftone.opacity,
          backgroundImage: `radial-gradient(${s.palette.ink} ${tx.halftone.dotPx}px, transparent ${tx.halftone.dotPx + 0.6}px)`,
          backgroundSize: `${tx.halftone.spacing}px ${tx.halftone.spacing}px`,
        }} />
      )}
      {overlay === "geometric-shapes" && (
        <svg width={width} height={height} style={{ position: "absolute", inset: 0, opacity: 0.12 }}>
          {Array.from({ length: 9 }, (_, i) => {
            const c = ([s.palette.accent, color(s, "accent2"), color(s, "accent3")] as string[])[i % 3]!;
            const x = random(`gx${i}`) * width, y = random(`gy${i}`) * height, r = 80 + random(`gr${i}`) * 200;
            return i % 2 ? <circle key={i} cx={x} cy={y} r={r} fill={c} /> : <rect key={i} x={x} y={y} width={r * 1.6} height={r * 1.6} rx={r * 0.3} fill={c} transform={`rotate(${random(`ga${i}`) * 60} ${x} ${y})`} />;
          })}
        </svg>
      )}
      {tx.glow && (
        <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 100%, ${s.palette.accent}${Math.round((tx.glow.opacity ?? 0.4) * 60).toString(16).padStart(2, "0")}, transparent 60%)` }} />
      )}
      {children}
      {grain ? <Grain opacity={grain.opacity * 3} scale={grain.scale} seed={seedBoil} /> : null}
      {vig > 0 && <AbsoluteFill style={{ background: `radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,${vig}) 100%)` }} />}
    </AbsoluteFill>
  );
};
