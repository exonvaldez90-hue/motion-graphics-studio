import React from "react";
import { z } from "zod";
import { AbsoluteFill } from "remotion";
import { Text, Label, Reveal, Card, Pill, Frame3D, RadarSweep, Counter, Highlighter, useLayout, useAnim } from "../primitives";
import { defineScene, Shell, Rich, useStyle } from "./shared";
import { Media } from "./Media";

const lay = (s: ReturnType<typeof useStyle>) => s.layout as unknown as { radius?: Record<string, number>; shadow?: string; stroke?: number };

/* DialStat */
export const DialStat = defineScene({
  name: "DialStat", summary: "Číslo v kruhovém číselníku, který se plní.", styles: ["dark-tech", "swiss-editorial", "blueprint-diagram", "flat-neon"],
  schema: z.object({ value: z.number().min(0).max(100), unit: z.string().default("%"), label: z.string() }),
  defaults: { value: 87, unit: "%", label: "světla za horizontem se už nevrátí" },
  freeRects: (r) => (r === "9:16" ? [{ x: 0.06, y: 0.08, w: 0.88, h: 0.2 }] : [{ x: 0.06, y: 0.1, w: 0.3, h: 0.8 }]),
  component: ({ value, unit, label }) => {
    const s = useStyle(); const { sc, vertical } = useLayout(); const { p } = useAnim();
    const R = vertical ? 300 : 260; const C = 2 * Math.PI * R; const k = p(4, 44, "emphasis");
    return (
      <Shell>
        <div style={{ display: "flex", flexDirection: vertical ? "column" : "row", alignItems: "center", gap: 60 }}>
          <div style={{ position: "relative", width: R * 2 + 40, height: R * 2 + 40, flex: "none" }}>
            <svg width={R * 2 + 40} height={R * 2 + 40} viewBox={`-${R + 20} -${R + 20} ${R * 2 + 40} ${R * 2 + 40}`} style={{ rotate: "-90deg" }}>
              <circle r={R} fill="none" stroke={s.palette.line} strokeWidth={24} />
              <circle r={R} fill="none" stroke={s.palette.accent} strokeWidth={24} strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - (value / 100) * k)} />
            </svg>
            <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center" }}><Text role="display" px={sc.hero * 1.3}><Counter to={value} at={4} dur={44} suffix={unit} /></Text></div>
          </div>
          <Reveal at={16}><Text role="body" size="h2" px={sc.h2 * 0.68} style={{ maxWidth: 620, textAlign: vertical ? "center" : "left" }}>{label}</Text></Reveal>
        </div>
      </Shell>
    );
  },
});

/* ToggleList */
export const ToggleList = defineScene({
  name: "ToggleList", summary: "Seznam přepínačů, které se postupně zapnou nebo vypnou.", styles: ["swiss-editorial", "dark-tech", "neo-brutal", "flat-neon"],
  schema: z.object({ header: z.string(), items: z.array(z.object({ name: z.string(), on: z.boolean() })).min(2).max(6) }),
  defaults: { header: "Nastavení *horizontu*", items: [{ name: "Únik světla", on: false }, { name: "Gravitace", on: true }, { name: "Návrat", on: false }] },
  freeRects: (r) => (r === "9:16" ? [{ x: 0.06, y: 0.76, w: 0.88, h: 0.14 }] : [{ x: 0.6, y: 0.1, w: 0.36, h: 0.8 }]),
  component: ({ header, items }) => {
    const s = useStyle(); const { sc } = useLayout(); const { p } = useAnim();
    return (
      <Shell>
        <Reveal at={0}><Text role="display" px={sc.h1}><Rich text={header} /></Text></Reveal>
        <Card padding={10} style={{ marginTop: 44 }}>
          {items.map((it, i) => {
            const k = p(10 + i * 8, 10, "emphasis");
            return (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "26px 28px", borderBottom: i < items.length - 1 ? `1px solid ${s.palette.line}` : "none" }}>
                <Text role="body" size="body">{it.name}</Text>
                <div style={{ width: 96, height: 54, borderRadius: 54, background: it.on ? s.palette.accent : s.palette.line, position: "relative", transition: "none" }}>
                  <div style={{ position: "absolute", top: 5, left: 5 + (it.on ? 42 * k : 42 * (1 - k)), width: 44, height: 44, borderRadius: 44, background: "#fff", boxShadow: "0 2px 6px rgba(0,0,0,.3)" }} />
                </div>
              </div>
            );
          })}
        </Card>
      </Shell>
    );
  },
});

