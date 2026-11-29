import React from "react";
import { AbsoluteFill } from "remotion";
import { TransitionSeries } from "@remotion/transitions";
import { StyleProvider, useStyle } from "../style/StyleProvider";
import { StyleBackground, Text, Label, Em, Reveal, Stagger, WordReveal, Typewriter, Counter, Breathe, Glow, Card, Pill, ChapterBar, Frame3D, Key3D, RadarSweep, DateStamp, PixelSprite, DrawPath, DrawStrike, Highlighter, HandCircle, Arrow, TRANSITIONS, linearTiming, type TransitionName } from "../primitives";
import "../style/fonts";

const Cell: React.FC<{ name: string; children: React.ReactNode }> = ({ name, children }) => {
  const s = useStyle();
  return (
    <div style={{ border: `1px solid ${s.palette.line}`, borderRadius: 12, padding: 18, position: "relative", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", background: "rgba(127,127,127,.05)" }}>
      <div style={{ position: "absolute", left: 12, top: 8 }}><Label px={15}>{name}</Label></div>
      {children}
    </div>
  );
};

const Inner: React.FC = () => {
  const s = useStyle();
  const T = (p: React.ComponentProps<typeof Text>) => <Text px={34} {...p} />;
  return (
    <StyleBackground>
      <AbsoluteFill style={{ padding: 36, display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gridTemplateRows: "repeat(4, 1fr)", gap: 16 }}>
        <Cell name="Reveal / Stagger"><div><Stagger at={0} gap={4}><T role="display">Jedna</T><T role="display">dvě</T><T role="display">tři</T></Stagger></div></Cell>
        <Cell name="WordReveal"><T role="display" px={32}><WordReveal text="Slova se zaostřují jedno po druhém" highlight={[3]} /></T></Cell>
        <Cell name="Typewriter"><T role="mono" px={26}><Typewriter text="npx vf render --ratio all" at={4} /></T></Cell>
        <Cell name="Counter"><T role="display" px={84}><Counter to={1284.6} decimals={1} suffix=" km" at={0} /></T></Cell>
        <Cell name="Highlighter"><T role="display" px={46}><Highlighter at={6}>zvýrazněno</Highlighter></T></Cell>
        <Cell name="DrawStrike"><T role="display" px={46}><DrawStrike at={6}>chyba</DrawStrike></T></Cell>
        <Cell name="HandCircle"><T role="display" px={46}><HandCircle at={4}>klíč</HandCircle></T></Cell>
        <Cell name="Arrow"><div style={{ position: "relative", width: 360, height: 180 }}><Arrow from={[20, 150]} to={[320, 30]} w={360} h={180} at={4} tone="accent" /></div></Cell>
        <Cell name="DrawPath"><DrawPath w={300} h={120} d="M10 100 C80 -10 160 150 290 20" len={420} at={2} tone="accent" width={5} /></Cell>
        <Cell name="Card"><Card padding={22}><T role="display" px={36}>Karta</T><Label>varianta ze stylu</Label></Card></Cell>
        <Cell name="Pill / Breathe"><Breathe amp={6}><Pill>štítek</Pill></Breathe></Cell>
        <Cell name="ChapterBar"><ChapterBar chapters={["Úvod", "Princip", "Důkaz"]} active={1} progress={0.6} width={400} /></Cell>
        <Cell name="Frame3D"><Frame3D><Card padding={20}><T role="display" px={34}>3D karta</T></Card></Frame3D></Cell>
        <Cell name="Key3D"><div style={{ display: "flex", gap: 14 }}><Key3D label="⌘" press={10} size={96} /><Key3D label="K" press={20} size={96} /></div></Cell>
        <Cell name="Radar / DateStamp"><div style={{ display: "flex", alignItems: "center", gap: 10 }}><RadarSweep size={170} /><DateStamp text="29. 11. 2026" size={170} /></div></Cell>
        <Cell name="PixelSprite + Glow"><div style={{ position: "relative", display: "grid", placeItems: "center" }}><div style={{ position: "absolute" }}><Glow size={200} opacity={0.5} /></div><PixelSprite px={10} palette={{ a: s.palette.ink ?? "#000", b: s.palette.accent ?? "#f00" }} rows={["..aaaa..", ".aaaaaa.", "aabaabaa", "aaaaaaaa", ".a.aa.a.", "a.a..a.a"]} /></div></Cell>
      </AbsoluteFill>
    </StyleBackground>
  );
};

export const PrimitiveCatalog: React.FC<{ styleId: string }> = ({ styleId }) => <StyleProvider id={styleId}><Inner /></StyleProvider>;

const Scene: React.FC<{ n: number }> = ({ n }) => {
  const s = useStyle();
  return (
    <StyleBackground>
      <AbsoluteFill style={{ justifyContent: "center", padding: 120 }}>
        <Label color="accent">SCÉNA {n}</Label>
        <Text role="display" px={160}>{n === 1 ? <>Před <Em>přechodem</Em></> : <>Po <Em>přechodu</Em></>}</Text>
      </AbsoluteFill>
      <div style={{ position: "absolute", right: 120, bottom: 120, width: 220, height: 220, borderRadius: n === 1 ? 24 : 110, background: s.palette.accent }} />
    </StyleBackground>
  );
};

/** Ukázka všech přechodů: každý 1 s mezi dvěma scénami (10 přechodů). */
export const TransitionDemo: React.FC<{ styleId: string }> = ({ styleId }) => {
  const names = Object.keys(TRANSITIONS) as TransitionName[];
  return (
    <StyleProvider id={styleId}>
      <TransitionSeries>
        {names.flatMap((nm, i) => [
          <TransitionSeries.Sequence key={`a${i}`} durationInFrames={75}><Scene n={i % 2 ? 2 : 1} /></TransitionSeries.Sequence>,
          <TransitionSeries.Transition key={`t${i}`} presentation={TRANSITIONS[nm]()} timing={linearTiming({ durationInFrames: 30 })} />,
        ]).concat(<TransitionSeries.Sequence key="end" durationInFrames={75}><Scene n={names.length % 2 ? 2 : 1} /></TransitionSeries.Sequence>)}
      </TransitionSeries>
    </StyleProvider>
  );
};
