/**
 * The Town Hall's board faces (2026-12-02, issue #573). Faiz: the boards looked like empty windows and showed nothing until
 * you walked up. Now each board is a timber board in the Weather Tower's style that always shows, from the door, its
 * title, the plain name of the page behind it, and its number in big type. Roll Call and Storm and Cushion also draw
 * their count as pins.
 *
 * Pure drawing on a 2D canvas context (no three.js, no React). Every word and number is handed in already printed by the
 * flat page's own function (`boardHeadlines.ts` -> `lib/headlines.ts`); nothing is worked out here. Unknown is told by
 * shape and word: an iron board, a dashed edge and "Not read yet", never a placeholder number. No colour says good or bad.
 */
import type { BoardFact, BoardPins } from "./boardHeadlines";
import { LABEL_TOKENS, SIGNBOARD_TOKENS } from "./gameTokens";
import { boardInk } from "./signBoardArt";
import { TOWN_HALL_WORDS } from "./townHallWordsV1";
import { board, fitText } from "./weatherPlateArt";

const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const INK = SIGNBOARD_TOKENS.ink;
const SOFT = SIGNBOARD_TOKENS.small;
const RIM = SIGNBOARD_TOKENS.edge;
const OUTLINE = LABEL_TOKENS.outline;
const PIN = SIGNBOARD_TOKENS.nowEdge;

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
export const MAX_PINS = 20;
const PINS_PER_ROW = 10;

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
  if (all.length <= MAX_PINS) return { pins: all, more: 0 };
  // The last slot holds the "+N", so it never sits on top of a pin.
  return { pins: all.slice(0, MAX_PINS - 1), more: all.length - (MAX_PINS - 1) };
}

/** A number the page marks as stale is painted in the softer ink, as the Weather Tower plates do. */
const isStale = (value: string) => value.endsWith("(stale)");

/** The flat pages print "—" for a number they do not have; on a board that is the same as no number. */
const NO_NUMBER = "—";

function drawPins(ctx: CanvasRenderingContext2D, w: number, top: number, plan: PinPlan) {
  const r = 24;
  const gap = 62;
  const slots = plan.pins.length + (plan.more > 0 ? 1 : 0);
  const at = (i: number) => {
    const row = Math.floor(i / PINS_PER_ROW);
    const inRow = Math.min(PINS_PER_ROW, slots - row * PINS_PER_ROW);
    return { x: w / 2 - ((inRow - 1) * gap) / 2 + (i % PINS_PER_ROW) * gap, y: top + row * gap };
  };
  plan.pins.forEach((kind, i) => {
    const { x, y } = at(i);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    if (kind === "filled") {
      ctx.fillStyle = OUTLINE;
      ctx.fill();
      ctx.fillStyle = PIN;
      ctx.beginPath();
      ctx.arc(x, y, r - 7, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Not counted yet: an open ring with a dashed line, so it reads by shape, not by colour.
      ctx.save();
      ctx.setLineDash([9, 6]);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 5;
      ctx.stroke();
      ctx.restore();
    }
  });
  if (plan.more > 0) {
    const { x, y } = at(plan.pins.length);
    ctx.fillStyle = SOFT;
    ctx.font = `700 30px ${FONT}`;
    ctx.fillText(TOWN_HALL_WORDS.morePins(plan.more), x, y + 10);
  }
}

export function drawBoard(ctx: CanvasRenderingContext2D, px: { w: number; h: number }, face: BoardFace, lit: boolean): void {
  const { w, h } = px;
  // A fact the page itself shows as "—" is no number here either.
  const facts = face.facts?.filter((f) => f.value !== NO_NUMBER) ?? [];
  const empty = facts.length === 0;
  ctx.clearRect(0, 0, w, h);
  board(ctx, w, h, empty, lit);
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";

  // The playful title, big, and the plain page name under it.
  const letters = boardInk(empty ? "unknown" : "known");
  ctx.fillStyle = letters.ink;
  const title = fitText(ctx, face.title, w - 90, 1, [76, 68, 60, 52, 46]);
  ctx.font = `700 ${title.size}px ${FONT}`;
  ctx.fillText(title.lines[0], w / 2, 100);
  ctx.fillStyle = letters.small;
  const kind = fitText(ctx, face.kind, w - 90, 1, [52, 48, 44, 40]);
  ctx.font = `600 ${kind.size}px ${FONT}`;
  ctx.fillText(kind.lines[0], w / 2, 158);
  ctx.strokeStyle = empty ? SIGNBOARD_TOKENS.fogEdge : RIM;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(70, 184);
  ctx.lineTo(w - 70, 184);
  ctx.stroke();

  if (empty) {
    ctx.fillStyle = letters.small;
    ctx.font = `700 52px ${FONT}`;
    ctx.fillText(TOWN_HALL_WORDS.notReadYet, w / 2, 370);
    return;
  }

  const plan = face.pins ? pinPlan(face.pins) : null;
  const hasPins = plan !== null && plan.pins.length > 0;
  const bottom = hasPins ? 430 : 540;

  if (facts.length === 1) {
    const f = facts[0];
    const mid = (180 + bottom) / 2;
    if (f.label) {
      ctx.fillStyle = SOFT;
      ctx.font = `600 38px ${FONT}`;
      ctx.fillText(f.label, w / 2, mid - 42);
    }
    ctx.fillStyle = isStale(f.value) ? SOFT : INK;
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
    const rowH = (bottom - 180) / facts.length;
    facts.forEach((f, i) => {
      const top = 180 + i * rowH;
      ctx.fillStyle = SOFT;
      ctx.font = `600 32px ${FONT}`;
      if (f.label) ctx.fillText(f.label, w / 2, top + 52);
      ctx.fillStyle = isStale(f.value) ? SOFT : INK;
      const v = fitText(ctx, f.value, w - 90, 1, [88, 76, 66, 56, 48, 40]);
      ctx.font = `700 ${v.size}px ${FONT}`;
      ctx.fillText(v.lines[0], w / 2, top + 52 + v.size + 8);
    });
  }

  if (hasPins && plan) drawPins(ctx, w, bottom + 34, plan);
}
