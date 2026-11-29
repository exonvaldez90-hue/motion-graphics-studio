import React from "react";
import { Series } from "remotion";
import { StyleProvider } from "../style/StyleProvider";
import { SCENES, sceneAllowedIn, type SceneName } from "../scenes";
import "../style/fonts";

export const SCENE_SECONDS = 3;
const names = Object.keys(SCENES) as SceneName[];
export const sceneCatalogFrames = (styleId: string) => Math.max(1, names.filter((n) => sceneAllowedIn(n, styleId)).length) * SCENE_SECONDS * 30;

const Render: React.FC<{ name: SceneName }> = ({ name }) => {
  const def = SCENES[name]; const C = def.component as React.FC<unknown>;
  return <C {...(def.defaults as object)} />;
};

/** Jedna scéna s výchozími props v daném stylu (pro stills a kontaktní arch). */
export const SceneStill: React.FC<{ styleId: string; scene: SceneName }> = ({ styleId, scene }) => (
  <StyleProvider id={styleId}><Render name={scene} /></StyleProvider>
);

/** Všechny scény kompatibilní se stylem za sebou, 3 s každá. */
export const SceneCatalog: React.FC<{ styleId: string }> = ({ styleId }) => (
  <StyleProvider id={styleId}>
    <Series>
      {names.filter((n) => sceneAllowedIn(n, styleId)).map((n) => (
        <Series.Sequence key={n} durationInFrames={SCENE_SECONDS * 30}><Render name={n} /></Series.Sequence>
      ))}
    </Series>
  </StyleProvider>
);
