/**
 * The Hall of Records' one idea (#551, "Close the loop" step 4): pull a book to see your old why beside today's flag. Pure: no
 * three.js, no React, no network. Notes: `docs/game/game3d-keys-from-the-book-2026-12-01.md`.
 *
 * - **Which book comes out first:** the first book on the shelves that owes a look-back (it wears a ribbon), else the first
 *   book. "Next book" takes the next one along the shelves, round again at the end. Only books on the shelves can be pulled.
 * - **Today's flag** is the stored thesis state of that holding's tower in the game state (`GameTower.thesis`), exactly as the
 *   tower's own flag shows it. A decision whose holding is no longer in the fortress has no tower: "No tower now". Nothing is
 *   worked out here and nothing grades the old decision: the book shows what you wrote and what the flag says today.
 */
import { tomeFor } from "../lib/hall";
import type { DecisionRecord, FortressThesis, GameTower } from "../lib/types";
import { CAPACITY } from "./recordsHallRoomLogic";

/** The books that can be pulled: the ones on the shelves, in shelf order. */
function onShelves(records: readonly DecisionRecord[]): readonly DecisionRecord[] {
  return records.slice(0, CAPACITY);
}

/** The first book to pull: the first that owes a look-back, else the first. Null when the shelves are bare. */
export function firstPull(records: readonly DecisionRecord[]): DecisionRecord | null {
  const books = onShelves(records);
  return books.find((r) => tomeFor(r).owed) ?? books[0] ?? null;
}

/** The book after this one along the shelves, round again at the end. A book no longer on the shelves starts over. */
export function nextPull(records: readonly DecisionRecord[], currentId: string): DecisionRecord | null {
  const books = onShelves(records);
  if (books.length === 0) return null;
  const i = books.findIndex((r) => r.id === currentId);
  return i < 0 ? firstPull(records) : books[(i + 1) % books.length];
}

/** Today's flag on the holding's tower, or "gone" when the holding has no tower in the fortress today. */
export type TodayFlag = FortressThesis | "gone";

export function todayFlag(record: DecisionRecord, towers: readonly Pick<GameTower, "holding_id" | "thesis">[] | null): TodayFlag | null {
  // Unknown until the fortress has been read: no flag is ever guessed.
  if (towers === null) return null;
  const t = record.holding_id ? towers.find((x) => x.holding_id === record.holding_id) : undefined;
  return t ? t.thesis : "gone";
}
