/**
 * Beat 6's steps on screen (#547): how the storm comes in, and how long its plate stays before the card opens. Pure: no
 * React, no three.js. Timing only; the storm's rules and words stay in the versioned plan and words files.
 *
 * Why this file: `STORM_FALL_MS` (1.4 s) lives in `starterPlanV3.ts` (re-exported by V4), which has been shown, so it is not edited (CLAUDE.md
 * rule 3). The fridge plate of the second storm ("The fridge broke. Pip's borrowed 10 coins.", seven words) needs longer
 * than 1.4 s for a young reader, so the second storm holds its plate for `FRIDGE_HOLD_MS` instead. No tap is added: the card
 * still opens by itself when the plate goes.
 */
import { STORM_FALL_MS } from "./starterPlanV4";

/** "coming": the "Storm coming" plate alone. "falling": the price has fallen and its plate is up. "in": the card is open. */
export type StormStep = "coming" | "falling" | "in";

/** The second storm's fridge plate stays this long before the card opens: seven words, read at a child's pace. */
export const FRIDGE_HOLD_MS = 3000;

/** How long the "falling" plate stays up: the fridge plate in the second storm, the 1.4 s fall in the first. */
export function fallMs(second: boolean): number {
  return second ? FRIDGE_HOLD_MS : STORM_FALL_MS;
}

/**
 * Where the storm starts when its card is next. Straight from the price card it plays the whole sequence. Arriving any other
 * way (a reload, walking back in) the price has already fallen: the first storm opens its card at once, but the second
 * storm still shows its fridge plate first, because the plate is the only place that says why the debt grew.
 */
export function stormStart(fromPrice: boolean, second: boolean): StormStep {
  if (fromPrice) return "coming";
  return second ? "falling" : "in";
}

