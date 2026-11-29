import React from "react";
import { AbsoluteFill, interpolate, random } from "remotion";
import { useStyle } from "../style/StyleProvider";

// Hero čtou volná pole stylů (layout.glass, radius…) – tady je typujeme volně.
const useS = () => useStyle() as unknown as { palette: Record<"bg" | "bgAlt" | "surface" | "ink" | "inkMuted" | "line" | "accent" | "accent2" | "accent3" | "accentSoft" | "signal" | "cool" | "green" | "sideA" | "sideB" | "blossom" | "glow", string>; layout: any };
import { StyleBackground } from "../primitives/StyleBackground";
import { Text, Label, Em, color } from "../primitives/Text";
import { Reveal } from "../primitives/Reveal";
import { useAnim, useLayout } from "../primitives/anim";
import { HERO } from "./content";

const Frame: React.FC<{ children: React.ReactNode; justify?: "center" | "flex-end" | "flex-start" }> = ({ children, justify = "center" }) => {
  const { m, safe, vertical } = useLayout();
  return (
    <AbsoluteFill style={{ padding: `${vertical ? safe.top : m}px ${vertical ? safe.right : m}px ${vertical ? safe.bottom : m}px ${m}px`, justifyContent: justify }}>
      {children}
    </AbsoluteFill>
  );
};

/** Černá díra jako kruhový motiv s akrece, kreslená SVG – sdílí ji hera, barvy z tokenů. */
const Hole: React.FC<{ size: number; ring: string; core: string; glow?: string; rot?: number }> = ({ size, ring, core, glow, rot = 0 }) => (
  <svg width={size} height={size} viewBox="-100 -100 200 200" style={{ rotate: `${rot}deg`, overflow: "visible" }}>
    {glow && <circle r={62} fill={glow} opacity={0.35} style={{ filter: "blur(14px)" }} />}
    <ellipse rx={92} ry={26} fill="none" stroke={ring} strokeWidth={9} opacity={0.9} transform="rotate(-18)" />
    <circle r={46} fill={core} />
    <ellipse rx={92} ry={26} fill="none" stroke={ring} strokeWidth={9} strokeDasharray="150 400" strokeDashoffset={-20} transform="rotate(-18)" />
  </svg>
);

const Title: React.FC<{ size?: "hero" | "h1"; role?: string; at?: number; blur?: number; center?: boolean }> = ({ size = "hero", role = "display", at = 6, blur = 0, center }) => {
  const { sc } = useLayout();
  const { fr } = useAnim();
  return (
    <Text role={role} px={sc[size]} style={{ textAlign: center ? "center" : undefined }}>
      <Reveal at={at} blur={blur} style={{ display: "inline" }}>{HERO.before}</Reveal>
      <Reveal at={at + fr.stagger} blur={blur} style={{ display: "inline-block" }}><Em>{HERO.em}</Em></Reveal>
      <Reveal at={at + fr.stagger * 2} blur={blur} style={{ display: "inline" }}>{HERO.after}</Reveal>
    </Text>
  );
};

const Sub: React.FC<{ at?: number; max?: number; center?: boolean }> = ({ at = 24, max = 760, center }) => (
  <Reveal at={at}><Text role="body" size="body" color="inkMuted" style={{ maxWidth: max, marginTop: 28, textAlign: center ? "center" : undefined }}>{HERO.sub}</Text></Reveal>
);

/* ---------- 1) swiss-editorial ---------- */
export const SwissHero: React.FC = () => {
  const s = useS(); const { vertical, sc, W } = useLayout(); const { p } = useAnim();
  return (
    <StyleBackground>
      <Frame justify={vertical ? "center" : "center"}>
        <Reveal at={0}><Label>{HERO.label}</Label></Reveal>
        <div style={{ height: 36 }} />
        <Title blur={12} />
        <div style={{ height: 6 }} />
        <Sub max={vertical ? 780 : 1000} />
        <Reveal at={30} y={60} style={{ marginTop: 56 }}>
          <div style={{ width: vertical ? 560 : 640, borderRadius: s.layout.radius.card, background: s.layout.glass.bg, border: s.layout.glass.border, boxShadow: s.layout.shadow, padding: "28px 34px", display: "flex", gap: 28, alignItems: "center" }}>
            <Hole size={vertical ? 130 : 120} ring={s.palette.accentSoft!} core={s.palette.ink} />
            <div><Label>Horizont událostí</Label><Text role="body" size="body" px={sc.body - 4}>bod, odkud se světlo už nevrátí</Text></div>
          </div>
        </Reveal>
        <svg width={W} height={20} style={{ position: "absolute", left: 0, bottom: vertical ? 300 : 90, opacity: 0 }} />
      </Frame>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 0 }} />
    </StyleBackground>
  );
};

