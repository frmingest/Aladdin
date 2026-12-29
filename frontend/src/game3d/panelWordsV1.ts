import type { AreaRef } from "./areas";
import type { PlaceId } from "./parity3d";

/** Words added to the small windows of the world (2026-12-29, #592): talk, desk, old books, quests, "Where to?", the whole fortress. */
export const PANEL_WORDS = {
  rackKey: "Sealed: written. Dashed: still to write.",
  here: "You are here",
  pennants: "Flag up: fine. Half down: watch. Snapped: look now.",
  bookDue: "Look-back due",
  bookGap: "A page is missing",
} as const;

/** Which place of the signpost you are standing in. */
export const HERE: Record<AreaRef["id"], PlaceId> = {
  courtyard: "fortress", holding: "fortress", quarter: "market", records: "town", townhall: "townhall", weather: "townhall", mint: "mint", practice: "practice",
};
