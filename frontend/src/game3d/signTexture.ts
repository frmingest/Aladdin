import { SIGNBOARD_TOKENS } from "./gameTokens";
import { boardInk, paintBoard } from "./signBoardArt";

/**
 * Painted signs: names that live ON a thing in the world (a plank over a door, a banner on a wall, a carved
 * stone) instead of floating over it. One painter for all three shapes, so the look stays one family.
 * `chalkFor` is the pure, tested part: it turns the flat page's signed share into the glyph, tone and words
 * chalked on the sign. A loss is a stripe plus a glyph plus the number, never colour alone, and an unknown
 * value is a "?" seal that never carries a number.
 */
export type SignKind = "plank" | "banner" | "stone";
export type ChalkTone = "loss" | "gain" | "flat" | "fog";

export interface Chalk {
  tone: ChalkTone;
  glyph: string;
  /** The number as the flat page prints it. Empty for fog. */
  text: string;
}

export interface SignSpec {
  kind: SignKind;
  /** The name, first; further lines are small print under it. */
  lines: string[];
  chalk?: Chalk;
  /** Unknown value: iron board, dashed edge. */
  fog?: boolean;
  /** Size of the small print, in texture pixels. Default 36; bigger where people read it from across a room. */
  small?: number;
}

/** Sign tokens: colours for the chalk board and the state stripe, one place. */
export const SIGN_TOKENS = {
  board: "#2f3140",
  chalk: "#f4f1e6",
  loss: "#d9583b",
  gain: "#4f9d3a",
  flat: "#8f93ad",
  fog: "#6b6e8a",
} as const;

/** Text/background pairs the tokens promise are readable (4.5:1), checked in the unit test. */
export const SIGN_PAIRS: ReadonlyArray<readonly [string, string, string]> = [
  ["chalk on board", SIGN_TOKENS.chalk, SIGN_TOKENS.board],
];

const MINUS = /^[-−]/;
const PLUS = /^\+/;

/** Glyph, tone and words for a signed share ("-31.5%", "+4.0%", "0.0%"). `null` or empty is unknown: a fog seal. */
export function chalkFor(shock: string | null | undefined): Chalk {
  const t = (shock ?? "").trim();
  if (!t || t === "?" || t === "—") return { tone: "fog", glyph: "?", text: "" };
  if (MINUS.test(t)) return { tone: "loss", glyph: "▼", text: t };
  if (PLUS.test(t)) return { tone: "gain", glyph: "▲", text: t };
  return { tone: "flat", glyph: "■", text: t };
}

/** Canvas size in pixels per shape; the world size is chosen by the caller, so the aspect is fixed here. */
export const SIGN_PX: Readonly<Record<SignKind, { w: number; h: number }>> = {
  plank: { w: 768, h: 192 },
  banner: { w: 640, h: 384 },
  stone: { w: 768, h: 384 },
};

/** Height of a sign of this shape at this world width, for callers that must place it on something. */
export function signHeight(kind: SignKind, width: number): number {
  const px = SIGN_PX[kind];
  return (width * px.h) / px.w;
}

const FACE = `"Marcellus", "Segoe UI", system-ui, sans-serif`;
const NUM = `"Segoe UI", system-ui, sans-serif`;

/** Shrink a font until the text fits `max` pixels wide (never below `min`). */
function fit(g: CanvasRenderingContext2D, text: string, weight: string, size: number, min: number, max: number, face = FACE): number {
  let f = size;
  g.font = `${weight} ${f}px ${face}`;
  while (g.measureText(text).width > max && f > min) {
    f -= 4;
    g.font = `${weight} ${f}px ${face}`;
  }
  return f;
}

/** A cut stone: the tower walls' own grey, a darker edge, dashed when the value is unknown. */
function paintStone(g: CanvasRenderingContext2D, w: number, h: number, unknown: boolean) {
  g.fillStyle = SIGNBOARD_TOKENS.stone;
  g.fillRect(0, 0, w, h);
  g.strokeStyle = SIGNBOARD_TOKENS.stoneEdge;
  g.lineWidth = 12;
  g.setLineDash(unknown ? [28, 16] : []);
  g.strokeRect(6, 6, w - 12, h - 12);
  g.setLineDash([]);
}

/** Paint one sign. Done once per distinct spec (the component memoises it); never per frame. */
export function paintSign(spec: SignSpec): HTMLCanvasElement {
  const { w, h } = SIGN_PX[spec.kind];
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d");
  if (!g) return c;
  const fog = !!spec.fog || spec.chalk?.tone === "fog";
  const stone = spec.kind === "stone";
  if (stone) paintStone(g, w, h, fog);
  else paintBoard(g, w, h, fog ? "unknown" : "known", 12);
  const letters = stone ? { ink: SIGNBOARD_TOKENS.stoneInk, small: SIGNBOARD_TOKENS.stoneInk } : boardInk(fog ? "unknown" : "known");
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillStyle = letters.ink;

  const [title = "", ...small] = spec.lines;
  const chalk = spec.chalk;
  // The chalk board takes the lower part of a banner; a plank has none.
  const boardH = chalk && spec.kind !== "plank" ? Math.round(h * 0.4) : 0;
  const top = h - boardH;
  const print = spec.small ?? 36;
  const pitch = print + 10;
  const titleArea = top - 38 - small.length * pitch;
  fit(g, title, "700", Math.min(96, titleArea * 0.7), 32, w - 64);
  g.fillText(title, w / 2, 14 + titleArea / 2 + 6, w - 64);
  g.fillStyle = letters.small;
  small.forEach((l, i) => {
    fit(g, l, "600", print, 22, w - 64, NUM);
    g.fillText(l, w / 2, 14 + titleArea + pitch / 2 + 3 + i * pitch, w - 64);
  });

  if (chalk && boardH > 0) {
    g.fillStyle = SIGN_TOKENS.board;
    g.fillRect(12, top, w - 24, boardH - 12);
    // A line of light timber, so the slate does not sink into the board above it.
    g.fillStyle = fog ? SIGNBOARD_TOKENS.fogEdge : SIGNBOARD_TOKENS.edge;
    g.fillRect(12, top - 5, w - 24, 5);
    // The state stripe down the left edge of the board, plus the glyph and the number: never colour alone.
    g.fillStyle = SIGN_TOKENS[chalk.tone];
    g.fillRect(12, top, 22, boardH - 12);
    g.fillStyle = SIGN_TOKENS.chalk;
    const mid = top + (boardH - 12) / 2;
    if (chalk.tone === "fog") {
      g.font = `700 ${Math.round(boardH * 0.6)}px ${FACE}`;
      g.fillText("?", w / 2, mid + 4);
    } else {
      const text = `${chalk.glyph} ${chalk.text}`;
      fit(g, text, "700", Math.round(boardH * 0.62), 30, w - 100, NUM);
      g.fillText(text, w / 2 + 12, mid + 4, w - 100);
    }
  }
  return c;
}