/* ---------- 2) vox-editorial ---------- */
export const VoxHero: React.FC = () => {
  const s = useS(); const { vertical, sc } = useLayout(); const { p } = useAnim();
  const hl = p(14, 10, "emphasis");
  return (
    <StyleBackground>
      <Frame>
        <Reveal at={0}><div style={{ display: "inline-block", background: s.palette.ink, color: s.palette.bg, padding: "8px 18px", transform: "rotate(-1.5deg)" }}><Label color="bg">{HERO.label}</Label></div></Reveal>
        <div style={{ height: 40 }} />
        <Text role="display" px={sc.hero} style={{ textTransform: "uppercase", letterSpacing: "-0.02em", lineHeight: 0.98 }}>
          <Reveal at={4} style={{ display: "inline" }}>{HERO.before}</Reveal>
          <span style={{ position: "relative", display: "inline-block" }}>
            <span style={{ position: "absolute", left: -6, right: -6, top: "12%", bottom: "6%", background: s.palette.accent, transformOrigin: "left", scale: `${hl} 1`, zIndex: 0 }} />
            <span style={{ position: "relative", zIndex: 1 }}>{HERO.em}</span>
          </span>
          <Reveal at={10} style={{ display: "inline" }}>{HERO.after}</Reveal>
        </Text>
        <Reveal at={26}><Text role="body" size="body" style={{ maxWidth: 800, marginTop: 36 }}>{HERO.sub}</Text></Reveal>
        <Reveal at={32} scale={1.15} style={{ position: "absolute", right: vertical ? 90 : 160, bottom: vertical ? 420 : 140, rotate: "-4deg" }}>
          <div style={{ background: s.palette.surface, padding: 16, boxShadow: s.layout.shadow, width: vertical ? 300 : 340 }}>
            <div style={{ background: s.palette.ink, display: "grid", placeItems: "center", height: vertical ? 260 : 290 }}>
              <Hole size={220} ring={s.palette.accent} core="#000" />
            </div>
            <Label style={{ marginTop: 10 }}>Obr. 1 – akreční disk</Label>
          </div>
        </Reveal>
      </Frame>
    </StyleBackground>
  );
};

/* ---------- 3) kurzgesagt-inspired ---------- */
export const KurzHero: React.FC = () => {
  const s = useS(); const { sc, vertical } = useLayout(); const { pop, t } = useAnim();
  const k = pop(0);
  return (
    <StyleBackground>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: vertical ? "flex-start" : "center", paddingTop: vertical ? 230 : 0, flexDirection: vertical ? "column" : "row", gap: 70 }}>
        <div style={{ scale: String(0.7 + 0.3 * k), rotate: `${Math.sin(t) * 3}deg` }}>
          <svg width={vertical ? 640 : 560} height={vertical ? 640 : 560} viewBox="-100 -100 200 200" style={{ overflow: "visible" }}>
            <circle r={88} fill={s.palette.surface} opacity={0.5} />
            <circle r={66} fill={s.palette.accent2} opacity={0.35} />
            <circle r={46} fill="#05091C" />
            <ellipse rx={94} ry={22} fill="none" stroke={s.palette.accent} strokeWidth={10} transform="rotate(-16)" />
            <circle cx={-52} cy={-30} r={5} fill={s.palette.cool} />
            <circle cx={60} cy={26} r={3.5} fill={s.palette.green} />
          </svg>
        </div>
        <div style={{ textAlign: vertical ? "center" : "left", maxWidth: vertical ? undefined : 900, padding: vertical ? "0 80px" : 0 }}>
          <Reveal at={8}><Label color="cool">{HERO.label}</Label></Reveal>
          <div style={{ height: 22 }} />
          <Title size="h1" center={vertical} at={10} />
          <Sub center={vertical} at={26} max={800} />
        </div>
      </AbsoluteFill>
    </StyleBackground>
  );
};

