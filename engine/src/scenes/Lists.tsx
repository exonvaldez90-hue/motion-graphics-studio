import React from "react";
import { z } from "zod";
import { Text, Label, Reveal, Card, DrawStrike, useLayout, useAnim, Pill } from "../primitives";
import { defineScene, Shell, Rich, useStyle } from "./shared";

const itemState = z.enum(["on", "off", "struck"]).default("on").describe("on = platí, off = neplatí, struck = přeškrtnuté");

/* Checklist / StrikeList */
export const Checklist = defineScene({
  name: "Checklist", summary: "Seznam s odškrtnutím; položky se stavem struck se přeškrtnou.", styles: "all",
  schema: z.object({ title: z.string(), items: z.array(z.object({ text: z.string(), state: itemState })).min(2).max(7) }),
  defaults: { title: "Co *se nezměnilo*", items: [{ text: "Gravitace funguje stejně", state: "on" }, { text: "Povrch je pevný", state: "struck" }, { text: "Uvnitř je prázdno", state: "off" }] },
  freeRects: (r) => (r === "9:16" ? [{ x: 0.06, y: 0.76, w: 0.88, h: 0.14 }] : [{ x: 0.62, y: 0.1, w: 0.34, h: 0.8 }]),
  component: ({ title, items }) => {
    const s = useStyle(); const { sc } = useLayout(); const { p } = useAnim();
    return (
      <Shell>
        <Reveal at={0}><Text role="display" px={sc.h1}><Rich text={title} /></Text></Reveal>
        <div style={{ marginTop: 48, display: "flex", flexDirection: "column", gap: 30 }}>
          {items.map((it, i) => {
            const k = p(8 + i * 6, 16);
            const chk = p(14 + i * 6, 8, "emphasis");
            const col = it.state === "on" ? s.palette.accent : s.palette.inkMuted;
            return (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 28, opacity: k, translate: `0 ${(1 - k) * 24}px` }}>
                <div style={{ width: 54, height: 54, borderRadius: 14, border: `3px solid ${col}`, display: "grid", placeItems: "center", flex: "none", background: it.state === "on" ? col : "transparent" }}>
                  <span style={{ color: it.state === "on" ? s.palette.bg : col, fontSize: 36, fontWeight: 800, scale: String(chk), lineHeight: 1 }}>{it.state === "on" ? "✓" : "✕"}</span>
                </div>
                <Text role="body" size="h2" px={sc.h2 * 0.62} color={it.state === "on" ? "ink" : "inkMuted"}>
                  {it.state === "struck" ? <DrawStrike at={20 + i * 6}>{it.text}</DrawStrike> : it.text}
                </Text>
              </div>
            );
          })}
        </div>
      </Shell>
    );
  },
});

/* CompareCards */
const side = z.object({ title: z.string(), items: z.array(z.string()).min(1).max(5) });
export const CompareCards = defineScene({
  name: "CompareCards", summary: "Dvě karty vedle sebe (nad sebou ve 9:16) a verdikt.", styles: "all",
  schema: z.object({ left: side, right: side, verdict: z.string().optional() }),
  defaults: { left: { title: "Mýtus", items: ["Díra v prostoru", "Vše tam padá"] }, right: { title: "Fakta", items: ["Povrch bez návratu", "Světlo se nevrátí"] }, verdict: "Horizont není díra, je to *hranice*." },
  freeRects: (r) => (r === "9:16" ? [{ x: 0.06, y: 0.05, w: 0.88, h: 0.08 }] : [{ x: 0.06, y: 0.82, w: 0.88, h: 0.12 }]),
  component: ({ left, right, verdict }) => {
    const { sc, vertical } = useLayout();
    const col = (c: z.infer<typeof side>, i: number, tone: string) => (
      <Reveal at={i * 8} y={40} style={{ flex: 1 }}>
        <Card padding={36} style={{ height: "100%" }}>
          <Pill tone={tone}>{c.title}</Pill>
          <div style={{ marginTop: 26, display: "flex", flexDirection: "column", gap: 16 }}>
            {c.items.map((t) => <Text key={t} role="body" size="body" px={sc.body * 0.95}>• {t}</Text>)}
          </div>
        </Card>
      </Reveal>
    );
    return (
      <Shell>
        <div style={{ display: "flex", flexDirection: vertical ? "column" : "row", gap: 32 }}>{col(left, 0, "inkMuted")}{col(right, 1, "accent")}</div>
        {verdict && <Reveal at={26}><Text role="display" px={sc.h2} style={{ marginTop: 46 }}><Rich text={verdict} /></Text></Reveal>}
      </Shell>
    );
  },
});

