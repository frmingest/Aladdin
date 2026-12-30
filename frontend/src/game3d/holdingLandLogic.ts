/**
 * The practice yard's ground plan, and the footprint a holding keeps out on the meadow (S25). Pure data, no three.js, no React.
 *
 * Until 2026-12-30 every holding also had an outdoor land laid out by this file. Walking into a holding now opens its
 * library room (`libraryRoom.ts`, #610), so only the numbers the practice yard and the meadow still share are left here.
 *
 * Local coordinates: x east, z south, y up, centred on the origin. You arrive at the south gate looking north.
 */
import type { FortressLand } from "../lib/types";

/** The ground of a land and of the practice yard: one set of colours, so the two never drift apart. Scenery, never a fact. */
export const LAND_COLOURS = { grass: "#7a9e5c", paddock: "#8fb06b", path: "#a89f91" } as const;

/** Where you stand on arriving, just inside the gate, looking north (camera yaw 0, as in the library). */
export const LAND_SPAWN = { x: 0, z: 10.2, yaw: 0 } as const;
/** West of the path, a step ahead of where you arrive. */
export const GATE_STONE = { x: -3, z: 8.4 } as const;
/** Leaving: the gate near the south end. E here takes you back to the courtyard. */
export const LAND_GATE = { x: 0, z: 14.2 } as const;
export const GATE_RANGE = 2.6;
export const GATE_LEAVE_RANGE = 3.6;

/** The workplace in the middle. `r` is the footprint radius. */
export const WORKPLACE = { x: 0, z: -3, r: 3 } as const;

/** The price post by the exit, on the east side of the gate. */
export const PRICE_POST = { x: 5.5, z: 12.6 } as const;
export const PRICE_RANGE = 2.6;
export const PRICE_LEAVE_RANGE = 3.6;

/** The practice tower on its fixed footprint, and the stream round a holding's building on the meadow: radius, moat gap and moat widths. */
export const LAND_TOWER = { radius: 1.8, maxHeight: 11, moatGap: 0.8, moatWide: 1.4, moatNarrow: 0.7 } as const;

/** The farthest that moat reaches from the middle. */
export const LAND_TOWER_REACH = LAND_TOWER.radius + LAND_TOWER.moatGap + LAND_TOWER.moatWide;

export type GaugeLook = FortressLand;
export type ScrollLook = "whole" | "cracked" | "broken" | "fog";
export type BannerLook = "sheltered" | "exposed" | "breach_risk" | "fog";

/** The price post: a plank gauge (margin of safety), a sealed scroll (thesis) and a small banner (siege exposure). */
export interface PricePost {
  gauge: GaugeLook;
  scroll: ScrollLook;
  banner: BannerLook;
  /** The land's own reason line, so the gauge always says why. */
  gaugeReason: string;
}

/**
 * How the price post draws each state. Shape carries the meaning (never colour alone), and "unknown" is always mist
 * with a "?", never a middle grade. `fill` is how far up the plank gauge the marker sits (0 to 1), null when unknown.
 */
export const GAUGE_FILL: Record<GaugeLook, number | null> = {
  bargain: 1,
  discount: 0.75,
  full_price: 0.5,
  overpriced: 0.25,
  fog: null,
};
/** The banner's shape: a long pennant when exposed, a notched one at breach risk, a short square when sheltered. */
export const BANNER_SHAPE: Record<BannerLook, "short" | "pennant" | "notched" | "mist"> = {
  sheltered: "short",
  exposed: "pennant",
  breach_risk: "notched",
  fog: "mist",
};
