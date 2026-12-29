import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { glbJson, glbTopNodes } from "./glbJson";
import { SIEGE_URL, SKELETON_URL } from "./holdingPieces";
import {
  ATTACK_CLIP,
  CHARGE_SPEED,
  STAND_Z,
  attacked,
  fallenBy,
  isLargestFall,
  planAssault,
  planRetreat,
  poseAt,
  routeBetween,
  shownSections,
  targetsFor,
} from "./siegeAssaultLogic";
import {
  ATTACKERS,
  ENGINES,
  FIELD_HALF_WIDTH,
  FIELD_WALL_Z,
  PART_NATIVE_HEIGHT,
  RUBBLE_SPOTS,
  SECTION_HEIGHT,
  TIER_HEIGHT,
  TIER_PARTS,
  TIER_RUBBLE,
  sectionsFor,
} from "./siegeFieldLogic";
import type { BreachTier } from "./siegeFieldLogic";
import type { YardRow } from "./siegeYard";
import { YARD_FOG_WHY, yardFogWhy } from "./siegeYardWordsV4";

const row = (id: string, bar: number): YardRow => ({
  id,
  name: `Tower ${id}`,
  status: "Exposed",
  shock: `-${bar}%`,
  loss: "1 000 kr",
  line: "line",
  bar, lossPct: bar,
  rough: false,
  gap: null,
});
const line = (...bars: number[]) => sectionsFor(bars.map((b, i) => row(`t${i}`, b)));
const samples = (ends: number) => Array.from({ length: Math.ceil(ends * 20) + 1 }, (_, i) => i / 20);

describe("a tower's shape is the share the fall takes", () => {
  it("stands on parts that add up to the height left, with no hole between them", () => {
    for (const tier of [0, 1, 2, 3] as BreachTier[]) {
      let top = 0;
      for (const p of TIER_PARTS[tier]) {
        expect(p.from).toBeCloseTo(top);
        top += p.share;
      }
      expect(top).toBeCloseTo(TIER_HEIGHT[tier]);
      expect(TIER_RUBBLE[tier]).toBeLessThanOrEqual(RUBBLE_SPOTS.length);
    }
  });

  it("uses pieces that are in the packed file", () => {
    const nodes = new Set(glbTopNodes(glbJson(SIEGE_URL)));
    for (const n of [...Object.keys(PART_NATIVE_HEIGHT), ...RUBBLE_SPOTS.map((r) => r.node)]) expect(nodes.has(n), n).toBe(true);
  });
});

describe("the charge starts at the largest fall only", () => {
  it("reads the backend's own range", () => {
    expect(isLargestFall(0.6, 0.6)).toBe(true);
    expect(isLargestFall(0.55, 0.6)).toBe(false);
    expect(isLargestFall(NaN, 0.6)).toBe(false);
  });

  it("has every clip it plays in every skeleton file", () => {
    for (const a of ATTACKERS) {
      const buf = readFileSync(join(__dirname, "../../public", SKELETON_URL(a.file)));
      const names = (JSON.parse(buf.toString("utf8", 20, 20 + buf.readUInt32LE(12))).animations as { name: string }[]).map((c) => c.name);
      for (const c of ["Idle", "Running_A", ATTACK_CLIP, "Cheer"]) expect(names).toContain(c);
    }
  });
});

describe("who is attacked", () => {
  it("attacks the towers the fall hurts and leaves an unhurt one alone", () => {
    const s = line(70, 35, 12, 5, 0);
    expect(attacked(s).map((t) => t.id)).toEqual(["t0", "t1", "t2"]);
    expect(Object.keys(planAssault(ATTACKERS, s)!.fallsAt).sort()).toEqual(["t0", "t1", "t2"]);
  });

  it("does nothing when no tower is hurt, or all of them stand in fog", () => {
    expect(planAssault(ATTACKERS, line(0, 4))).toBeNull();
    expect(planAssault(ATTACKERS, [])).toBeNull();
  });

  it("reaches every attacked tower, whatever their number, and gives every skeleton work", () => {
    for (let n = 1; n <= 12; n++) {
      const all = ATTACKERS.flatMap((_, r) => targetsFor(r, ATTACKERS.length, n));
      expect(new Set(all).size, `${n} towers`).toBe(n);
      for (let r = 0; r < ATTACKERS.length; r++) expect(targetsFor(r, ATTACKERS.length, n).length).toBeGreaterThan(0);
    }
  });
});

