/**
 * Trial by combat with Marlie Chunger (#566), rules version 1. Pure: no three.js, no React, no clock. The page steps it
 * with the time that passed and what you pressed, and it answers with the new state and what just happened.
 *
 * How a round goes. Marlie guards and winds up behind his shield (your strikes clang off), swings, then is open for a
 * moment while he recovers. Hold Block when his swing lands and you take nothing; raise it just before the swing (a parry)
 * and he staggers, wide open for longer. Hide behind plain blocks too long and his third one in a row bashes through.
 * The angrier he gets (the fewer hearts he has left), the shorter his guard and wind-up.
 *
 * Game rules are a versioned file (CLAUDE.md rule 3): once shown to Faiz, a change is `duelV2.ts`, never an edit here.
 */

export const DUEL_RULES_VERSION = "v1";

/** Hearts at the start. You get fewer than he does: he is the one who has to be taught a lesson. */
export const PLAYER_HEARTS = 3;
export const MARLIE_HEARTS = 5;

/** Seconds of Marlie shouting before the first swing ("En garde ... Fight!"). */
export const COUNTDOWN_SECONDS = 3;
/** Your swing: it lands this long after you press, and you can swing again this long after you press. */
export const SWING_LANDS = 0.3;
export const SWING_COOLDOWN = 0.55;
/** Block raised this close before his swing lands is a parry. */
export const PARRY_WINDOW = 0.3;
/** How long he staggers after a parry, and how long he is open after a swing that did not get parried. */
export const STAGGER_SECONDS = 1.4;
export const RECOVER_SECONDS = 0.7;
/** His wind-up at full hearts, how much it shortens per heart he has lost, and the shortest it gets. */
export const WINDUP_START = 1.0;
export const WINDUP_STEP = 0.08;
export const WINDUP_MIN = 0.62;
/** His guard lasts between these two, picked by the seeded dice (shorter as he loses hearts). */
export const GUARD_MIN = 0.9;
export const GUARD_MAX = 1.7;
/** Plain (late-less) blocks in a row before his swing bashes through anyway: holding Block is not a way to win. */
export const BASH_AFTER = 3;

export type DuelPhase = "countdown" | "fight" | "won" | "lost" | "yielded";
/** What Marlie is doing during the fight. */
export type MarlieStance = "guard" | "windup" | "recover" | "stagger";

export interface DuelState {
  phase: DuelPhase;
  /** Seconds left in this phase (countdown) or in Marlie's stance (fight). */
  timer: number;
  /** How long his current stance lasts in all (the wind-up bar fills against it). */
  stanceLength: number;
  stance: MarlieStance;
  playerHearts: number;
  marlieHearts: number;
  /** Seconds until your swing lands; null when you are not swinging. */
  swingLands: number | null;
  /** Seconds until you may swing again. */
  cooldown: number;
  /** How long Block has been held; null when it is not held. */
  blockHeld: number | null;
  /** The dice: a small seeded generator, so the same seed and presses always give the same fight. */
  seed: number;
  /** Hits landed on him and blows you parried, for the end card. */
  hitsLanded: number;
  parries: number;
  /** Plain blocks in a row (a parry or a hit resets it). */
  plainBlocks: number;
}

/** What you pressed since the last step. `strike` is a press (once), `block` is held. */
export interface DuelInput {
  strike: boolean;
  block: boolean;
}

export type DuelEvent =
  | "fight" // the countdown is over
  | "swing" // you swing
  | "hit" // your swing lands on him
  | "clang" // your swing hits his shield
  | "windup" // he starts his wind-up
  | "blocked" // his swing hits your raised sword
  | "parried" // ...and you raised it just in time: he staggers
  | "hurt" // his swing gets you
  | "bashed" // his swing breaks through a block you have hidden behind too long (you lose a heart)
  | "won"
  | "lost";

export interface DuelStep {
  state: DuelState;
  events: DuelEvent[];
}

/** mulberry32: a tiny seeded generator. Returns a number in [0, 1) and the next seed. */
export function dice(seed: number): [number, number] {
  let t = (seed + 0x6d2b79f5) | 0;
  const next = t;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return [((t ^ (t >>> 14)) >>> 0) / 4294967296, next];
}

/** His wind-up for this many hearts left: shorter as he gets angrier. */
export function windupFor(marlieHearts: number): number {
  const lost = MARLIE_HEARTS - marlieHearts;
  return Math.max(WINDUP_MIN, WINDUP_START - lost * WINDUP_STEP);
}

/** His guard for this many hearts left and this roll of the dice. */
export function guardFor(marlieHearts: number, roll: number): number {
  const anger = (MARLIE_HEARTS - marlieHearts) / MARLIE_HEARTS; // 0 calm .. near 1 furious
  const max = GUARD_MAX - (GUARD_MAX - GUARD_MIN) * anger * 0.6;
  return GUARD_MIN + (max - GUARD_MIN) * roll;
}

export function startDuel(seed = 1): DuelState {
  return {
    phase: "countdown",
    timer: COUNTDOWN_SECONDS,
    stanceLength: COUNTDOWN_SECONDS,
    stance: "guard",
    playerHearts: PLAYER_HEARTS,
    marlieHearts: MARLIE_HEARTS,
    swingLands: null,
    cooldown: 0,
    blockHeld: null,
    seed: seed | 0,
    hitsLanded: 0,
    parries: 0,
    plainBlocks: 0,
  };
}

