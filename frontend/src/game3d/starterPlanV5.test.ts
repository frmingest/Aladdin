import { describe, expect, it } from "vitest";
import { PIP, practiceTiers, wallFor } from "./practiceCompanyV2";
import { PIP as PIP_V1, practiceTiers as tiersV1 } from "./practiceCompanyV1";
import {
  CHECKS,
  LOOK_CHOICES,
  PAGES,
  STORMS,
  STORM_RIGHT,
  WRONG_IF_MATCH,
  answerCheck,
  answerLook,
  atEnd,
  bannerUp,
  bellRings,
  bookFull,
  earnedShown,
  emptyStarter,
  factPointedAt,
  flagOf,
  gaugeOf,
  goalOf,
  lookLeft,
  lookMiss,
  lookWaiting,
  nextStorm,
  owesShown,
  parseStarter,
  pickCompany,
  pickWhy,
  playAgain,
  plainSeen,
  priceOf,
  sheetOf,
  stormOf,
  wallsOf,
  whyWaiting,
  worthOf,
} from "./starterPlanV5";
import type { StarterSaved, WhyChip, WrongChip } from "./starterPlanV5";

/** Plays the four checks right (the storm's right answer is this run's). */
function throughChecks(s: StarterSaved): StarterSaved {
  let t = pickCompany({ ...s, run: { ...s.run, beat: "pick" } });
  t = answerCheck(t, "walls", "granite").saved;
  t = answerCheck(t, "moat", "recipe").saved;
  t = answerCheck(t, "price", CHECKS.price.right).saved;
  t = answerCheck(t, "storm", STORM_RIGHT[stormOf(t.run)]).saved;
  return t;
}

/** A whole first run, pinned with this why. */
function firstRun(why: WhyChip = "money", wrong: WrongChip = "owing"): StarterSaved {
  let s = throughChecks(emptyStarter());
  s = pickWhy(s, why).saved;
  return pickWhy(s, wrong).saved;
}

describe("practice company v2 (#549): the rainy summer, by the real rules", () => {
  it("keeps every V1 number and adds only the rainy summer's 4 coins", () => {
    const { rainyLeftOver, ...rest } = PIP;
    expect(rest).toEqual(PIP_V1);
    expect(rainyLeftOver).toBe(4);
  });

  it("calm, price and fridge are V1's own tiers unchanged", () => {
    expect(practiceTiers("calm")).toMatchObject(tiersV1("calm"));
    expect(practiceTiers("price")).toMatchObject(tiersV1("storm"));
    expect(practiceTiers("fridge")).toMatchObject(tiersV1("secondStorm"));
    expect(practiceTiers("fridge").interest).toBe(1.5);
  });

  it("the rainy summer: made 4, owes 5, walls brick by the real rule (1.25 years), price 4.9, worth unmoved", () => {
    const r = practiceTiers("rainy");
    expect(r).toMatchObject({ earnings: 4, owes: 5, wall: "brick", price: 4.9, land: "bargain", worth: { low: 8, middle: 10, high: 12 } });
    // The brick comes from the rule, not from a typed tier: the same rule with 10 made is granite.
    expect(wallFor(5, 4, 0.5)).toBe("brick");
    expect(wallFor(5, 10, 0.5)).toBe("granite");
    expect(r.room).toBe(5.1);
  });
});

