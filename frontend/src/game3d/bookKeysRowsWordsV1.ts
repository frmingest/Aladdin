/**
 * The "Where to?" rows of the keys from the Book, version 1 (2026-12-01; #551): the two places a Book page opens that have
 * no flat page of their own. Kept apart from `bookKeysWordsV1.ts` so the parity register can read them without the starter's
 * words. Game voice: short and plain, no number. A change once shown is a new file (CLAUDE.md rule 3).
 */
export const BOOK_KEYS_ROWS = {
  drill: { title: "Storm Drill", blurb: "Test your towers in a pretend storm." },
  quarter: { title: "Market Quarter", blurb: "Walk the street of companies you watch." },
} as const;
