import React from "react";
import { z } from "zod";
import { Text, Reveal, Counter, useLayout, useAnim } from "../primitives";
import { defineScene, Shell, Rich, Kicker, Source } from "./shared";

/* TitleCard */
const titleSchema = z.object({
  label: z.string().optional().describe("Malý popisek nad titulkem, např. FYZIKA · 01"),
  title: z.string().describe("Titulek; *slovo* se zvýrazní"),
  subtitle: z.string().optional().describe("Podtitulek, 1–2 řádky"),
});
export const TitleCard = defineScene({
  name: "TitleCard", summary: "Hlavní titulek s popiskem a podtitulkem.", styles: "all",
  schema: titleSchema, defaults: { label: "TÉMA · 01", title: "Proč *černé díry* nejsou díry", subtitle: "Horizont událostí je povrch bez návratu." },
  freeRects: (r) => (r === "9:16" ? [{ x: 0.06, y: 0.68, w: 0.88, h: 0.22 }] : [{ x: 0.62, y: 0.15, w: 0.34, h: 0.7 }]),
  component: ({ label, title, subtitle }) => {
    const { sc } = useLayout(); const { fr } = useAnim();
    return (
      <Shell>
        {label && <Reveal at={0}><Kicker>{label}</Kicker></Reveal>}
        <div style={{ height: 30 }} />
        <Reveal at={4} blur={10} dur={fr.enter + 4}><Text role="display" px={sc.hero}><Rich text={title} /></Text></Reveal>
        {subtitle && <Reveal at={18}><Text role="body" size="body" color="inkMuted" style={{ marginTop: 28, maxWidth: 820 }}>{subtitle}</Text></Reveal>}
      </Shell>
    );
  },
});

/* ChapterTitle */
export const ChapterTitle = defineScene({
  name: "ChapterTitle", summary: "Předěl kapitoly s velkým číslem.", styles: ["dark-tech", "swiss-editorial", "war-room-doc", "blueprint-diagram"],
  schema: z.object({ index: z.number().int().describe("Číslo kapitoly"), total: z.number().int(), title: z.string() }),
  defaults: { index: 2, total: 5, title: "Jak funguje *horizont*" },
  freeRects: (r) => (r === "9:16" ? [{ x: 0.06, y: 0.6, w: 0.88, h: 0.25 }] : [{ x: 0.55, y: 0.1, w: 0.4, h: 0.8 }]),
  component: ({ index, total, title }) => {
    const { sc } = useLayout();
    return (
      <Shell>
        <Reveal at={0}><Text role="display" px={sc.hero * 1.9} color="accent" style={{ lineHeight: 0.9, opacity: 0.9 }}><Counter to={index} at={0} dur={14} />{<span style={{ fontSize: sc.h2, opacity: 0.5 }}> / {total}</span>}</Text></Reveal>
        <Reveal at={10}><Text role="display" px={sc.h1} style={{ marginTop: 18 }}><Rich text={title} /></Text></Reveal>
      </Shell>
    );
  },
});

/* Stat */
export const Stat = defineScene({
  name: "Stat", summary: "Jedno velké číslo s popiskem a zdrojem.", styles: "all",
  schema: z.object({ value: z.number(), prefix: z.string().optional(), suffix: z.string().optional(), decimals: z.number().int().min(0).max(3).default(0), label: z.string(), source: z.string().optional(), emphasis: z.boolean().default(true).describe("Číslo v barvě akcentu") }),
  defaults: { value: 1284.6, suffix: " km", decimals: 1, label: "tak vysoko stoupá raketa za první minutu", source: "NASA", emphasis: true },
  freeRects: (r) => (r === "9:16" ? [{ x: 0.06, y: 0.08, w: 0.88, h: 0.2 }] : [{ x: 0.6, y: 0.1, w: 0.36, h: 0.8 }]),
  component: ({ value, prefix, suffix, decimals, label, source, emphasis }) => {
    const { sc, vertical } = useLayout();
    return (
      <Shell>
        <Text role="display" px={sc.hero * (vertical ? 1.5 : 1.7)} color={emphasis ? "accent" : "ink"} style={{ lineHeight: 0.95 }}>
          <Counter to={value} decimals={decimals} prefix={prefix} suffix={suffix} at={2} dur={42} />
        </Text>
        <Reveal at={14}><Text role="body" size="h2" px={sc.h2 * 0.7} style={{ marginTop: 24, maxWidth: 900 }}>{label}</Text></Reveal>
        <Reveal at={24}><Source>{source}</Source></Reveal>
      </Shell>
    );
  },
});

/* EndCard */
export const EndCard = defineScene({
  name: "EndCard", summary: "Závěrečná karta s výzvou a profilem.", styles: "all",
  schema: z.object({ title: z.string(), cta: z.string().describe("Výzva, např. Sleduj pro další díl"), handle: z.string().describe("@profil") }),
  defaults: { title: "Dík za *pozornost*", cta: "Další díl už brzy", handle: "@tvůjkanál" },
  freeRects: () => [],
  component: ({ title, cta, handle }) => {
    const { sc } = useLayout();
    return (
      <Shell>
        <Reveal at={0}><Text role="display" px={sc.h1}><Rich text={title} /></Text></Reveal>
        <Reveal at={12}><Text role="body" size="body" color="inkMuted" style={{ marginTop: 26 }}>{cta}</Text></Reveal>
        <Reveal at={20} y={30}><Text role="label" size="h2" px={sc.h2 * 0.6} color="accent" style={{ marginTop: 40 }}>{handle}</Text></Reveal>
      </Shell>
    );
  },
});
