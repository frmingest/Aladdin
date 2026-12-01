/**
 * Trial by combat (#566), words version 1: what Marlie Chunger says, and the duel's buttons and calls. Game voice:
 * short, plain, playful. His rules are his own blunt lines (written for the character, not quotes), and none of them is
 * advice about any holding. Once shown to Faiz, a change is `duelWordsV2.ts`, never an edit here (CLAUDE.md rule 3).
 */
import type { DuelEvent } from "./duelV1";

export const DUEL_WORDS_VERSION = "v1";

/** The rule he states when you talk to him. One at a time, a new one after each duel. */
export const MARLIE_RULES: readonly string[] = [
  "Most people should do nothing, most of the time. Sitting still is a skill.",
  "Avoid being stupid first. Being brilliant can wait.",
  "Tell me who gets paid, and I'll tell you what happens.",
  "Turn every problem upside down. Ask how it fails.",
  "A great business at a fair price. Never a fair one at a great price.",
  "If you can't say why you own it in one line, it owns you.",
];

export const ruleFor = (turn: number): string => MARLIE_RULES[((turn % MARLIE_RULES.length) + MARLIE_RULES.length) % MARLIE_RULES.length];

export const DUEL_WORDS = {
  /** In his talk scroll, under what he says. */
  rulePrefix: "And remember:",
  challenge: "That's wrong!",
  /** He gets angry. */
  angryTitle: "Trial by combat!",
  angry: ["Wrong? WRONG?", "Nobody calls me wrong in my own courtyard. Draw your sword!"],
  backDown: "Back down",
  countdown: (secondsLeft: number): string => (secondsLeft > 2 ? "En garde…" : secondsLeft > 1 ? "Ready…" : "Steady…"),
  fight: "Fight!",
  /** The two buttons, with their keys. */
  strike: "Strike",
  strikeKey: "J",
  block: "Block",
  blockKey: "K",
  /** Under his angry words: how to fight, once, while he counts down. */
  howTo: "Strike when he's open. Block his swing; block late, at the mark, to parry.",
  you: "You",
  him: "Marlie",
  /** The call over his head while he winds up: the cue to block. */
  windupCall: "Block!",
  openCall: "He's open!",
  /** The end card. */
  wonTitle: "You win!",
  won: "Fine. FINE. You win. I'm still right, mind you.",
  lostTitle: "Marlie wins",
  lost: "Told you. Go sit with that a while.",
  yieldedTitle: "You backed down",
  yielded: "Hah. Thought so.",
  score: (hits: number, parries: number): string => `${hits} ${hits === 1 ? "hit" : "hits"} landed, ${parries} ${parries === 1 ? "parry" : "parries"}`,
  rematch: "Rematch",
  walkAway: "Walk away",
} as const;

/** The short call the HUD shows (and a screen reader hears) for each thing that happens. Null: say nothing. */
export const EVENT_CALL: Readonly<Record<DuelEvent, string | null>> = {
  fight: "Fight!",
  swing: null,
  hit: "Hit!",
  clang: "Clang! He blocked it.",
  windup: "He winds up. Block!",
  blocked: "Blocked.",
  parried: "Parried! He's wide open.",
  hurt: "Ouch. He got you.",
  bashed: "Too slow. Parry it!",
  won: "You win!",
  lost: "Marlie wins.",
};

/** What Marlie growls when you land a hit (one per heart he has lost). */
export const MARLIE_GROWLS: readonly string[] = ["Lucky.", "Hmph.", "That's not how it works!", "Stop that!", "…"];
