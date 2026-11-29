import { z } from "zod";

// Schéma style.json v2 (docs/spec/03-styly.md §2). Povinná jsou pole, ze kterých
// engine čte vzhled; zbytek je volný (passthrough), aby šly styly rozšiřovat.
const hex = z.string().regex(/^(#[0-9A-Fa-f]{6}|rgba?\(.+\))$/, "barva musí být #RRGGBB nebo rgba()");
const bezier = z.object({ name: z.string(), bezier: z.tuple([z.number(), z.number(), z.number(), z.number()]) });
const typeRole = z.looseObject({ family: z.string(), weight: z.number().optional() });
const scale = z.object({
  hero: z.number(), h1: z.number(), h2: z.number(), body: z.number(), label: z.number(), caption: z.number(),
});

export const StyleSchema = z.looseObject({
  id: z.string().regex(/^[a-z0-9-]+$/),
  name: z.string(),
  version: z.literal(2),
  kind: z.enum(["2d", "3d", "character"]),
  status: z.enum(["draft", "ready-for-build", "approved"]),
  origin: z.string().optional(),
  extends: z.string().optional(),
  summary: z.string(),
  bestFor: z.array(z.string()),
  formats: z.array(z.enum(["explainer", "documentary", "tutorial", "story"])).min(1),
  palette: z.record(z.string(), hex).refine((p) => "bg" in p && "ink" in p && "accent" in p, "paleta musí mít bg, ink, accent"),
  paletteRules: z.array(z.string()),
  type: z.looseObject({
    display: typeRole, body: typeRole, label: typeRole, mono: typeRole,
    scale9x16: scale, scale16x9: scale,
  }),
  layout: z.looseObject({
    margin9x16: z.number(), margin16x9: z.number(),
    safe9x16: z.object({ top: z.number(), bottom: z.number(), right: z.number() }),
  }),
  texture: z.looseObject({ base: z.string() }),
  motion: z.looseObject({
    easing: z.object({ enter: bezier, exit: bezier, move: bezier, emphasis: bezier }),
    frames30: z.looseObject({ enter: z.number(), exit: z.number(), hold: z.number(), stagger: z.number(), transition: z.number() }),
    signatureMoves: z.array(z.string()).min(3),
    forbiddenMoves: z.array(z.string()),
  }),
  transitions: z.object({ default: z.string(), allowed: z.array(z.string()), frames: z.number() }),
  captions: z.looseObject({ variant: z.string(), maxWords: z.number() }),
  scenes: z.object({ recommended: z.array(z.string()), forbidden: z.array(z.string()) }),
  assets: z.looseObject({}),
  audio: z.looseObject({}),
  aiPromptSuffix: z.string(),
  qa: z.looseObject({ minContrastText: z.number(), maxStaticMs: z.number(), glyphTest: z.string() }),
  fps: z.literal(30),
  ratios: z.array(z.enum(["9:16", "16:9"])),
  timing: z.object({ leadInMs: z.number(), tailMs: z.number(), minSceneMs: z.number() }),
  character: z.looseObject({ id: z.string(), invariants: z.array(z.string()).min(1), poses: z.array(z.string()) }).optional(),
  render3d: z.looseObject({ engine: z.string() }).optional(),
}).superRefine((s, ctx) => {
  if (s.kind === "character" && !s.character) ctx.addIssue({ code: "custom", message: "kind=character vyžaduje blok character" });
  if (s.kind === "3d" && !s.render3d) ctx.addIssue({ code: "custom", message: "kind=3d vyžaduje blok render3d" });
});

export type StyleTokens = z.infer<typeof StyleSchema>;
export type StyleIndexEntry = Pick<StyleTokens, "id" | "name" | "kind" | "status" | "formats" | "summary">;
