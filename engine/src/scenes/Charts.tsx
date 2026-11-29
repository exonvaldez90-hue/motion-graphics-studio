import React from "react";
import { z } from "zod";
import { Text, Reveal, Counter, useLayout, useAnim } from "../primitives";
import { defineScene, Shell, Rich, Source, useStyle } from "./shared";

const series = z.array(z.object({ label: z.string(), value: z.number() })).min(2).max(8);

/* BarChart – vodorovné sloupce (čitelné v obou poměrech). */
export const BarChart = defineScene({
  name: "BarChart", summary: "Vodorovné sloupce se zvýrazněnou položkou.", styles: "all",
  schema: z.object({ title: z.string(), series, unit: z.string().default(""), source: z.string().optional(), highlightIndex: z.number().int().default(0) }),
  defaults: { title: "Kolik *stojí* start", series: [{ label: "Falcon 9", value: 67 }, { label: "Atlas V", value: 109 }, { label: "SLS", value: 2200 }], unit: " mil. $", source: "NASA OIG, 2023", highlightIndex: 0 },
  freeRects: (r) => (r === "9:16" ? [{ x: 0.06, y: 0.74, w: 0.88, h: 0.14 }] : [{ x: 0.5, y: 0.08, w: 0.46, h: 0.16 }]),
  component: ({ title, series, unit, source, highlightIndex }) => {
    const s = useStyle(); const { sc } = useLayout(); const { p } = useAnim();
    const max = Math.max(...series.map((d) => d.value));
    return (
      <Shell>
        <Reveal at={0}><Text role="display" px={sc.h1}><Rich text={title} /></Text></Reveal>
        <div style={{ marginTop: 44, display: "flex", flexDirection: "column", gap: 26 }}>
          {series.map((d, i) => {
            const k = p(8 + i * 5, 24, "emphasis"); const hi = i === highlightIndex;
            return (
              <div key={d.label}>
                <div style={{ display: "flex", justifyContent: "space-between", opacity: Math.min(1, k * 3) }}>
                  <Text role="body" size="body" color={hi ? "ink" : "inkMuted"}>{d.label}</Text>
                  <Text role="mono" size="body" color={hi ? "accent" : "inkMuted"}><Counter to={d.value} at={8 + i * 5} dur={24} suffix={unit} /></Text>
                </div>
                <div style={{ height: 22, marginTop: 8, background: s.palette.line, borderRadius: 999, overflow: "hidden" }}>
                  <div style={{ height: "100%", width: `${Math.max(0.02, d.value / max) * k * 100}%`, background: hi ? s.palette.accent : s.palette.inkMuted, borderRadius: 999 }} />
                </div>
              </div>
            );
          })}
        </div>
        <Reveal at={30}><Source>{source}</Source></Reveal>
      </Shell>
    );
  },
});

/* LineChart */
export const LineChart = defineScene({
  name: "LineChart", summary: "Čárový graf, čára se kreslí zleva, poslední bod zvýrazněn.", styles: "all",
  schema: z.object({ title: z.string(), series, unit: z.string().default(""), source: z.string().optional() }),
  defaults: { title: "Cena *klesá*", series: [{ label: "2010", value: 54 }, { label: "2014", value: 38 }, { label: "2018", value: 22 }, { label: "2022", value: 11 }, { label: "2026", value: 4 }], unit: " tis. $/kg", source: "ilustrativní" },
  freeRects: (r) => (r === "9:16" ? [{ x: 0.06, y: 0.8, w: 0.88, h: 0.1 }] : [{ x: 0.55, y: 0.06, w: 0.4, h: 0.14 }]),
  component: ({ title, series, unit, source }) => {
    const s = useStyle(); const { sc, W, H, m, vertical } = useLayout(); const { p } = useAnim();
    const cw = vertical ? W - m * 2 - 60 : Math.min(1100, W - m * 2), ch = vertical ? 620 : 420;
    const max = Math.max(...series.map((d) => d.value)) * 1.1;
    const pts = series.map((d, i) => [(i / (series.length - 1)) * cw, ch - (d.value / max) * ch] as const);
    const path = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
    const L = pts.slice(1).reduce((a, q, i) => a + Math.hypot(q[0] - pts[i]![0], q[1] - pts[i]![1]), 0);
    const k = p(8, 40, "move"); const last = pts[pts.length - 1]!;
    return (
      <Shell>
        <Reveal at={0}><Text role="display" px={sc.h1}><Rich text={title} /></Text></Reveal>
        <div style={{ marginTop: 40 }}>
          <svg width={cw + 40} height={ch + 70} viewBox={`-20 -20 ${cw + 40} ${ch + 70}`} style={{ overflow: "visible" }}>
            {[0.25, 0.5, 0.75, 1].map((g) => <line key={g} x1={0} x2={cw} y1={ch * g} y2={ch * g} stroke={s.palette.line} strokeWidth={1.5} />)}
            <path d={path} fill="none" stroke={s.palette.accent} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={L} strokeDashoffset={L * (1 - k)} />
            {pts.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i === pts.length - 1 ? 13 : 7} fill={i === pts.length - 1 ? s.palette.accent : s.palette.bg} stroke={s.palette.accent} strokeWidth={4} opacity={k * (series.length - 1) > i - 0.2 ? 1 : 0} />)}
            {series.map((d, i) => <text key={d.label} x={pts[i]![0]} y={ch + 46} textAnchor="middle" fontSize={26} fill={s.palette.inkMuted} style={{ fontFamily: (s.type.label as { family: string }).family }}>{d.label}</text>)}
            <text x={last[0]} y={last[1] - 64} textAnchor="end" fontSize={44} fontWeight={700} fill={s.palette.ink} opacity={k > 0.95 ? 1 : 0} style={{ fontFamily: (s.type.display as { family: string }).family }}>{series[series.length - 1]!.value}{unit}</text>
          </svg>
        </div>
        <Reveal at={30}><Source>{source}</Source></Reveal>
      </Shell>
    );
  },
});
