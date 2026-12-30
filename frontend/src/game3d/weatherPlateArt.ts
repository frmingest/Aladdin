/**
 * The Weather Tower's wall plates (2026-11-12, issue #402). Replaces the round clock faces and the little DOM tags.
 *
 * Faiz did not like the clocks or the way the text was shown: every face looked the same, no face said what it was, and
 * the numbers sat in a narrow sticky note you only got by standing next to a dial. Now every series wears a timber
 * board that always shows its name and its number in big type, the last 24 months as a line, and a "low .. high" bar with
 * a dot for where today sits. Pure drawing on a 2D canvas context (no three.js, no React), so the words and the shapes are
 * testable. The numbers all come from the layout (`weatherTowerRoom.ts`), which takes them from `lib/format.ts`.
 *
 * Nothing here says good or bad. State is told by shape and word, never colour alone: no reading = dashed rim and
 * "No reading"; stale = an iron tab that says "stale" and a sand number.
 */
import type { DialPlan } from "./weatherTowerRoomLogic";
import { WEATHER_WORDS } from "./weatherTowerWordsV2";
import { LABEL_TOKENS, SIGNBOARD_TOKENS } from "./gameTokens";
import { boardInk, paintBoard } from "./signBoardArt";

export const PLATE_PX = { w: 400, h: 338 } as const;
export const POST_PX = { w: 240, h: 128 } as const;
export const BANNER_PX = { w: 1024, h: 160 } as const;

const INK_TEXT = SIGNBOARD_TOKENS.ink;
const SOFT = SIGNBOARD_TOKENS.small;
const GOLD = SIGNBOARD_TOKENS.nowEdge;
const OUTLINE = LABEL_TOKENS.outline;
const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';

type Measure = (text: string) => number;

/** Breaks `text` into at most `maxLines` lines no wider than `maxW`, by whole words. Returns null if it cannot fit. */
export function wrapWords(text: string, maxW: number, maxLines: number, measure: Measure): string[] | null {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const next = line ? `${line} ${w}` : w;
    if (measure(next) <= maxW) {
      line = next;
    } else if (!line) {
      return null;
    } else {
      lines.push(line);
      line = w;
      if (measure(line) > maxW) return null;
    }
  }
  if (line) lines.push(line);
  return lines.length <= maxLines ? lines : null;
}

/** The plate's words, split out of a dial's readout so the drawing and the tests agree on them. */
export interface PlateText {
  name: string;
  value: string;
  changes: string;
  stale: boolean;
  empty: boolean;
}

export function plateText(d: Pick<DialPlan, "readout" | "state">): PlateText {
  const [name = "", rawValue = "", changes = ""] = d.readout;
  const suffix = ` (${WEATHER_WORDS.stale})`;
  const value = rawValue.endsWith(suffix) ? rawValue.slice(0, -suffix.length) : rawValue;
  return { name, value, changes: d.state === "empty" ? "" : changes.replace(/\s{2,}/g, "   "), stale: d.state === "stale", empty: d.state === "empty" };
}

/** The empty board: solid edge, dashed when there is nothing to read, gold and twice as thick on the one you stand beside. */
export function board(ctx: CanvasRenderingContext2D, w: number, h: number, empty: boolean, lit: boolean) {
  paintBoard(ctx, w, h, empty ? (lit ? "unknown-facing" : "unknown") : lit ? "facing" : "known", 9, 16);
}

/** Largest font (px, bold) from `sizes` at which `text` fits in `maxLines` lines of `maxW`; falls back to the smallest, clipped by a trailing cut. */
export function fitText(ctx: CanvasRenderingContext2D, text: string, maxW: number, maxLines: number, sizes: readonly number[]): { size: number; lines: string[] } {
  for (const size of sizes) {
    ctx.font = `700 ${size}px ${FONT}`;
    const lines = wrapWords(text, maxW, maxLines, (t) => ctx.measureText(t).width);
    if (lines) return { size, lines };
  }
  const size = sizes[sizes.length - 1];
  ctx.font = `700 ${size}px ${FONT}`;
  return { size, lines: [text] };
}

