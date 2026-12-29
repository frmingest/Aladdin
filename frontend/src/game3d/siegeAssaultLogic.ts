/**
 * The assault on the Siege Field (issue #581, 2026-12-28). Pure data and maths, no three.js and no React.
 *
 * Faiz's ask: at the largest market fall the skeletons run to the holdings it hurts and attack them while the towers turn
 * to rubble. This file works out who runs where and when each tower gives way; `SiegeField.tsx` only draws it.
 *
 * What stays true:
 * - The picture after the blow is the backend's answer: each tower ends at its own `breachTier`, not at rubble for all.
 * - Only towers the fall really hurts (tier 1 and up) are attacked. An unhurt tower and a tower in fog are left alone.
 * - The camp is still eight skeletons. They charge at the largest fall only, and walk home when it is wound back.
 * - Nothing is random: the same answer always plays the same assault.
 */
import { ENGINES, FIELD_WALL_Z, SECTION_HEIGHT, SECTION_THICKNESS } from "./siegeFieldLogic";
import type { Attacker, Section } from "./siegeFieldLogic";
import type { Pt } from "./siegePlot";

export type SkeletonClip = "Idle" | "Running_A" | "1H_Melee_Attack_Slice_Horizontal" | "Cheer";
export const ATTACK_CLIP = "1H_Melee_Attack_Slice_Horizontal" as const;

/** World units a second. */
export const CHARGE_SPEED = 7;
/** One swing, and how far into it the blade lands (seconds; the clip is 1.07 long). */
export const SWING_SECONDS = 1.07;
export const HIT_AT = 0.5;
/** The tower gives way on this swing. */
export const HITS_TO_FALL = 2;
/** Swings at each tower: one more than it takes, so the last lands in the rubble. */
export const SWINGS = 3;
export const CHEER_SECONDS = 3.34;
/** How long a struck tower takes to come down. */
export const COLLAPSE_SECONDS = 0.55;

/** The answer is for the largest fall the backend allows. */
export function isLargestFall(drop: number, dropMax: number): boolean {
  return Number.isFinite(drop) && Number.isFinite(dropMax) && drop >= dropMax - 1e-6;
}

export interface Segment {
  from: number;
  to: number;
  a: Pt;
  b: Pt;
  clip: SkeletonClip;
  /** Facing, radians; 0 looks south. */
  yaw: number;
}

export interface Pose extends Pt {
  yaw: number;
  clip: SkeletonClip;
}

const NORTH = Math.PI;
/** In front of a tower and its rubble. */
export const STAND_Z = FIELD_WALL_Z + SECTION_THICKNESS / 2 + 2;

/** The gaps between and beside the engines, and where they start and end: nobody runs through a catapult. */
const LANES = [-17, -6, 6, 17] as const;
const LANE_SOUTH = Math.max(...ENGINES.map((e) => e.z + e.solid)) + 0.9;
const LANE_NORTH = Math.min(...ENGINES.map((e) => e.z - e.solid)) - 0.9;

const dist = (a: Pt, b: Pt): number => Math.hypot(b.x - a.x, b.z - a.z);
const pathLength = (p: readonly Pt[]): number => p.slice(1).reduce((n, q, i) => n + dist(p[i], q), 0);

/** The way from one spot to another. Across the engines' row it goes by the lane that makes it shortest. */
export function routeBetween(a: Pt, b: Pt): Pt[] {
  if (Math.min(a.z, b.z) >= LANE_SOUTH || Math.max(a.z, b.z) <= LANE_NORTH) return [a, b];
  const ways = LANES.map((x) => {
    const gate = [{ x, z: LANE_SOUTH }, { x, z: LANE_NORTH }];
    if (a.z < b.z) gate.reverse();
    // Already between the engines (wound back mid-charge): only the ends still ahead.
    const ahead = gate.filter((g) => (a.z < b.z ? g.z > a.z : g.z < a.z));
    return [a, ...ahead, b];
  });
  return ways.reduce((best, w) => (pathLength(w) < pathLength(best) ? w : best));
}

function run(points: readonly Pt[], start: number): Segment[] {
  const out: Segment[] = [];
  let t = start;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1];
    const b = points[i];
    const d = dist(a, b);
    if (d < 1e-6) continue;
    out.push({ from: t, to: t + d / CHARGE_SPEED, a, b, clip: "Running_A", yaw: Math.atan2(b.x - a.x, b.z - a.z) });
    t += d / CHARGE_SPEED;
  }
  return out;
}

const endOf = (s: readonly Segment[], fallback: number): number => (s.length ? s[s.length - 1].to : fallback);

export interface Assault {
  /** Per skeleton, in the order they were passed. */
  marches: Segment[][];
  /** When each attacked tower gives way, by tower id. Towers not in here are not attacked. */
  fallsAt: Readonly<Record<string, number>>;
  /** When the last skeleton is done. */
  ends: number;
}

