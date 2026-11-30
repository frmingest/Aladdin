import { describe, expect, it } from "vitest";
import type { GameMargin, GameTower } from "../lib/types";
import { GATE_STONE, LAND_GATE, LANTERN_SPOTS, MIN_LAND_RADIUS, PRICE_POST, RECORDS_HOUSE } from "./holdingLandLogic";
import { handoverTarget, largestTower } from "./handoverV1";
import {
  ARRIVAL,
  REAL_TOWER_KEY,
  WALL_STONE,
  WALL_STONE_RANGE,
  cardWaits,
  choicesLeft,
  earnsPage,
  factLines,
  loadRealRead,
  saveRealRead,
  showReached,
  wallStoneFor,
  wallsCardFor,
} from "./wallStoneV1";
import { WALL_STONE_WORDS } from "./wallStoneWordsV1";

const m = (metric: string, direction: "weaker" | "stronger", boundary: string, to_tier: string, value: string): GameMargin => ({
  metric,
  label: metric,
  value,
  boundary,
  direction,
  to_tier,
  distance: "0",
  near: false,
  text: "",
});

type T = Pick<GameTower, "wall" | "wall_inputs" | "wall_margins" | "freshness" | "analysis_age_days">;
const tower = (over: Partial<T>): T => ({ wall: "brick", wall_inputs: {}, wall_margins: [], freshness: "fresh", analysis_age_days: 10, ...over });

// Shapes as `margins_v1` stores them (granite <= 1x, brick <= 2.5x, timber <= 4x; banks 10%, 7%, 5%).
const BRICK = tower({
  wall: "brick",
  wall_inputs: { net_debt: "140", ebitda: "100", net_debt_to_ebitda: "1.4", interest_coverage: "9" },
  wall_margins: [
    m("net_debt_to_ebitda", "weaker", "2.5", "timber", "1.4"),
    m("net_debt_to_ebitda", "stronger", "1.0", "granite", "1.4"),
    m("interest_coverage", "weaker", "3", "one tier down", "9"),
  ],
});
const GRANITE = tower({
  wall: "granite",
  wall_inputs: { net_debt_to_ebitda: "0.6" },
  wall_margins: [m("net_debt_to_ebitda", "weaker", "1.0", "brick", "0.6"), m("net_debt_to_ebitda", "stronger", "0", "basalt", "0.6")],
});
const ROTTED = tower({ wall: "rotted", wall_inputs: { net_debt_to_ebitda: "5.2" }, wall_margins: [m("net_debt_to_ebitda", "stronger", "4.0", "timber", "5.2")] });
const BANK = tower({
  wall: "brick",
  wall_inputs: { equity_to_assets: "0.08" },
  wall_margins: [m("equity_to_assets", "weaker", "0.07", "timber", "0.08"), m("equity_to_assets", "stronger", "0.10", "granite", "0.08")],
});
const PULLED = tower({
  wall: "timber",
  wall_inputs: { net_debt_to_ebitda: "1.4", interest_coverage: "2.1" },
  wall_margins: [
    m("net_debt_to_ebitda", "weaker", "2.5", "timber", "1.4"),
    m("net_debt_to_ebitda", "stronger", "1.0", "granite", "1.4"),
    m("interest_coverage", "stronger", "3", "no cover penalty", "2.1"),
  ],
});

describe("wall stone", () => {
  it("stands inside the smallest land, in reach a step from arrival, clear of every other spot", () => {
    expect(Math.hypot(WALL_STONE.x, WALL_STONE.z)).toBeLessThan(MIN_LAND_RADIUS - 2);
    const fromArrival = Math.hypot(WALL_STONE.x - ARRIVAL.x, WALL_STONE.z - ARRIVAL.z);
    expect(fromArrival).toBeGreaterThan(WALL_STONE_RANGE);
    expect(fromArrival).toBeLessThan(WALL_STONE_RANGE + 1.5);
    for (const p of [GATE_STONE, PRICE_POST, LAND_GATE, ...LANTERN_SPOTS]) expect(Math.hypot(p.x - WALL_STONE.x, p.z - WALL_STONE.z)).toBeGreaterThan(3);
    expect(WALL_STONE.x).toBeGreaterThan(RECORDS_HOUSE.x + RECORDS_HOUSE.hx);
  });

  it("carves the stored tier and the number that decided it", () => {
    const v = wallStoneFor(BRICK, { sample: false, knockFirst: false });
    expect(v).toMatchObject({ look: "known", tier: "brick", title: "Brick walls", moss: 0, age: "Looked at 10 days ago" });
    expect(v.lines).toEqual(["Owes 1.4 years of its yearly money"]);
    expect(factLines(BANK)).toEqual(["Own money: 8.0% of everything it has"]);
    expect(factLines(tower({ wall: "basalt", wall_inputs: { net_debt: "-50" } }))).toEqual(["Cash covers all its debt"]);
    expect(factLines(tower({ wall: "rotted", wall_inputs: { net_debt: "50", ebitda: "-3" } }))).toEqual(["Owes money, made no money last year"]);
  });

  it("says when weak interest cover pulled the walls one tier down", () => {
    expect(factLines(PULLED)).toEqual(["Owes 1.4 years of its yearly money", "Covers its interest only 2.10 times"]);
  });

  it("keeps unknown in mist and never draws a weak stone for it", () => {
    const fog = wallStoneFor(tower({ wall: "unsurveyed", freshness: "overgrown" }), { sample: false, knockFirst: false });
    expect(fog).toMatchObject({ look: "fog", tier: null, title: "?", moss: 0 });
    const none = wallStoneFor(tower({ wall: "not_applicable" }), { sample: false, knockFirst: false });
    expect(none).toMatchObject({ look: "none", title: "No walls to judge" });
  });

  it("grows moss with an old look, and says how old in words", () => {
    expect(wallStoneFor(tower({ freshness: "weathered", analysis_age_days: 140 }), { sample: false, knockFirst: false })).toMatchObject({ moss: 1, age: "Looked at 140 days ago" });
    expect(wallStoneFor(tower({ freshness: "overgrown" }), { sample: false, knockFirst: false }).moss).toBe(2);
    expect(wallStoneFor(tower({ freshness: "unsurveyed", analysis_age_days: null }), { sample: false, knockFirst: false })).toMatchObject({ moss: 0, age: "Never looked at" });
  });

  it("covers the tier with Knock to read while the card waits there, and says Sample on sample data", () => {
    expect(wallStoneFor(BRICK, { sample: false, knockFirst: true }).title).toBe("Knock to read");
    expect(wallStoneFor(BRICK, { sample: true, knockFirst: false }).sample).toBe(true);
  });
});

