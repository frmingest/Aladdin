/**
 * The starter level's words, version 6 (2026-12-30, #610): a real holding now opens into its library room, so the Book's
 * lines about real towers point at a shelf instead of the wall stone, the moat and the price post of the old land. All
 * else is version 5's, taken from it, not copied. Once shown, a change is a new file (CLAUDE.md rule 3).
 */
import { STARTER_WORDS as V5 } from "./starterWordsV5";
import type { BookPage } from "./starterWordsV5";
import { WALL_STONE_WORDS } from "./wallStoneWordsV2";

export { SPEAKERS } from "./starterWordsV5";
export type { BookPage, Line, SpeakerId } from "./starterWordsV5";

export const STARTER_WORDS_VERSION = "v6";

const P = V5.book.pages;

export const STARTER_WORDS = {
  ...V5,
  book: {
    ...V5.book,
    pages: {
      ...P,
      walls: { ...P.walls, real: "Each real tower keeps a shelf for its walls." },
      moat: { ...P.moat, real: "Each real tower keeps a shelf for its moat." },
      room: { ...P.room, real: "The Land shelf in each real tower shows its cushion." },
      storms: { ...P.storms, real: "The Storm Drill shelf shows how a tower takes a storm." },
    } as typeof P,
    realPage: { title: WALL_STONE_WORDS.bookPage.title, lines: WALL_STONE_WORDS.bookPage.lines, grownUp: WALL_STONE_WORDS.bookPage.grownUp } as BookPage,
  },
} as const;

/** Every string this version rewrites, for the voice and banned-word tests. */
export function addedBookStrings(): string[] {
  const b = STARTER_WORDS.book;
  return [b.pages.walls.real, b.pages.moat.real, b.pages.room.real, b.pages.storms.real, ...(b.realPage.lines ?? [])].filter((s): s is string => !!s);
}
