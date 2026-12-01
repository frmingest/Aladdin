import { describe, expect, it } from "vitest";
import { BOOK_KEYS_WORDS, bookKeysStrings, lockWords } from "./bookKeysWordsV1";
import { GATE_WORDS } from "./guideWordsV3";

const words = (t: string) => t.split(/\s+/).filter(Boolean).length;
const sentences = (t: string) => t.split(/(?<=[.!?])\s+/).filter(Boolean);
const BANNED = /\b(hold|sell|sold|buy|bought|pay|paid|trade)\w*/i;

describe("book keys words v1 (#551)", () => {
  it("every sentence is short and plain, with no trade word and no number", () => {
    for (const t of bookKeysStrings()) {
      for (const sn of sentences(t)) expect(words(sn), sn).toBeLessThan(12);
      expect(t, t).not.toMatch(BANNED);
      expect(t, t).not.toMatch(/\d/);
    }
  });

  it("a shut door names the page that opens it, by its Book title", () => {
    expect(lockWords({ kind: "page", page: "storms" })).toEqual({ plate: "Needs a Book page", note: 'Earn "Storms" in the practice yard.' });
    expect(lockWords({ kind: "page", page: "why" }).note).toBe('Earn "Write it down" in the practice yard.');
    expect(lockWords({ kind: "page", page: "room" }).note).toBe('Earn "Room to be wrong" in the practice yard.');
  });

  it("during the practice the door keeps V1's words; after it, the expert doors say Later", () => {
    expect(lockWords({ kind: "practice" })).toEqual({ plate: GATE_WORDS.afterPractice, note: GATE_WORDS.doorNote });
    expect(lockWords({ kind: "later", missing: ["moat"] })).toEqual({ plate: BOOK_KEYS_WORDS.later, note: 'Earn "Moat" to open.' });
    // More than one missing: the first five, never "the Book is full" (it has a sixth page).
    expect(lockWords({ kind: "later", missing: ["moat", "storms"] }).note).toBe("Opens with your first five Book pages.");
  });
});