/* ---------- 4) dark-tech ---------- */
export const DarkTechHero: React.FC = () => {
  const s = useS(); const { vertical, sc } = useLayout(); const { p } = useAnim();
  const draw = p(14, 24, "move");
  return (
    <StyleBackground>
      <Frame>
        <Reveal at={0}><Label color="accent">{HERO.label}</Label></Reveal>
        <div style={{ height: 30 }} />
        <Text role="display" px={sc.hero} style={{ letterSpacing: "-0.035em" }}>
          <Reveal at={4} blur={16} style={{ display: "inline" }}>{HERO.before}</Reveal>
          <span style={{ position: "relative", display: "inline-block", padding: "0 14px" }}>
            <Reveal at={8} blur={16}><Em color="ink">{HERO.em}</Em></Reveal>
            <span style={{ position: "absolute", inset: 0, border: `2px solid ${s.palette.accent}`, clipPath: `inset(0 ${(1 - draw) * 100}% 0 0)`, borderRadius: 6 }} />
          </span>
          <Reveal at={12} blur={16} style={{ display: "inline" }}>{HERO.after}</Reveal>
        </Text>
        <Sub at={24} />
        <Reveal at={32} y={50} style={{ marginTop: 56 }}>
          <div style={{ display: "flex", gap: 16 }}>
            {[["M", "10⁶ M☉"], ["r", "2GM/c²"]].map(([a, b]) => (
              <div key={a} style={{ background: s.palette.surface, border: s.layout.border, borderRadius: s.layout.radius.card, padding: "22px 30px", boxShadow: s.layout.shadow }}>
                <Label>{a === "M" ? "hmotnost" : "poloměr"}</Label><Text role="mono" px={sc.h2 - 14} color="accent">{b}</Text>
              </div>
            ))}
          </div>
        </Reveal>
      </Frame>
    </StyleBackground>
  );
};

/* ---------- 5) neo-brutal ---------- */
export const BrutalHero: React.FC = () => {
  const s = useS(); const { vertical, sc } = useLayout(); const { p } = useAnim();
  const drop = p(0, 14, "emphasis");
  const card = (bgc: string) => ({ background: bgc, border: `${s.layout.stroke}px solid ${s.palette.ink}`, borderRadius: s.layout.radius.card, boxShadow: `${(drop) * 5}px ${drop * 5}px 0 ${s.palette.ink}` });
  return (
    <StyleBackground>
      <Frame>
        <div style={{ ...card(s.palette.surface), padding: vertical ? "48px 44px" : "56px 64px", translate: `0 ${(1 - drop) * -40}px` }}>
          <div style={{ display: "inline-block", ...card(s.palette.accent), padding: "6px 16px", marginBottom: 28, boxShadow: "none" }}><Label color="ink" style={{ fontWeight: 700 }}>{HERO.label}</Label></div>
          <Title size="h1" at={6} />
          <Sub at={20} max={820} />
        </div>
        <Reveal at={22} y={40} style={{ marginTop: 40, display: "flex", gap: 18, alignItems: "center" }}>
          <div style={{ ...card(s.palette.accentSoft!), padding: "16px 28px" }}><Text role="label" size="label" color="ink" style={{ fontWeight: 700 }}>✓ horizont ≠ díra</Text></div>
          <div style={{ ...card(s.palette.surface), padding: "16px 28px" }}><Text role="mono" size="label" color="ink">r = 2GM/c²</Text></div>
        </Reveal>
      </Frame>
    </StyleBackground>
  );
};

