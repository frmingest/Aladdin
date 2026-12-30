import { describe, expect, it } from "vitest";
import { BANNER_SHAPE, GAUGE_FILL, GATE_LEAVE_RANGE, GATE_RANGE, LAND_GATE, LAND_SPAWN, LAND_TOWER_REACH, WORKPLACE } from "./holdingLandLogic";

describe("the practice yard's shared ground plan", () => {
  it("spawns you inside the gate, out of its reach", () => {
    expect(LAND_SPAWN.z).toBeLessThan(LAND_GATE.z);
    expect(LAND_GATE.z - LAND_SPAWN.z).toBeGreaterThan(GATE_LEAVE_RANGE);
    expect(GATE_LEAVE_RANGE).toBeGreaterThan(GATE_RANGE);
  });
  it("keeps the moat near the middle's footprint", () => {
    expect(LAND_TOWER_REACH).toBeLessThan(WORKPLACE.r + 1.5);
  });
});

describe("the price post", () => {
  it("gives more room a higher marker, every known banner its own shape, and unknown only mist", () => {
    const f = (["overpriced", "full_price", "discount", "bargain"] as const).map((k) => GAUGE_FILL[k] as number);
    expect([...f].sort((a, b) => a - b)).toEqual(f);
    expect(new Set(f).size).toBe(4);
    expect(GAUGE_FILL.fog).toBeNull();
    expect(new Set((["sheltered", "exposed", "breach_risk"] as const).map((b) => BANNER_SHAPE[b])).size).toBe(3);
    expect(BANNER_SHAPE.fog).toBe("mist");
  });
});