/* BentoGrid */
export const BentoGrid = defineScene({
  name: "BentoGrid", summary: "Mozaika dlaždic různé velikosti.", styles: ["dark-tech", "neo-brutal", "swiss-editorial", "flat-neon"],
  schema: z.object({ tiles: z.array(z.object({ title: z.string(), glyph: z.string().default("◆"), size: z.enum(["s", "l"]).default("s") })).min(3).max(6) }),
  defaults: { tiles: [{ title: "Horizont", glyph: "◯", size: "l" }, { title: "Singularita", glyph: "•", size: "s" }, { title: "Disk", glyph: "◎", size: "s" }, { title: "Stín", glyph: "●", size: "s" }] },
  freeRects: (r) => (r === "9:16" ? [{ x: 0.06, y: 0.06, w: 0.88, h: 0.1 }] : [{ x: 0.06, y: 0.84, w: 0.88, h: 0.1 }]),
  component: ({ tiles }) => {
    const { sc } = useLayout();
    return (
      <Shell>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gridAutoRows: 250, gap: 22 }}>
          {tiles.map((t, i) => (
            <Reveal key={i} at={i * 5} y={30} scale={0.94} style={{ gridColumn: t.size === "l" ? "span 2" : "span 1" }}>
              <Card padding={32} style={{ height: "100%", minHeight: 250, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                <Text role="display" px={sc.hero * 0.9} color="accent" style={{ lineHeight: 1 }}>{t.glyph}</Text>
                <Text role="body" size="body" style={{ fontWeight: 700 }}>{t.title}</Text>
              </Card>
            </Reveal>
          ))}
        </div>
      </Shell>
    );
  },
});

/* CollageBoard */
export const CollageBoard = defineScene({
  name: "CollageBoard", summary: "Výstřižky na stole, dosedají s rotací; kamera se pomalu posouvá.", styles: ["vox-editorial", "neo-brutal", "ink-sketch"],
  schema: z.object({ pieces: z.array(z.object({ src: z.string().optional(), x: z.number(), y: z.number(), rot: z.number(), note: z.string().optional() })).min(2).max(6) }),
  defaults: { pieces: [{ x: 0.08, y: 0.1, rot: -4, note: "1969" }, { x: 0.5, y: 0.22, rot: 3, note: "1986" }, { x: 0.2, y: 0.5, rot: -2, note: "2019" }] },
  freeRects: () => [],
  component: ({ pieces }) => {
    const s = useStyle(); const { W, H, vertical } = useLayout(); const { p, t } = useAnim();
    const w = vertical ? W * 0.52 : W * 0.28;
    return (
      <Shell>
        <AbsoluteFill style={{ translate: `${-t * 8}px ${-t * 4}px` }}>
          {pieces.map((pc, i) => {
            const k = p(i * 8, 12, "emphasis");
            return (
              <div key={i} style={{ position: "absolute", left: pc.x * W, top: pc.y * H, width: w, rotate: `${pc.rot * k}deg`, scale: String(1.15 - 0.15 * k), opacity: Math.min(1, k * 2), background: s.palette.surface, padding: 14, boxShadow: lay(s).shadow }}>
                <div style={{ aspectRatio: "4 / 3" }}><Media src={pc.src} slot={`foto ${i + 1}`} /></div>
                {pc.note && <Label style={{ marginTop: 10 }}>{pc.note}</Label>}
                <div style={{ position: "absolute", top: -14, left: "40%", width: 90, height: 28, background: s.palette.accent, opacity: 0.55, rotate: "-3deg" }} />
              </div>
            );
          })}
        </AbsoluteFill>
      </Shell>
    );
  },
});

