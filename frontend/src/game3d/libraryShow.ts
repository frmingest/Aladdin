/**
 * "Show me" in a holding's library (#550, moved indoors by #610). Pure: no three.js, no React. A Book page's button walks you
 * into your largest tower's library and rings the shelf that page is about, until you stand at it.
 */
import type { Spot } from "./layout";
import { SHELF_RANGE, SHELF_SLOTS, readingSpot } from "./libraryRoom";
import type { ShelfId } from "./libraryShelves";

/** The Book pages that end in "Show me", and the shelf each one marks. */
export const SHOW_OF_PAGE = { walls: "walls", moat: "moat", room: "land", storms: "storm" } as const satisfies Record<string, ShelfId>;

export type ShowSpot = (typeof SHOW_OF_PAGE)[keyof typeof SHOW_OF_PAGE];

/** Where you stand to read the shelf: the ring lies here. */
export function showSpotAt(id: ShowSpot): Spot {
  const slot = SHELF_SLOTS.find((s) => s.id === id);
  return slot ? readingSpot(slot) : { x: 0, z: 0 };
}

/** The ring is put away once the shelf offers itself. */
export function showReached(id: ShowSpot, pos: { x: number; z: number }): boolean {
  const p = showSpotAt(id);
  return Math.hypot(p.x - pos.x, p.z - pos.z) <= SHELF_RANGE;
}