describe("Which walls? card", () => {
  it("builds the ruler from the stored edges, strong to weak, with the stored tier as the answer", () => {
    expect(wallsCardFor(BRICK)).toEqual({
      right: "brick",
      fact: "Owes 1.4 years of its yearly money",
      rows: [
        { tier: "granite", line: "Granite: 1.0 years or less" },
        { tier: "brick", line: "Brick: over 1.0, up to 2.5 years" },
        { tier: "timber", line: "Timber or weaker: over 2.5 years" },
      ],
    });
    expect(wallsCardFor(GRANITE)?.rows.map((r) => r.line)).toEqual(["Basalt: cash covers all its debt", "Granite: 1.0 years or less", "Brick or weaker: over 1.0 years"]);
    expect(wallsCardFor(ROTTED)?.rows.map((r) => r.line)).toEqual(["Timber or stronger: 4.0 years or less", "Rotted: over 4.0 years"]);
    const TIMBER = tower({
      wall: "timber",
      wall_inputs: { net_debt_to_ebitda: "3.1" },
      wall_margins: [m("net_debt_to_ebitda", "weaker", "4.0", "rotted", "3.1"), m("net_debt_to_ebitda", "stronger", "2.5", "brick", "3.1")],
    });
    expect(wallsCardFor(TIMBER)?.rows.map((r) => r.line)).toEqual(["Brick or stronger: 2.5 years or less", "Timber: over 2.5, up to 4.0 years", "Rotted: over 4.0 years"]);
  });

  it("does not ask where the shown number rounds onto an edge, so a right read is never marked wrong", () => {
    // 1.04 is stored as brick but shows "1.0"; 2.46 is brick but shows "2.5"; 1.0 exactly sits on the edge.
    for (const v of ["1.04", "2.46", "1.0"]) {
      const t = tower({ ...BRICK, wall_inputs: { net_debt_to_ebitda: v }, wall_margins: BRICK.wall_margins!.map((x) => ({ ...x, value: v })) });
      expect(wallsCardFor(t), v).toBeNull();
    }
    expect(wallsCardFor(tower({ ...BRICK, wall_inputs: { net_debt_to_ebitda: "1.06" } }))).not.toBeNull();
  });

  it("never asks about a bank: the yard taught owing against money made, not equity to assets", () => {
    expect(wallsCardFor(BANK)).toBeNull();
  });

  it("earns the page only while there was still a real choice", () => {
    const three = wallsCardFor(BRICK)!;
    expect(earnsPage(three, [])).toBe(true);
    expect(earnsPage(three, ["granite"])).toBe(true);
    expect(earnsPage(three, ["granite", "timber"])).toBe(false);
    const two = wallsCardFor(ROTTED)!;
    expect(earnsPage(two, [])).toBe(true);
    expect(earnsPage(two, ["timber"])).toBe(false);
  });

  it("every ruler row's number puts the stored ratio in the stored tier's row only", () => {
    // The ruler must agree with the backend: 1.4 sits in "1.0 to 2.5", not in "up to 1.0" or "over 2.5".
    const card = wallsCardFor(BRICK)!;
    expect(card.rows.find((r) => r.tier === card.right)?.line).toContain("over 1.0, up to 2.5");
  });

  it("does not ask where the stored numbers alone cannot decide", () => {
    expect(wallsCardFor(PULLED)).toBeNull();
    expect(wallsCardFor(tower({ wall: "unsurveyed" }))).toBeNull();
    expect(wallsCardFor(tower({ wall: "not_applicable" }))).toBeNull();
    expect(wallsCardFor(tower({ wall: "basalt", wall_inputs: { net_debt: "-5" } }))).toBeNull();
    expect(wallsCardFor(tower({ wall: "brick", wall_inputs: { net_debt_to_ebitda: "1.4" }, wall_margins: [] }))).toBeNull();
    expect(wallsCardFor(tower({ wall: "brick", wall_inputs: { net_debt_to_ebitda: "1.4" }, wall_margins: undefined }))).toBeNull();
  });

  it("takes a missed choice off, down to the right one", () => {
    const card = wallsCardFor(BRICK)!;
    expect(choicesLeft(card, [])).toEqual(["granite", "brick", "timber"]);
    expect(choicesLeft(card, ["granite", "timber"])).toEqual(["brick"]);
  });

  it("waits only for a player who learned Walls, has not answered, on their own land", () => {
    expect(cardWaits(BRICK, { learnedWalls: true, read: false, sample: false })).toBe(true);
    expect(cardWaits(BRICK, { learnedWalls: false, read: false, sample: false })).toBe(false);
    expect(cardWaits(BRICK, { learnedWalls: true, read: true, sample: false })).toBe(false);
    expect(cardWaits(BRICK, { learnedWalls: true, read: false, sample: true })).toBe(false);
    expect(cardWaits(PULLED, { learnedWalls: true, read: false, sample: false })).toBe(false);
    expect(cardWaits(BRICK, { learnedWalls: true, read: false, sample: false, shown: true })).toBe(false);
  });

  it("keeps the answer in this browser only, and a blocked store is not an error", () => {
    const store = new Map<string, string>();
    const s = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v) };
    expect(loadRealRead(s)).toBe(false);
    expect(saveRealRead(s)).toBe(true);
    expect(store.get(REAL_TOWER_KEY)).toBe('{"read":true}');
    expect(loadRealRead(s)).toBe(true);
    expect(saveRealRead(null)).toBe(false);
    expect(loadRealRead({ getItem: () => "{oops" })).toBe(false);
    expect(saveRealRead({ setItem: () => { throw new Error("full"); } })).toBe(false);
  });
});

