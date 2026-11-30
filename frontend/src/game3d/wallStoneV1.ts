/**
 * The wall stone on a holding's land, and the once-ever "Which walls?" card (#550, "Close the loop" step 3), version 1.
 * Pure: no three.js, no React, no network. Notes: `docs/game/game3d-first-real-tower-2026-11-30.md`.
 *
 * The stone carves what the backend stored about the walls, and nothing it did not: the tier (`wall`), the one number that
 * decided it (`wall_inputs`), and whether weak interest cover pulled it down (`wall_margins`). Moss follows `freshness`.
 * Unknown is a "?" in mist, never a weak-looking stone. No number is worked out here: the stored ones are only rounded.
 *
 * The card asks only where the stored numbers alone decide the tier: a ratio with stored edges on its sides
 * (`wall_margins`), and no interest-cover pull-down (that rule reads a second number the ruler does not show). Its right
 * answer is always the stored tier.
 */
import type { GameMargin, GameTower } from "../lib/types";
import { GATE_STONE, LAND_SPAWN, PRICE_POST, WORKPLACE } from "./holdingLandLogic";
import { TIER_NAME, WALL_STONE_WORDS as W, one } from "./wallStoneWordsV1";
import type { StoneTier } from "./wallStoneWordsV1";

export const WALL_STONE_VERSION = "v1";

/** East of the path, opposite the gate stone: in view the moment you arrive. */
export const WALL_STONE = { x: -GATE_STONE.x, z: GATE_STONE.z } as const;
export const WALL_STONE_RANGE = 2.4;
export const WALL_STONE_LEAVE_RANGE = 3.2;

export function nearWallStone(pos: { x: number; z: number }, range: number = WALL_STONE_RANGE): boolean {
  return Math.hypot(WALL_STONE.x - pos.x, WALL_STONE.z - pos.z) <= range;
}

const TIERS: readonly StoneTier[] = ["basalt", "granite", "brick", "timber", "rotted"];
const isTier = (s: string): s is StoneTier => (TIERS as readonly string[]).includes(s);

export type StoneLook = "known" | "fog" | "none";
/** Moss: 0 none (fresh, or never looked at), 1 a little (ageing), 2 thick (overgrown). */
export type Moss = 0 | 1 | 2;

export interface WallStoneView {
  look: StoneLook;
  tier: StoneTier | null;
  /** The carved title: "Granite walls", "?", "No walls to judge", or "Knock to read" while the card waits here. */
  title: string;
  /** True while the "Which walls?" card waits here: the tier is carved over, and no chip of the wall is shown. */
  covered: boolean;
  /** The deciding number (and the cover line when it pulled the tier down), in the Book's words. */
  lines: string[];
  moss: Moss;
  /** "Looked at 140 days ago", or "Never looked at". */
  age: string;
  sample: boolean;
}

type StoneTower = Pick<GameTower, "wall" | "wall_inputs" | "wall_margins" | "freshness" | "analysis_age_days">;

const num = (raw: string | undefined): number | null => {
  if (raw === undefined) return null;
  const n = Number(raw);
  return Number.isFinite(n) ? n : null;
};

const MOSS: Record<GameTower["freshness"], Moss> = { fresh: 0, weathered: 1, overgrown: 2, unsurveyed: 0, not_applicable: 0 };

/** The interest-cover margin that says the cover rule pulled the wall one tier down (`margins_v1`: "no cover penalty" lies stronger). */
function coverPulledDown(margins: readonly GameMargin[]): GameMargin | null {
  return margins.find((m) => m.metric === "interest_coverage" && m.direction === "stronger") ?? null;
}

