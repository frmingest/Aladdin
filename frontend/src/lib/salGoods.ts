import type { CatalogueItem, CatalogueSizeBand } from "./types";
import { SIZE_LABEL, formatCap, shelfOf } from "./salShop";

/**
 * Sal's goods (3D stall window, 2026-12-29): a company's size band drawn as a thing on a plank. Pure mapping, tested.
 * The bands are steps, not to scale. An unknown size is always the same lump under the same cover, so it hints nothing.
 */
export type GoodsShape = "chest" | "barrel" | "sack" | "pouch" | "covered";

export interface Goods {
  shape: GoodsShape;
  heightPx: number;
  covered: boolean;
  /** One word for the size: "Giant", "Big", "Small", "Tiny" or "Size in fog". */
  word: string;
  /** What the tag says: "920 bn", or the word for fog. */
  tag: string;
}

const LOOK: Record<CatalogueSizeBand, { shape: GoodsShape; heightPx: number; word: string }> = {
  giant: { shape: "chest", heightPx: 76, word: "Giant" },
  big: { shape: "barrel", heightPx: 60, word: "Big" },
  small: { shape: "sack", heightPx: 45, word: "Small" },
  tiny: { shape: "pouch", heightPx: 32, word: "Tiny" },
  unknown: { shape: "covered", heightPx: 50, word: SIZE_LABEL.unknown },
};

export function goodsLook(band: CatalogueSizeBand): { shape: GoodsShape; heightPx: number; word: string } {
  return LOOK[band];
}

export function goodsFor(item: CatalogueItem): Goods {
  const look = LOOK[item.size_band];
  const covered = look.shape === "covered";
  const cap = formatCap(item.market_cap, item.currency);
  // A value in another currency has no band (the bands are in NOK): the cover stays on, but a known number is still told.
  const known = cap !== "size in fog";
  return { ...look, covered, tag: known ? cap : SIZE_LABEL.unknown };
}

/** The mark painted on the goods and on the category sign: which shelf a company belongs to. Never how it is doing. */
export type ShelfMark =
  | "all" | "drop" | "coin" | "ship" | "fish" | "ingot" | "gear" | "wheel" | "leaf" | "wave" | "bolt" | "roof" | "knot";

const MARKS: Record<string, ShelfMark> = {
  all: "all",
  Energy: "drop",
  Financials: "coin",
  Industrials: "ship",
  "Consumer Staples": "fish",
  Materials: "ingot",
  "Information Technology": "gear",
  "Consumer Discretionary": "wheel",
  "Health Care": "leaf",
  "Communication Services": "wave",
  Utilities: "bolt",
  "Real Estate": "roof",
};

export const markOfShelf = (key: string): ShelfMark => MARKS[key] ?? "knot";
export const markOf = (item: CatalogueItem): ShelfMark => markOfShelf(shelfOf(item));