describe("starter plan v5 (#549): three storms in a fixed order", () => {
  it("each storm's right answer is worked out from the numbers: price, owes, worse", () => {
    expect(STORM_RIGHT).toEqual({ price: "price", fridge: "owes", rainy: "worse" });
  });

  it("goes price, fridge, rainy, then round again", () => {
    expect(STORMS.map(nextStorm)).toEqual(["fridge", "rainy", "price"]);
    let s = firstRun();
    const seen: string[] = [stormOf(s.run)];
    for (let i = 0; i < 4; i++) {
      s = playAgain(s);
      seen.push(stormOf(s.run));
      s = throughChecks(s);
      // A carried why: "Check your why" comes before the end.
      expect(lookWaiting(s.run)).toBe(true);
      s = answerLook(s, bellRings(s.run) ? "again" : "stands").saved;
      if (whyWaiting(s.run)) s = pickWhy(pickWhy(s, "money").saved, "owing").saved;
      expect(atEnd(s.run)).toBe(true);
    }
    expect(seen).toEqual(["price", "fridge", "rainy", "price", "fridge"]);
  });

  it("the rainy summer: walls brick and Year 3 says 4 once the storm has come; owes and worth unmoved", () => {
    let s = playAgain(playAgain(throughReplay(playAgain(firstRun()))));
    // Two replays in: the third run is the rainy summer.
    expect(stormOf(s.run)).toBe("rainy");
    s = pickCompany(s);
    s = answerCheck(s, "walls", "granite").saved;
    expect(wallsOf(s.run)).toBe("granite");
    expect(earnedShown(s.run)).toBe(10);
    s = answerCheck(s, "moat", "recipe").saved;
    s = answerCheck(s, "price", CHECKS.price.right).saved;
    expect(s.run.beat).toBe("storm");
    expect(wallsOf(s.run)).toBe("brick");
    expect(earnedShown(s.run)).toBe(4);
    expect(owesShown(s.run)).toBe(5);
    expect(worthOf(s.run)).toBe("calm");
    expect(priceOf(s.run)).toBe(4.9);
    expect(gaugeOf(s.run)).toBe("bargain");
    // "Only the price" points at Year 3 here (it made 4, not 10); "It owes more now" at Owes.
    s = answerCheck(s, "storm", "price").saved;
    expect(factPointedAt(s.run)).toBe(2);
    const owes = answerCheck({ ...s, run: { ...s.run, picks: { ...s.run.picks, storm: [] } } }, "storm", "owes").saved;
    expect(factPointedAt(owes.run)).toBe(3);
    s = answerCheck(s, "storm", "worse").saved;
    expect(s.run.beat).toBe("why");
  });
});

/** Ends a replay the way its bell says, for set-up. */
function throughReplay(s: StarterSaved): StarterSaved {
  let t = throughChecks(s);
  t = answerLook(t, bellRings(t.run) ? "again" : "stands").saved;
  if (whyWaiting(t.run)) t = pickWhy(pickWhy(t, "money").saved, "owing").saved;
  return t;
}

describe("starter plan v5 (#549): Play again keeps your why", () => {
  it("carries the pinned why into the next run, and hangs it on the door once the tower stands", () => {
    const s = playAgain(firstRun("recipe", "copied"));
    expect(s.run).toEqual({ beat: "pick", picks: {}, storm: "fridge", carried: ["recipe", "copied"] });
    expect(sheetOf(s.run)).toBeNull();
    const t = pickCompany(s);
    expect(sheetOf(t.run)).toEqual(["recipe", "copied"]);
    expect(flagOf(t.run)).toBe("intact");
  });

  it("keeps the pages, finished, and puts an up banner away for good", () => {
    let s = firstRun();
    // Two misses at the storm in run 1 would lock Storms; here all five are held, so the banner is up.
    expect(bookFull(s)).toBe(true);
    expect(bannerUp(s)).toBe(true);
    s = playAgain(s);
    expect(s.banner).toBe("done");
    expect(s.finished).toBe(true);
    expect(s.pages).toEqual(["walls", "moat", "room", "storms", "why"]);
  });
});

