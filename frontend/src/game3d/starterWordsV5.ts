/**
 * The starter level's words, version 5 (2026-11-30; #550, "Close the loop" step 3: your first real tower). Notes:
 * `docs/game/game3d-first-real-tower-2026-11-30.md`.
 *
 * V4 (`starterWordsV4.ts`, #549) has been shown, so this step's words are a new file (CLAUDE.md rule 3). Everything is
 * V4's, taken from it, not copied, except the Book: the "Press T" lines (which opened a list) become lines about the real
 * land, each followed by a "Show me" button that walks you to the spot. The Book also gains the page the "Which walls?"
 * card earns, "Read a real tower" (its words live with the card, `wallStoneWordsV1.ts`).
 */
import { STARTER_WORDS as V4 } from "./starterWordsV4";
import type { BookPage } from "./starterWordsV4";
import { WALL_STONE_WORDS } from "./wallStoneWordsV1";

export { SPEAKERS } from "./starterWordsV4";
export type { BookPage, Line, SpeakerId } from "./starterWordsV4";

export const STARTER_WORDS_VERSION = "v5";

const P = V4.book.pages;

export const STARTER_WORDS = {
  ...V4,
  book: {
    ...V4.book,
    pages: {
      ...P,
      walls: { ...P.walls, real: "Each real tower has a wall stone by its gate." },
      moat: { ...P.moat, real: "The water round each real tower is its moat." },
      storms: { ...P.storms, real: "The wall stone says if a business changed." },
    } as Record<keyof typeof P, BookPage>,
    /** The page the "Which walls?" card earns, after V4's six. No fact line: it holds nothing about your holdings. */
    realPage: { title: WALL_STONE_WORDS.bookPage.title, lines: WALL_STONE_WORDS.bookPage.lines, grownUp: WALL_STONE_WORDS.bookPage.grownUp } as BookPage,
    /** The button under a page's real line: walks you to your largest tower's land and rings the spot. */
    show: "Show me",
    /** Instead of the button, with no holdings. */
    showNone: "Your towers show this once you have some.",
  },
} as const;

/** Every string this version adds or rewrites, for the voice and banned-word tests. */
export function addedBookStrings(): string[] {
  const b = STARTER_WORDS.book;
  return [b.pages.walls.real, b.pages.moat.real, b.pages.storms.real, b.realPage.title, ...(b.realPage.lines ?? []), b.show, b.showNone].filter(
    (s): s is string => !!s,
  );
}
