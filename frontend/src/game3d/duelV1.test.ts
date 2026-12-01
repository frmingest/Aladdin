import { describe, expect, it } from "vitest";
import {
  BASH_AFTER,
  COUNTDOWN_SECONDS,
  MARLIE_HEARTS,
  PARRY_WINDOW,
  PLAYER_HEARTS,
  SWING_LANDS,
  WINDUP_MIN,
  WINDUP_START,
  dice,
  guardFor,
  isOpen,
  isWindingUp,
  parryMark,
  startDuel,
  stepDuel,
  windupFor,
  windupProgress,
  yieldDuel,
} from "./duelV1";
import type { DuelEvent, DuelInput, DuelState } from "./duelV1";

const IDLE: DuelInput = { strike: false, block: false };

/** Run the fight in small steps until `until` says stop (or a time limit), collecting every event. */
function run(s: DuelState, input: (s: DuelState) => DuelInput, until: (s: DuelState, e: DuelEvent[]) => boolean, limit = 60) {
  const events: DuelEvent[] = [];
  for (let t = 0; t < limit; t += 1 / 60) {
    const step = stepDuel(s, 1 / 60, input(s));
    s = step.state;
    events.push(...step.events);
    if (until(s, step.events)) break;
  }
  return { s, events };
}

const fightNow = (seed = 7) => stepDuel(startDuel(seed), COUNTDOWN_SECONDS + 0.01, IDLE).state;
/** Step until he starts winding up. */
const toWindup = (s: DuelState) => run(s, () => IDLE, (x) => isWindingUp(x)).s;

