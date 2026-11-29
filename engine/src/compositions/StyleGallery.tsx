import React from "react";
import { AbsoluteFill, Series } from "remotion";
import { StyleProvider, useStyle, useRatio } from "../style/StyleProvider";
import { STYLE_IDS } from "../style/registry";

// M0: kostra galerie (pozadí + název stylu z tokenů). Skutečné hero kompozice staví M1.
const Placeholder: React.FC = () => {
  const s = useStyle();
  const ratio = useRatio();
  const sc = ratio === "9:16" ? s.type.scale9x16 : s.type.scale16x9;
  const m = ratio === "9:16" ? s.layout.margin9x16 : s.layout.margin16x9;
  return (
    <AbsoluteFill style={{ background: s.palette.bg, color: s.palette.ink, padding: m, justifyContent: "center" }}>
      <div style={{ fontFamily: s.type.label.family, fontSize: sc.label, color: s.palette.accent }}>{s.kind} · {s.status}</div>
      <div style={{ fontFamily: s.type.display.family, fontSize: sc.h1, lineHeight: 1.05 }}>{s.name}</div>
    </AbsoluteFill>
  );
};

export const GALLERY_SECONDS_PER_STYLE = 4;

export const StyleGallery: React.FC = () => (
  <Series>
    {STYLE_IDS.map((id) => (
      <Series.Sequence key={id} durationInFrames={GALLERY_SECONDS_PER_STYLE * 30}>
        <StyleProvider id={id}><Placeholder /></StyleProvider>
      </Series.Sequence>
    ))}
  </Series>
);