/* DocumentZoom */
export const DocumentZoom = defineScene({
  name: "DocumentZoom", summary: "Dokument, kamera najede na zvýrazněnou pasáž.", styles: ["vox-editorial", "war-room-doc", "swiss-editorial"],
  schema: z.object({ src: z.string().optional(), focusText: z.string().describe("Pasáž ke zvýraznění"), title: z.string().default("Dokument") }),
  defaults: { focusText: "…nelze vrátit se zpět přes horizont událostí…", title: "Zpráva z roku 1939" },
  freeRects: () => [],
  component: ({ focusText, title, src }) => {
    const s = useStyle(); const { sc } = useLayout(); const { p } = useAnim();
    const k = p(10, 36, "move");
    return (
      <Shell>
        <div style={{ scale: String(1 + 0.18 * k), translate: `0 ${-k * 40}px`, transformOrigin: "50% 60%" }}>
          <div style={{ background: s.palette.surface, padding: 56, boxShadow: lay(s).shadow, borderRadius: 4 }}>
            <Label>{title}</Label>
            <div style={{ marginTop: 18, display: "flex", flexDirection: "column", gap: 14 }}>
              {[92, 100, 88, 96].map((w, i) => <div key={i} style={{ height: 14, width: `${w}%`, background: s.palette.line, borderRadius: 3 }} />)}
              <Text role="body" size="body" px={sc.body * 0.95} style={{ margin: "14px 0" }}><Highlighter at={22} tone="accent" opacity={0.55}>{focusText}</Highlighter></Text>
              {[96, 84, 100].map((w, i) => <div key={i} style={{ height: 14, width: `${w}%`, background: s.palette.line, borderRadius: 3 }} />)}
            </div>
            {src ? <div style={{ height: 0 }}><Media src={src} /></div> : null}
          </div>
        </div>
      </Shell>
    );
  },
});

/* PhotoCutout */
export const PhotoCutout = defineScene({
  name: "PhotoCutout", summary: "Vyříznutý objekt na papíře se stínem a popiskem.", styles: ["vox-editorial", "neo-brutal", "swiss-editorial"],
  schema: z.object({ src: z.string().optional(), caption: z.string() }),
  defaults: { caption: "Horizont událostí" },
  freeRects: (r) => (r === "9:16" ? [{ x: 0.06, y: 0.06, w: 0.88, h: 0.1 }] : [{ x: 0.06, y: 0.1, w: 0.3, h: 0.8 }]),
  component: ({ src, caption }) => {
    const s = useStyle(); const { sc, vertical, W } = useLayout(); const { p } = useAnim();
    const k = p(0, 16, "emphasis");
    return (
      <Shell>
        <div style={{ alignSelf: "center", width: vertical ? W * 0.72 : W * 0.34, aspectRatio: "1", rotate: `${-4 * k}deg`, scale: String(1.15 - 0.15 * k), opacity: Math.min(1, k * 2), boxShadow: lay(s).shadow, borderRadius: lay(s).radius?.card ?? 4, overflow: "hidden", background: s.palette.surface }}><Media src={src} slot="výřez" /></div>
        <Reveal at={14}><Text role="display" px={sc.h2} style={{ textAlign: "center", marginTop: 40 }}>{caption}</Text></Reveal>
      </Shell>
    );
  },
});

/* PortraitCallout */
export const PortraitCallout = defineScene({
  name: "PortraitCallout", summary: "Portrét v kruhu s popiskovou linkou a rolí.", styles: ["war-room-doc", "vox-editorial", "swiss-editorial"],
  schema: z.object({ src: z.string().optional(), name: z.string(), role: z.string(), side: z.enum(["left", "right"]).default("left") }),
  defaults: { name: "Karl Schwarzschild", role: "astronom, 1916", side: "left" },
  freeRects: (r) => (r === "9:16" ? [{ x: 0.06, y: 0.06, w: 0.88, h: 0.12 }] : [{ x: 0.58, y: 0.1, w: 0.38, h: 0.8 }]),
  component: ({ src, name, role, side }) => {
    const s = useStyle(); const { sc, vertical } = useLayout(); const { p } = useAnim();
    const k = p(0, 14, "emphasis"); const line = p(10, 12, "move");
    const D = vertical ? 380 : 360;
    return (
      <Shell>
        <div style={{ display: "flex", flexDirection: side === "left" ? "row" : "row-reverse", alignItems: "center", gap: 0, justifyContent: "flex-start" }}>
          <div style={{ width: D, height: D, borderRadius: "50%", overflow: "hidden", border: `10px solid ${s.palette.accent}`, scale: String(0.7 + 0.3 * k), opacity: k, flex: "none" }}><Media src={src} slot="portrét" /></div>
          <div style={{ width: 80 * line, height: 4, background: s.palette.accent, flex: "none" }} />
          <Reveal at={14} x={side === "left" ? -20 : 20}><Text role="display" px={sc.h2}>{name}</Text><Label>{role}</Label></Reveal>
        </div>
      </Shell>
    );
  },
});

