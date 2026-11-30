/**
 * The handover from the practice yard to your own fortress (#550, "Close the loop" step 3), version 1. Pure: no three.js,
 * no React, no network. Notes: `docs/game/game3d-first-real-tower-2026-11-30.md`.
 *
 * "Bring your real fortress" and every "Show me" go to one land: your largest tower. Largest is the biggest stock by stored
 * value, then by weight, then by ticker, so the answer never flips between two loads. A stock wins over a bigger fund or
 * metal, because those have no walls to read; with no stock at all, the biggest holding of any kind. Nothing is worked out
 * here but an order: the values are the backend's, compared as they come.
 */
import type { GameTower } from "../lib/types";

export const HANDOVER_VERSION = "v1";

/** Where the handover goes: a land (yours, or the sample's), Sal's counter when you have no holdings, or nowhere yet. */
export type Handover = { kind: "land"; holdingId: string; sample: boolean } | { kind: "sal" } | { kind: "none" };

type Ranked = Pick<GameTower, "holding_id" | "ticker" | "instrument_type" | "value_nok" | "weight_pct">;

/** A stored number for ordering only; a missing or unreadable one sorts last. */
function orderOf(raw: string | null): number {
  if (raw === null) return -Infinity;
  const n = Number(raw);
  return Number.isFinite(n) ? n : -Infinity;
}

/** Larger first by value, then weight; then the ticker A to Z. */
function compare(a: Ranked, b: Ranked): number {
  return orderOf(b.value_nok) - orderOf(a.value_nok) || orderOf(b.weight_pct) - orderOf(a.weight_pct) || a.ticker.localeCompare(b.ticker);
}

/** Your largest tower, as above, or null with no towers. */
export function largestTower<T extends Ranked>(towers: readonly T[]): T | null {
  if (towers.length === 0) return null;
  const stocks = towers.filter((t) => t.instrument_type === "stock");
  const pool = stocks.length > 0 ? stocks : towers;
  return [...pool].sort(compare)[0] ?? null;
}

/**
 * Where "Bring your real fortress" goes. `state` null means the towers have not loaded (or failed): the handover then stays
 * the courtyard, as it was before this step. Sample data goes to the sample's largest land, labelled.
 */
export function handoverTarget(state: { demo: boolean; towers: readonly Ranked[] } | null): Handover {
  if (!state) return { kind: "none" };
  const t = largestTower(state.towers);
  if (!t) return { kind: "sal" };
  return { kind: "land", holdingId: t.holding_id, sample: state.demo };
}