export function drawPlate(ctx: CanvasRenderingContext2D, d: DialPlan, lit: boolean): void {
  const { w, h } = PLATE_PX;
  const t = plateText(d);
  ctx.clearRect(0, 0, w, h);
  board(ctx, w, h, t.empty, lit);
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";

  // Name: up to two lines, never cut.
  const name = fitText(ctx, t.name, w - 64, 2, [30, 27, 24, 21]);
  const letters = boardInk(t.empty ? "unknown" : "known");
  ctx.fillStyle = letters.ink;
  ctx.font = `700 ${name.size}px ${FONT}`;
  const nameTop = 52;
  name.lines.forEach((line, i) => ctx.fillText(line, w / 2, nameTop + i * (name.size + 4)));

  // The number, big. No reading says so in words.
  ctx.fillStyle = t.stale ? letters.small : letters.ink;
  const value = fitText(ctx, t.value, w - 70, 1, t.empty ? [34, 28] : [68, 58, 48, 40]);
  ctx.font = `700 ${value.size}px ${FONT}`;
  ctx.fillText(value.lines[0], w / 2, 150);

  if (t.changes) {
    ctx.fillStyle = SOFT;
    ctx.font = `600 26px ${FONT}`;
    ctx.fillText(t.changes, w / 2, 186, w - 44);
  }

  const frac = d.fraction;
  if (d.trace.length >= 2 && !t.empty) {
    // The last 24 months as a line, left to right, with today as its last point.
    const x0 = 40;
    const x1 = w - 40;
    const y0 = 204;
    const y1 = 246;
    ctx.strokeStyle = INK_TEXT;
    ctx.lineWidth = 3.5;
    ctx.lineJoin = "round";
    ctx.beginPath();
    d.trace.forEach(([tx, ty], i) => {
      const px = x0 + ((tx + 0.75) / 1.5) * (x1 - x0);
      const py = y1 - (ty / 0.5) * (y1 - y0);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();
  }

  if (frac !== null && !t.empty) {
    // The range bar: low on the left, high on the right, a dot where today sits.
    const bx0 = 40;
    const bx1 = w - 40;
    const by = 270;
    ctx.fillStyle = SIGNBOARD_TOKENS.edge;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(bx0, by - 5, bx1 - bx0, 10, 5);
    ctx.fill();
    ctx.stroke();
    const cx = bx0 + Math.min(1, Math.max(0, frac)) * (bx1 - bx0);
    ctx.fillStyle = OUTLINE;
    ctx.beginPath();
    ctx.arc(cx, by, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = GOLD;
    ctx.beginPath();
    ctx.arc(cx, by, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = SOFT;
    ctx.font = `600 19px ${FONT}`;
    ctx.textAlign = "left";
    ctx.fillText(WEATHER_WORDS.low, bx0, 312);
    ctx.textAlign = "right";
    ctx.fillText(WEATHER_WORDS.high, bx1, 312);
    ctx.textAlign = "center";
  }

  if (t.stale) {
    // An iron tab hung over the top edge: shape and word, not colour.
    ctx.fillStyle = SIGNBOARD_TOKENS.fogEdge;
    ctx.beginPath();
    ctx.roundRect(w - 118, 0, 104, 34, [0, 0, 10, 10]);
    ctx.fill();
    ctx.fillStyle = SIGNBOARD_TOKENS.fogGround;
    ctx.beginPath();
    ctx.roundRect(w - 115, 0, 98, 30, [0, 0, 8, 8]);
    ctx.fill();
    ctx.fillStyle = SIGNBOARD_TOKENS.fogInk;
    ctx.font = `700 20px ${FONT}`;
    ctx.fillText(WEATHER_WORDS.stale, w - 66, 23);
  }
}

/** A small plate for one post of the curve rail: the maturity and the yield. */
export function drawPost(ctx: CanvasRenderingContext2D, tenor: string, text: string, stale: boolean): void {
  const { w, h } = POST_PX;
  ctx.clearRect(0, 0, w, h);
  board(ctx, w, h, false, false);
  ctx.textAlign = "center";
  ctx.fillStyle = SOFT;
  ctx.font = `700 30px ${FONT}`;
  ctx.fillText(tenor, w / 2, 52);
  ctx.fillStyle = stale ? SOFT : INK_TEXT;
  const v = fitText(ctx, text, w - 40, 1, [44, 38, 32]);
  ctx.font = `700 ${v.size}px ${FONT}`;
  ctx.fillText(v.lines[0], w / 2, 100);
  if (stale) {
    ctx.fillStyle = SOFT;
    ctx.font = `700 18px ${FONT}`;
    ctx.fillText(WEATHER_WORDS.stale, w / 2, 121);
  }
}

/** The largest size from `sizes` at which `text` fits on one line of `maxW`, or null when even the smallest is too wide. */
function fitSingleLine(ctx: CanvasRenderingContext2D, text: string, maxW: number, sizes: readonly number[]): { size: number } | null {
  for (const size of sizes) {
    ctx.font = `700 ${size}px ${FONT}`;
    if (ctx.measureText(text).width <= maxW) return { size };
  }
  return null;
}

/** Two lines of `text` split at the word break that makes the longer line shortest (no one-word widow), at the largest size from `sizes` where both fit `maxW`; null when none fits. */
export function fitTwoLines(ctx: CanvasRenderingContext2D, text: string, maxW: number, sizes: readonly number[]): { size: number; lines: string[] } | null {
  const words = text.split(/\s+/).filter(Boolean);
  for (const size of sizes) {
    ctx.font = `700 ${size}px ${FONT}`;
    let best: { lines: string[]; longest: number } | null = null;
    for (let i = 1; i < words.length; i++) {
      const lines = [words.slice(0, i).join(" "), words.slice(i).join(" ")];
      const longest = Math.max(...lines.map((l) => ctx.measureText(l).width));
      if (longest <= maxW && (!best || longest < best.longest)) best = { lines, longest };
    }
    if (best) return { size, lines: best.lines };
  }
  return null;
}

/** A wide banner with one big line and, optionally, one smaller line under it. */
export function drawBanner(ctx: CanvasRenderingContext2D, big: string, small: string | null): void {
  const { w, h } = BANNER_PX;
  ctx.clearRect(0, 0, w, h);
  board(ctx, w, h, false, false);
  ctx.textAlign = "center";
  ctx.fillStyle = INK_TEXT;
  if (!small) {
    // A key sentence is never cut (#440): one line while it fits, else two lines at a smaller size.
    const one = fitSingleLine(ctx, big, w - 80, [84, 70, 58]);
    if (one) {
      ctx.font = `700 ${one.size}px ${FONT}`;
      ctx.fillText(big, w / 2, 104);
      return;
    }
    const two = fitTwoLines(ctx, big, w - 80, [50, 44, 38, 32]) ?? fitText(ctx, big, w - 80, 2, [32]);
    ctx.font = `700 ${two.size}px ${FONT}`;
    const lineH = two.size + 6;
    const top = (h - (two.size + lineH * (two.lines.length - 1))) / 2;
    two.lines.forEach((line, i) => ctx.fillText(line, w / 2, top + two.size * 0.85 + i * lineH));
    return;
  }
  const b = fitText(ctx, big, w - 80, 1, [64, 54, 46]);
  ctx.font = `700 ${b.size}px ${FONT}`;
  ctx.fillText(b.lines[0], w / 2, 78);
  ctx.fillStyle = SOFT;
  const sm = fitText(ctx, small, w - 80, 1, [36, 30, 26]);
  ctx.font = `600 ${sm.size}px ${FONT}`;
  ctx.fillText(sm.lines[0], w / 2, 126);
}