/* RadarHUD */
export const RadarHUD = defineScene({
  name: "RadarHUD", summary: "Radar s cíli a datem.", styles: ["war-room-doc", "dark-tech", "blueprint-diagram"],
  schema: z.object({ targets: z.array(z.object({ x: z.number().min(-1).max(1), y: z.number().min(-1).max(1), label: z.string() })).max(5), date: z.string().optional() }),
  defaults: { targets: [{ x: 0.4, y: -0.3, label: "A" }, { x: -0.5, y: 0.2, label: "B" }], date: "29. 11. 2026" },
  freeRects: (r) => (r === "9:16" ? [{ x: 0.06, y: 0.06, w: 0.88, h: 0.14 }] : [{ x: 0.06, y: 0.1, w: 0.3, h: 0.8 }]),
  component: ({ targets, date }) => {
    const s = useStyle(); const { W, vertical } = useLayout(); const { p } = useAnim();
    const size = vertical ? W * 0.86 : 760;
    return (
      <Shell>
        <div style={{ alignSelf: "center", position: "relative", width: size, height: size }}>
          <RadarSweep size={size} tone={s.palette.accent ? "ink" : "ink"} />
          {targets.map((t, i) => (
            <div key={i} style={{ position: "absolute", left: `${50 + t.x * 45}%`, top: `${50 + t.y * 45}%`, translate: "-50% -50%", scale: String(p(14 + i * 8, 10, "emphasis")) }}>
              <div style={{ width: 22, height: 22, borderRadius: 22, background: s.palette.accent }} /><Label color="ink" style={{ position: "absolute", left: 30, top: -6 }}>{t.label}</Label>
            </div>
          ))}
        </div>
        {date && <Label color="ink" style={{ marginTop: 24, textAlign: "center" }}>{date}</Label>}
      </Shell>
    );
  },
});

/* ForceCompare */
const force = z.object({ name: z.string(), items: z.array(z.object({ icon: z.string(), count: z.number() })).min(1).max(4) });
export const ForceCompare = defineScene({
  name: "ForceCompare", summary: "Dvě strany a jejich síly v ikonách s čísly.", styles: ["war-room-doc", "swiss-editorial", "dark-tech"],
  schema: z.object({ sideA: force, sideB: force }),
  defaults: { sideA: { name: "Strana A", items: [{ icon: "✈", count: 120 }, { icon: "⛴", count: 14 }] }, sideB: { name: "Strana B", items: [{ icon: "✈", count: 80 }, { icon: "⛴", count: 22 }] } },
  freeRects: () => [],
  component: ({ sideA, sideB }) => {
    const s = useStyle(); const { sc, vertical } = useLayout();
    const col = (sd: z.infer<typeof force>, tone: string, i: number) => (
      <Reveal at={i * 8} y={30} style={{ flex: 1 }}>
        <div style={{ borderLeft: `8px solid ${tone}`, background: s.palette.surface, padding: "28px 34px", borderRadius: 4 }}>
          <Text role="display" px={sc.h2}>{sd.name}</Text>
          {sd.items.map((it, j) => <div key={j} style={{ display: "flex", justifyContent: "space-between", marginTop: 20 }}><Text role="body" size="h2" px={sc.h2 * 0.8}>{it.icon}</Text><Text role="mono" size="h2" px={sc.h2 * 0.8}><Counter to={it.count} at={10 + j * 4} dur={26} /></Text></div>)}
        </div>
      </Reveal>
    );
    return <Shell><div style={{ display: "flex", flexDirection: vertical ? "column" : "row", gap: 28 }}>{col(sideA, (s.palette as Record<string, string>).sideA ?? s.palette.accent!, 0)}{col(sideB, (s.palette as Record<string, string>).sideB ?? s.palette.ink!, 1)}</div></Shell>;
  },
});

