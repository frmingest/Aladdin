/**
 * The Siege Field (asset plan A5, 2026-11-04). Pure data and maths, no three.js and no React.
 *
 * Part of the main map since issue #466: a compact camp on the south-west meadow, with an entrance and no gate of its own (it used to be a place
 * reached through a gate; see `SIEGE_PLOT`): a line of towers, one per
 * holding (towers since issue #581, plain wall pieces before), a camp of siege engines, skeleton attackers and a command tent. It puts art we already own on the map:
 * `siege.glb` (Kenney Castle Kit: wall, pillar, rocks, banners, the five engines), the four KayKit Skeletons and
 * the tent from `camp.glb`.
 *
 * What carries a fact, and what never does:
 * - A tower carries ONE fact: how much of that holding the fall takes. The number is the backend's
 *   (`damageWidth`, via the siege yard); this file only turns it into a shape (which parts still stand, and some rubble).
 * - The engines, attackers, tent and banners are a fixed list. They never grow or multiply with the fall, a holding
 *   or a verdict (the enemy camp stays a fixed size, decision of 2026-10-31). A test pins this. The skeletons stand
 *   still at every fall but the largest; there they charge the towers it hurts (issue #581, `siegeAssaultLogic.ts`).
 * - A holding with no usable beta stands in fog: a pale ghost and a "?", the same for every one, never a made-up height.
 * Breach reads from shape, not colour: height, missing parts, a gap and rubble. No red or green.
 */
import { FALL_DEFAULT } from "./stormDrill";
import type { YardRow, YardFog } from "./siegeYard";
import { SIEGE_PLOT, fieldToWorld } from "./siegePlot";
import type { Pt } from "./siegePlot";

/** The fall the field is drawn at: the drill's own default, the same number the flat page opens with. */
export const FIELD_FALL = FALL_DEFAULT;
/** The field lists up to twelve towers (decision D8); the rest are counted and left to Plain view. */
export const FIELD_MAX_SECTIONS = 12;
/** Fog towers shown as ghosts behind the line; the rest are counted in the plate. */
export const FIELD_MAX_FOG = 6;

// --- Where the field stands on the meadow -----------------------------------------------------------------------
export { SIEGE_PLOT, fieldToWorld } from "./siegePlot";
export type { Pt } from "./siegePlot";
/** Half the width of the plot, and its depth from the north edge to the south edge (local z). Everything the field draws stays inside. */
export const FIELD_HALF_WIDTH = 25;
export const FIELD_NORTH = -17;
export const FIELD_SOUTH = 17;
/** The open south end of the field, level with the plot's edge: where you walk in. Nothing stands here (the gate was removed, issue #470). */
export const FIELD_ENTRANCE = { x: 0, z: 15.5 } as const;

/** The other way: where a point on the meadow is in the field's own frame. */
export function worldToField(p: Pt): Pt {
  const c = Math.cos(SIEGE_PLOT.yaw);
  const s = Math.sin(SIEGE_PLOT.yaw);
  const dx = p.x - SIEGE_PLOT.x;
  const dz = p.z - SIEGE_PLOT.z;
  return { x: dx * c - dz * s, z: dx * s + dz * c };
}

/** The four corners of the plot on the meadow, for what has to keep off it (the grove, the boulders, a tilled patch, the meadow plants). */
export function plotCorners(): Pt[] {
  return [
    { x: -FIELD_HALF_WIDTH, z: FIELD_NORTH },
    { x: FIELD_HALF_WIDTH, z: FIELD_NORTH },
    { x: FIELD_HALF_WIDTH, z: FIELD_SOUTH },
    { x: -FIELD_HALF_WIDTH, z: FIELD_SOUTH },
  ].map(fieldToWorld);
}

/** True when a point on the meadow is on the plot, or within `margin` of it. */
export function onPlot(p: Pt, margin = 0): boolean {
  const l = worldToField(p);
  return Math.abs(l.x) <= FIELD_HALF_WIDTH + margin && l.z >= FIELD_NORTH - margin && l.z <= FIELD_SOUTH + margin;
}

/**
 * The camp wakes (is drawn, and reads the book) once the hero is this close to the middle of the plot, so a cold load makes no request for it
 * and draws none of it. It is hidden again past `FIELD_SLEEP_RANGE` (wider, so standing on the edge does not flicker), which stops its
 * skeletons and takes it out of the draw. Its model files start loading at `FIELD_PRELOAD_RANGE`, so waking is not a stall.
 */
export const FIELD_WAKE_RANGE = 50;
export const FIELD_SLEEP_RANGE = 70;
export const FIELD_PRELOAD_RANGE = 55;

