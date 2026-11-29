import React from "react";
import { z } from "zod";
import { AbsoluteFill } from "remotion";
import { Text, Label, Reveal, Card, Typewriter, KenBurns, Key3D, useLayout, useAnim } from "../primitives";
import { defineScene, Shell, useStyle } from "./shared";

/* ChatBubbles */
export const ChatBubbles = defineScene({
  name: "ChatBubbles", summary: "Konverzace: bubliny přicházejí postupně.", styles: ["swiss-editorial", "dark-tech", "flat-neon", "neo-brutal"],
  schema: z.object({ messages: z.array(z.object({ side: z.enum(["left", "right"]), text: z.string() })).min(2).max(6) }),
  defaults: { messages: [{ side: "left", text: "Spadne do černé díry i světlo?" }, { side: "right", text: "Ano, za horizontem událostí už nemá kam uniknout." }] },
  freeRects: (r) => (r === "9:16" ? [{ x: 0.06, y: 0.04, w: 0.88, h: 0.1 }] : [{ x: 0.06, y: 0.04, w: 0.3, h: 0.9 }]),
  component: ({ messages }) => {
    const s = useStyle(); const { sc } = useLayout(); const { p } = useAnim();
    return (
      <Shell>
        <div style={{ display: "flex", flexDirection: "column", gap: 26 }}>
          {messages.map((m, i) => {
            const k = p(4 + i * 16, 12, "emphasis"); const R = m.side === "right";
            return (
              <div key={i} style={{ alignSelf: R ? "flex-end" : "flex-start", maxWidth: "82%", opacity: k, scale: String(0.9 + 0.1 * k), transformOrigin: R ? "right bottom" : "left bottom" }}>
                <div style={{ background: R ? s.palette.accent : s.palette.surface, color: R ? s.palette.bg : s.palette.ink, padding: "26px 34px", borderRadius: 34, borderBottomRightRadius: R ? 8 : 34, borderBottomLeftRadius: R ? 34 : 8, boxShadow: (s.layout as { shadow?: string }).shadow, border: `1px solid ${s.palette.line}` }}>
                  <Text role="body" px={sc.body * 1.05} color={R ? "bg" : "ink"}>{m.text}</Text>
                </div>
              </div>
            );
          })}
        </div>
      </Shell>
    );
  },
});

/* TerminalPrompt */
export const TerminalPrompt = defineScene({
  name: "TerminalPrompt", summary: "Terminál: příkaz se píše, pod ním výstup.", styles: ["dark-tech", "neo-brutal", "blueprint-diagram"],
  schema: z.object({ prompt: z.string(), output: z.string().optional(), cps: z.number().default(24).describe("Znaků za sekundu") }),
  defaults: { prompt: "vf render --ratio all", output: "✓ 9:16 hotovo\n✓ 16:9 hotovo", cps: 24 },
  freeRects: (r) => (r === "9:16" ? [{ x: 0.06, y: 0.08, w: 0.88, h: 0.15 }] : [{ x: 0.06, y: 0.08, w: 0.88, h: 0.1 }]),
  component: ({ prompt, output, cps }) => {
    const s = useStyle(); const { sc } = useLayout(); const { p, f } = useAnim();
    const typed = Math.ceil((prompt.length / cps) * 30) + 6;
    return (
      <Shell>
        <Reveal at={0} y={30}>
          <Card variant="window" padding={36} style={{ background: s.palette.surface }}>
            <Text role="mono" px={sc.body} color="accent" as="div"><span style={{ opacity: 0.6 }}>$ </span><Typewriter text={prompt} at={6} cps={cps} /></Text>
            {output && <div style={{ opacity: p(6 + typed, 6), marginTop: 22 }}><Text role="mono" px={sc.body * 0.9} color="inkMuted" style={{ whiteSpace: "pre-wrap" }}>{output}</Text></div>}
          </Card>
        </Reveal>
        <span style={{ display: "none" }}>{f(0)}</span>
      </Shell>
    );
  },
});

