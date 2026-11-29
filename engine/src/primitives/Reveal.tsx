import React from "react";
import { useAnim } from "./anim";

/** Vstup prvku: opacity + posun + volitelný blur, časy ve snímcích @30 fps. */
export const Reveal: React.FC<{ at?: number; dur?: number; y?: number; x?: number; blur?: number; scale?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({
  at = 0, dur, y = 24, x = 0, blur = 0, scale, style, children,
}) => {
  const { p } = useAnim();
  const k = p(at, dur);
  return (
    <div style={{
      opacity: k, translate: `${(1 - k) * x}px ${(1 - k) * y}px`,
      filter: blur ? `blur(${(1 - k) * blur}px)` : undefined,
      scale: scale ? String(scale + (1 - scale) * k) : undefined, ...style,
    }}>{children}</div>
  );
};
