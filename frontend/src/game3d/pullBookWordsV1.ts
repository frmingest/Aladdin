/**
 * The words of "pull a book" in the Hall of Records, version 1 (2026-12-01; #551). Game voice: short, plain, for the player's
 * act. Today's flag uses the tower shelf's own words (`shelfSignsV2.ts` WHY_WORDS), so a flag reads the same everywhere. A
 * change once shown is a new file (CLAUDE.md rule 3).
 */
import { WHY_WORDS } from "./shelfSignsV2";
import type { TodayFlag } from "./pullBook";

export const PULL_BOOK_WORDS = {
  prompt: "Press E to pull a book",
  /** The card's rows. */
  then: "Your why then",
  wrongIf: "Wrong if",
  today: "Your tower today",
  /** No "wrong if" was written with that decision. */
  noWrongIf: "Not written",
  /** The fortress has not been read yet: no flag is guessed. */
  notRead: "Not read yet",
  written: (date: string) => `Written ${date}`,
  next: "Next book",
  readAll: "Read the whole Hall",
  close: "Put it back",
  gone: "No tower now",
  /** An older book: the flag is about a newer why. */
  newer: (date: string) => `A newer why since ${date}`,
  /** The book wears a ribbon on the shelf. */
  owed: "Look-back owed",
} as const;

/** Today's flag in words: the tower shelf's own line, or "No tower now". */
export function flagWords(flag: TodayFlag | null): string {
  if (flag === null) return PULL_BOOK_WORDS.notRead;
  if (typeof flag === "object") return PULL_BOOK_WORDS.newer(flag.newer);
  return flag === "gone" ? PULL_BOOK_WORDS.gone : WHY_WORDS[flag];
}

export function pullBookStrings(): string[] {
  const w = PULL_BOOK_WORDS;
  return [w.prompt, w.then, w.wrongIf, w.today, w.noWrongIf, w.notRead, w.written("2026-01-01"), w.next, w.readAll, w.close, w.gone, w.newer("2026-01-01"), w.owed];
}
