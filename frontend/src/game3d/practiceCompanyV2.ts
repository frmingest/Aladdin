/**
 * The practice company, version 2 (2026-11-30; #549, "Close the loop" step 2). Pip's Lemonade with one more storm.
 *
 * Why a new version: `practiceCompanyV1.ts` has been shown and played, so a new number is a new file (CLAUDE.md rule 3).
 * Every V1 number is here unchanged, taken from V1, not copied. V2 adds one number, `rainyLeftOver`: the third storm is a
 * rainy summer, and Pip's money left over that year falls from 10 coins to 4. Nothing else about the stand changes: it owes
 * the same 5 coins, the recipe is still secret, and every price falls 30% as in the other storms.
 *
 * What one rainy summer does not move: the three guesses of what a piece is worth (low 8, middle 10, high 12). They are a
 * guess about many years, and one wet summer is one year. So the room to be wrong is the same coins as in the first storm.
 * The walls are worked out by V1's real rule (`wallFor`): 5 owed against 4 made is 1.25 years, so granite goes to brick,
 * and interest cover stays 8x. A test pins that the rule, not a hand-typed tier, makes the brick.
 *
 * Pure data and maths: no three.js, no React, no network.
 */
import { PIP as PIP_V1, landFor, practiceTiers as tiersV1, wallFor } from "./practiceCompanyV1";
import type { PracticeTiers } from "./practiceCompanyV1";

export { V1_WALL, landFor, wallFor } from "./practiceCompanyV1";
export type { PracticeLand, PracticeTiers, PracticeWall } from "./practiceCompanyV1";

export const PRACTICE_COMPANY_VERSION = "v2";

/** Pip's Lemonade: V1's numbers, plus the rainy summer's money left over. */
export const PIP = {
  ...PIP_V1,
  /** The third storm ("Play again", the second replay): rain all summer, so Pip's made this much, not 10. */
  rainyLeftOver: 4,
} as const;

/** The four storms' worth of Pip's numbers the yard can show: before any storm, and after each of the three. */
export type PracticeWhen = "calm" | "price" | "fridge" | "rainy";

/** What the real rules make of Pip's numbers, plus what it made in the last year (the storms differ in that too). */
export interface PracticeTiersV2 extends PracticeTiers {
  /** Money left over in the last year: 10, or 4 after the rainy summer. */
  earnings: number;
  /** Interest paid each year: 0.5, or 1.5 after the fridge loan. */
  interest: number;
}

const tenth = (n: number): number => Math.round(n * 10) / 10;
const hundredth = (n: number): number => Math.round(n * 100) / 100;
const LAST_YEAR = PIP.leftOver[PIP.leftOver.length - 1];

/**
 * Pip's numbers at each point. "calm", "price" and "fridge" are V1's own `practiceTiers("calm" | "storm" | "secondStorm")`,
 * unchanged. "rainy" is new: the same loan and worth as calm, the price fallen 30%, and 4 coins made, which the real wall
 * rule turns into brick.
 */
export function practiceTiers(when: PracticeWhen = "calm"): PracticeTiersV2 {
  if (when !== "rainy") {
    const v1 = tiersV1(when === "calm" ? "calm" : when === "price" ? "storm" : "secondStorm");
    const interest = tenth((PIP.interest / PIP.owes) * v1.owes);
    return { ...v1, earnings: LAST_YEAR, interest };
  }
  const earnings = PIP.rainyLeftOver;
  const worth = { ...PIP.worth };
  const price = tenth(PIP.price * (1 - PIP.stormFall));
  const room = tenth(worth.middle - price);
  return {
    wall: wallFor(PIP.owes - PIP.cash, earnings, PIP.interest),
    moat: PIP.moat,
    land: landFor(price, worth),
    price,
    room,
    roomShare: hundredth(room / worth.middle),
    owes: PIP.owes,
    worth,
    earnings,
    interest: PIP.interest,
  };
}