describe("trial by combat, rules v1", () => {
  it("starts with a countdown, full hearts, and nobody swinging", () => {
    const s = startDuel(3);
    expect(s.phase).toBe("countdown");
    expect(s.playerHearts).toBe(PLAYER_HEARTS);
    expect(s.marlieHearts).toBe(MARLIE_HEARTS);
    expect(isOpen(s)).toBe(false);
    // Presses during the countdown do nothing.
    const step = stepDuel(s, 0.5, { strike: true, block: false });
    expect(step.events).not.toContain("swing");
  });

  it("says Fight once the countdown is over, and he starts on guard", () => {
    const step = stepDuel(startDuel(3), COUNTDOWN_SECONDS + 0.01, IDLE);
    expect(step.events).toEqual(["fight"]);
    expect(step.state.phase).toBe("fight");
    expect(step.state.stance).toBe("guard");
  });

  it("clangs off his guard: no heart lost", () => {
    const s = fightNow();
    const { s: after, events } = run(s, (x) => ({ strike: x === s, block: false }), (_, e) => e.includes("clang"));
    expect(events).toContain("swing");
    expect(events).toContain("clang");
    expect(after.marlieHearts).toBe(MARLIE_HEARTS);
  });

  it("clangs off his shield during his wind-up too: the cue says Block, and Strike does not pay there", () => {
    const w = toWindup(fightNow());
    const first = stepDuel(w, 1 / 60, { strike: true, block: false });
    const { s, events } = run(first.state, () => IDLE, (_, e) => e.includes("hurt") || e.includes("blocked"));
    const all = [...first.events, ...events];
    expect(all).toContain("clang");
    expect(all).not.toContain("hit");
    expect(s.marlieHearts).toBe(MARLIE_HEARTS);
    expect(events).toContain("hurt");
    expect(s.playerHearts).toBe(PLAYER_HEARTS - 1);
  });

  it("lands a strike while he recovers", () => {
    const { s: open } = run(fightNow(), () => IDLE, (_, e) => e.includes("hurt"));
    expect(isOpen(open)).toBe(true);
    const { events } = run(open, (x) => ({ strike: x === open, block: false }), (_, e) => e.includes("hit") || e.includes("clang"));
    expect(events).toContain("hit");
  });

  it("bashes through the third plain block in a row: holding Block is not a way to win", () => {
    const { s, events } = run(fightNow(), () => ({ strike: false, block: true }), (_, e) => e.includes("bashed") || e.includes("hurt"));
    expect(events.filter((e) => e === "blocked")).toHaveLength(BASH_AFTER - 1);
    expect(events).toContain("bashed");
    expect(s.playerHearts).toBe(PLAYER_HEARTS - 1);
    expect(s.plainBlocks).toBe(0);
  });

  it("marks where the parry window starts on the fuse", () => {
    const w = toWindup(fightNow());
    expect(parryMark(w)).toBeCloseTo(1 - PARRY_WINDOW / w.stanceLength);
    expect(parryMark(w)).toBeGreaterThan(0.5);
  });

  it("takes a heart when you do nothing as his swing lands", () => {
    const { s, events } = run(fightNow(), () => IDLE, (_, e) => e.includes("hurt"));
    expect(events).toContain("windup");
    expect(s.playerHearts).toBe(PLAYER_HEARTS - 1);
    expect(s.stance).toBe("recover");
    expect(isOpen(s)).toBe(true);
  });

  it("blocks with a held sword, and parries one raised just in time", () => {
    const w = toWindup(fightNow());
    // Held for the whole wind-up: a plain block.
    const held = run(w, () => ({ strike: false, block: true }), (_, e) => e.includes("blocked") || e.includes("parried"));
    expect(held.events).toContain("blocked");
    expect(held.s.playerHearts).toBe(PLAYER_HEARTS);
    // Raised in the last moment: a parry, and he staggers.
    const late = run(w, (x) => ({ strike: false, block: x.timer <= PARRY_WINDOW / 2 }), (_, e) => e.includes("blocked") || e.includes("parried"));
    expect(late.events).toContain("parried");
    expect(late.s.stance).toBe("stagger");
    expect(late.s.parries).toBe(1);
    expect(late.s.playerHearts).toBe(PLAYER_HEARTS);
  });

  it("cannot swing while blocking", () => {
    const step = stepDuel(fightNow(), 1 / 60, { strike: true, block: true });
    expect(step.events).not.toContain("swing");
  });

  it("lands the swing SWING_LANDS after the press, and not before", () => {
    // Just after his swing has hit you: he is open for RECOVER_SECONDS, longer than a swing takes to land.
    const w = run(fightNow(), () => IDLE, (_, e) => e.includes("hurt")).s;
    const a = stepDuel(w, 1 / 60, { strike: true, block: false });
    expect(a.events).toEqual(["swing"]);
    const b = stepDuel(a.state, SWING_LANDS - 2 / 60, IDLE);
    expect(b.events).not.toContain("hit");
    const c = stepDuel(b.state, 2 / 60, IDLE);
    expect(c.events).toContain("hit");
  });

  it("can be won: parry, strike, again, until he sits down", () => {
    const play = (x: DuelState): DuelInput => ({
      // Raise the sword in the last moment of his wind-up, strike whenever he is open and you are not blocking.
      block: isWindingUp(x) && x.timer <= PARRY_WINDOW / 2,
      strike: (x.stance === "stagger" || x.stance === "recover") && x.cooldown === 0,
    });
    const { s, events } = run(fightNow(11), play, (x) => x.phase !== "fight", 120);
    expect(s.phase).toBe("won");
    expect(events.filter((e) => e === "won")).toHaveLength(1);
    expect(s.marlieHearts).toBe(0);
    expect(s.hitsLanded).toBe(MARLIE_HEARTS);
  });

  it("can be won without a single parry: block his swings, strike when he is open", () => {
    const play = (x: DuelState): DuelInput => ({
      block: isWindingUp(x),
      strike: isOpen(x) && x.cooldown === 0,
    });
    const { s } = run(fightNow(11), play, (x) => x.phase !== "fight", 120);
    expect(s.phase).toBe("won");
    expect(s.parries).toBe(0);
    expect(s.playerHearts).toBeGreaterThan(0);
  });

    it("can be lost by standing still", () => {
    const { s, events } = run(fightNow(), () => IDLE, (x) => x.phase !== "fight", 120);
    expect(s.phase).toBe("lost");
    expect(events.filter((e) => e === "hurt")).toHaveLength(PLAYER_HEARTS);
    // Nothing more happens once it is over.
    expect(stepDuel(s, 5, { strike: true, block: true }).events).toEqual([]);
  });

  it("never lets a slow frame carry his swing past a held block", () => {
    const w = toWindup(fightNow());
    const step = stepDuel(w, 2.5, { strike: false, block: true });
    expect(step.events).toContain("blocked");
    expect(step.events).not.toContain("hurt");
  });

  it("is the same fight for the same seed and presses", () => {
    const a = run(fightNow(5), () => IDLE, (x) => x.phase !== "fight", 120);
    const b = run(fightNow(5), () => IDLE, (x) => x.phase !== "fight", 120);
    expect(a.events).toEqual(b.events);
    expect(a.s).toEqual(b.s);
  });

  it("gets faster as he gets angrier, but never faster than the floor", () => {
    expect(windupFor(MARLIE_HEARTS)).toBeCloseTo(WINDUP_START);
    for (let h = MARLIE_HEARTS; h > 1; h--) expect(windupFor(h - 1)).toBeLessThanOrEqual(windupFor(h));
    expect(windupFor(-10)).toBe(WINDUP_MIN);
    expect(guardFor(1, 1)).toBeLessThan(guardFor(MARLIE_HEARTS, 1));
  });

  it("shows the wind-up filling from 0 to 1, and 0 when he is not winding up", () => {
    const w = toWindup(fightNow());
    expect(windupProgress(w)).toBeLessThan(0.1);
    const later = stepDuel(w, w.stanceLength / 2, { strike: false, block: true }).state;
    expect(windupProgress(later)).toBeGreaterThan(0.4);
    expect(windupProgress(fightNow())).toBe(0);
  });

  it("backs down from the countdown or the fight, but not after it ends", () => {
    expect(yieldDuel(startDuel()).phase).toBe("yielded");
    expect(yieldDuel(fightNow()).phase).toBe("yielded");
    const lost = run(fightNow(), () => IDLE, (x) => x.phase !== "fight", 120).s;
    expect(yieldDuel(lost)).toBe(lost);
  });

  it("rolls dice in [0, 1) and moves the seed on", () => {
    let seed = 42;
    for (let i = 0; i < 200; i++) {
      const [r, next] = dice(seed);
      expect(r).toBeGreaterThanOrEqual(0);
      expect(r).toBeLessThan(1);
      expect(next).not.toBe(seed);
      seed = next;
    }
  });
});
