import React from "react";
import { Img, staticFile } from "remotion";
import { useStyle } from "../style/StyleProvider";

/** Obrázek ze slotu; bez souboru ukáže neutrální zástupný blok (šrafy + název slotu), nikdy cizí kresbu. */
export const Media: React.FC<{ src?: string; slot?: string; style?: React.CSSProperties; fit?: "cover" | "contain" }> = ({ src, slot = "asset", style, fit = "cover" }) => {
  const s = useStyle();
  if (src) return <Img src={src.startsWith("http") ? src : staticFile(src)} style={{ width: "100%", height: "100%", objectFit: fit, ...style }} />;
  return (
    <div style={{ width: "100%", height: "100%", display: "grid", placeItems: "center", background: `repeating-linear-gradient(45deg, ${s.palette.bgAlt ?? s.palette.surface}, ${s.palette.bgAlt ?? s.palette.surface} 14px, ${s.palette.line} 14px, ${s.palette.line} 16px)`, color: s.palette.inkMuted, fontFamily: s.type.mono.family, fontSize: 22, ...style }}>
      <span style={{ background: s.palette.surface, padding: "6px 14px", borderRadius: 6 }}>{slot}</span>
    </div>
  );
};