describe("Show me", () => {
  it("puts the ring away once you reach the spot", () => {
    expect(showReached("wallStone", ARRIVAL)).toBe(false);
    expect(showReached("wallStone", WALL_STONE)).toBe(true);
    expect(showReached("price", PRICE_POST)).toBe(true);
  });
});

describe("words", () => {
  const words = (s: string) => s.trim().split(/\s+/).length;
  it("keeps every stone and card line short, with no buy, sell or hold wording", () => {
    const all = [
      WALL_STONE_WORDS.fogLine,
      WALL_STONE_WORDS.noneLine,
      WALL_STONE_WORDS.netCash,
      WALL_STONE_WORDS.noMoney,
      WALL_STONE_WORDS.years(1.4),
      WALL_STONE_WORDS.ownMoney(8),
      WALL_STONE_WORDS.cover(2.1),
      WALL_STONE_WORDS.prompt,
      WALL_STONE_WORDS.card.title,
      WALL_STONE_WORDS.card.result("brick"),
      WALL_STONE_WORDS.card.miss("Owes 1.4 years of its yearly money").text,
      ...WALL_STONE_WORDS.bookPage.lines,
    ];
    for (const s of all) {
      expect(words(s)).toBeLessThanOrEqual(12);
      expect(s).not.toMatch(/\b(buy|sell|hold|sold|bought)\b/i);
    }
  });
});

describe("handover", () => {
  type R = Parameters<typeof largestTower>[0][number];
  const r = (ticker: string, value: string | null, type = "stock", weight: string | null = null): R => ({
    holding_id: `id-${ticker}`,
    ticker,
    instrument_type: type,
    value_nok: value,
    weight_pct: weight,
  });

  it("goes to the biggest stock by value, a stock before a bigger fund", () => {
    expect(largestTower([r("AAA", "100"), r("BBB", "300"), r("FUND", "900", "fund")])?.ticker).toBe("BBB");
  });
  it("breaks ties by weight then ticker, so it never flips between loads", () => {
    expect(largestTower([r("ZZZ", "100", "stock", "5"), r("AAA", "100", "stock", "5")])?.ticker).toBe("AAA");
    expect(largestTower([r("AAA", null, "stock", "2"), r("BBB", null, "stock", "4")])?.ticker).toBe("BBB");
  });
  it("takes the biggest holding of any kind when there is no stock", () => {
    expect(largestTower([r("GOLD", "50", "metal"), r("FUND", "90", "fund")])?.ticker).toBe("FUND");
  });
  it("sends you to Sal with no holdings, to the sample's land on sample data, and nowhere before the towers load", () => {
    expect(handoverTarget({ demo: false, towers: [] })).toEqual({ kind: "sal" });
    expect(handoverTarget({ demo: true, towers: [r("AAA", "1")] })).toEqual({ kind: "land", holdingId: "id-AAA", sample: true });
    expect(handoverTarget(null)).toEqual({ kind: "none" });
  });
});