describe("starter plan v5 (#549): the bell and Check your why", () => {
  it("the bell rings only when the storm is what the 'wrong if' named", () => {
    expect(WRONG_IF_MATCH).toEqual({ owing: "owes", customers: "worse", copied: null });
    const cases: [WrongChip, number, boolean][] = [
      ["owing", 1, true], // fridge: owes more
      ["customers", 1, false],
      ["copied", 1, false],
      ["customers", 2, true], // rainy: made less
      ["owing", 2, false],
      ["copied", 2, false],
    ];
    for (const [wrong, replays, rings] of cases) {
      let s = firstRun("money", wrong);
      s = playAgain(s);
      for (let i = 1; i < replays; i++) {
        // Keep the same "wrong if" on every replay: it still stands, or is re-pinned with the same chips.
        s = throughChecks(s);
        s = answerLook(s, bellRings(s.run) ? "again" : "stands").saved;
        if (whyWaiting(s.run)) s = pickWhy(pickWhy(s, "money").saved, wrong).saved;
        s = playAgain(s);
      }
      s = throughChecks(s);
      expect(bellRings(s.run), `${wrong} in ${stormOf(s.run)}`).toBe(rings);
      // The flag does not turn before the pick: the bell is the reveal, not a clue.
      expect(flagOf(s.run)).toBe("intact");
      expect(goalOf(s.run)).toBe("look");
    }
  });

  it("never rings in run 1, nor before the storm is answered", () => {
    const s = throughChecks(emptyStarter());
    expect(bellRings(s.run)).toBe(false);
    expect(lookWaiting(s.run)).toBe(false);
    let t = pickCompany(playAgain(firstRun("money", "owing")));
    t = answerCheck(t, "walls", "granite").saved;
    t = answerCheck(t, "moat", "recipe").saved;
    t = answerCheck(t, "price", CHECKS.price.right).saved;
    expect(t.run.beat).toBe("storm");
    expect(bellRings(t.run)).toBe(false);
  });

  it("bell rang: Look again first try earns the page, takes the sheet down, and a fresh why ends the run", () => {
    let s = throughChecks(playAgain(firstRun("money", "owing")));
    expect(whyWaiting(s.run)).toBe(false);
    const r = answerLook(s, "again");
    expect(r.outcome).toEqual({ kind: "done", choice: "again", page: "new" });
    s = r.saved;
    expect(s.pages).toContain("check");
    expect(sheetOf(s.run)).toBeNull();
    expect(flagOf(s.run)).toBe("review");
    expect(whyWaiting(s.run)).toBe(true);
    s = pickWhy(s, "price").saved;
    const pinned = pickWhy(s, "customers");
    expect(pinned.outcome).toEqual({ kind: "pinned", page: "held", banner: false });
    s = pinned.saved;
    expect(atEnd(s.run)).toBe(true);
    expect(sheetOf(s.run)).toEqual(["price", "customers"]);
    expect(flagOf(s.run)).toBe("intact");
    // The next run carries the fresh why.
    expect(playAgain(s).run.carried).toEqual(["price", "customers"]);
  });

  it("bell quiet: It still stands first try earns the page and ends the run with the carried why", () => {
    let s = throughChecks(playAgain(firstRun("recipe", "copied")));
    const r = answerLook(s, "stands");
    expect(r.outcome).toEqual({ kind: "done", choice: "stands", page: "new" });
    s = r.saved;
    expect(atEnd(s.run)).toBe(true);
    expect(s.run.picks.why).toEqual(["recipe", "copied"]);
    expect(flagOf(s.run)).toBe("intact");
    expect(bannerUp(s)).toBe(false);
  });

  it("a miss shows its hint and leaves only the other choice; the second pick moves on with the page locked", () => {
    let s = throughChecks(playAgain(firstRun("money", "owing")));
    const miss = answerLook(s, "stands");
    expect(miss.outcome).toEqual({ kind: "miss" });
    s = miss.saved;
    expect(lookMiss(s.run)).toBe("stands");
    expect(lookLeft(s.run)).toEqual(["again"]);
    expect(answerLook(s, "stands").outcome).toEqual({ kind: "ignored" });
    const done = answerLook(s, "again");
    expect(done.outcome).toEqual({ kind: "done", choice: "again", page: "locked" });
    expect(done.saved.pages).not.toContain("check");
  });

  it("a page already held reads held; an unknown choice is ignored", () => {
    let s = throughChecks(playAgain(firstRun("recipe", "copied")));
    s = { ...s, pages: [...s.pages, "check"] };
    expect(answerLook(s, "sell").outcome).toEqual({ kind: "ignored" });
    expect(answerLook(s, "stands").outcome).toEqual({ kind: "done", choice: "stands", page: "held" });
  });

  it("the banner asks only for V1's five pages: the check page is a replay's extra", () => {
    expect(PAGES).toEqual(["walls", "moat", "room", "storms", "why", "check"]);
    expect(LOOK_CHOICES).toEqual(["again", "stands"]);
    const s = { ...emptyStarter(), pages: ["walls", "moat", "room", "storms", "why"] } as StarterSaved;
    expect(bookFull(s)).toBe(true);
  });

  it("the Plain view's bell row shows only in a replay, after the storm", () => {
    expect(plainSeen(throughChecks(emptyStarter()).run).bell).toBe(false);
    expect(plainSeen(throughChecks(playAgain(firstRun())).run).bell).toBe(true);
  });
});

