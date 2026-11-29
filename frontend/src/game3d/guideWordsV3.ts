/**
 * Words for the newcomer gate and the two real steps after the practice (version 3 of the Guide's words, 2026-11-29; #497).
 * Spec: `docs/game/game3d-starter-level-spec-2026-11-22.md` sections 2, 5 and 7.
 *
 * What is new against `guideWordsV2.ts` (left untouched): First Steps is absorbed by the starter. Its "meet", "visit Sal" and
 * "read the sky" steps are taught in the practice yard, so a browser that has not started First Steps gets only the two
 * steps that need real data, a stall and a why. Plus the gate's own words: "Skip practice", the "After practice" door plate
 * and the "Practice yard" row in "Where to?".
 *
 * Game voice: short, plain, one idea a line, written for the player's act. No buy or sell wording, no count, no cheer.
 */
export const GUIDE_WORDS_VERSION = "v3";

export const GATE_WORDS = {
  /**
   * The skip control's name: in the yard it is read by screen readers and shown as a hover tip on the mark; at an "After
   * practice" door it is a small button of its own under the plate (never what E does there).
   */
  skip: "Skip practice",
  /**
   * In the yard the control beside the practice tag is this mark alone: several yard screens already carry 35 words, the cap.
   * One tap, no confirm.
   */
  skipMark: "⏭",
  /**
   * An expert door for a newcomer: the plate says "After practice" and E does nothing there, so a player who presses E to
   * see what a door is never drops the practice by habit (review, #497). Skip is its own button under the plate.
   */
  afterPractice: "After practice",
  doorNote: "Finish or skip the practice first.",
  /** The "Where to?" place and its one door, listed first for everyone. */
  yardPlace: { title: "Practice yard", will: "a made-up shop to learn on" },
  yardDoor: { title: "Practice yard", blurb: "Learn the ideas here, then use them on your towers." },
} as const;

export const REAL_WORDS = {
  title: "Real steps",
  lead: "Now with real companies.",
  steps: {
    stall: { title: "Stock a stall", goal: "Pick a company at Sal's. It gets a stall.", where: "Sal's stand, by the gate." },
    why: { title: "Write your first why", goal: "Write one why at the desk. Then say what proves you wrong.", where: "The desk, by the keep door." },
  },
  done: "Both done. The quests below are the long game.",
  donePill: "done",
  todoPill: "next",
} as const;

export type RealStepId = keyof typeof REAL_WORDS.steps;
export const REAL_STEP_ORDER: readonly RealStepId[] = ["stall", "why"];

/** Every string a player can see from this file, for the voice and banned-word tests. */
export function gateStrings(): string[] {
  const steps = REAL_STEP_ORDER.flatMap((id) => Object.values(REAL_WORDS.steps[id]));
  return [
    GATE_WORDS.skip,
    GATE_WORDS.afterPractice,
    GATE_WORDS.doorNote,
    GATE_WORDS.yardPlace.title,
    GATE_WORDS.yardPlace.will,
    GATE_WORDS.yardDoor.title,
    GATE_WORDS.yardDoor.blurb,
    REAL_WORDS.title,
    REAL_WORDS.lead,
    REAL_WORDS.done,
    ...steps,
  ];
}
