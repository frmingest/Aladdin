/**
 * The "Which walls?" card's words, version 2 (2026-12-30, #610). The card used to wait at a wall stone outdoors; it now waits
 * at The Walls shelf in a holding's library. Only the lines that named the stone change; the rest is version 1's. Once
 * shown, a change is a new `wallStoneWordsV3.ts` (CLAUDE.md rule 3).
 */
import { TIER_NAME, WALL_STONE_WORDS as V1 } from "./wallStoneWordsV1";
import type { StoneTier } from "./wallStoneWordsV1";

export type { StoneTier } from "./wallStoneWordsV1";

export const WALL_STONE_WORDS_VERSION = "v2";

export const WALL_STONE_WORDS = {
  ...V1,
  card: {
    ...V1.card,
    /** A right pick after the choices ran out: the walls, and where the page can still be earned. */
    resultNoPage: (tier: StoneTier) => `${TIER_NAME[tier]} walls. Try another tower's shelf for the page.`,
  },
  /** The Book page the card earns. More books = stronger walls (`libraryShelves.ts`); mist = no reading, or not enough numbers for one. */
  bookPage: {
    ...V1.bookPage,
    lines: ["Every real tower has a shelf for its walls.", "More books mean stronger walls. Mist means we can't tell yet."],
  },
} as const;
