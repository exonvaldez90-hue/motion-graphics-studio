import React from "react";
import { Composition } from "remotion";
import { StyleGallery, GALLERY_SECONDS_PER_STYLE } from "./compositions/StyleGallery";
import { STYLE_IDS } from "./style/registry";

const galleryFrames = STYLE_IDS.length * GALLERY_SECONDS_PER_STYLE * 30;

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="StyleGallery" component={StyleGallery} durationInFrames={galleryFrames} fps={30} width={1080} height={1920} />
    <Composition id="StyleGallery-16x9" component={StyleGallery} durationInFrames={galleryFrames} fps={30} width={1920} height={1080} />
  </>
);
