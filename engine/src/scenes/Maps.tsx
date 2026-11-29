import React from "react";
import { z } from "zod";
import { interpolate } from "remotion";
import { useAnim, useLayout, Text, Reveal } from "../primitives";
import { defineScene, useStyle } from "./shared";
import { MapCanvas, type LonLat, type MapView } from "../maps/MapCanvas";
import { RouteLayer, MarkerLayer } from "../maps/layers";

const ll = z.tuple([z.number().min(-180).max(180), z.number().min(-90).max(90)]).describe("[délka, šířka]");
const view = z.object({ center: ll, zoom: z.number().min(0.6).max(60).describe("1 = celý svět na šířku") });

/** Interpolace pohledu mezi klíčovými snímky (střed lineárně, zoom v logaritmu), easing move ze stylu. */
export const useFly = (keyframes: MapView[], startFrame30 = 0, durFrame30 = 60): MapView => {
  const { frame, f, ease } = useAnim();
  const n = keyframes.length;
  if (n === 1) return keyframes[0]!;
  const t = interpolate(frame, [f(startFrame30), f(startFrame30 + durFrame30)], [0, n - 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease("move") });
  const i = Math.min(n - 2, Math.floor(t)); const u = t - i; const a = keyframes[i]!, b = keyframes[i + 1]!;
  return { center: [a.center[0] + (b.center[0] - a.center[0]) * u, a.center[1] + (b.center[1] - a.center[1]) * u], zoom: Math.exp(Math.log(a.zoom) + (Math.log(b.zoom) - Math.log(a.zoom)) * u) };
};

const caption = (txt?: string) => (txt ? <Reveal at={8} style={{ position: "absolute", left: 0, right: 0, bottom: 0 }}><Cap text={txt} /></Reveal> : null);
const Cap: React.FC<{ text: string }> = ({ text }) => {
  const s = useStyle(); const { sc, m, safe, vertical } = useLayout();
  return <div style={{ margin: `0 ${m}px ${vertical ? safe.bottom : m}px`, background: "rgba(20,24,32,.82)", borderLeft: `6px solid ${s.palette.accent}`, padding: "20px 28px" }}><Text role="body" px={sc.body} color="#fff">{text}</Text></div>;
};

/* MapFly */
export const MapFly = defineScene({
  name: "MapFly", summary: "Kamera přeletí po mapě mezi klíčovými pohledy.", styles: ["war-room-doc", "vox-editorial", "blueprint-diagram", "dark-tech", "swiss-editorial"],
  schema: z.object({ keyframes: z.array(view).min(2).max(4), highlight: z.array(z.string()).default([]).describe("Názvy států (anglicky, Natural Earth)"), markers: z.array(z.object({ at: ll, label: z.string().optional() })).default([]), caption: z.string().optional(), flyFrames: z.number().default(60) }),
  defaults: { keyframes: [{ center: [10, 30], zoom: 1.4 }, { center: [-177, 28], zoom: 7 }], highlight: ["United States of America"], markers: [{ at: [-177.4, 28.2], label: "MIDWAY" }], caption: "Tichý oceán, červen 1942", flyFrames: 60 },
  freeRects: () => [],
  component: ({ keyframes, highlight, markers, caption: cp, flyFrames }) => {
    const v = useFly(keyframes as MapView[], 0, flyFrames);
    return (
      <>
        <MapCanvas view={v} highlight={highlight}>{(proj) => <MarkerLayer proj={proj} markers={markers as { at: LonLat; label?: string }[]} delay={Math.round(flyFrames * 0.7)} />}</MapCanvas>
        {caption(cp)}
      </>
    );
  },
});

/* MapRoute */
export const MapRoute = defineScene({
  name: "MapRoute", summary: "Mapa se zadanou trasou (vektor pohybu), čárkovaná se šipkou.", styles: ["war-room-doc", "vox-editorial", "blueprint-diagram", "dark-tech"],
  schema: z.object({ view, path: z.array(ll).min(2), label: z.string().optional(), side: z.enum(["A", "B", "accent"]).default("accent"), highlight: z.array(z.string()).default([]), caption: z.string().optional() }),
  defaults: { view: { center: [-172, 32], zoom: 9 }, path: [[-165, 36], [-170, 33], [-176, 29.6]], label: "KIDO BUTAI", side: "A", highlight: [], caption: "Japonské svazy míří na atol" },
  freeRects: () => [],
  component: ({ view: v, path, label, side, highlight, caption: cp }) => {
    const s = useStyle(); const { p } = useAnim(); const pal = s.palette as Record<string, string>;
    const tone = side === "A" ? pal.sideA ?? pal.accent : side === "B" ? pal.sideB ?? pal.ink : pal.accent;
    return (
      <>
        <MapCanvas view={v as MapView} highlight={highlight}>{(proj) => <RouteLayer proj={proj} path={path as LonLat[]} k={p(10, 40, "move")} tone={tone} label={label} />}</MapCanvas>
        {caption(cp)}
      </>
    );
  },
});

/* MapAnnotate */
export const MapAnnotate = defineScene({
  name: "MapAnnotate", summary: "Mapa se zvýrazněnými státy, markery a popisky.", styles: ["war-room-doc", "vox-editorial", "blueprint-diagram", "swiss-editorial", "dark-tech"],
  schema: z.object({ view, highlight: z.array(z.string()), markers: z.array(z.object({ at: ll, label: z.string().optional() })).default([]), caption: z.string().optional() }),
  defaults: { view: { center: [15.5, 49.8], zoom: 14 }, highlight: ["Czechia"], markers: [{ at: [14.42, 50.09], label: "PRAHA" }], caption: "Střední Evropa" },
  freeRects: () => [],
  component: ({ view: v, highlight, markers, caption: cp }) => (
    <>
      <MapCanvas view={v as MapView} highlight={highlight}>{(proj) => <MarkerLayer proj={proj} markers={markers as { at: LonLat; label?: string }[]} delay={10} />}</MapCanvas>
      {caption(cp)}
    </>
  ),
});