/** You back down (or walk away mid-fight): the duel ends with nobody winning. */
export function yieldDuel(s: DuelState): DuelState {
  return s.phase === "countdown" || s.phase === "fight" ? { ...s, phase: "yielded", swingLands: null, blockHeld: null } : s;
}

/** True when his swing is coming: the moment to raise Block. The HUD shouts it, the screen reader hears it. */
export const isWindingUp = (s: DuelState): boolean => s.phase === "fight" && s.stance === "windup";
/** True when a strike would land right now: he is recovering or staggered, not behind his shield. */
export const isOpen = (s: DuelState): boolean => s.phase === "fight" && (s.stance === "recover" || s.stance === "stagger");
/** Where the parry window starts on the wind-up fuse, 0 to 1 (the HUD marks it). */
export const parryMark = (s: DuelState): number => (s.stanceLength > 0 ? Math.max(0, 1 - PARRY_WINDOW / s.stanceLength) : 1);
/** How far his wind-up has come, 0 to 1 (0 when he is not winding up). */
export const windupProgress = (s: DuelState): number =>
  isWindingUp(s) && s.stanceLength > 0 ? Math.min(1, Math.max(0, 1 - s.timer / s.stanceLength)) : 0;

function enterGuard(s: DuelState): void {
  const [roll, seed] = dice(s.seed);
  s.seed = seed;
  s.stance = "guard";
  s.timer = s.stanceLength = guardFor(s.marlieHearts, roll);
}

/**
 * One step of the fight. Long steps are cut into short ones, so a slow frame never lets his swing pass unblocked
 * between two looks at the Block key.
 */
export function stepDuel(prev: DuelState, dt: number, input: DuelInput): DuelStep {
  const events: DuelEvent[] = [];
  let s: DuelState = { ...prev };
  let left = Math.max(0, dt);
  // The press counts once, in the first slice.
  let strike = input.strike;
  do {
    const slice = Math.min(left, 1 / 30);
    s = stepSlice(s, slice, { strike, block: input.block }, events);
    strike = false;
    left -= slice;
  } while (left > 1e-9 && (s.phase === "countdown" || s.phase === "fight"));
  return { state: s, events };
}

function stepSlice(s: DuelState, dt: number, input: DuelInput, events: DuelEvent[]): DuelState {
  if (s.phase === "countdown") {
    s.timer -= dt;
    if (s.timer <= 0) {
      s.phase = "fight";
      enterGuard(s);
      events.push("fight");
    }
    return s;
  }
  if (s.phase !== "fight") return s;

  // Block: held or not. You cannot raise it in the middle of your own swing.
  if (input.block && s.swingLands === null) s.blockHeld = (s.blockHeld ?? 0) + dt;
  else s.blockHeld = null;

  // Your swing: a press starts one when you are free to; it lands a moment later.
  s.cooldown = Math.max(0, s.cooldown - dt);
  if (input.strike && s.cooldown === 0 && s.swingLands === null && !input.block) {
    s.swingLands = SWING_LANDS;
    s.cooldown = SWING_COOLDOWN;
    events.push("swing");
  }
  if (s.swingLands !== null) {
    s.swingLands -= dt;
    if (s.swingLands <= 0) {
      s.swingLands = null;
      if (!isOpen(s)) events.push("clang");
      else {
        s.marlieHearts -= 1;
        s.hitsLanded += 1;
        events.push("hit");
        if (s.marlieHearts <= 0) {
          s.marlieHearts = 0;
          s.phase = "won";
          events.push("won");
          return s;
        }
      }
    }
  }

  // Marlie.
  s.timer -= dt;
  if (s.timer > 0) return s;
  switch (s.stance) {
    case "guard":
      s.stance = "windup";
      s.timer = s.stanceLength = windupFor(s.marlieHearts);
      events.push("windup");
      break;
    case "windup": {
      // His swing lands now.
      if (s.blockHeld !== null && s.blockHeld <= PARRY_WINDOW) {
        s.parries += 1;
        s.plainBlocks = 0;
        events.push("parried");
        s.stance = "stagger";
        s.timer = s.stanceLength = STAGGER_SECONDS;
      } else if (s.blockHeld !== null && s.plainBlocks + 1 < BASH_AFTER) {
        s.plainBlocks += 1;
        events.push("blocked");
        s.stance = "recover";
        s.timer = s.stanceLength = RECOVER_SECONDS;
      } else {
        const bashed = s.blockHeld !== null;
        s.plainBlocks = 0;
        s.playerHearts -= 1;
        s.swingLands = null; // knocked out of your own swing
        events.push(bashed ? "bashed" : "hurt");
        if (s.playerHearts <= 0) {
          s.playerHearts = 0;
          s.phase = "lost";
          events.push("lost");
          return s;
        }
        s.stance = "recover";
        s.timer = s.stanceLength = RECOVER_SECONDS;
      }
      break;
    }
    case "recover":
    case "stagger":
      enterGuard(s);
      break;
  }
  return s;
}
