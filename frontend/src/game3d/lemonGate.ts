/**
 * The lemon gate (#545): a small arch in the courtyard that leads into the practice yard. Pure data and maths, no three.js.
 *
 * Until now the yard opened only from a link or the "Where to?" list, so a veteran who never got sent there had no door to it.
 * The gate stands ahead of where you arrive in the courtyard, a little to the right, in view on every arrival, and faces you. Coming back
 * out of the yard puts you in front of it, not back at the courtyard start. It is a door to a place that already exists, not a
 * new place (plan decision 3, `docs/game/game3d-next-phase-contest-2026-11-28.md`).
 *
 * Why here and not right beside the arrival spot: every free spot within 12 m of the arrival stands behind you against the
 * wall, out of view. Straight ahead (x 1.5) it hid the keep, your real fortress, on every arrival (design review). This spot,
 * about 17 m ahead and 16 degrees right, is in view, leaves the keep clear and overlaps no other spot's reach (tests).
 *
 * What it carries: nothing real. The lemon is Pip's Lemonade, the made-up shop of the yard; the gate says no fact about your
 * fortress and never changes.
 */
import { yawToward } from "./npcs";
import { GATE_RETURN } from "./townPlan";

export const LEMON_GATE = { x: 4.5, z: 27 } as const;
/** Faces the arrival spot, so its front and its sign are what you see as you come in. */
export const LEMON_GATE_FACING = yawToward(LEMON_GATE, GATE_RETURN);
/** Smaller than the Market Quarter's arch: it is a small gate. */
export const LEMON_GATE_RANGE = 3;
export const LEMON_GATE_LEAVE_RANGE = 4.2;

/** How far in front of the gate you stand when you come back out of the yard: just out of its reach. */
const RETURN_STEP = LEMON_GATE_LEAVE_RANGE + 1.3;
const toArrival = { x: GATE_RETURN.x - LEMON_GATE.x, z: GATE_RETURN.z - LEMON_GATE.z };
const toArrivalLen = Math.hypot(toArrival.x, toArrival.z);

/** Where you stand on coming back out: in front of the gate, on the arrival side. */
export const LEMON_GATE_RETURN = {
  x: LEMON_GATE.x + (toArrival.x / toArrivalLen) * RETURN_STEP,
  z: LEMON_GATE.z + (toArrival.z / toArrivalLen) * RETURN_STEP,
} as const;
/**
 * Looking at the gate you just came out of, the way you look on arrival. Not away from it, as the Market Quarter's arch does:
 * the camera sits behind the hero, and with your back to this gate it sat inside the lemon crest (headless look, #545).
 */
export const LEMON_GATE_RETURN_YAW = yawToward(LEMON_GATE, LEMON_GATE_RETURN);