/* ---------- 6) war-room-doc ---------- */
export const WarRoomHero: React.FC = () => {
  const s = useS(); const { vertical, sc, W, H } = useLayout(); const { t, p } = useAnim();
  const sweep = (t / 3) * 360;
  const cx = vertical ? W / 2 : W * 0.68, cy = vertical ? H * 0.62 : H / 2;
  return (
    <StyleBackground>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        {[1, 2, 3].map((i) => <circle key={i} cx={cx} cy={cy} r={i * (vertical ? 150 : 130)} fill="none" stroke={s.palette.ink} strokeWidth={2} opacity={0.3 - i * 0.05} />)}
        <g transform={`rotate(${sweep} ${cx} ${cy})`}><path d={`M${cx} ${cy} L${cx + (vertical ? 450 : 390)} ${cy} A${vertical ? 450 : 390} ${vertical ? 450 : 390} 0 0 0 ${cx + (vertical ? 450 : 390) * Math.cos(-0.5)} ${cy + (vertical ? 450 : 390) * Math.sin(-0.5)} Z`} fill={s.palette.ink} opacity={0.18} /></g>
        <circle cx={cx} cy={cy} r={11} fill={s.palette.accent} />
        <line x1={cx} y1={cy} x2={cx - 260} y2={cy - 190} stroke={s.palette.ink} strokeWidth={2} strokeDasharray="10 8" />
      </svg>
      <Frame justify={vertical ? "flex-start" : "center"}>
        <div style={{ marginTop: vertical ? 40 : 0, maxWidth: vertical ? undefined : 1000 }}>
          <Reveal at={0}><div style={{ display: "inline-block", border: `3px solid ${s.palette.accent}`, color: s.palette.accent, padding: "6px 18px", rotate: "-3deg" }}><Label color="accent" style={{ fontWeight: 700 }}>{HERO.label} · PŘÍPAD</Label></div></Reveal>
          <div style={{ height: 30 }} />
          <Text role="display" px={sc.hero} color="surface" style={{ textTransform: "uppercase" }}>
            <Reveal at={6} style={{ display: "inline" }}>{HERO.before}</Reveal><Reveal at={10} style={{ display: "inline-block" }}><span style={{ color: s.palette.accent, background: "rgba(30,37,48,.0)" }}>{HERO.em}</span></Reveal><Reveal at={14} style={{ display: "inline" }}>{HERO.after}</Reveal>
          </Text>
          <Reveal at={26}><div style={{ marginTop: 34, background: "rgba(30,37,48,.85)", borderLeft: `6px solid ${s.palette.sideA}`, padding: "22px 30px", maxWidth: 760 }}><Text role="body" size="body" color="ink">{HERO.sub}</Text></div></Reveal>
        </div>
      </Frame>
    </StyleBackground>
  );
};

/* ---------- 7) blueprint-diagram ---------- */
export const BlueprintHero: React.FC = () => {
  const s = useS(); const { vertical, sc, W, H } = useLayout(); const { p } = useAnim();
  const d = p(8, 30, "move");
  const nodes = vertical ? [[W * 0.5, H * 0.56], [W * 0.5, H * 0.7], [W * 0.5, H * 0.84]] : [[W * 0.52, H * 0.5], [W * 0.7, H * 0.5], [W * 0.88, H * 0.5]];
  const len = 420;
  return (
    <StyleBackground>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        {nodes.slice(0, 2).map(([x, y], i) => { const [x2, y2] = nodes[i + 1]!; return <line key={i} x1={x} y1={y} x2={x2} y2={y2} stroke={s.palette.accent2} strokeWidth={2} strokeDasharray={len} strokeDashoffset={len * (1 - d)} />; })}
        {nodes.map(([x, y], i) => (
          <g key={i} opacity={p(14 + i * 6, 10)}>
            <rect x={x! - 100} y={y! - 36} width={200} height={72} rx={2} fill={s.palette.surface} stroke={i === 1 ? s.palette.accent : s.palette.accent2} strokeWidth={2.5} />
            <text x={x} y={y! + 8} textAnchor="middle" fontFamily="IBM Plex Mono" fontSize={26} fill={s.palette.ink}>{["hvězda", "horizont", "singularita"][i]}</text>
          </g>
        ))}
      </svg>
      <Frame justify={vertical ? "flex-start" : "center"}>
        <div style={{ marginTop: vertical ? 40 : 0, maxWidth: vertical ? undefined : 900 }}>
          <Reveal at={0}><Label color="accent2">{HERO.label}</Label></Reveal>
          <div style={{ height: 24 }} />
          <Title size="h1" at={4} />
          <Sub at={20} max={760} />
        </div>
      </Frame>
    </StyleBackground>
  );
};