describe("starter plan v5 (#549): saved state", () => {
  it("reads V4's second storm as the fridge, and a damaged save as a fresh start", () => {
    const v4 = { pages: ["walls"], finished: true, skipped: false, run: { beat: "pick", picks: {}, second: true } };
    expect(parseStarter(JSON.stringify(v4)).run).toEqual({ beat: "pick", picks: {}, storm: "fridge" });
    expect(parseStarter("{broken")).toEqual(emptyStarter());
    expect(parseStarter("[1]")).toEqual(emptyStarter());
  });

  it("round-trips a replay at Check your why, carried why and look tries kept", () => {
    let s = throughChecks(playAgain(firstRun("money", "owing")));
    s = answerLook(s, "stands").saved;
    const back = parseStarter(JSON.stringify(s));
    expect(back).toEqual(s);
    expect(lookMiss(back.run)).toBe("stands");
  });

  it("a replay is only for a finished player: storm and carried why are dropped otherwise", () => {
    const raw = { pages: [], finished: false, skipped: false, run: { beat: "pick", picks: {}, storm: "rainy", carried: ["money", "owing"] } };
    expect(parseStarter(JSON.stringify(raw)).run).toEqual({ beat: "pick", picks: {} });
  });

  it("never skips Check your why: a saved end with a carried why and no look goes back to the card", () => {
    const s = throughChecks(playAgain(firstRun("money", "owing")));
    const forged = { ...s, run: { ...s.run, beat: "end", picks: { ...s.run.picks, why: ["money", "owing"] } } };
    const back = parseStarter(JSON.stringify(forged));
    expect(back.run.beat).toBe("why");
    expect(back.run.picks.why).toBeUndefined();
    expect(lookWaiting(back.run)).toBe(true);
  });

  it("a saved 'still stands' with no why pinned reads as the end with the carried why", () => {
    const s = throughChecks(playAgain(firstRun("recipe", "copied")));
    const forged = { ...s, run: { ...s.run, beat: "why", picks: { ...s.run.picks, look: ["stands"] } } };
    const back = parseStarter(JSON.stringify(forged));
    expect(atEnd(back.run)).toBe(true);
    expect(back.run.picks.why).toEqual(["recipe", "copied"]);
  });

  it("drops look tries that are not real choices, and an unknown page", () => {
    const s = throughChecks(playAgain(firstRun("money", "owing")));
    const forged = { ...s, pages: [...s.pages, "nope"], run: { ...s.run, picks: { ...s.run.picks, look: ["sell", "again"] } } };
    const back = parseStarter(JSON.stringify(forged));
    expect(back.pages).not.toContain("nope");
    expect(back.run.picks.look).toEqual(["again"]);
    expect(whyWaiting(back.run)).toBe(true);
  });
});
