import type { DailyValue, MacroIndicator } from "./types";

/** Pure drawing sums for the town hall pages of the 3D world (2026-12-29, #606). They place pictures; every figure in words is the server's own. */

/** Coins for a share of 0 to 100: one per 5%, at least one when there is anything, none when the value is not known. */
export function coinsForShare(pct: number): number {
  return pct > 0 ? Math.min(20, Math.max(1, Math.round(pct / 5))) : 0;
}

/** How many ounces one drawn coin stands for, the same for both metals so the piles compare: 1, 10, 100... and never over 60 coins a pile. */
export function ouncesPerCoin(ounces: readonly number[]): number {
  let per = 1;
  while (Math.max(0, ...ounces) / per > 60) per *= 10;
  return per;
}
export const coinsForOunces = (oz: number, per: number): number => (oz > 0 ? Math.max(1, Math.round(oz / per)) : 0);

export const HILL = { w: 700, h: 190, pad: 26 } as const;
export interface Hill {
  /** Your return, as an SVG path, and the same line closed down to the start line. */
  you: string;
  area: string;
  /** The index over the same days, or null when it was never read. Days without a reading break the line. */
  other: string | null;
  /** The height of "where you started". */
  zero: number;
  youEnd: { x: number; y: number };
  otherEnd: { x: number; y: number } | null;
  /** The day the index joins, when that is later than your first day. */
  otherFrom: string | null;
}

/** The return series as a hill. Null when there are fewer than two days with a return. */
export function hill(series: readonly DailyValue[], withOther: boolean): Hill | null {
  const days = series.filter((d) => d.portfolio_return_pct !== null);
  if (days.length < 2) return null;
  const you = days.map((d) => Number(d.portfolio_return_pct));
  const other = days.map((d) => (withOther && d.benchmark_return_pct !== null ? Number(d.benchmark_return_pct) : null));
  const all = [0, ...you, ...other.filter((v): v is number => v !== null)];
  const min = Math.min(...all);
  // At least ten points tall, so half a percent never looks like a mountain.
  const span = Math.max(Math.max(...all) - min, 10);
  const x = (i: number) => +(HILL.pad + (i / (days.length - 1)) * (HILL.w - 2 * HILL.pad)).toFixed(1);
  const y = (v: number) => +(HILL.h - HILL.pad - ((v - min) / span) * (HILL.h - 2.4 * HILL.pad)).toFixed(1);
  const path = (vs: readonly (number | null)[]) => vs.map((v, i) => (v === null ? "" : `${i === 0 || vs[i - 1] === null ? "M" : "L"}${x(i)} ${y(v)}`)).join("");
  const last = other.reduce<number>((at, v, i) => (v === null ? at : i), -1);
  const line = path(you);
  const end = you.length - 1;
  return {
    you: line,
    area: `${line}L${x(end)} ${y(0)}L${x(0)} ${y(0)}z`,
    other: last < 0 ? null : path(other),
    zero: y(0),
    youEnd: { x: x(end), y: y(you[end]) },
    otherEnd: last < 0 ? null : { x: x(last), y: y(other[last]!) },
    otherFrom: last < 0 || other[0] !== null ? null : days[other.findIndex((v) => v !== null)].on,
  };
}

/** Where the cart stands on the road, 0 to 100, for a distance to your price. The road runs from 30% under it to 50% above; the figure beside it is exact. */
export const ROAD = { min: -30, max: 50 } as const;
export const roadAt = (distance: number): number => ((Math.min(ROAD.max, Math.max(ROAD.min, distance)) - ROAD.min) / (ROAD.max - ROAD.min)) * 100;

export type Drift = "up" | "down" | "level" | "unknown";
/** Which way a reading moved in twelve months. No reading either end is not known, never "level". */
export function drift(i: Pick<MacroIndicator, "value" | "change_12m">): Drift {
  if (i.value === null || i.change_12m === null) return "unknown";
  const n = Number(i.change_12m);
  return !Number.isFinite(n) ? "unknown" : n > 0 ? "up" : n < 0 ? "down" : "level";
}
