import React from "react";
import { Composition } from "remotion";
import { PrimitiveCatalog, TransitionDemo } from "./compositions/PrimitiveCatalog";
import { StyleGallery, GALLERY_SECONDS_PER_STYLE, GALLERY_IDS } from "./compositions/StyleGallery";

const galleryFrames = GALLERY_IDS.length * GALLERY_SECONDS_PER_STYLE * 30;

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="StyleGallery" component={StyleGallery} durationInFrames={galleryFrames} fps={30} width={1080} height={1920} />
    <Composition id="StyleGallery-16x9" component={StyleGallery} durationInFrames={galleryFrames} fps={30} width={1920} height={1080} />
    <Composition id="PrimitiveCatalog" component={PrimitiveCatalog} durationInFrames={90} fps={30} width={1920} height={1080} defaultProps={{ styleId: "swiss-editorial" }} />
    <Composition id="TransitionDemo" component={TransitionDemo} durationInFrames={525} fps={30} width={1920} height={1080} defaultProps={{ styleId: "swiss-editorial" }} />
  </>
);
