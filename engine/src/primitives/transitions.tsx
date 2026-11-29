import React from "react";
import { AbsoluteFill } from "remotion";
import type { TransitionPresentation, TransitionPresentationComponentProps } from "@remotion/transitions";
import { springTiming, linearTiming } from "@remotion/transitions";

// Přechody jako TransitionPresentation pro <TransitionSeries>. Časování a easing řídí `styleTiming`.
type P = Record<string, unknown>;
type C = TransitionPresentationComponentProps<P>;
const mk = (render: (c: C) => React.ReactNode) => (props: P = {}): TransitionPresentation<P> => ({ component: render as never, props });

export const blurCross = mk(({ children, presentationDirection: d, presentationProgress: k }) => {
  const enter = d === "entering";
  return <AbsoluteFill style={{ opacity: enter ? k : 1 - k, filter: `blur(${(enter ? 1 - k : k) * 18}px)` }}>{children}</AbsoluteFill>;
});

/** Rozostření + ztmavení odcházející scény (DOF), příchozí zaostří. */
export const blurDof = mk(({ children, presentationDirection: d, presentationProgress: k }) => {
  const enter = d === "entering";
  const amt = enter ? 1 - k : k;
  return <AbsoluteFill style={{ opacity: enter ? Math.min(1, k * 1.6) : 1 - k * 0.9, filter: `blur(${amt * 24}px) brightness(${1 - amt * 0.45})` }}>{children}</AbsoluteFill>;
});

export const slideStack = mk(({ children, presentationDirection: d, presentationProgress: k }) => {
  const enter = d === "entering";
  return <AbsoluteFill style={{ translate: enter ? `0 ${(1 - k) * 100}%` : `0 ${-k * 18}%`, scale: enter ? 1 : String(1 - k * 0.05), filter: enter ? undefined : `brightness(${1 - k * 0.3})`, boxShadow: enter ? "0 -30px 60px rgba(0,0,0,.25)" : undefined }}>{children}</AbsoluteFill>;
});

/** Papír odjede stranou a odkryje další; okraj má lehký stín. */
export const paperSlide = mk(({ children, presentationDirection: d, presentationProgress: k }) => {
  const enter = d === "entering";
  return <AbsoluteFill style={{ translate: enter ? "0 0" : `${-k * 105}% 0`, rotate: enter ? undefined : `${-k * 4}deg`, boxShadow: enter ? undefined : "20px 0 40px rgba(0,0,0,.3)", zIndex: enter ? 0 : 1 }}>{children}</AbsoluteFill>;
});

/** Natržení: odcházející scéna se rozdělí zubatou linkou a dvě poloviny odjedou. */
export const tearReveal = mk(({ children, presentationDirection: d, presentationProgress: k }) => {
  if (d === "entering") return <AbsoluteFill>{children}</AbsoluteFill>;
  const zig = (side: 0 | 1) => {
    const pts = Array.from({ length: 21 }, (_, i) => `${50 + (i % 2 ? 1.6 : -1.6)}% ${i * 5}%`);
    return side ? `polygon(${pts.join(",")}, 100% 100%, 100% 0)` : `polygon(0 0, ${pts.join(",")}, 0 100%)`;
  };
  return (
    <>
      <AbsoluteFill style={{ clipPath: zig(0), translate: `${-k * 60}% 0`, rotate: `${-k * 3}deg`, zIndex: 1 }}>{children}</AbsoluteFill>
      <AbsoluteFill style={{ clipPath: zig(1), translate: `${k * 60}% 0`, rotate: `${k * 3}deg`, zIndex: 1 }}>{children}</AbsoluteFill>
    </>
  );
});

/** Zoom skrz objekt: stará scéna se přiblíží do rozmazání, nová přijde z mírného zmenšení. */
export const zoomThrough = mk(({ children, presentationDirection: d, presentationProgress: k }) => {
  const enter = d === "entering";
  return <AbsoluteFill style={{ scale: String(enter ? 0.82 + 0.18 * k : 1 + k * 1.2), opacity: enter ? k : 1 - k, filter: `blur(${(enter ? 1 - k : k) * 14}px)` }}>{children}</AbsoluteFill>;
});

export const circleIris = mk(({ children, presentationDirection: d, presentationProgress: k }) => {
  const enter = d === "entering";
  return <AbsoluteFill style={{ clipPath: enter ? `circle(${k * 150}% at 50% 50%)` : undefined, zIndex: enter ? 1 : 0 }}>{children}</AbsoluteFill>;
});

export const dissolve = mk(({ children, presentationDirection: d, presentationProgress: k }) => <AbsoluteFill style={{ opacity: d === "entering" ? k : 1 }}>{children}</AbsoluteFill>);
export const hardCut = mk(({ children, presentationDirection: d, presentationProgress: k }) => <AbsoluteFill style={{ opacity: d === "entering" ? (k >= 0.5 ? 1 : 0) : k >= 0.5 ? 0 : 1 }}>{children}</AbsoluteFill>);

/** Přepnutí záložky: nová scéna vyjede o pár px nahoru, stará zmizí. */
export const tabSwitch = mk(({ children, presentationDirection: d, presentationProgress: k }) => {
  const enter = d === "entering";
  return <AbsoluteFill style={{ opacity: enter ? Math.min(1, k * 2) : Math.max(0, 1 - k * 2), translate: enter ? `0 ${(1 - k) * 12}px` : "0 0" }}>{children}</AbsoluteFill>;
});

export const TRANSITIONS = { blurCross, blurDof, slideStack, paperSlide, tearReveal, zoomThrough, circleIris, dissolve, hardCut, tabSwitch } as const;
export type TransitionName = keyof typeof TRANSITIONS;
export { springTiming, linearTiming };
