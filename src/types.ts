export type Tone = 'peach' | 'yellow' | 'sage' | 'sky' | 'lilac' | 'rose' | 'mint' | 'ink';

export interface SceneNode {
  label: string;
  sub?: string;
  tone?: Tone;
}

export interface SceneBar {
  label: string;
  value: number;
  display?: string;
  tone?: Tone;
}

export interface SceneStat {
  value: string;
  label: string;
  sub?: string;
  tone?: Tone;
}

export type Scene =
  | { kind: 'flow'; nodes: SceneNode[]; caption?: string; packet?: string; vertical?: boolean; loop?: boolean }
  | { kind: 'stack'; layers: SceneNode[]; caption?: string }
  | { kind: 'compare'; left: { title: string; items: string[]; tone?: Tone }; right: { title: string; items: string[]; tone?: Tone }; caption?: string }
  | { kind: 'bars'; bars: SceneBar[]; caption?: string; unit?: string }
  | { kind: 'matrix'; rows: string[]; cols: string[]; cells: number[]; caption?: string; legend?: [string, string]; xLabel?: string; yLabel?: string }
  | { kind: 'tokens'; tokens: { text: string; tone?: Tone; note?: string }[]; caption?: string; note?: string }
  | { kind: 'timeline'; items: SceneNode[]; caption?: string }
  | { kind: 'roofline'; ridge: number; points: { label: string; x: number; y: number; tone?: Tone }[]; caption?: string }
  | { kind: 'memory'; blocks: { label: string; value?: string; tone?: Tone; span?: number }[]; caption?: string; total?: string }
  | { kind: 'pillars'; center: string; satellites: SceneNode[]; caption?: string }
  | { kind: 'formula'; expr: string; terms: { label: string; value: string; tone?: Tone }[]; caption?: string }
  | { kind: 'quadrant'; xLabel: string; yLabel: string; points: { label: string; x: number; y: number; tone?: Tone }[]; caption?: string }
  | { kind: 'stats'; stats: SceneStat[]; caption?: string };

export interface Step {
  kind: string;
  title: string;
  body: string[];
  points?: string[];
  callout?: { tone?: 'insight' | 'warning' | 'tip'; title?: string; text: string };
  formula?: { expr: string; note?: string };
  table?: { head: string[]; rows: string[][] };
  code?: { lang: string; text: string };
  scene: Scene;
}

export interface Lesson {
  id: string;
  title: string;
  summary: string;
  minutes: number;
  goals: string[];
  steps: Step[];
}

export interface Chapter {
  id: string;
  number: string;
  title: string;
  icon: string;
  blurb: string;
  lessons: Lesson[];
}

export interface FlatLesson extends Lesson {
  chapterId: string;
  chapterTitle: string;
  chapterNumber: string;
  chapterIcon: string;
  index: number;
}
