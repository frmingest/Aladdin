import { describe, expect, it } from "vitest";
import { AREAS, returnSpot, transitionSpot } from "./areas";
import { BOOTHS } from "./boothPlan";
import { DESK, DESK_LEAVE_RANGE } from "./deskLogic";
import { HOURGLASS, HOURGLASS_LEAVE_RANGE } from "./hourglassPlan";
import { KEEP, WALL_RADIUS, towerSpots } from "./layout";
import {
  LEMON_GATE,
  LEMON_GATE_FACING,
  LEMON_GATE_LEAVE_RANGE,
  LEMON_GATE_RANGE,
  LEMON_GATE_RETURN,
  LEMON_GATE_RETURN_YAW,
} from "./lemonGate";
import { LEMON_GATE_WORDS, lemonGateStrings } from "./lemonGateWordsV1";
import { MARKET } from "./marketPieces";
import { NO_NEARS, spotsOf, standingAt } from "./near";
import { NPCS, TALK_RANGE } from "./npcs";
import { PROPS } from "./props";
import { QUARTER_GATE, QUARTER_GATE_LEAVE_RANGE } from "./quarterPlan";
import { REALM_POST } from "./realmPlan";
import { SCENERY } from "./sceneryPieces";
import { SIGN, SIGN_LEAVE_RANGE } from "./signpostLogic";
import { STANDING_TORCHES } from "./standingTorchesLogic";
import { DRILL_POST, DRILL_LEAVE_RANGE } from "./stormDrill";
import { STREET_PLOTS } from "./streetPlan";
import { GATE_LEAVE_RANGE, GATE_RETURN, GATE_SPOT } from "./townPlan";
import { VAULT } from "./vaultPlan";
import { PERCH, WATCH_LEAVE_RANGE, WATCH_POST } from "./watchPlan";
import { GATE_WORDS } from "./guideWordsV3";

const dist = (a: { x: number; z: number }, b: { x: number; z: number }) => Math.hypot(a.x - b.x, a.z - b.z);
/** The angle to a point from the arrival, 0 straight ahead (north), positive to the right (east). */
const bearing = (p: { x: number; z: number }) => Math.atan2(p.x - GATE_RETURN.x, GATE_RETURN.z - p.z);

/** Everything solid in the courtyard (the same list the Market Quarter's arch is checked against). */
const solids = [
  ...PROPS.map((p) => ({ id: p.id, x: p.x, z: p.z, r: p.solid })),
  ...MARKET.map((m) => ({ id: m.id, x: m.x, z: m.z, r: m.solid.kind === "circle" ? m.solid.r : Math.hypot(m.solid.hx, m.solid.hz) })),
  ...NPCS.map((n) => ({ id: n.id, x: n.x, z: n.z, r: 0.5 })),
  ...SCENERY.filter((s) => s.y === 0).map((s) => ({ id: s.id, x: s.x, z: s.z, r: s.solid })),
  ...STANDING_TORCHES.map((t) => ({ id: t.id, x: t.x, z: t.z, r: 0.3 })),
  ...towerSpots().map((s, i) => ({ id: `tower${i}`, x: s.x, z: s.z, r: 4 })),
  ...STREET_PLOTS.map((s, i) => ({ id: `plot${i}`, x: s.x, z: s.z, r: 2.4 })),
  ...BOOTHS.map((b) => ({ id: b.id, x: b.x, z: b.z, r: 2.4 })),
  { id: "desk", ...DESK, r: 1.2 },
  { id: "keep", x: KEEP.x, z: KEEP.z, r: 10 },
];

/** Every other spot E can act on in the courtyard, with how far its reach goes (6 where the reach is not exported). */
const spots = [
  { id: "desk", ...DESK, leave: DESK_LEAVE_RANGE },
  { id: "drill", ...DRILL_POST, leave: DRILL_LEAVE_RANGE },
  { id: "gate road", ...GATE_SPOT, leave: GATE_LEAVE_RANGE },
  { id: "vault", ...VAULT, leave: 6 },
  { id: "realm", ...REALM_POST, leave: 6 },
  { id: "watch", ...WATCH_POST, leave: WATCH_LEAVE_RANGE },
  { id: "perch", ...PERCH, leave: 6 },
  { id: "sign", ...SIGN, leave: SIGN_LEAVE_RANGE },
  { id: "quarter arch", ...QUARTER_GATE, leave: QUARTER_GATE_LEAVE_RANGE },
  { id: "hourglass", ...HOURGLASS, leave: HOURGLASS_LEAVE_RANGE },
  ...BOOTHS.map((b) => ({ id: b.id, x: b.x, z: b.z, leave: 6 })),
  ...NPCS.map((n) => ({ id: n.id, x: n.x, z: n.z, leave: TALK_RANGE + 1 })),
];