/* ---------- 8) ink-sketch ---------- */
export const InkHero: React.FC = () => {
  const s = useS(); const { vertical, sc, W, H } = useLayout(); const { p, stepped } = useAnim();
  const draw = p(6, 34, "move");
  const wob = (i: number) => Math.sin(stepped(9) * 12.9898 + i) * 2.2;
  return (
    <StyleBackground>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(${vertical ? W / 2 : W * 0.7} ${vertical ? H * 0.64 : H / 2})`} fill="none" stroke={s.palette.ink} strokeWidth={s.layout.stroke} strokeLinecap="round">
          <circle r={130 + wob(1)} strokeDasharray={820} strokeDashoffset={820 * (1 - draw)} />
          <circle r={90 + wob(2)} fill={s.palette.ink} opacity={draw > 0.9 ? 1 : 0} />
          <ellipse rx={260 + wob(3)} ry={62 + wob(4)} transform="rotate(-18)" stroke={s.palette.accent} strokeDasharray={1700} strokeDashoffset={1700 * (1 - draw)} />
        </g>
      </svg>
      <Frame justify={vertical ? "flex-start" : "center"}>
        <div style={{ marginTop: vertical ? 40 : 0, maxWidth: vertical ? undefined : 960 }}>
          <Reveal at={0}><Label color="accent">{HERO.label}</Label></Reveal>
          <Text role="display" px={sc.hero} style={{ lineHeight: 1.0, marginTop: 18, rotate: "-1deg" }}>
            <Reveal at={4} style={{ display: "inline" }}>{HERO.before}</Reveal>
            <span style={{ position: "relative", display: "inline-block" }}>
              <Reveal at={8} style={{ display: "inline-block" }}><Em color="accent">{HERO.em}</Em></Reveal>
              <svg width="100%" height={30} viewBox="0 0 300 30" preserveAspectRatio="none" style={{ position: "absolute", left: 0, bottom: -6 }}><path d={`M2 18 Q75 ${4 + wob(5)} 150 16 T298 14`} fill="none" stroke={s.palette.accent} strokeWidth={5} strokeLinecap="round" strokeDasharray={320} strokeDashoffset={320 * (1 - p(16, 14))} /></svg>
            </span>
            <Reveal at={12} style={{ display: "inline" }}>{HERO.after}</Reveal>
          </Text>
          <Reveal at={22}><Text role="body" size="body" style={{ maxWidth: 760, marginTop: 30 }}>{HERO.sub}</Text></Reveal>
        </div>
      </Frame>
    </StyleBackground>
  );
};

/* ---------- 9) watercolor-storybook ---------- */
export const WatercolorHero: React.FC = () => {
  const s = useS(); const { vertical, sc, W, H } = useLayout(); const { t, p } = useAnim();
  return (
    <StyleBackground>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% ${vertical ? 70 : 80}%, ${s.palette.bgAlt}, ${s.palette.bg} 70%)` }} />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <defs><filter id="wc"><feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves={3} seed={4} /><feDisplacementMap in="SourceGraphic" scale="46" /></filter></defs>
        <g filter="url(#wc)">
          <ellipse cx={W * 0.3} cy={H * 0.78} rx={W * 0.5} ry={H * 0.14} fill={s.palette.accent2} opacity={0.22} />
          <ellipse cx={W * 0.78} cy={H * 0.86} rx={W * 0.45} ry={H * 0.1} fill={s.palette.blossom} opacity={0.18} />
          <circle cx={W * (vertical ? 0.78 : 0.82)} cy={H * (vertical ? 0.58 : 0.7)} r={vertical ? 120 : 130} fill={s.palette.glow} opacity={0.7} />
        </g>
        {Array.from({ length: 16 }, (_, i) => <circle key={i} cx={(random(`fx${i}`) * W + Math.sin(t * 0.6 + i) * 24)} cy={H * 0.45 + random(`fy${i}`) * H * 0.5 + Math.cos(t * 0.5 + i) * 18} r={4 + random(`fr${i}`) * 3} fill="#FFE082" opacity={0.5 + 0.5 * Math.sin(t * 2 + i)} style={{ filter: "blur(1px)" }} />)}
      </svg>
      <Frame justify={vertical ? "flex-start" : "center"}>
        <div style={{ marginTop: vertical ? 40 : 0, maxWidth: 1000 }}>
          <Reveal at={0} y={8}><Label color="accent2">{HERO.label}</Label></Reveal>
          <div style={{ height: 24 }} />
          <Text role="display" px={sc.hero} style={{ fontVariationSettings: '"SOFT" 100, "WONK" 1' }}>
            <Reveal at={4} y={8} style={{ display: "inline" }}>{HERO.before}</Reveal><Reveal at={10} y={8} style={{ display: "inline" }}><span style={{ color: s.palette.accent, fontStyle: "italic" }}>{HERO.em}</span></Reveal><Reveal at={16} y={8} style={{ display: "inline" }}>{HERO.after}</Reveal>
          </Text>
          <Reveal at={26} y={8}><Text role="body" size="body" style={{ maxWidth: 760, marginTop: 28, opacity: 0.85 }}>{HERO.sub}</Text></Reveal>
        </div>
      </Frame>
    </StyleBackground>
  );
};