/* ArchiveFootage */
export const ArchiveFootage = defineScene({
  name: "ArchiveFootage", summary: "Archivní záběr v rámečku s popiskem a licencí.", styles: "all",
  schema: z.object({ src: z.string().optional(), label: z.string(), credit: z.string().optional(), illustration: z.boolean().default(false) }),
  defaults: { label: "Start, 1969", credit: "NASA", illustration: false },
  freeRects: (r) => (r === "9:16" ? [{ x: 0.06, y: 0.74, w: 0.88, h: 0.14 }] : [{ x: 0.6, y: 0.1, w: 0.36, h: 0.8 }]),
  component: ({ src, label, credit, illustration }) => {
    const s = useStyle(); const { sc } = useLayout(); const { p } = useAnim();
    return (
      <Shell>
        <div style={{ aspectRatio: "16 / 10", overflow: "hidden", borderRadius: lay(s).radius?.card ?? 4, boxShadow: lay(s).shadow, scale: String(1 + 0.05 * p(0, 90, "move")), filter: "grayscale(0.4) contrast(1.05)" }}><Media src={src} slot="archivní záběr" /></div>
        <Reveal at={8}><Text role="display" px={sc.h2} style={{ marginTop: 34 }}>{label}</Text><Label>{illustration ? "ilustrační rekonstrukce · " : ""}{credit}</Label></Reveal>
      </Shell>
    );
  },
});

/* ScaleCompare */
export const ScaleCompare = defineScene({
  name: "ScaleCompare", summary: "Porovnání velikostí kruhy.", styles: "all",
  schema: z.object({ objects: z.array(z.object({ label: z.string(), size: z.number().positive() })).min(2).max(4) }),
  defaults: { objects: [{ label: "Země", size: 1 }, { label: "Jupiter", size: 11 }, { label: "Slunce", size: 109 }] },
  freeRects: () => [],
  component: ({ objects }) => {
    const s = useStyle(); const { W, vertical, m } = useLayout(); const { p } = useAnim();
    const max = Math.max(...objects.map((o) => Math.sqrt(o.size))); const box = vertical ? W - m * 2 : 700;
    const tones = [s.palette.accent, (s.palette as Record<string, string>).accent2 ?? s.palette.inkMuted, s.palette.ink];
    return (
      <Shell>
        <div style={{ alignSelf: "center", position: "relative", width: box, height: box }}>
          {[...objects].sort((a, b) => b.size - a.size).map((o, i) => {
            const d = (Math.sqrt(o.size) / max) * box * 0.96; const k = p(6 + i * 10, 18, "emphasis");
            return (
              <div key={o.label} style={{ position: "absolute", left: "50%", bottom: 0, width: d, height: d, translate: "-50% 0", borderRadius: "50%", border: `4px solid ${tones[i % 3]}`, background: `${tones[i % 3]}22`, scale: String(k), transformOrigin: "50% 100%" }}>
                <Label color="ink" style={{ position: "absolute", top: 12, left: "50%", translate: "-50% 0", whiteSpace: "nowrap" }}>{o.label}</Label>
              </div>
            );
          })}
        </div>
      </Shell>
    );
  },
});

/* UIMock */
export const UIMock = defineScene({
  name: "UIMock", summary: "Snímek obrazovky v okně, zvýrazněné oblasti s popisky.", styles: ["swiss-editorial", "dark-tech", "neo-brutal"],
  schema: z.object({ src: z.string().optional(), highlights: z.array(z.object({ x: z.number(), y: z.number(), w: z.number(), h: z.number(), label: z.string() })).max(3) }),
  defaults: { highlights: [{ x: 0.1, y: 0.2, w: 0.5, h: 0.2, label: "Tady" }] },
  freeRects: () => [],
  component: ({ src, highlights }) => {
    const s = useStyle(); const { sc } = useLayout(); const { p } = useAnim();
    return (
      <Shell>
        <Reveal at={0} y={40}>
          <Card variant="window" padding={0} style={{ overflow: "hidden" }}>
            <div style={{ position: "relative", aspectRatio: "16 / 10" }}>
              <Media src={src} slot="screenshot" />
              {highlights.map((h, i) => {
                const k = p(14 + i * 8, 10, "emphasis");
                return <div key={i} style={{ position: "absolute", left: `${h.x * 100}%`, top: `${h.y * 100}%`, width: `${h.w * 100}%`, height: `${h.h * 100}%`, border: `4px solid ${s.palette.accent}`, borderRadius: 10, opacity: k, boxShadow: `0 0 0 9999px rgba(0,0,0,${0.35 * k})` }}><Pill style={{ position: "absolute", top: -26, left: 12 }}>{h.label}</Pill></div>;
              })}
            </div>
          </Card>
        </Reveal>
        <span style={{ display: "none" }}>{sc.body}</span>
      </Shell>
    );
  },
});