// --- The field itself ----------------------------------------------------------------------------------------
export const FIELD_WALL_Z = -10;
export const FIELD_FOG_Z = -15.5;
/** Each tower's plot along the line. */
export const SECTION_WIDTH = 3.4;
/** How deep a tower is, front to back (the hexagon's flats, scaled by `TOWER_SCALE`). */
export const SECTION_THICKNESS = 2.5;
/** Full height of an unhurt tower: base, crown and roof. */
export const SECTION_HEIGHT = 6.2;
/** Side to side, the Kenney hexagon pieces are a little under one unit wide. */
export const TOWER_SCALE = 3.2;

export const NEAR_ZERO_BAR = 10;
export type BreachTier = 0 | 1 | 2 | 3;

/**
 * The shape for a share lost. `bar` is the backend's own 0 to 100 damage width (0 for a gain), so the tiers are:
 * unhurt (under 10), cracked (under 30), broken down (under 60), breached (60 and over, a gap).
 */
export function breachTier(bar: number): BreachTier {
  if (!Number.isFinite(bar) || bar < NEAR_ZERO_BAR) return 0;
  if (bar < 30) return 1;
  if (bar < 60) return 2;
  return 3;
}

/** How much of the tower's height is left, by tier. Never rises with the tier. Tier 1 is the tower without its roof. */
export const TIER_HEIGHT: Readonly<Record<BreachTier, number>> = { 0: 1, 1: 0.7, 2: 0.45, 3: 0.12 };
/** Rubble heaps at the foot of the tower, by tier. */
export const TIER_RUBBLE: Readonly<Record<BreachTier, number>> = { 0: 0, 1: 1, 2: 3, 3: 5 };

export interface TowerPart {
  node: "tower_hexagon_base" | "tower_hexagon_mid" | "tower_hexagon_roof";
  /** Bottom and height as shares of `SECTION_HEIGHT`. */
  from: number;
  share: number;
}
const BASE = 0.52;
const CROWN = 0.18;
/** The parts still standing, by tier: whole; roof gone; a broken shaft; a stump. They add up to `TIER_HEIGHT`. */
export const TIER_PARTS: Readonly<Record<BreachTier, readonly TowerPart[]>> = {
  0: [
    { node: "tower_hexagon_base", from: 0, share: BASE },
    { node: "tower_hexagon_mid", from: BASE, share: CROWN },
    { node: "tower_hexagon_roof", from: BASE + CROWN, share: 1 - BASE - CROWN },
  ],
  1: [
    { node: "tower_hexagon_base", from: 0, share: BASE },
    { node: "tower_hexagon_mid", from: BASE, share: CROWN },
  ],
  2: [{ node: "tower_hexagon_base", from: 0, share: TIER_HEIGHT[2] }],
  3: [{ node: "tower_hexagon_base", from: 0, share: TIER_HEIGHT[3] }],
};
/** Each part's own height in the model file, so a share of the tower becomes a scale. */
export const PART_NATIVE_HEIGHT: Readonly<Record<TowerPart["node"], number>> = {
  tower_hexagon_base: 1.31,
  tower_hexagon_mid: 0.46,
  tower_hexagon_roof: 0.83,
};
/** Where the heaps lie, from the tower's middle, in the order they fall. The first `rubble` of them are drawn. */
export const RUBBLE_SPOTS: readonly { x: number; y: number; z: number; yaw: number; scale: number; node: "rocks_small" | "rocks_large" }[] = [
  { x: -1.0, y: 0, z: 1.5, yaw: 0, scale: 1.5, node: "rocks_small" },
  { x: 0.9, y: 0, z: 1.6, yaw: 1.7, scale: 1.6, node: "rocks_large" },
  { x: 0, y: 0, z: -1.4, yaw: 3.1, scale: 1.8, node: "rocks_large" },
  { x: 0.1, y: 0.3, z: 0.2, yaw: 0.8, scale: 2.6, node: "rocks_large" },
  { x: -0.3, y: 1.0, z: -0.1, yaw: 2.2, scale: 1.7, node: "rocks_small" },
];
/** A tower you can walk through: only the breached one. */
export const tierSolid = (t: BreachTier): boolean => t < 3;

export interface Section {
  id: string;
  name: string;
  x: number;
  z: number;
  tier: BreachTier;
  /** The tower's drawn height in world units. */
  height: number;
  rubble: number;
  solid: boolean;
  /** The signed share lost, as the flat page prints it. */
  shock: string;
  /** The flat page's one word for how it fares. */
  status: string;
}

export interface FogGhost {
  id: string;
  name: string;
  x: number;
  z: number;
}

/** Centres for `n` things in a row, middle at x = 0. */
export function rowX(n: number, width: number = SECTION_WIDTH): number[] {
  return Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * width);
}

/** How far apart `n` towers stand: a short line spreads out so the winch and the engines hide less of it, a full one is shoulder to shoulder. */
export function towerPitch(n: number): number {
  return Math.min(5.4, Math.max(SECTION_WIDTH, (FIELD_MAX_SECTIONS * SECTION_WIDTH) / Math.max(1, n)));
}

