import React from "react";
import { Series } from "remotion";
import { StyleProvider } from "../style/StyleProvider";
import { HEROES, HERO_ORDER } from "../heroes/Heroes";
import "../style/fonts";

// M1: hero kompozice 2D stylů (stejný obsah, různý vzhled). 3D a postavy přibudou v M11/M12.
export const GALLERY_SECONDS_PER_STYLE = 4;
export const GALLERY_IDS = HERO_ORDER;

export const StyleGallery: React.FC = () => (
  <Series>
    {HERO_ORDER.map((id) => {
      const Hero = HEROES[id]!;
      return (
        <Series.Sequence key={id} durationInFrames={GALLERY_SECONDS_PER_STYLE * 30}>
          <StyleProvider id={id}><Hero /></StyleProvider>
        </Series.Sequence>
      );
    })}
  </Series>
);
