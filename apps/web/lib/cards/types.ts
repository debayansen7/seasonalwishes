export const W = 1080;
export const H = 1350;

export type Occasion = "christmas" | "newyear";
export type StyleId = "snowy-night" | "hand-drawn" | "black-gold" | "retro" | "starring-you";

export const STYLES: { id: StyleId; name: string; blurb: string }[] = [
  { id: "snowy-night", name: "Snowy night", blurb: "Blue nights, falling snow, warm lights" },
  { id: "hand-drawn", name: "Hand-drawn", blurb: "Doodles and watercolour, a bit cheeky" },
  { id: "black-gold", name: "Black and gold", blurb: "Midnight, fireworks, a big 2027" },
  { id: "retro", name: "Retro", blurb: "Old postcards and warm film colours" },
  { id: "starring-you", name: "Starring you", blurb: "Your face, in the scene" },
];

export const OCCASIONS: { id: Occasion; name: string }[] = [
  { id: "christmas", name: "Christmas" },
  { id: "newyear", name: "New Year" },
];

export interface FaceSlot { x: number; y: number; r: number }

export interface CardDef {
  id: string;
  name: string;
  occasion: Occasion;
  style: StyleId;
  head: string;
  defaultMessage: string;
  /** Text colour and accent colour on the card. */
  ink: string;
  accent: string;
  /** Show a big "2027" under the headline. */
  year?: boolean;
  /** Baseline of the headline in card pixels (1080 x 1350). */
  textY: number;
  face: FaceSlot | null;
  /** True for the beta placeholder designs, so they are easy to find and replace. */
  placeholder: boolean;
  /** Draw the animated background at time t (seconds). Context is in 1080 x 1350 units. */
  draw: (c: CanvasRenderingContext2D, t: number) => void;
}

export interface FaceImage {
  image: CanvasImageSource;
  width: number;
  height: number;
}

export interface RenderOptions {
  to?: string;
  from?: string;
  message?: string;
  face?: FaceImage | null;
  zoom?: number;
  /** Face offset, -1..1 of the slot radius. */
  px?: number;
  py?: number;
  watermark?: boolean;
  sparks?: Spark[];
  /** Envelope progress: null = no envelope, 0 = sealed, 1 = fully open. */
  envelope?: number | null;
  envelopeLabel?: string;
}

export interface Spark { x: number; y: number; t0: number; hue: number }