/* PerspectiveStage */
export const PerspectiveStage = defineScene({
  name: "PerspectiveStage", summary: "Karty ve 3D na perspektivní podlaze, kamera dolly.", styles: ["dark-tech", "flat-neon"],
  schema: z.object({ cards: z.array(z.object({ title: z.string(), src: z.string().optional() })).min(2).max(4) }),
  defaults: { cards: [{ title: "Vstup" }, { title: "Zpracování" }, { title: "Výstup" }] },
  freeRects: () => [],
  component: ({ cards }) => {
    const s = useStyle(); const { sc, W } = useLayout(); const { p, t } = useAnim();
    const w = Math.min(520, W * 0.46);
    return (
      <Shell>
        <div style={{ perspective: 1600, perspectiveOrigin: "50% 40%" }}>
          <div style={{ transformStyle: "preserve-3d", transform: `rotateX(40deg) translateY(${-t * 14}px)` }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 70 }}>
              {cards.map((c, i) => { const k = p(i * 8, 16, "emphasis"); return (
                <div key={i} style={{ width: w, opacity: k, translate: `0 ${(1 - k) * 80}px` }}>
                  <Card padding={28}><Text role="display" px={sc.h2}>{c.title}</Text><div style={{ height: 120, marginTop: 14 }}><Media src={c.src} slot={c.title} /></div></Card>
                </div>); })}
            </div>
          </div>
        </div>
        <span style={{ display: "none" }}>{s.id}</span>
      </Shell>
    );
  },
});

/* TabPanel */
export const TabPanel = defineScene({
  name: "TabPanel", summary: "Záložky, aktivní vyjede a zbarví se; pod nimi obsah.", styles: ["neo-brutal", "swiss-editorial", "flat-neon"],
  schema: z.object({ tabs: z.array(z.string()).min(2).max(4), active: z.number().int().default(1), content: z.string() }),
  defaults: { tabs: ["Mýtus", "Fakta", "Zdroje"], active: 1, content: "Horizont je hranice, ne otvor." },
  freeRects: (r) => (r === "9:16" ? [{ x: 0.06, y: 0.76, w: 0.88, h: 0.14 }] : [{ x: 0.06, y: 0.76, w: 0.88, h: 0.14 }]),
  component: ({ tabs, active, content }) => {
    const s = useStyle(); const { sc } = useLayout(); const { p } = useAnim();
    const k = p(10, 10, "emphasis");
    return (
      <Shell>
        <div style={{ display: "flex", gap: 10 }}>
          {tabs.map((t, i) => { const on = i === active; return (
            <div key={t} style={{ padding: "16px 34px", borderRadius: "14px 14px 0 0", background: on ? s.palette.accent : s.palette.surface, color: on ? s.palette.bg : s.palette.ink, border: `${lay(s).stroke ?? 2}px solid ${s.palette.ink}`, borderBottom: "none", translate: `0 ${on ? -12 * k : 0}px` }}><Label color={on ? "bg" : "ink"} style={{ fontWeight: 700 }}>{t}</Label></div>); })}
        </div>
        <div style={{ border: `${lay(s).stroke ?? 2}px solid ${s.palette.ink}`, background: s.palette.surface, padding: 48, boxShadow: lay(s).shadow, marginTop: -2 }}>
          <Reveal at={6}><Text role="display" px={sc.h2}>{content}</Text></Reveal>
        </div>
      </Shell>
    );
  },
});

/* Speaker */
export const Speaker = defineScene({
  name: "Speaker", summary: "Jen mluvčí přes plochu (avatar nebo reálný), titulky doplní engine.", styles: "all",
  schema: z.object({ src: z.string().optional().describe("assets/avatar.mp4"), focusY: z.number().min(0).max(1).default(0.35) }),
  defaults: { focusY: 0.35 },
  freeRects: () => [],
  component: ({ src }) => <AbsoluteFill><Media src={src} slot="mluvčí (avatar.mp4)" /></AbsoluteFill>,
});