/** The towers the fall hurts, west to east. */
export const attacked = (sections: readonly Section[]): Section[] => sections.filter((s) => s.tier > 0).sort((a, b) => a.x - b.x);

/**
 * Which towers each skeleton takes, by west-to-east rank of both, so paths cross little. Fewer towers than skeletons: they
 * share. More: each takes a run of neighbours, one after the other. Every attacked tower gets at least one skeleton.
 */
export function targetsFor(rank: number, attackers: number, towers: number): number[] {
  if (towers === 0) return [];
  if (towers <= attackers) return [Math.floor((rank * towers) / attackers)];
  const from = Math.floor((rank * towers) / attackers);
  const to = Math.floor(((rank + 1) * towers) / attackers);
  return Array.from({ length: to - from }, (_, i) => from + i);
}

/** Works the whole assault out at once, from where each skeleton stands now. Null when the fall hurts no tower we can see. */
export function planAssault(attackers: readonly Attacker[], sections: readonly Section[], at: readonly Pt[] = attackers): Assault | null {
  const towers = attacked(sections);
  if (towers.length === 0) return null;
  const order = attackers.map((_, i) => i).sort((i, j) => attackers[i].x - attackers[j].x);
  const crowd = new Map<number, number>();
  const marches: Segment[][] = attackers.map(() => []);
  const fallsAt: Record<string, number> = {};
  order.forEach((who, rank) => {
    const mine = targetsFor(rank, attackers.length, towers.length);
    let here: Pt = { x: at[who].x, z: at[who].z };
    let t = attackers[who].phase * 0.25; // not all on the same foot
    const march = marches[who];
    if (t > 0) march.push({ from: 0, to: t, a: here, b: here, clip: "Idle", yaw: NORTH });
    for (const k of mine) {
      const place = crowd.get(k) ?? 0;
      crowd.set(k, place + 1);
      // Three abreast, then a second rank behind.
      const sharing = Math.min(3, Math.ceil(attackers.length / Math.min(towers.length, attackers.length)));
      const spot: Pt = { x: towers[k].x + ((place % 3) - (sharing - 1) / 2) * 1.05, z: STAND_Z + Math.floor(place / 3) * 1.3 };
      march.push(...run(routeBetween(here, spot), t));
      t = endOf(march, t);
      const falls = t + (HITS_TO_FALL - 1) * SWING_SECONDS + HIT_AT;
      fallsAt[towers[k].id] = Math.min(fallsAt[towers[k].id] ?? Infinity, falls);
      march.push({ from: t, to: t + SWINGS * SWING_SECONDS, a: spot, b: spot, clip: ATTACK_CLIP, yaw: NORTH });
      t += SWINGS * SWING_SECONDS;
      here = spot;
    }
    march.push({ from: t, to: t + CHEER_SECONDS, a: here, b: here, clip: "Cheer", yaw: NORTH });
  });
  return { marches, fallsAt, ends: Math.max(...marches.map((m) => endOf(m, 0))) };
}

/** Everyone back to their own place in the ranks. */
export function planRetreat(attackers: readonly Attacker[], at: readonly Pt[]): Assault {
  const marches = attackers.map((a, i) => run(routeBetween(at[i], { x: a.x, z: a.z }), 0));
  return { marches, fallsAt: {}, ends: Math.max(0, ...marches.map((m) => endOf(m, 0))) };
}

/** Where a skeleton is and what it does, `t` seconds in. Past the end it stands where it stopped. */
export function poseAt(march: readonly Segment[], t: number, home: Attacker): Pose {
  if (march.length === 0) return { x: home.x, z: home.z, yaw: home.yaw, clip: "Idle" };
  for (const s of march) {
    if (t >= s.to) continue;
    const k = Math.min(1, Math.max(0, (t - s.from) / (s.to - s.from)));
    return { x: s.a.x + (s.b.x - s.a.x) * k, z: s.a.z + (s.b.z - s.a.z) * k, yaw: s.yaw, clip: s.clip };
  }
  const last = march[march.length - 1];
  return { x: last.b.x, z: last.b.z, yaw: NORTH, clip: "Idle" };
}

/** How many towers have given way by `t`: cheap to compare each frame, so React only hears about a change. */
export const fallenBy = (fallsAt: Readonly<Record<string, number>>, t: number): string[] => Object.keys(fallsAt).filter((id) => fallsAt[id] <= t);

/**
 * What the line shows while the assault runs: a tower not yet struck still stands as it did at the last fall (whole, if it
 * was not there), number and all; a struck one shows the answer. Places are always the new answer's.
 */
export function shownSections(now: readonly Section[], before: readonly Section[], assault: Assault | null, fallen: readonly string[]): Section[] {
  if (!assault) return [...now];
  return now.map((s) => {
    if (!(s.id in assault.fallsAt) || fallen.includes(s.id)) return s;
    const old = before.find((b) => b.id === s.id);
    return old ? { ...old, x: s.x, z: s.z } : { ...s, tier: 0, height: SECTION_HEIGHT, rubble: 0, solid: true };
  });
}
