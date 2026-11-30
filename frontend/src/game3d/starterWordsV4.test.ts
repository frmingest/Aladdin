import { describe, expect, it } from "vitest";
import { STARTER_WORDS as V3, allStarterStrings as allV3, bookStrings as bookV3, plainStrings as plainV3 } from "./starterWordsV3";
import { STARTER_WORDS, STARTER_WORDS_VERSION, allStarterStrings, bookStrings, plainStrings, screensOfBeats } from "./starterWordsV4";

const words = (s: string) => s.split(/\s+/).filter(Boolean).length;
const sentences = (s: string) => s.split(/(?<=[.!?…])\s+/).filter(Boolean);
/** The V1 test's banned words: no buy, sell, hold, pay or trade wording (any ending), and no "ride it out"; plus "leave". */
const BANNED_RE = /\b(stay|run|ride|ride out|weather it|keep it|cost|costs)\b|\b(hold|sell|sold|buy|bought|pay|paid|trade)\w*/i;
const BANNED = { test: (s: string) => BANNED_RE.test(s.replace(/\bpays its debt\b/gi, "")) };
/** Grown-up words live only in a Book page's grown-up line and the Plain view, never on a card face. */
const GROWN_UP = /net debt|ebitda|bear case|bull case|base case|margin of safety|valuation|dividend|p\/e|mr\.? market|bear market|thesis/i;

describe("starter words v4 (#549): game voice over every string, the new ones included", () => {
  it("is version v4, and the helpers read V4's own words (the new strings are in them)", () => {
    expect(STARTER_WORDS_VERSION).toBe("v4");
    const all = allStarterStrings();
    for (const s of [STARTER_WORDS.rainy.plate, STARTER_WORDS.bell.rang, STARTER_WORDS.look.choices.again, STARTER_WORDS.book.pages.check.fact!]) expect(all).toContain(s);
    expect(plainStrings()).toContain(STARTER_WORDS.plain.storm3);
    expect(screensOfBeats().map((s) => s.beat)).toEqual(expect.arrayContaining(["rainy-plate", "rainy-card", "bell-rang", "look-card-owing", "look-miss-1", "look-result-again-1"]));
  });

  it("every sentence is under 12 words (cards, plates, labels, Book and Plain view)", () => {
    for (const s of [...allStarterStrings(), ...bookStrings(), ...plainStrings()]) for (const sentence of sentences(s)) expect(words(sentence), sentence).toBeLessThan(12);
  });

  it("no buy, sell, hold or pay wording anywhere", () => {
    for (const s of [...allStarterStrings(), ...bookStrings(), ...plainStrings()]) expect(BANNED.test(s), s).toBe(false);
  });

  it("no string this step adds says leave, exit or drop (V3's 'leave the practice yard' is about the place, and stays)", () => {
    const old = new Set([...allV3(), ...bookV3(), ...plainV3()]);
    const added = [...allStarterStrings(), ...bookStrings(), ...plainStrings()].filter((s) => !old.has(s));
    expect(added.length).toBeGreaterThan(20);
    for (const s of added) expect(s, s).not.toMatch(/\b(leave|leaving|exit|dump|drop|quit|get out)\b/i);
  });

  it("no grown-up word on any card face, plate or label", () => {
    for (const s of allStarterStrings()) expect(s, s).not.toMatch(GROWN_UP);
  });

  it("at most 35 words on screen in any beat, the rainy summer, the bell and the card included", () => {
    for (const { beat, strings } of screensOfBeats()) {
      const n = strings.reduce((a, s) => a + words(s), 0);
      expect(n, beat).toBeLessThanOrEqual(35);
    }
  });

  it("no Book string counts anything", () => {
    for (const s of bookStrings()) expect(s, s).not.toMatch(/\d+\s*of\s*\d+|\d+\s*\/\s*\d+/i);
  });

  it("'Look again' and 'It still stands' never say what to do with the stand", () => {
    for (const s of Object.values(STARTER_WORDS.look.choices)) expect(s).not.toMatch(/sell|leave|out|go|drop|quit/i);
  });
});

describe("starter words v4 (#549): what it adds, and V3 left as it was", () => {
  it("keeps every V3 string: only new keys, and the check page written", () => {
    const { goal, plain, book, ...rest } = STARTER_WORDS;
    for (const [k, v] of Object.entries(V3)) if (!["goal", "plain", "book"].includes(k)) expect((rest as Record<string, unknown>)[k], k).toEqual(v);
    expect({ ...goal, look: undefined }).toEqual({ ...V3.goal, look: undefined });
    for (const [k, v] of Object.entries(V3.plain)) if (k !== "rows") expect((plain as Record<string, unknown>)[k], k).toEqual(v);
    for (const id of ["walls", "moat", "room", "storms", "why"] as const) expect(book.pages[id]).toEqual(V3.book.pages[id]);
  });

  it("the rainy summer says Pip's exact numbers: made 4 not 10, still owes 5, price 4.9", () => {
    expect(STARTER_WORDS.rainy.plate).toBe("Rain all summer. Pip's made 4 coins, not 10.");
    expect(STARTER_WORDS.factsRainy).toEqual([["Year 1: 6", "coins left over"], ["Year 2: 8"], ["Year 3: 4", "rain all summer"], ["Owes: 5 coins"]]);
    expect(STARTER_WORDS.rainy.hints.price.text).toBe("Made 4, not 10. Look again.");
    expect(STARTER_WORDS.rainy.hints.owes.text).toBe("Still owes 5. Look again.");
    expect(STARTER_WORDS.plain.storm3).toBe("Every price fell 30%: 4.9 coins. Rain all summer: made 4.");
    expect(STARTER_WORDS.plain.walls3).toBe("Brick. Owes 5. Made 4 last year. More than one year: brick.");
    expect(STARTER_WORDS.plain.leftOver3).toBe("Year 1: 6 coins. Year 2: 8. Year 3: 4.");
  });

  it("the card reads your own 'wrong if' back to you", () => {
    expect(STARTER_WORDS.look.line("owing").text).toBe("Wrong if: It starts owing a lot. Did that happen?");
    expect(STARTER_WORDS.look.line("customers").text).toBe("Wrong if: Customers stop coming. Did that happen?");
  });
});
