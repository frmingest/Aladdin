/**
 * The marketplace corner of the 3D courtyard (south-east, at the end of its side path): a blue-awning stall, a well,
 * a canopy, a table with food and bottles, stacked crates and barrels, all from the KayKit packs
 * (CC0, see public/models/CREDITS.md). Pure data, no three.js.
 *
 * It is decoration only. Nothing here depends on a holding, shows a price or says whether a price is in range:
 * that belongs to the flat Market Street page and, if it ever comes to 3D, to code-drawn pennants and words.
 * If market.glb fails to load, the corner is simply open ground again.
 */
export const MARKET_URL = "/models/market.glb";

/** Node names inside market.glb. */
export type MarketModel =
  | "market_stalls"
  | "well"
  | "tent_market"
  | "crate_long_A"
  | "stall_table_long"
  | "stall_table_medium"
  | "stall_table_plain"
  | "crates_stacked"
  | "keg_decorated"
  | "barrel_stack"
  | "stool";

/** What you walk round: a round base, or a box (half sizes in the piece's own frame, turned with it). */
export type MarketSolid = { kind: "circle"; r: number } | { kind: "box"; hx: number; hz: number };

export interface MarketPiece {
  id: string;
  model: MarketModel;
  x: number;
  z: number;
  /** Turn about the vertical axis, radians. 0 faces south (towards the gate road). */
  yaw: number;
  scale: number;
  solid: MarketSolid;
}

/** The ground the corner may use: round the middle of the old reserved zone (20, 14), moved out with the rest of the spread courtyard. */
export const MARKET_CENTER = { x: 30, z: 21 } as const;
export const MARKET_REACH = 10;

export const MARKET: readonly MarketPiece[] = [
  // Everything stands square to the side path (#597): the stall closes the far end and looks back down it.
  { id: "market-stall", model: "market_stalls", x: 35.5, z: 20.6, yaw: -Math.PI / 2, scale: 5.4, solid: { kind: "box", hx: 4.6, hz: 3.3 } },
  // The well, north of the square, on the way to the Market Quarter's arch.
  { id: "market-well", model: "well", x: 28, z: 14.4, yaw: 0, scale: 4.5, solid: { kind: "circle", r: 1.45 } },
  // The eating corner, south of the square: a laid table, then the canopy.
  { id: "market-table-a", model: "stall_table_long", x: 25.6, z: 26.4, yaw: 0, scale: 1.1, solid: { kind: "box", hx: 1.15, hz: 2.3 } },
  { id: "market-canopy", model: "tent_market", x: 30.6, z: 26.6, yaw: Math.PI, scale: 5, solid: { kind: "circle", r: 1.6 } },
  // The goods: crates at one end of the stall, barrels at the other.
  { id: "market-crates", model: "crates_stacked", x: 33.9, z: 26.6, yaw: 0, scale: 1.1, solid: { kind: "circle", r: 1.2 } },
  { id: "market-barrels", model: "barrel_stack", x: 35.4, z: 14, yaw: 0, scale: 1.1, solid: { kind: "box", hx: 1.0, hz: 0.6 } },
];
