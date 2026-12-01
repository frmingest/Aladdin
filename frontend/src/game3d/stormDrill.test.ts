import { describe, expect, it } from "vitest";
import {
  DRILL_LEAVE_RANGE,
  DRILL_POST,
  DRILL_RANGE,
  FALL_DEFAULT,
  FALL_MAX,
  FALL_MIN,
  clampFall,
  drillBlock,
  drillInput,
  drillReady,
  nearDrillPost,
  stormDrillQuest,
} from "./stormDrill";
import type { StormDrill } from "../lib/types";

const drill = (drop: string): StormDrill => ({ id: drop, market_drop: drop, plan: "Wait.", scenarios_version: "v4", created_at: "2026-11-01T10:00:00Z" });

describe("stormDrillQuest", () => {
  it("reads loading, unreadable, sample, open and done from stored facts only", () => {
    expect(stormDrillQuest(null, false).status).toBe("loading");
    expect(stormDrillQuest(null, true).status).toBe("unreadable");
    expect(stormDrillQuest({ drills: [], demo: true }, false).status).toBe("sample");
    expect(stormDrillQuest({ drills: [], demo: false }, false).status).toBe("open");
    const done = stormDrillQuest({ drills: [drill("0.2500"), drill("0.30")], demo: false }, false);
    expect(done).toEqual({ status: "done", count: 2, latestFall: 0.25 });
  });
  it("never counts a drill on the sample fortress, and a failed read wins over data", () => {
    expect(stormDrillQuest({ drills: [drill("0.3")], demo: true }, false).status).toBe("sample");
    expect(stormDrillQuest({ drills: [drill("0.3")], demo: false }, true).status).toBe("unreadable");
  });
  it("blocks saving unless the quest is open or done", () => {
    expect(drillBlock(stormDrillQuest(null, false))).toBe("loading");
    expect(drillBlock(stormDrillQuest(null, true))).toBe("unreadable");
    expect(drillBlock(stormDrillQuest({ drills: [], demo: true }, false))).toBe("sample");
    expect(drillBlock(stormDrillQuest({ drills: [], demo: false }, false))).toBeNull();
    expect(drillBlock(stormDrillQuest({ drills: [drill("0.3")], demo: false }, false))).toBeNull();
  });
});

describe("drill form", () => {
  it("needs words and a fall inside the slider", () => {
    expect(drillReady({ fall: FALL_DEFAULT, plan: "  " })).toBe(false);
    expect(drillReady({ fall: FALL_DEFAULT, plan: "Wait a week." })).toBe(true);
    expect(drillReady({ fall: 0.9, plan: "x" })).toBe(false);
  });
  it("sends the fall as a two-decimal fraction and trims the plan", () => {
    expect(drillInput({ fall: 0.3, plan: "  Hold.  " })).toEqual({ market_drop: "0.30", plan: "Hold." });
    expect(drillInput({ fall: 0.1 + 0.2, plan: "x" }).market_drop).toBe("0.30");
  });
  it("clamps and steps the fall", () => {
    expect(clampFall(0)).toBe(FALL_MIN);
    expect(clampFall(5)).toBe(FALL_MAX);
    expect(clampFall(0.32)).toBe(0.3);
    expect(clampFall(Number.NaN)).toBe(FALL_DEFAULT);
  });
});

describe("drill post", () => {
  it("is near inside the range and sticky out to the leave range", () => {
    expect(nearDrillPost(DRILL_POST)).toBe(true);
    const at = (d: number) => ({ x: DRILL_POST.x + d, z: DRILL_POST.z });
    expect(nearDrillPost(at(DRILL_RANGE + 0.5))).toBe(false);
    expect(nearDrillPost(at(DRILL_RANGE + 0.5), DRILL_LEAVE_RANGE)).toBe(true);
  });
});

describe("drill post on the Siege Field (#551)", () => {
  it("stands inside the field's open end, clear of its engines, skeletons, rocks, tent, stones and winch", async () => {
    const { DRILL_POST_ON_FIELD } = await import("./stormDrill");
    const f = await import("./siegeFieldLogic");
    const tools = await import("./siegeFieldTools");
    const p = DRILL_POST_ON_FIELD;
    expect(Math.abs(p.x)).toBeLessThan(f.FIELD_HALF_WIDTH - 2);
    expect(p.z).toBeGreaterThan(f.FIELD_WALL_Z + 5);
    expect(p.z).toBeLessThan(f.FIELD_SOUTH);
    const things = [
      ...f.ENGINES.map((e) => ({ id: e.id, x: e.x, z: e.z, r: e.solid })),
      ...f.ATTACKERS.map((a) => ({ id: a.id, x: a.x, z: a.z, r: 0.5 })),
      { id: "tent", x: f.FIELD_TENT.x, z: f.FIELD_TENT.z, r: f.FIELD_TENT.solid },
      ...f.FIELD_ROCKS.map((r) => ({ id: r.id, x: r.x, z: r.z, r: 1.4 })),
      { id: "winch", ...tools.WINCH, r: 1 },
      { id: "storm stone", ...tools.STORM_STONE, r: 1 },
      { id: "siege stone", ...tools.SIEGE_STONE, r: 1 },
    ];
    // The post is 1.9 wide; its E range (4.2) may overlap others, but the post itself stands 2.5 clear of every solid.
    for (const t of things) expect(Math.hypot(t.x - p.x, t.z - p.z) - t.r, t.id).toBeGreaterThan(2.5);
  });

  it("is still on the meadow's walkable ground, and Where to? puts you in front of it, facing it", async () => {
    const { DRILL_APPROACH, DRILL_POST, nearDrillPost } = await import("./stormDrill");
    expect(nearDrillPost(DRILL_APPROACH)).toBe(true);
    // Camera yaw 0 looks down -z: the post is straight ahead of the camera at the approach spot.
    const ahead = { x: DRILL_APPROACH.x - Math.sin(DRILL_APPROACH.yaw), z: DRILL_APPROACH.z - Math.cos(DRILL_APPROACH.yaw) };
    expect(Math.hypot(ahead.x - DRILL_POST.x, ahead.z - DRILL_POST.z)).toBeLessThan(Math.hypot(DRILL_APPROACH.x - DRILL_POST.x, DRILL_APPROACH.z - DRILL_POST.z));
    const r = Math.hypot(DRILL_POST.x, DRILL_POST.z);
    expect(r).toBeGreaterThan(58.6);
    expect(r).toBeLessThan(104);
  });
});