/* NodeFlow */
export const NodeFlow = defineScene({
  name: "NodeFlow", summary: "Uzly a hrany, uzly se rozsvěcují v pořadí aktivace.", styles: "all",
  schema: z.object({ nodes: z.array(z.object({ id: z.string(), label: z.string() })).min(2).max(6), edges: z.array(z.tuple([z.string(), z.string()])), activeOrder: z.array(z.string()).describe("Pořadí rozsvěcení uzlů") }),
  defaults: { nodes: [{ id: "a", label: "Prompt" }, { id: "b", label: "Model" }, { id: "c", label: "Výstup" }], edges: [["a", "b"], ["b", "c"]], activeOrder: ["a", "b", "c"] },
  freeRects: (r) => (r === "9:16" ? [{ x: 0.06, y: 0.06, w: 0.88, h: 0.12 }, { x: 0.06, y: 0.82, w: 0.88, h: 0.1 }] : [{ x: 0.06, y: 0.06, w: 0.88, h: 0.14 }]),
  component: ({ nodes, edges, activeOrder }) => {
    const s = useStyle(); const { sc, vertical, W, H, m } = useLayout(); const { p } = useAnim();
    const n = nodes.length; const area = vertical ? { w: W - m * 2 - 120, h: H * 0.5 } : { w: W - m * 2, h: H * 0.4 };
    const pos = (i: number) => (vertical ? { x: area.w / 2, y: (i / (n - 1)) * area.h } : { x: 140 + (i / (n - 1)) * (area.w - 280), y: area.h / 2 });
    const at = (id: string) => 8 + activeOrder.indexOf(id) * 12;
    const idx = (id: string) => nodes.findIndex((x) => x.id === id);
    return (
      <Shell>
        <div style={{ position: "relative", width: area.w, height: area.h + 120, marginTop: 40 }}>
          <svg width={area.w} height={area.h + 120} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
            {edges.map(([a, b], i) => { const A = pos(idx(a)), B = pos(idx(b)); const k = p(at(b) - 6, 10, "move"); return <line key={i} x1={A.x} y1={A.y + 50} x2={A.x + (B.x - A.x) * k} y2={A.y + 50 + (B.y - A.y) * k} stroke={s.palette.accent} strokeWidth={4} strokeDasharray="14 10" />; })}
          </svg>
          {nodes.map((nd, i) => {
            const P = pos(i); const k = p(at(nd.id), 12, "emphasis");
            return (
              <div key={nd.id} style={{ position: "absolute", left: P.x, top: P.y, translate: "-50% 0", opacity: 0.35 + 0.65 * k, scale: String(0.92 + 0.08 * k) }}>
                <div style={{ padding: "26px 44px", borderRadius: (s.layout as { radius?: { card?: number } }).radius?.card ?? 14, background: s.palette.surface, border: `3px solid ${k > 0.5 ? s.palette.accent : s.palette.line}`, boxShadow: k > 0.5 ? `0 0 ${50 * k}px ${s.palette.accent}55` : "none" }}>
                  <Text role="label" size="label" px={sc.label * 1.15} color="ink">{nd.label}</Text>
                </div>
              </div>
            );
          })}
        </div>
      </Shell>
    );
  },
});

/* KeyCombo */
export const KeyCombo = defineScene({
  name: "KeyCombo", summary: "Klávesová zkratka, klávesy se mačkají postupně.", styles: ["dark-tech", "swiss-editorial", "neo-brutal", "flat-neon"],
  schema: z.object({ keys: z.array(z.string()).min(1).max(4), caption: z.string().optional() }),
  defaults: { keys: ["⌘", "K"], caption: "Otevři paletu příkazů" },
  freeRects: (r) => (r === "9:16" ? [{ x: 0.06, y: 0.1, w: 0.88, h: 0.2 }, { x: 0.06, y: 0.7, w: 0.88, h: 0.2 }] : [{ x: 0.06, y: 0.1, w: 0.88, h: 0.2 }]),
  component: ({ keys, caption }) => {
    const { sc } = useLayout();
    return (
      <Shell>
        <div style={{ display: "flex", gap: 28, justifyContent: "center" }}>{keys.map((k, i) => <Key3D key={k + i} label={k} press={10 + i * 8} size={190} />)}</div>
        {caption && <Reveal at={22}><Text role="body" size="body" style={{ textAlign: "center", marginTop: 60 }}>{caption}</Text></Reveal>}
      </Shell>
    );
  },
});

