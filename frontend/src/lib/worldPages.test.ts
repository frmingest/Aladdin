import { describe, expect, it } from "vitest";
import type { GameTower, Holding, PortfolioOverview } from "./types";
import { cratesFor, rollCall } from "./worldPages";

const tower = (id: string, name: string, weight: string | null) => ({ holding_id: id, name, weight_pct: weight }) as unknown as GameTower;
const holding = (id: string, name: string) => ({ id, name, ticker: id }) as unknown as Holding;

describe("rollCall", () => {
  it("biggest first, and names without a tower wait outside, A to Z", () => {
    const r = rollCall([holding("a", "Alfa"), holding("z", "Zeta"), holding("m", "Mid"), holding("b", "Beta")], [tower("a", "Alfa", "10"), tower("b", "Beta", "40")]);
    expect(r.standing.map((t) => t.holding_id)).toEqual(["b", "a"]);
    expect(r.waiting.map((h) => h.id)).toEqual(["m", "z"]);
  });
  it("leaves nobody out when nothing is owned", () => {
    expect(rollCall([holding("a", "Alfa")], [])).toMatchObject({ standing: [], waiting: [{ id: "a" }] });
  });
});

describe("cratesFor", () => {
  const slice = (key: string, w: string, v: string) => ({ key, label: key, weight_pct: w, value_nok: v });
  const o = {
    total_value_nok: "200", accounts: [{ account_id: "x", name: "Small", value_nok: "50" }, { account_id: "y", name: "Big", value_nok: "150" }],
    by_sector: [slice("Energy", "25", "50"), slice("Technology", "75", "150")], by_instrument_type: [slice("stock", "100", "200")], by_currency: [slice("NOK", "100", "200")],
  } as unknown as PortfolioOverview;
  it("widest first, with the server's own share", () => {
    const c = cratesFor(o, "sector");
    expect(c.map((x) => [x.key, x.pct])).toEqual([["Technology", 75], ["Energy", 25]]);
    expect(new Set(c.map((x) => x.mark)).size).toBe(2);
    expect(cratesFor(o, "account").map((x) => x.mark)).toEqual([1, 2]);
  });
  it("an account's share is its value over the total, and a zero total never divides", () => {
    expect(cratesFor(o, "account").map((c) => [c.label, c.pct])).toEqual([["Big", 75], ["Small", 25]]);
    expect(cratesFor({ ...o, total_value_nok: "0" }, "account").map((c) => c.pct)).toEqual([0, 0]);
  });
});
