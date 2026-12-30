import { describe, expect, it } from "vitest";
import { ROOM_SPAWN, nearestShelf } from "./libraryRoom";
import { SHOW_OF_PAGE, showReached, showSpotAt } from "./libraryShow";
import { STARTER_WORDS, STARTER_WORDS_VERSION, addedBookStrings } from "./starterWordsV6";
import { STARTER_WORDS as V5 } from "./starterWordsV5";
import { SHELF_SIGN } from "./shelfSignsV2";
import { WALL_STONE_WORDS } from "./wallStoneWordsV2";
import { WALL_STONE_WORDS as STONE_V1 } from "./wallStoneWordsV1";

const BANNED_RE = /\b(hold|sell|sold|buy|bought|pay|paid|trade)\w*/i;

describe("Show me, in the library (#610)", () => {
  it("rings the spot where that shelf offers itself, and not from where you arrive", () => {
    for (const id of Object.values(SHOW_OF_PAGE)) {
      expect(nearestShelf(showSpotAt(id))?.id).toBe(id);
      expect(showReached(id, showSpotAt(id))).toBe(true);
      expect(showReached(id, ROOM_SPAWN)).toBe(false);
    }
  });
});

describe("starter words v6 and card words v2 (#610)", () => {
  it("changes only the Book's lines about real towers", () => {
    expect(STARTER_WORDS_VERSION).toBe("v6");
    const { book, ...rest } = STARTER_WORDS;
    const { book: old, ...restOld } = V5;
    expect(rest).toEqual(restOld);
    for (const id of Object.keys(old.pages) as (keyof typeof old.pages)[]) expect({ ...book.pages[id], real: undefined }).toEqual({ ...old.pages[id], real: undefined });
    expect({ ...WALL_STONE_WORDS, card: null, bookPage: null }).toEqual({ ...STONE_V1, card: null, bookPage: null });
  });
  it("points at shelves that exist by the names on their signs, never at the old land", () => {
    expect(STARTER_WORDS.book.pages.room.real).toContain(SHELF_SIGN.land.replace("The ", ""));
    expect(STARTER_WORDS.book.pages.storms.real).toContain(SHELF_SIGN.storm.replace("The ", ""));
    for (const s of [...addedBookStrings(), WALL_STONE_WORDS.card.resultNoPage("granite")]) {
      expect(s).not.toMatch(/stone|post|water|Press|Tap|moss/i);
      expect(s).not.toMatch(BANNED_RE);
      for (const sentence of s.split(/(?<=[.!?])\s+/)) expect(sentence.split(/\s+/).length, sentence).toBeLessThan(12);
    }
  });
});