/* QuoteCard */
export const QuoteCard = defineScene({
  name: "QuoteCard", summary: "Citát s autorem a rolí.", styles: "all",
  schema: z.object({ quote: z.string(), author: z.string(), role: z.string().optional() }),
  defaults: { quote: "Nic, ani světlo, se nevrátí zpět.", author: "John Wheeler", role: "fyzik" },
  freeRects: (r) => (r === "9:16" ? [{ x: 0.06, y: 0.76, w: 0.88, h: 0.14 }] : [{ x: 0.7, y: 0.1, w: 0.26, h: 0.8 }]),
  component: ({ quote, author, role }) => {
    const s = useStyle(); const { sc } = useLayout();
    return (
      <Shell>
        <Reveal at={0}><Text role="display" px={sc.hero * 1.4} color="accent" style={{ lineHeight: 0.8, height: sc.hero * 0.9 }}>“</Text></Reveal>
        <Reveal at={6} blur={8}><Text role="display" px={sc.h1 * 0.9}>{quote}</Text></Reveal>
        <Reveal at={22}><div style={{ marginTop: 40, display: "flex", gap: 20, alignItems: "center" }}><div style={{ width: 56, height: 4, background: s.palette.accent }} /><div><Text role="body" size="body" style={{ fontWeight: 700 }}>{author}</Text>{role && <Label>{role}</Label>}</div></div></Reveal>
      </Shell>
    );
  },
});

/* LowerThird */
export const LowerThird = defineScene({
  name: "LowerThird", summary: "Jmenovka přes spodní třetinu (jméno + role).", styles: "all",
  schema: z.object({ name: z.string(), role: z.string(), side: z.enum(["left", "right"]).default("left") }),
  defaults: { name: "Jana Nováková", role: "astrofyzička, ČVUT", side: "left" },
  freeRects: () => [],
  component: ({ name, role, side }) => {
    const s = useStyle(); const { sc, safe, m } = useLayout();
    return (
      <Shell justify="flex-end">
        <Reveal at={0} x={side === "left" ? -60 : 60} style={{ alignSelf: side === "left" ? "flex-start" : "flex-end", marginBottom: 20 }}>
          <div style={{ display: "flex", borderRadius: (s.layout as { radius?: { card?: number } }).radius?.card ?? 8, overflow: "hidden", background: s.palette.surface, boxShadow: (s.layout as { shadow?: string }).shadow }}>
            <div style={{ width: 12, background: s.palette.accent }} />
            <div style={{ padding: "20px 32px" }}><Text role="body" px={sc.body * 1.1} style={{ fontWeight: 700 }}>{name}</Text><Label>{role}</Label></div>
          </div>
        </Reveal>
        <span style={{ display: "none" }}>{safe.top + m}</span>
      </Shell>
    );
  },
});

/* FullMedia */
export const FullMedia = defineScene({
  name: "FullMedia", summary: "Celoplošná fotka s Ken Burns a volitelným titulkem; licenční štítek.", styles: "all",
  schema: z.object({ src: z.string().describe("Cesta v public/ nebo https URL"), overlayTitle: z.string().optional(), credit: z.string().optional().describe("Autor a licence"), illustration: z.boolean().default(false).describe("Štítek „ilustrační rekonstrukce“") }),
  defaults: { src: "", overlayTitle: "Horizont událostí", credit: "NASA / CC0", illustration: false },
  freeRects: () => [],
  component: ({ src, overlayTitle, credit, illustration }) => {
    const s = useStyle(); const { sc, safe, m } = useLayout();
    return (
      <AbsoluteFill style={{ background: s.palette.bg }}>
        {src ? <KenBurns src={src} /> : <AbsoluteFill style={{ background: `linear-gradient(135deg, ${s.palette.bgAlt}, ${s.palette.accent}55)` }} />}
        <AbsoluteFill style={{ background: "linear-gradient(180deg, transparent 50%, rgba(0,0,0,.55))" }} />
        <AbsoluteFill style={{ padding: m, justifyContent: "flex-end", paddingBottom: safe.bottom }}>
          {overlayTitle && <Reveal at={6}><Text role="display" px={sc.h1} color="#FFFFFF">{overlayTitle}</Text></Reveal>}
          <Label color="#FFFFFFB3" style={{ marginTop: 14 }}>{illustration ? "ilustrační rekonstrukce · " : ""}{credit}</Label>
        </AbsoluteFill>
      </AbsoluteFill>
    );
  },
});