describe("the march", () => {
  it("never runs through an engine or off the field, there and back", () => {
    for (let n = 1; n <= 12; n++) {
      const plan = planAssault(ATTACKERS, line(...Array.from({ length: n }, () => 70)))!;
      const ends = plan.marches.map((m, i) => poseAt(m, plan.ends, ATTACKERS[i]));
      const back = planRetreat(ATTACKERS, ends);
      for (const p of [plan, back])
        for (const t of samples(p.ends))
          p.marches.forEach((m, i) => {
            const at = poseAt(m, t, ATTACKERS[i]);
            expect(Math.abs(at.x)).toBeLessThan(FIELD_HALF_WIDTH);
            expect(at.z).toBeGreaterThan(FIELD_WALL_Z + 1);
            for (const e of ENGINES) expect(Math.hypot(at.x - e.x, at.z - e.z), `${n} towers, ${e.id}`).toBeGreaterThan(e.solid * 0.8);
          });
      back.marches.forEach((m, i) => expect(poseAt(m, back.ends + 1, ATTACKERS[i])).toMatchObject({ x: ATTACKERS[i].x, z: ATTACKERS[i].z, clip: "Idle" }));
    }
  });

  it("runs home from anywhere, also from between the engines", () => {
    const way = routeBetween({ x: -6, z: -1 }, { x: 4, z: 4 });
    expect(way[0]).toEqual({ x: -6, z: -1 });
    expect(way[way.length - 1]).toEqual({ x: 4, z: 4 });
    for (let i = 1; i < way.length; i++) expect(way[i].z).toBeGreaterThanOrEqual(way[i - 1].z);
  });

  it("does not jump: no step is longer than the running speed allows", () => {
    const plan = planAssault(ATTACKERS, line(80, 70, 60, 50, 40, 30, 20, 15, 14, 13, 12, 11))!;
    plan.marches.forEach((m, i) => {
      let last = poseAt(m, 0, ATTACKERS[i]);
      expect(last).toMatchObject({ x: ATTACKERS[i].x, z: ATTACKERS[i].z });
      for (const t of samples(plan.ends).slice(1)) {
        const now = poseAt(m, t, ATTACKERS[i]);
        expect(Math.hypot(now.x - last.x, now.z - last.z)).toBeLessThanOrEqual(CHARGE_SPEED / 20 + 1e-6);
        last = now;
      }
    });
  });

  it("brings a tower down only while a skeleton stands at it, swinging", () => {
    const s = line(80, 70, 60, 50, 40, 30, 20, 15, 14, 13, 12, 11);
    const plan = planAssault(ATTACKERS, s)!;
    for (const t of attacked(s)) {
      const there = plan.marches.map((m, i) => poseAt(m, plan.fallsAt[t.id], ATTACKERS[i])).filter((p) => p.clip === ATTACK_CLIP && Math.abs(p.x - t.x) < 1.7 && p.z >= STAND_Z - 1e-6);
      expect(there.length, t.id).toBeGreaterThan(0);
    }
  });
});

describe("what the line shows while they charge", () => {
  const before = line(40, 20, 5);
  const now = line(80, 40, 10);
  const plan = planAssault(ATTACKERS, now)!;

  it("keeps each tower, number and all, as it was until it is struck; then shows the answer", () => {
    expect(shownSections(now, before, plan, []).map((s) => [s.tier, s.shock])).toEqual(before.map((s) => [s.tier, s.shock]));
    const half = shownSections(now, before, plan, ["t0"]);
    expect(half[0]).toEqual(now[0]);
    expect(half[1].tier).toBe(before[1].tier);
    expect(shownSections(now, before, plan, fallenBy(plan.fallsAt, plan.ends))).toEqual(now);
  });

  it("ends every tower at the backend's own damage, never at rubble for all", () => {
    expect(now.map((s) => s.tier)).toEqual([3, 2, 1]);
  });

  it("stands a tower it has not shown before whole until it is struck", () => {
    expect(shownSections(now, [], plan, [])[0]).toMatchObject({ height: SECTION_HEIGHT, rubble: 0, solid: true });
  });

  it("shows the plain answer when there is no assault", () => {
    expect(shownSections(now, before, null, [])).toEqual(now);
  });
});

describe("why the towers are in fog", () => {
  const fog = (reason: string) => ({ id: "f", name: "F", reason });
  it("says so only when a missing price history is the reason for all of them", () => {
    const none = fog("not modelled: no price history stored for the benchmark OSEBX.OL, and no vendor beta is stored");
    expect(yardFogWhy([none])).toBe(YARD_FOG_WHY);
    expect(yardFogWhy([none, fog("no value stored for this holding")])).toBeNull();
    expect(yardFogWhy([])).toBeNull();
  });
});