/** The deciding number in words. Empty when the stored inputs carry none the stone can name. */
export function factLines(t: StoneTower): string[] {
  const i = t.wall_inputs ?? {};
  const out: string[] = [];
  const equity = num(i.equity_to_assets);
  const years = num(i.net_debt_to_ebitda);
  const ebitda = num(i.ebitda);
  if (equity !== null) out.push(W.ownMoney(equity * 100));
  else if (t.wall === "basalt") out.push(W.netCash);
  else if (years !== null) out.push(W.years(years));
  else if (t.wall === "rotted" && ebitda !== null && ebitda <= 0) out.push(W.noMoney);
  const cover = coverPulledDown(t.wall_margins ?? []);
  if (cover) {
    const c = num(cover.value);
    if (c !== null) out.push(W.cover(c));
  }
  return out;
}

/** What the stone shows. `knockFirst`: the "Which walls?" card waits at this stone, so the tier stays carved over until it is answered. */
export function wallStoneFor(t: StoneTower, opts: { sample: boolean; knockFirst: boolean }): WallStoneView {
  const age = t.analysis_age_days === null ? W.never : W.age(t.analysis_age_days);
  const moss = MOSS[t.freshness] ?? 0;
  if (t.wall === "not_applicable") return { look: "none", tier: null, title: W.none, covered: false, lines: [W.noneLine], moss: 0, age, sample: opts.sample };
  if (!isTier(t.wall)) return { look: "fog", tier: null, title: W.fog, covered: false, lines: [W.fogLine], moss: 0, age, sample: opts.sample };
  return { look: "known", tier: t.wall, title: opts.knockFirst ? W.knock : W.walls(t.wall), covered: opts.knockFirst, lines: factLines(t), moss, age, sample: opts.sample };
}

/** One choice on the card, with its line on the ruler. */
export interface RulerRow {
  tier: StoneTier;
  line: string;
}

export interface WallsCard {
  right: StoneTier;
  /** Strong to weak, in the order the ruler reads. Two or three rows. */
  rows: RulerRow[];
  /** The number on the stone, said again by Marlie after a miss. */
  fact: string;
}

const tierOf = (m: GameMargin | undefined): StoneTier | null => (m && isTier(m.to_tier) ? m.to_tier : null);

/**
 * The card for this tower, or null when the stored numbers alone cannot decide the tier, or the card could not be read
 * fairly: unknown or no walls, net cash or no money made (no edges stored), weak interest cover pulled it down, an edge the
 * ruler cannot read, a bank (equity to assets, an idea the yard never taught; design review), or a number that rounds onto
 * an edge (1.04 shows "1.0" but is brick: a right read would be marked wrong; design review).
 */
export function wallsCardFor(t: StoneTower): WallsCard | null {
  if (!isTier(t.wall)) return null;
  const margins = t.wall_margins ?? [];
  if (coverPulledDown(margins)) return null;
  const T = t.wall;
  const i = t.wall_inputs ?? {};
  if (num(i.equity_to_assets) !== null) return null;
  const years = num(i.net_debt_to_ebitda);
  if (years === null) return null;
  const metric = "net_debt_to_ebitda";
  const stronger = margins.find((m) => m.metric === metric && m.direction === "stronger");
  const weaker = margins.find((m) => m.metric === metric && m.direction === "weaker");
  const S = tierOf(stronger);
  const Wk = tierOf(weaker);
  const bs = num(stronger?.boundary);
  const bw = num(weaker?.boundary);
  if (!stronger || S === null || bs === null || (weaker && (Wk === null || bw === null))) return null;
  // The number as the stone shows it must sit clearly inside one row, never on an edge.
  const shown = one(years);
  if ((S !== "basalt" && shown === one(bs)) || (bw !== null && shown === one(bw))) return null;
  // Lower is stronger. Granite's stronger edge is net cash (basalt), which has no number of years. A first or last row that
  // is not the end of the scale says "or stronger" / "or weaker", so no row claims a number it does not own (design review).
  const rows: RulerRow[] = [];
  rows.push({ tier: S, line: S === "basalt" ? W.ruler.netCash(S) : S === "granite" ? W.ruler.upTo(S, bs) : W.ruler.upToOrStronger(S, bs) });
  if (Wk !== null && bw !== null) {
    rows.push({ tier: T, line: S === "basalt" ? W.ruler.upTo(T, bw) : W.ruler.between(T, bs, bw) });
    rows.push({ tier: Wk, line: Wk === "rotted" ? W.ruler.over(Wk, bw) : W.ruler.overOrWeaker(Wk, bw) });
  } else rows.push({ tier: T, line: W.ruler.over(T, bs) });
  if (new Set(rows.map((r) => r.tier)).size !== rows.length) return null;
  const fact = factLines(t)[0];
  if (!fact) return null;
  return { right: T, rows, fact };
}