/** One tower per modelled holding, worst first from west to east. The caller passes rows in the panel's order. */
export function sectionsFor(rows: readonly YardRow[]): Section[] {
  const shown = rows.slice(0, FIELD_MAX_SECTIONS);
  const xs = rowX(shown.length, towerPitch(shown.length));
  return shown.map((r, i) => {
    const tier = breachTier(r.bar);
    return {
      id: r.id,
      name: r.name,
      x: xs[i],
      z: FIELD_WALL_Z,
      tier,
      height: SECTION_HEIGHT * TIER_HEIGHT[tier],
      rubble: TIER_RUBBLE[tier],
      solid: tierSolid(tier),
      shock: r.shock,
      status: r.status,
    };
  });
}

/** Towers with no usable beta, as ghosts behind the line. Never a number. */
export function ghostsFor(fog: readonly YardFog[]): FogGhost[] {
  const shown = fog.slice(0, FIELD_MAX_FOG);
  const xs = rowX(shown.length, SECTION_WIDTH * 1.6);
  return shown.map((f, i) => ({ id: f.id, name: f.name, x: xs[i], z: FIELD_FOG_Z }));
}

// --- The fixed camp (no input) -------------------------------------------------------------------------------
export type EngineNode = "siege_catapult" | "siege_ballista" | "siege_ram";

export interface Engine {
  id: string;
  model: EngineNode;
  x: number;
  z: number;
  /** Turn about the vertical axis, radians. The pieces face south at 0; PI faces the wall line. */
  yaw: number;
  scale: number;
  solid: number;
}

const NORTH = Math.PI;

/** Three engines, one of each, in a rank south of the wall line (the trebuchet and the siege tower were dropped, issue #468). Fixed. */
export const ENGINES: readonly Engine[] = [
  { id: "field-catapult", model: "siege_catapult", x: -12, z: -2, yaw: NORTH, scale: 2.4, solid: 1.9 },
  { id: "field-ballista", model: "siege_ballista", x: 0, z: 0, yaw: NORTH, scale: 2.4, solid: 1.8 },
  { id: "field-ram", model: "siege_ram", x: 12, z: -2, yaw: NORTH, scale: 2.4, solid: 2.1 },
];

export type AttackerFile = "Skeleton_Minion" | "Skeleton_Warrior" | "Skeleton_Rogue" | "Skeleton_Mage";

export interface Attacker {
  id: string;
  file: AttackerFile;
  x: number;
  z: number;
  yaw: number;
  height: number;
  /** Seconds into the idle clip at the start, so they do not breathe in step. */
  phase: number;
}

const ATTACKER_FILES: readonly AttackerFile[] = ["Skeleton_Warrior", "Skeleton_Minion", "Skeleton_Rogue", "Skeleton_Mage"];

/** Eight skeletons in two ranks in front of the engines. Fixed count, fixed places; they breathe here until the fall is at its largest. */
export const ATTACKERS: readonly Attacker[] = Array.from({ length: 8 }, (_, i) => {
  const rank = i < 4 ? 0 : 1;
  const col = i % 4;
  return {
    id: `field-skeleton-${i + 1}`,
    file: ATTACKER_FILES[(col + rank) % ATTACKER_FILES.length],
    x: (col - 1.5) * 8 + (rank === 1 ? 4 : 0),
    z: 4 + rank * 3.5,
    yaw: NORTH,
    height: 1.9,
    phase: ((i * 37) % 17) / 10,
  };
});

/** The command tent (from camp.glb) and the two banners at the ends of the line (from siege.glb). */
export const FIELD_TENT = { x: 20.5, z: 5, yaw: -0.7, scale: 4.2, solid: 1.6 } as const;
export const FIELD_BANNERS = [
  { id: "field-banner-west", x: -(rowX(FIELD_MAX_SECTIONS)[FIELD_MAX_SECTIONS - 1] + SECTION_WIDTH), z: FIELD_WALL_Z, scale: 3.4 },
  { id: "field-banner-east", x: rowX(FIELD_MAX_SECTIONS)[FIELD_MAX_SECTIONS - 1] + SECTION_WIDTH, z: FIELD_WALL_Z, scale: 3.4 },
] as const;
/** Rocks scattered on the open ground, fixed. */
export const FIELD_ROCKS = [
  { id: "field-rock-1", model: "rocks_large", x: -22, z: 8, yaw: 0.4, scale: 2.6 },
  { id: "field-rock-2", model: "rocks_small", x: -17, z: 11.5, yaw: 1.9, scale: 2.4 },
  { id: "field-rock-3", model: "rocks_large", x: 22, z: 11, yaw: 2.7, scale: 2.8 },
  { id: "field-rock-4", model: "rocks_small", x: 13.5, z: 11.5, yaw: 0.9, scale: 2.2 },
] as const;
