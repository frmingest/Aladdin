import { describe, expect, it } from "vitest";
import { STARTER_WORDS as V4 } from "./starterWordsV4";
import { STARTER_WORDS, STARTER_WORDS_VERSION, addedBookStrings } from "./starterWordsV5";
import { WALL_STONE_WORDS as W } from "./wallStoneWordsV1";

const words = (s: string) => s.split(/\s+/).filter(Boolean).length;
const sentences = (s: string) => s.split(/(?<=[.!?…:])\s+/).filter(Boolean);
/** The same banned list as the V4 test: no buy, sell, hold, pay or trade wording (any ending). */
const BANNED_RE = /\b(stay|run|ride|ride out|weather it|keep it|cost|costs)\b|\b(hold|sell|sold|buy|bought|pay|paid|trade)\w*/i;
const GROWN_UP = /net debt|ebitda|bear case|bull case|base case|margin of safety|valuation|dividend|p\/e|mr\.? market|bear market|thesis/i;

/** Every line the stone, its prompt and the card can put on screen (sample numbers in the templates). */
const stoneAndCard = [
  W.walls("brick"),
  W.fogLine,
  W.none,
  W.noneLine,
  W.knock,
  W.years(1.4),
  W.netCash,
  W.noMoney,
  W.ownMoney(8),
  W.cover(2.1),
  W.age(140),
  W.never,
  W.prompt,
  W.read,
  W.card.title,
  W.card.taught.text,
  W.card.miss(W.years(1.4)).text,
  W.card.result("granite"),
  W.card.resultNoPage("granite"),
  W.showHere,
  W.card.page,
  W.ruler.netCash("basalt"),
  W.ruler.upTo("granite", 1),
  W.ruler.upToOrStronger("brick", 2.5),
  W.ruler.between("brick", 1, 2.5),
  W.ruler.over("rotted", 4),
  W.ruler.overOrWeaker("timber", 2.5),
];

describe("starter words v5 (#550): the Book's real lines, Show me, and the stone", () => {
  it("is version v5 and leaves every V4 string but the three Press T lines as they were", () => {
    expect(STARTER_WORDS_VERSION).toBe("v5");
    const { book, ...rest } = STARTER_WORDS;
    const { book: bookV4, ...restV4 } = V4;
    expect(rest).toEqual(restV4);
    for (const id of ["room", "why", "check"] as const) expect(book.pages[id]).toEqual(bookV4.pages[id]);
    for (const id of ["walls", "moat", "storms"] as const) {
      expect(book.pages[id].real).not.toMatch(/Press|Tap/);
      expect({ ...book.pages[id], real: undefined }).toEqual({ ...bookV4.pages[id], real: undefined });
    }
  });

  it("every sentence is under 12 words", () => {
    for (const s of [...addedBookStrings(), ...stoneAndCard]) for (const sentence of sentences(s)) expect(words(sentence), sentence).toBeLessThan(12);
  });

  it("no buy, sell, hold or pay wording, and no grown-up word on a face", () => {
    for (const s of [...addedBookStrings(), ...stoneAndCard]) {
      expect(BANNED_RE.test(s), s).toBe(false);
      expect(s, s).not.toMatch(GROWN_UP);
    }
  });

  it("puts the grown-up word only on the Book page's grown-up line", () => {
    expect(STARTER_WORDS.book.realPage.grownUp).toMatch(GROWN_UP);
  });

  it("the card's screen stays under 35 words: tag, taught line, title, the number and the ruler (its rows are the choices)", () => {
    const screen = [W.card.taught.text, W.card.title, W.years(1.4), W.ruler.upToOrStronger("brick", 2.5), W.ruler.between("timber", 2.5, 4), W.ruler.over("rotted", 4)];
    expect(screen.reduce((a, s) => a + words(s), 0)).toBeLessThanOrEqual(35);
  });
});