describe("the lemon gate in the courtyard (#545)", () => {
  it("stands inside the wall, clear of everything solid", () => {
    expect(Math.hypot(LEMON_GATE.x, LEMON_GATE.z)).toBeLessThan(WALL_RADIUS - 3);
    for (const o of solids) expect(dist(o, LEMON_GATE), o.id).toBeGreaterThan(o.r + 2.4);
  });

  it("its reach overlaps no other spot's reach, so E never has two answers", () => {
    for (const s of spots) expect(dist(s, LEMON_GATE), s.id).toBeGreaterThan(s.leave + LEMON_GATE_LEAVE_RANGE);
  });

  it("is in view on arrival, a little right of straight on, and faces it; arriving does not offer it", () => {
    const d = dist(LEMON_GATE, GATE_RETURN);
    expect(d).toBeLessThan(18);
    expect(d).toBeGreaterThan(LEMON_GATE_LEAVE_RANGE);
    // Camera yaw 0 looks north (towards -z): the gate is ahead of you, within 20 degrees of straight on.
    expect(LEMON_GATE.z).toBeLessThan(GATE_RETURN.z);
    expect(Math.abs(bearing(LEMON_GATE))).toBeLessThan((20 * Math.PI) / 180);
    // Its front (local +z) points at the arrival.
    expect(Math.sin(LEMON_GATE_FACING) * (GATE_RETURN.x - LEMON_GATE.x) + Math.cos(LEMON_GATE_FACING) * (GATE_RETURN.z - LEMON_GATE.z)).toBeCloseTo(d, 5);
  });

  it("never stands between the arrival and the keep: your real fortress stays in view (design review)", () => {
    // The angle each covers, seen from the arrival. The gate is 3.2 wide with its crest; the keep is KEEP.width wide.
    const gateHalf = Math.atan2(1.6 + 0.5, dist(LEMON_GATE, GATE_RETURN));
    const keepHalf = Math.atan2(KEEP.width / 2, dist(KEEP, GATE_RETURN));
    expect(Math.abs(bearing(LEMON_GATE) - bearing(KEEP))).toBeGreaterThan(gateHalf + keepHalf);
  });

  it("is a courtyard door to the yard; E there means the gate", () => {
    const door = AREAS.courtyard.doors.find((d) => d.to === "practice");
    expect(door).toMatchObject({ x: LEMON_GATE.x, z: LEMON_GATE.z, range: LEMON_GATE_RANGE, leaveRange: LEMON_GATE_LEAVE_RANGE });
    expect(standingAt({ id: "courtyard" }, { ...NO_NEARS, lemonGate: true })).toEqual({ kind: "lemonGate" });
    const spot = spotsOf("courtyard").find((s) => s.key === "lemonGate");
    expect(spot).toBeDefined();
    const detect = spot!.detect as (p: { x: number; z: number }, held: unknown, w: unknown) => unknown;
    expect(detect({ x: LEMON_GATE.x, z: LEMON_GATE.z + LEMON_GATE_RANGE - 0.2 }, false, {})).toBe(true);
    expect(detect(GATE_RETURN, false, {})).toBe(false);
  });
});

describe("coming back out of the yard", () => {
  it("puts you in front of the lemon gate, not at the courtyard start, however you went in", () => {
    const out = returnSpot({ id: "practice" }, { id: "courtyard" }, []);
    expect(out).toEqual({ x: LEMON_GATE_RETURN.x, z: LEMON_GATE_RETURN.z, yaw: LEMON_GATE_RETURN_YAW });
    expect(transitionSpot({ id: "practice" }, { id: "courtyard" }, [])).toEqual(out);
    expect(out).not.toEqual(AREAS.courtyard.spawn);
  });

  it("lands just out of the gate's reach, on the arrival side, clear of everything, in no other reach", () => {
    const d = dist(LEMON_GATE_RETURN, LEMON_GATE);
    expect(d).toBeGreaterThan(LEMON_GATE_LEAVE_RANGE);
    expect(d).toBeLessThan(LEMON_GATE_LEAVE_RANGE + 2);
    expect(dist(LEMON_GATE_RETURN, GATE_RETURN)).toBeLessThan(dist(LEMON_GATE, GATE_RETURN));
    for (const o of solids) expect(dist(o, LEMON_GATE_RETURN), o.id).toBeGreaterThan(o.r + 0.8);
    for (const s of spots) expect(dist(s, LEMON_GATE_RETURN), s.id).toBeGreaterThan(s.leave + 0.5);
  });

  it("looks at the gate, the way you look on arrival, so the camera behind you stands in open ground", () => {
    // yaw 0 looks towards -z; the look direction is (-sin, -cos). It points straight at the gate.
    const look = { x: -Math.sin(LEMON_GATE_RETURN_YAW), z: -Math.cos(LEMON_GATE_RETURN_YAW) };
    const toGate = { x: LEMON_GATE.x - LEMON_GATE_RETURN.x, z: LEMON_GATE.z - LEMON_GATE_RETURN.z };
    expect(look.x * toGate.x + look.z * toGate.z).toBeCloseTo(Math.hypot(toGate.x, toGate.z), 5);
  });
});

describe("the gate's words", () => {
  it("the plank says the same name as the Where to? row", () => {
    expect(LEMON_GATE_WORDS.label).toBe(GATE_WORDS.yardPlace.title);
  });

  it("short and plain: no buy, sell, hold or pay wording, no count, no cheer", () => {
    for (const s of lemonGateStrings()) {
      expect(s.split(/\s+/).length, s).toBeLessThanOrEqual(10);
      expect(s, s).not.toMatch(/\b(buy|sell|hold|holding|pay)\b|!|\d/i);
    }
  });
});
