/**
 * The paving of the courtyard (#597): one road from the gate to the keep, a round plaza at the fountain, and two side paths
 * that mirror each other, east to the market square and west to the Hourglass. Pure data and maths, no three.js.
 *
 * It is ground, not a fact: nothing here depends on a holding or on any number, and you walk over it like the cobbles.
 * Its job is order: what you walk round stands beside the paving (`pavingPlan.test.ts` checks that). Two things stand on it on
 * purpose, in line with the keep door: the fountain and the realm post. The Hourglass is the middle of its own square.
 */
import { HOURGLASS } from "./hourglassPlan";
import { COBBLE_RADIUS } from "./layout";
import { MARKET_CENTER } from "./marketPieces";
import { PROPS } from "./props";

/** As wide as the gate road outside less a kerb each side, so the two read as one road. */
export const ROAD_HALF = 2.6;
export const PATH_HALF = 1.5;
/** Kerb showing round every paved shape. */
export const KERB = 0.4;
/** Length of one course of slabs; courses alternate between two close tones. */
export const COURSE = 2;

export interface PavedRect {
  id: string;
  x: number;
  z: number;
  hx: number;
  hz: number;
  /** Which way the slabs run on. */
  along: "x" | "z";
}

export interface PavedRound {
  id: string;
  x: number;
  z: number;
  r: number;
}

const fountain = PROPS.find((p) => p.id === "fountain") ?? { x: 0, z: 0 };
/** The side paths leave the road here. */
export const CROSSING_Z = MARKET_CENTER.z;
/** The road stops at the foot of the keep's steps. */
const ROAD_NORTH = -28;
const ROAD_SOUTH = COBBLE_RADIUS - 0.5;

/** A side path from the road's edge to a square's middle; the square is drawn over its end. */
function sidePath(id: string, toX: number): PavedRect {
  const from = Math.sign(toX) * ROAD_HALF;
  return { id, x: (from + toX) / 2, z: CROSSING_Z, hx: Math.abs(toX - from) / 2, hz: PATH_HALF, along: "x" };
}

export const PAVED_ROUNDS: readonly PavedRound[] = [
  { id: "plaza", x: fountain.x, z: fountain.z, r: 6.5 },
  { id: "market-square", x: MARKET_CENTER.x - 2.6, z: MARKET_CENTER.z, r: 3.6 },
  { id: "hourglass-square", x: HOURGLASS.x, z: HOURGLASS.z, r: 3.6 },
];

export const PAVED_RECTS: readonly PavedRect[] = [
  { id: "road", x: 0, z: (ROAD_NORTH + ROAD_SOUTH) / 2, hx: ROAD_HALF, hz: (ROAD_SOUTH - ROAD_NORTH) / 2, along: "z" },
  sidePath("path-market", PAVED_ROUNDS[1].x),
  sidePath("path-hourglass", PAVED_ROUNDS[2].x),
];

/** The slabs of one straight stretch: whole courses, the last one cut to fit, tone alternating. */
export function courses(r: PavedRect): { x: number; z: number; hx: number; hz: number; tone: 0 | 1 }[] {
  const half = r.along === "z" ? r.hz : r.hx;
  const n = Math.max(1, Math.round((half * 2) / COURSE));
  const step = half / n;
  return Array.from({ length: n }, (_, i) => {
    const at = -half + step * (2 * i + 1);
    const tone = (i % 2) as 0 | 1;
    return r.along === "z" ? { x: r.x, z: r.z + at, hx: r.hx, hz: step, tone } : { x: r.x + at, z: r.z, hx: step, hz: r.hz, tone };
  });
}

/** How far a point is outside the paving (negative: on it). Kerbs are not counted. */
export function clearOfPaving(p: { x: number; z: number }): number {
  const rect = PAVED_RECTS.map((r) => {
    const dx = Math.abs(p.x - r.x) - r.hx;
    const dz = Math.abs(p.z - r.z) - r.hz;
    return Math.max(dx, dz) <= 0 ? Math.max(dx, dz) : Math.hypot(Math.max(dx, 0), Math.max(dz, 0));
  });
  const round = PAVED_ROUNDS.map((r) => Math.hypot(p.x - r.x, p.z - r.z) - r.r);
  return Math.min(...rect, ...round);
}