/**
 * Whether a right pick earns the Book page: only while there was still a real choice. Each miss takes a choice off, so the
 * last one left is no read (design review). A pick that does not earn it still shows the walls on that stone.
 */
export function earnsPage(card: WallsCard, missed: readonly StoneTier[]): boolean {
  return missed.length < card.rows.length - 1;
}

/** The choices still on the card after these misses. One choice left is the right one. */
export function choicesLeft(card: WallsCard, missed: readonly StoneTier[]): StoneTier[] {
  return card.rows.map((r) => r.tier).filter((t) => !missed.includes(t));
}

export function tierName(t: StoneTier): string {
  return TIER_NAME[t];
}

// --- Kept in this browser: the card was answered (the Book page "Read a real tower"). Never sent to the server. ---------

export const REAL_TOWER_KEY = "aladdin.game3d.realTower.v1";

export function loadRealRead(storage: Pick<Storage, "getItem"> | null): boolean {
  try {
    const raw = storage?.getItem(REAL_TOWER_KEY);
    if (!raw) return false;
    const v = JSON.parse(raw) as unknown;
    return !!v && typeof v === "object" && (v as { read?: unknown }).read === true;
  } catch {
    return false;
  }
}

export function saveRealRead(storage: Pick<Storage, "setItem"> | null): boolean {
  if (!storage) return false;
  try {
    storage.setItem(REAL_TOWER_KEY, JSON.stringify({ read: true }));
    return true;
  } catch {
    return false;
  }
}

/**
 * Whether the card waits at this land's stone: you learned the Walls page, have not earned the page yet, the land is yours
 * (not the sample), you have not already been shown this stone's walls, and its numbers alone decide the tier.
 */
export function cardWaits(t: StoneTower, opts: { learnedWalls: boolean; read: boolean; sample: boolean; shown?: boolean }): boolean {
  return opts.learnedWalls && !opts.read && !opts.sample && !opts.shown && wallsCardFor(t) !== null;
}

// --- "Show me": which spot on the land a Book page points at. ---------------------------------------------------------

export type ShowSpot = "wallStone" | "moat" | "price";

export const SHOW_SPOTS: Record<ShowSpot, { x: number; z: number }> = {
  wallStone: WALL_STONE,
  moat: { x: WORKPLACE.x, z: WORKPLACE.z },
  price: PRICE_POST,
};

/** The Book pages that end in "Show me", and the spot each one marks. */
export const SHOW_OF_PAGE = { walls: "wallStone", moat: "moat", room: "price", storms: "wallStone" } as const satisfies Record<string, ShowSpot>;

/** The ring is put away once you stand this close to the spot it marks (the moat is round a tower, so its reach is wider). */
export const SHOW_REACH: Record<ShowSpot, number> = { wallStone: WALL_STONE_RANGE, moat: 6, price: 2.6 };

export function showReached(spot: ShowSpot, pos: { x: number; z: number }): boolean {
  const p = SHOW_SPOTS[spot];
  return Math.hypot(p.x - pos.x, p.z - pos.z) <= SHOW_REACH[spot];
}

/** Where you arrive, for the tests that pin "the stone is in view on arrival". */
export const ARRIVAL = LAND_SPAWN;