/* ---------- 10) flat-neon ---------- */
export const FlatNeonHero: React.FC = () => {
  const s = useS(); const { vertical, sc, W, H } = useLayout(); const { pop, p } = useAnim();
  const wipe = p(0, 14, "emphasis");
  const k = pop(10);
  const grad = `linear-gradient(90deg, ${s.palette.accent}, ${s.palette.accent2})`;
  return (
    <StyleBackground>
      <AbsoluteFill style={{ background: grad, clipPath: `inset(0 ${(1 - (1 - wipe)) * 100}% 0 0)`, opacity: wipe < 1 ? 1 : 0 }} />
      <Frame>
        <Reveal at={8}><div style={{ display: "inline-block", background: s.palette.accent3, color: s.palette.bg, padding: "8px 22px", borderRadius: 999 }}><Label color="bg" style={{ fontWeight: 700 }}>{HERO.label}</Label></div></Reveal>
        <div style={{ height: 34 }} />
        <Text role="display" px={sc.hero} style={{ letterSpacing: "-0.03em", lineHeight: 1.0 }}>
          <Reveal at={10} style={{ display: "inline" }}>{HERO.before}</Reveal>
          <span style={{ display: "inline-block", margin: "0 0.18em", scale: String(0.85 + 0.2 * k), background: grad, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", filter: `drop-shadow(0 0 22px ${s.palette.accent}88)` }}>{HERO.em}</span>
          <Reveal at={16} style={{ display: "inline" }}>{HERO.after}</Reveal>
        </Text>
        <Sub at={26} />
        <div style={{ position: "absolute", right: vertical ? 60 : 160, bottom: vertical ? 380 : 120, scale: String(0.7 + 0.3 * k) }}>
          <Hole size={vertical ? 240 : 280} ring={s.palette.accent3!} core={s.palette.bg} glow={s.palette.accent} />
        </div>
      </Frame>
    </StyleBackground>
  );
};

export const HEROES: Record<string, React.FC> = {
  "swiss-editorial": SwissHero, "vox-editorial": VoxHero, "kurzgesagt-inspired": KurzHero, "dark-tech": DarkTechHero,
  "neo-brutal": BrutalHero, "war-room-doc": WarRoomHero, "blueprint-diagram": BlueprintHero, "ink-sketch": InkHero,
  "watercolor-storybook": WatercolorHero, "flat-neon": FlatNeonHero,
};
export const HERO_ORDER = ["swiss-editorial", "vox-editorial", "kurzgesagt-inspired", "dark-tech", "neo-brutal", "war-room-doc", "blueprint-diagram", "ink-sketch", "watercolor-storybook", "flat-neon"];
