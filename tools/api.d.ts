export interface Problem {
  /** Where it is, for example `panels[0].characters[1].face` */
  path: string
  /** What is wrong, and what to write */
  message: string
}
export interface Advice {
  /** The number of the panel. The first is 1. */
  panel: number
  rule: 'too-many-words' | 'long-balloon' | 'balloon-outside' | 'balloon-on-face' | 'balloons-overlap' | 'reading-order' | 'heads-overlap' | 'head-cut' | 'same-shot' | 'no-establishing-shot'
  message: string
}
/** The address of each font, by the name of its file: a URL or a data URL */
export type Fonts = Record<string, string>

export interface ComposeOptions {
  /** Wins over the style of the story */
  style?: StyleName | StyleSpec
  /** Wins over the format of the story */
  format?: Format
  /** Throw a TirinhaError for any mistake, not only when nothing can be drawn */
  strict?: boolean
}
export interface SceneOptions {
  style?: StyleName | StyleSpec
  time?: Time
  width?: number
  height?: number
}
export function scene(name: Scene, options?: SceneOptions): Drawing
export function renderScene(name: Scene, options?: SceneOptions): string

export interface PortraitOptions {
  /** Exterior lighting in classic portraits */
  time?: Time
  /** Head turn from -1 to 1. Left facing mirrors the entire portrait. */
  yaw?: number
  style?: StyleName | StyleSpec
  /** `happy` when you leave it out */
  face?: Expression | FaceMix
  /** Without it, the face chooses */
  pose?: PoseName | PoseSpec
  facing?: Facing
  holding?: HoldingName | InHands
  crop?: 'full' | 'head'
  /** The height in pixels. 400 when you leave it out. */
  size?: number
  /** A color, or `none` */
  background?: ColorName | 'none' | `#${string}`
  strict?: boolean
}
export interface FontOptions { fonts?: Fonts }

export type Point = [x: number, y: number]
export type Paint = string | { gradient: string[] } | { pattern: 'dots' | 'lines'; pitch: number; r: number; color: string; angle?: number; o?: number }
/** One step of a drawing. Do them in order. */
export type Op =
  | { k: 'path'; d: Point[][]; fill: Paint; o: number; eo?: boolean }
  | { k: 'clip'; d: Point[][]; items: Op[]; eo?: boolean }
  | { k: 'text'; s: string; x: number; y: number; size: number; font: string; fill: string; anchor: 'start' | 'middle' | 'end'; outline?: string; outlineWidth?: number; spin?: number }
export interface Drawing { width: number; height: number; ops: Op[]; title: string; description: string; language?: string }
/* A clipped copy of a drawing, placed inside another drawing's ops. */
export function layer(drawing: Pick<Drawing, 'width' | 'height' | 'ops'>, options?: { x?: number; y?: number; scale?: number }): Extract<Op, { k: 'clip' }>
export interface Page extends Drawing {
  /** The place of each panel */
  panels: Array<{ x: number; y: number; w: number; h: number }>
  /** What is where in each panel. `review` reads it. */
  report: Array<{ index: number; shot: Shot; scene: Scene; w: number; h: number; scale: number; heads: Array<{ id: string; x: number; y: number; r: number }>; balloons: Array<{ speaker?: string; text: string; kind: Balloon; x: number; y: number; w: number; h: number }> }>
}

/** A story as one SVG page */
export function render(story: Story, options?: ComposeOptions & FontOptions): string
/** One character as SVG */
export function renderPortrait(character: Partial<Character>, options?: PortraitOptions & FontOptions): string
/** A story as a list of steps, to draw on any screen */
export function compose(story: Story, options?: ComposeOptions): Page
/** One character as a list of steps */
export function portrait(character: Partial<Character>, options?: PortraitOptions): Drawing
/** A list of steps as SVG */
export function toSVG(drawing: Pick<Drawing, 'width' | 'height' | 'ops'> & Partial<Drawing>, options?: FontOptions): string
/** An SVG as an address for `<img src>` */
export function toDataURI(svg: string): string
/** The mistakes in a story. Accepts anything, for example what a language model wrote. */
export function validate(story: unknown): Problem[]
/** The mistakes in one character */
export function validateCharacter(character: unknown): Problem[]
/** Advice to make a better comic */
export function review(story: Story, page?: Page): Advice[]
/** Adds a style with a name of your own */
export function defineStyle(name: string, style: StyleSpec): void
/** Adds a pose with a name of your own */
export function definePose(name: string, pose: PoseSpec): void
/** The `fonts` option for a web page: the folder where the font files are */
export function fontURLs(folder: string | URL): Fonts
/** Every name, by kind */
export const VOCABULARY: Record<%KINDS%, string[]>
export class TirinhaError extends Error { problems: Problem[] }
