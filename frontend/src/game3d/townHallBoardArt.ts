/**
 * The Town Hall's board faces (2026-12-02, issue #573). Faiz: the boards looked like empty windows and showed nothing until
 * you walked up. Now each board is a parchment plate in the Weather Tower's style that always shows, from the door, its
 * title, the plain name of the page behind it, and its number in big type. Roll Call and Storm and Cushion also draw
 * their count as pins.
 *
 * Pure drawing on a 2D canvas context (no three.js, no React). Every word and number is handed in already printed by the
 * flat page's own function (`boardHeadlines.ts` -> `lib/headlines.ts`); nothing is worked out here. Unknown is told by
 * shape and word: a greyer plate, a dashed rim and "Not read yet", never a placeholder number. No colour says good or bad.
 */
import type { BoardFact, BoardPins } from "./boardHeadlines";
import { LABEL_TOKENS } from "./gameTokens";
import { TOWN_HALL_WORDS } from "./townHallWordsV1";
import { fitText, paper } from "./weatherPlateArt";

const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const INK = LABEL_TOKENS.ink;
const SOFT = "#5a4a30";
const RIM = LABEL_TOKENS.rim;
const OUTLINE = LABEL_TOKENS.outline;
const PIN = LABEL_TOKENS.nowPlate;

/** Canvas height of every board face; the width follows the face's own shape so nothing is stretched. */
export const BOARD_PX_H = 600;

export function boardPx(face: { w: number; h: number }): { w: number; h: number } {
  return { w: Math.round((BOARD_PX_H * face.w) / face.h), h: BOARD_PX_H };
}

export interface BoardFace {
  title: string;
  kind: string;
  facts: readonly BoardFact[] | null;
  pins: BoardPins | null;
}

/** Most pins a board draws; past that a "+N" says how many more. The number above always gives the full count. */
export const MAX_PINS = 24;
const PINS_PER_ROW = 12;

export interface PinPlan {
  /** One entry per drawn pin, filled ones first. */
  pins: ("filled" | "hollow")[];
  /** How many were left out, or 0. */
  more: number;
}

export function pinPlan(p: BoardPins): PinPlan {
  const all: ("filled" | "hollow")[] = [
    ...Array.from({ length: Math.max(0, p.filled) }, () => "filled" as const),
    ...Array.from({ length: Math.max(0, p.hollow) }, () => "hollow" as const),
  ];
  return { pins: all.slice(0, MAX_PINS), more: Math.max(0, all.length - MAX_PINS) };
}

function drawPins(ctx: CanvasRenderingContext2D, w: number, top: number, plan: PinPlan) {
  const r = 18;
  const gap = 54;
  plan.pins.forEach((kind, i) => {
    const row = Math.floor(i / PINS_PER_ROW);
    const inRow = Math.min(PINS_PER_ROW, plan.pins.length - row * PINS_PER_ROW);
    const x = w / 2 - ((inRow - 1) * gap) / 2 + (i % PINS_PER_ROW) * gap;
    const y = top + row * gap;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    if (kind === "filled") {
      ctx.fillStyle = OUTLINE;
      ctx.fill();
      ctx.fillStyle = PIN;
      ctx.beginPath();
      ctx.arc(x, y, r - 5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Not counted yet: an open ring with a dashed line, so it reads by shape, not by colour.
      ctx.save();
      ctx.setLineDash([6, 5]);
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.restore();
    }
  });
  if (plan.more > 0) {
    const rows = Math.ceil(plan.pins.length / PINS_PER_ROW);
    ctx.fillStyle = SOFT;
    ctx.font = `700 30px ${FONT}`;
    ctx.textAlign = "right";
    ctx.fillText(TOWN_HALL_WORDS.morePins(plan.more), w - 40, top + (rows - 1) * gap + 10);
    ctx.textAlign = "center";
  }
}

export function drawBoard(ctx: CanvasRenderingContext2D, px: { w: number; h: number }, face: BoardFace, lit: boolean): void {
  const { w, h } = px;
  const empty = face.facts === null;
  ctx.clearRect(0, 0, w, h);
  paper(ctx, w, h, empty, lit);
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";

  // The playful title, big, and the plain page name under it.
  ctx.fillStyle = INK;
  const title = fitText(ctx, face.title, w - 90, 1, [76, 68, 60, 52, 46]);
  ctx.font = `700 ${title.size}px ${FONT}`;
  ctx.fillText(title.lines[0], w / 2, 100);
  ctx.fillStyle = SOFT;
  const kind = fitText(ctx, face.kind, w - 90, 1, [40, 36, 32, 28]);
  ctx.font = `600 ${kind.size}px ${FONT}`;
  ctx.fillText(kind.lines[0], w / 2, 152);
  ctx.strokeStyle = RIM;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(70, 180);
  ctx.lineTo(w - 70, 180);
  ctx.stroke();

  if (!face.facts) {
    ctx.fillStyle = SOFT;
    ctx.font = `700 52px ${FONT}`;
    ctx.fillText(TOWN_HALL_WORDS.notReadYet, w / 2, 370);
    return;
  }

  const plan = face.pins ? pinPlan(face.pins) : null;
  const hasPins = plan !== null && plan.pins.length > 0;
  const bottom = hasPins ? 430 : 540;

  if (face.facts.length === 1) {
    const f = face.facts[0];
    const mid = (180 + bottom) / 2;
    if (f.label) {
      ctx.fillStyle = SOFT;
      ctx.font = `600 38px ${FONT}`;
      ctx.fillText(f.label, w / 2, mid - 42);
    }
    ctx.fillStyle = INK;
    // One line while it fits at a readable size; a long sentence ("6 ranked, 1 not ranked yet") gets two smaller lines.
    let v = fitText(ctx, f.value, w - 90, 1, [150, 132, 116, 100, 88, 76, 64]);
    ctx.font = `700 ${v.size}px ${FONT}`;
    if (!f.label && ctx.measureText(v.lines[0]).width > w - 90) v = fitText(ctx, f.value, w - 90, 2, [76, 64, 54, 46]);
    ctx.font = `700 ${v.size}px ${FONT}`;
    const lineH = v.size + 6;
    const first = f.label ? mid + v.size * 0.6 : mid + v.size * 0.35 - ((v.lines.length - 1) * lineH) / 2;
    v.lines.forEach((line, i) => ctx.fillText(line, w / 2, first + i * lineH));
  } else {
    // Two facts (Reasons and Shiny Metal): name and number in two rows.
    const rowH = (bottom - 180) / face.facts.length;
    face.facts.forEach((f, i) => {
      const top = 180 + i * rowH;
      ctx.fillStyle = SOFT;
      ctx.font = `600 32px ${FONT}`;
      if (f.label) ctx.fillText(f.label, w / 2, top + 52);
      ctx.fillStyle = INK;
      const v = fitText(ctx, f.value, w - 90, 1, [88, 76, 66, 56, 48, 40]);
      ctx.font = `700 ${v.size}px ${FONT}`;
      ctx.fillText(v.lines[0], w / 2, top + 52 + v.size + 8);
    });
  }

  if (hasPins && plan) drawPins(ctx, w, bottom + 34, plan);
}
