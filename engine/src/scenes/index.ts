import { TitleCard, ChapterTitle, Stat, EndCard } from "./TitleStat";
import { BarChart, LineChart } from "./Charts";
import { Checklist, CompareCards, ProcessFlow, Timeline } from "./Lists";
import { ChatBubbles, TerminalPrompt, NodeFlow, KeyCombo, QuoteCard, LowerThird, FullMedia } from "./Narrative";

/** Registr scén; Studio i `vf sb validate` se řídí tímto seznamem (name, schema, defaults, styles, freeRects). */
export const SCENES = { TitleCard, ChapterTitle, Stat, EndCard, BarChart, LineChart, Checklist, CompareCards, ProcessFlow, Timeline, ChatBubbles, TerminalPrompt, NodeFlow, KeyCombo, QuoteCard, LowerThird, FullMedia };
export type SceneName = keyof typeof SCENES;
export const sceneAllowedIn = (name: SceneName, styleId: string) => { const s = SCENES[name].styles; return s === "all" || s.includes(styleId); };
