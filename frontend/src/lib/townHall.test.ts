import { describe, expect, it } from "vitest";
import { HILL, coinsForOunces, coinsForShare, drift, hill, ouncesPerCoin, roadAt } from "./townHall";
import type { DailyValue } from "./types";

const day = (you: string | null, other: string | null = null) => ({ on: "2026-01-01", portfolio_return_pct: you, benchmark_return_pct: other }) as DailyValue;

describe("coins", () => {
  it("one per 5%, at least one for something, none for nothing known", () => {
    expect([0, 0.2, 7, 65.1, 100].map(coinsForShare)).toEqual([0, 1, 1, 13, 20]);
  });
  it("both metals use the same coin, so the piles compare", () => {
    expect(ouncesPerCoin([5, 50])).toBe(1);
    expect(ouncesPerCoin([5, 61])).toBe(10);
    expect(ouncesPerCoin([700, 0])).toBe(100);
    expect(ouncesPerCoin([])).toBe(1);
    expect([coinsForOunces(0, 10), coinsForOunces(3, 10), coinsForOunces(61, 10)]).toEqual([0, 1, 6]);
  });
});

describe("hill", () => {
  it("needs two days, and skips the days that are not covered", () => {
    expect(hill([day(null), day("0")], true)).toBeNull();
    expect(hill([day(null), day("0"), day("5")], true)?.you.match(/[ML]/g)).toEqual(["M", "L"]);
  });
  it("a loss ends below the start line, a gain above it", () => {
    const down = hill([day("0"), day("-8")], false)!;
    expect(down.youEnd.y).toBeGreaterThan(down.zero);
    const up = hill([day("0"), day("8")], false)!;
    expect(up.youEnd.y).toBeLessThan(up.zero);
  });
  it("the index shares the scale, breaks where it has no reading, and is absent when it was not read", () => {
    const h = hill([day("0", "0"), day("5", null), day("5", "5"), day("5", "5")], true)!;
    expect(h.other?.match(/M/g)).toHaveLength(2);
    expect(h.otherEnd).toEqual(h.youEnd);
    expect(h.otherFrom).toBeNull();
    expect(hill([day("0"), day("5", "0"), day("5", "5")], true)?.otherFrom).toBe("2026-01-01");
    expect(hill([day("0", "0"), day("5", "9")], false)).toMatchObject({ other: null, otherEnd: null });
    expect(hill([day("0"), day("5")], true)).toMatchObject({ other: null, otherEnd: null });
  });
  it("half a percent never looks like forty", () => {
    const rise = (v: string) => { const h = hill([day("0"), day(v)], false)!; return h.zero - h.youEnd.y; };
    expect(rise("0.5")).toBeLessThan(rise("40") / 10);
  });
  it("a flat line stays inside the picture", () => {
    const h = hill([day("0"), day("0")], false)!;
    expect(h.you).not.toContain("NaN");
    expect(h.zero).toBeLessThan(HILL.h);
  });
});

it("the cart stops at the ends of the road, and the post never moves", () => {
  expect([-80, -30, 0, 50, 400].map(roadAt)).toEqual([0, 0, 37.5, 100, 100]);
});

it("a missing reading is unknown, never level", () => {
  expect(drift({ value: "4.5", change_12m: "-0.25" })).toBe("down");
  expect(drift({ value: "4.5", change_12m: "0.1" })).toBe("up");
  expect(drift({ value: "4.5", change_12m: "0" })).toBe("level");
  expect(drift({ value: "4.5", change_12m: null })).toBe("unknown");
  expect(drift({ value: null, change_12m: "0.1" })).toBe("unknown");
});
