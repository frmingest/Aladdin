/**
 * The Hall of Records' one idea (#551, "Close the loop" step 4): pull a book to see your old why beside today's flag. Pure: no
 * three.js, no React, no network. Notes: `docs/game/game3d-keys-from-the-book-2026-12-01.md`.
 *
 * - **Which book comes out first:** the first book on the shelves that owes a look-back (it wears a ribbon), else the first
 *   book. "Next book" takes the next one along the shelves, round again at the end. Only books on the shelves can be pulled.
 * - **Your tower today** is the stored thesis state of that holding's tower in the game state (`GameTower.thesis`), exactly as
 *   the tower's own flag shows it, and only on the newest book for that holding: the flag belongs to the tower's current why,
 *   so an older book says a newer why came since (game-designer review, #551). A decision whose holding is not in the
 *   fortress today has no tower. Nothing is worked out here and nothing grades the old decision.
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

/**
 * What the card says about the tower today: its flag (only for the newest book on that holding), "newer" with the date of the
 * newer book when this one is not the newest, or "gone" when the holding has no tower in the fortress today.
 */
export type TodayFlag = FortressThesis | "gone" | { newer: string };

export function todayFlag(
  record: DecisionRecord,
  towers: readonly Pick<GameTower, "holding_id" | "thesis">[] | null,
  records: readonly DecisionRecord[] = [record],
): TodayFlag | null {
  // Unknown until the fortress has been read: no flag is ever guessed.
  if (towers === null) return null;
  const t = record.holding_id ? towers.find((x) => x.holding_id === record.holding_id) : undefined;
  if (!t) return "gone";
  // ISO dates sort as text. A later book on the same holding holds the why the flag is about.
  const newer = records.filter((r) => r.holding_id === record.holding_id && r.id !== record.id && r.decided_on > record.decided_on);
  if (newer.length > 0) return { newer: newer.map((r) => r.decided_on).sort()[newer.length - 1] };
  return t.thesis;
}

/** The book owes a look-back (it wears the ribbon on the shelf). */
export function lookBackOwed(record: DecisionRecord): boolean {
  return tomeFor(record).owed;
}
