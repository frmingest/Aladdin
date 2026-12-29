import { describe, expect, it } from "vitest";
import { GATE_ORDER, gateLook, gatesFor, unreadGates } from "./hypeGates";
import { readTip } from "./hype";
import type { GateStatus } from "./marketplace";

const ALL: GateStatus[] = ["open", "ajar", "closed", "unknown", "na"];

describe("the Hype Booth wall", () => {
  it("every status has its own shape and its own word, so colour is never needed", () => {
    expect(new Set(ALL.map((s) => gateLook(s).shape)).size).toBe(5);
    expect(new Set(ALL.map((s) => gateLook(s).word)).size).toBe(5);
  });

  it("a company the app has never seen is eight gates in fog, never an empty or open wall", () => {
    const r = readTip(null, true);
    expect(r.gates).toHaveLength(0);
    const wall = gatesFor(r);
    expect(wall).toHaveLength(8);
    expect(wall.every((g) => g.status === "unknown" && g.facts.length === 0)).toBe(true);
  });

  it("a known company keeps the Marketplace's own gates, in the same order", () => {
    const r = readTip({ holding: null, row: null, valuation: null, analysis: null, thesis: null, metrics: null, problems: [] }, true);
    expect(gatesFor(r)).toBe(r.gates);
    expect(r.gates.map((g) => g.id)).toEqual(GATE_ORDER.map((g) => g.id));
  });

  it("a failed read leaves its own gates unread, and never touches a gate that got its answer elsewhere", () => {
    const empty = { holding: null, row: null, valuation: null, analysis: null, thesis: null, metrics: null };
    const gates = readTip({ ...empty, problems: [] }, true).gates;
    expect(unreadGates([], gates)).toEqual([]);
    expect(unreadGates(["Watchlist entry: down"], gates)).toContain("yourprice");
    expect(unreadGates(["Thesis monitor: down"], gates)).toEqual(["thesis"]);
    expect(unreadGates(["Ratios: down"], gates)).toEqual(["walls", "earnings"]);
    const known = gates.map((g) => (g.id === "moat" ? { ...g, status: "open" as const } : g));
    expect(unreadGates(["Analysis: down"], known)).not.toContain("moat");
  });
});
