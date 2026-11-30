/**
 * Beat 6's steps on screen (#547): how the storm comes in, and how long its plate stays before the card opens. Pure: no
 * React, no three.js. Timing only; the storm's rules and words stay in the versioned plan and words files.
 *
 * Why this file: `STORM_FALL_MS` (1.4 s) lives in `starterPlanV3.ts` (re-exported by V4), which has been shown, so it is not edited (CLAUDE.md
 * rule 3). The fridge plate of the second storm ("The fridge broke. Pip's borrowed 10 coins.", seven words) needs longer
 * than 1.4 s for a young reader, so the second storm holds its plate for `FRIDGE_HOLD_MS` instead. No tap is added: the card
 * still opens by itself when the plate goes.
 */
import { STORM_FALL_MS } from "./starterPlanV5";

/** "coming": the "Storm coming" plate alone. "falling": the price has fallen and its plate is up. "in": the card is open. */
export type StormStep = "coming" | "falling" | "in";

/** The second storm's fridge plate stays this long before the card opens: seven words, read at a child's pace. */
export const FRIDGE_HOLD_MS = 3000;

/**
 * How long the "falling" plate stays up: a storm with a plate that says what changed (the fridge, or the rainy summer of
 * #549) holds it for `FRIDGE_HOLD_MS`; the price-only storm keeps its 1.4 s fall.
 */
export function fallMs(plated: boolean): number {
  return plated ? FRIDGE_HOLD_MS : STORM_FALL_MS;
}

/**
 * Where the storm starts when its card is next. Straight from the price card it plays the whole sequence. Arriving any other
 * way (a reload, walking back in) the price has already fallen: the price-only storm opens its card at once, but a storm
 * with a plate (the fridge, the rain) still shows it first, because the plate is the only place that says what changed.
 */
export function stormStart(fromPrice: boolean, plated: boolean): StormStep {
  if (fromPrice) return "coming";
  return plated ? "falling" : "in";
}