/* ProcessFlow */
export const ProcessFlow = defineScene({
  name: "ProcessFlow", summary: "Kroky procesu propojené šipkami, aktivní krok se rozsvítí.", styles: "all",
  schema: z.object({ title: z.string().optional(), steps: z.array(z.object({ label: z.string(), glyph: z.string().default("●").describe("Znak nebo emoji v kruhu") })).min(2).max(5) }),
  defaults: { title: "Jak to *funguje*", steps: [{ label: "Hvězda", glyph: "★" }, { label: "Kolaps", glyph: "↓" }, { label: "Horizont", glyph: "◯" }] },
  freeRects: (r) => (r === "9:16" ? [{ x: 0.06, y: 0.8, w: 0.88, h: 0.1 }] : [{ x: 0.06, y: 0.8, w: 0.88, h: 0.14 }]),
  component: ({ title, steps }) => {
    const s = useStyle(); const { sc, vertical } = useLayout(); const { p } = useAnim();
    return (
      <Shell>
        {title && <Reveal at={0}><Text role="display" px={sc.h1}><Rich text={title} /></Text></Reveal>}
        <div style={{ marginTop: 56, display: "flex", flexDirection: vertical ? "column" : "row", alignItems: vertical ? "flex-start" : "center", gap: 18 }}>
          {steps.map((st, i) => {
            const k = p(8 + i * 10, 14, "emphasis"); const line = p(14 + i * 10, 10, "move");
            return (
              <React.Fragment key={i}>
                <div style={{ display: "flex", flexDirection: vertical ? "row" : "column", alignItems: "center", gap: 20, opacity: k, scale: String(0.8 + 0.2 * k) }}>
                  <div style={{ width: 120, height: 120, borderRadius: "50%", background: i === steps.length - 1 ? s.palette.accent : s.palette.surface, color: i === steps.length - 1 ? s.palette.bg : s.palette.ink, border: `${(s.layout as { stroke?: number }).stroke ?? 2}px solid ${s.palette.accent}`, display: "grid", placeItems: "center", fontSize: 52 }}>{st.glyph}</div>
                  <Text role="label" size="label" color="ink">{st.label}</Text>
                </div>
                {i < steps.length - 1 && <div style={{ [vertical ? "height" : "width"]: vertical ? 50 : 110, [vertical ? "width" : "height"]: 4, background: s.palette.line, marginLeft: vertical ? 58 : 0, position: "relative", flex: "none" }}><div style={{ position: "absolute", inset: 0, background: s.palette.accent, transformOrigin: vertical ? "top" : "left", scale: vertical ? `1 ${line}` : `${line} 1` }} /></div>}
              </React.Fragment>
            );
          })}
        </div>
      </Shell>
    );
  },
});

/* Timeline */
export const Timeline = defineScene({
  name: "Timeline", summary: "Časová osa s událostmi; aktivní událost se zvýrazní.", styles: "all",
  schema: z.object({ title: z.string().optional(), events: z.array(z.object({ date: z.string(), label: z.string() })).min(2).max(6), active: z.number().int().default(0) }),
  defaults: { title: "Jak to *probíhalo*", events: [{ date: "1915", label: "Einstein: obecná relativita" }, { date: "1964", label: "Termín „černá díra“" }, { date: "2019", label: "První snímek stínu" }], active: 2 },
  freeRects: (r) => (r === "9:16" ? [{ x: 0.06, y: 0.82, w: 0.88, h: 0.1 }] : [{ x: 0.6, y: 0.1, w: 0.36, h: 0.3 }]),
  component: ({ title, events, active }) => {
    const s = useStyle(); const { sc } = useLayout(); const { p } = useAnim();
    return (
      <Shell>
        {title && <Reveal at={0}><Text role="display" px={sc.h1}><Rich text={title} /></Text></Reveal>}
        <div style={{ marginTop: 52, position: "relative", paddingLeft: 56 }}>
          <div style={{ position: "absolute", left: 14, top: 8, bottom: 8, width: 4, background: s.palette.line }} />
          <div style={{ position: "absolute", left: 14, top: 8, width: 4, height: `${p(6, 24 + events.length * 6, "move") * 100}%`, background: s.palette.accent }} />
          {events.map((e, i) => {
            const k = p(10 + i * 8, 14); const on = i === active;
            return (
              <div key={i} style={{ position: "relative", marginBottom: 40, opacity: k, translate: `${(1 - k) * 30}px 0` }}>
                <div style={{ position: "absolute", left: -56, top: 12, width: 32, height: 32, borderRadius: "50%", background: on ? s.palette.accent : s.palette.bg, border: `4px solid ${s.palette.accent}` }} />
                <Label color={on ? "accent" : "inkMuted"}>{e.date}</Label>
                <Text role="body" size="body" color={on ? "ink" : "inkMuted"}>{e.label}</Text>
              </div>
            );
          })}
        </div>
      </Shell>
    );
  },
});
