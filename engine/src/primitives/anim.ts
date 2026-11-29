import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { useStyle, useRatio, useFrames } from "../style/StyleProvider";

type EaseKey = "enter" | "exit" | "move" | "emphasis";
const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Animace z tokenů stylu: časy se zadávají ve snímcích pro 30 fps (motion.frames30). */
export const useAnim = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = useStyle();
  const f = useFrames();
  const ease = (k: EaseKey) => {
    const [a, b, c, d] = s.motion.easing[k].bezier;
    return Easing.bezier(a, b, c, d);
  };
  const fr = s.motion.frames30;
  /** 0→1 od start30 po dobu dur30 s easingem k. */
  const p = (start30: number, dur30: number = fr.enter, k: EaseKey = "enter") =>
    interpolate(frame, [f(start30), f(start30 + Math.max(1, dur30))], [0, 1], { ...CLAMP, easing: ease(k) });
  const springs = (s.motion as { springs?: Record<string, { damping: number; stiffness: number; mass: number }> }).springs ?? {};
  /** pružina z motion.springs[name] (výchozí "pop"), může překmitnout přes 1. */
  const pop = (start30: number, name = "pop") =>
    spring({ frame: frame - f(start30), fps, config: springs[name] ?? { damping: 14, stiffness: 160, mass: 0.8 } });
  /** krokovaný čas pro "boil"/grain (např. 9 fps) */
  const stepped = (stepFps: number) => Math.floor((frame / fps) * stepFps);
  return { frame, fps, f, p, pop, ease, fr, stepped, t: frame / fps };
};

/** Rozměry, okraje a typografická škála pro aktuální poměr stran. */
export const useLayout = () => {
  const s = useStyle();
  const ratio = useRatio();
  const { width: W, height: H } = useVideoConfig();
  const vertical = ratio === "9:16";
  const m = vertical ? s.layout.margin9x16 : s.layout.margin16x9;
  const sc = vertical ? s.type.scale9x16 : s.type.scale16x9;
  const safe = vertical ? s.layout.safe9x16 : { top: m * 0.6, bottom: m * 0.8, right: m };
  return { W, H, ratio, vertical, m, sc, safe };
};

export { interpolate, CLAMP };
