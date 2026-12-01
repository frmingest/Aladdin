/**
 * The words of the keys from the Book, version 1 (2026-12-01; #551). What a shut door says to a newcomer, and the "Where to?"
 * rows of the places a Book page opens. Game voice: short, plain, for the player's act; under 12 words a sentence. A change
 * once shown is a new file (CLAUDE.md rule 3).
 */
import { STARTER_WORDS } from "./starterWordsV5";
import type { KeyedPlace, Lock } from "./starterGateV2";
import { GATE_WORDS } from "./guideWordsV3";
import { BOOK_KEYS_ROWS } from "./bookKeysRowsWordsV1";

const titleOf = (page: keyof typeof STARTER_WORDS.book.pages): string => STARTER_WORDS.book.pages[page].title;

export const BOOK_KEYS_WORDS = {
  /** A door a Book page opens, before the page is held: the plate, and the line under it. */
  needsPage: "Needs a Book page",
  pageNote: (page: keyof typeof STARTER_WORDS.book.pages) => `Earn "${titleOf(page)}" in the practice yard.`,
  /** The Town Hall, the Weather Tower and the Royal Mint, after the practice, until the Book is full. */
  later: "Later",
  /** One first page missing: it is named. More: the line says the first five, never "full" (the Book has six). */
  laterOne: (page: keyof typeof STARTER_WORDS.book.pages) => `Earn "${titleOf(page)}" to open.`,
  laterMany: "Opens with your first five Book pages.",
  /** The one-tap way past every lock, under a shut door once the practice is over (before that it is "Skip practice"). */
  openAll: "Open every door",
  /** On a learned Book page that is a key: which door it opens (beside a key drawing). */
  key: { drill: "Key to the Storm Drill post", records: "Key to the Hall of Records", quarter: "Key to the Market Quarter" } as Record<KeyedPlace, string>,
  /** The "Where to?" rows that walk you to a place with no flat page (their own file, for the parity register). */
  rows: BOOK_KEYS_ROWS,
} as const;

/** The plate and the line of a shut door. "After practice" keeps V1's words. */
export function lockWords(lock: Lock): { plate: string; note: string } {
  if (lock.kind === "practice") return { plate: GATE_WORDS.afterPractice, note: GATE_WORDS.doorNote };
  if (lock.kind === "later") {
    const note = lock.missing.length === 1 ? BOOK_KEYS_WORDS.laterOne(lock.missing[0] as keyof typeof STARTER_WORDS.book.pages) : BOOK_KEYS_WORDS.laterMany;
    return { plate: BOOK_KEYS_WORDS.later, note };
  }
  return { plate: BOOK_KEYS_WORDS.needsPage, note: BOOK_KEYS_WORDS.pageNote(lock.page as keyof typeof STARTER_WORDS.book.pages) };
}

/** Every string a player can see, for the voice tests. */
export function bookKeysStrings(): string[] {
  const w = BOOK_KEYS_WORDS;
  return [
    w.needsPage,
    w.pageNote("storms"),
    w.pageNote("why"),
    w.pageNote("room"),
    w.later,
    w.laterOne("moat"),
    w.laterMany,
    w.openAll,
    ...Object.values(w.key),
    ...Object.values(w.rows).flatMap((r) => [r.title, r.blurb]),
  ];
}
