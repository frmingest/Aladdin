import { describe, expect, it } from "vitest";
import { evidenceGate, earningsGate, moatGate, priceGate, thesisGate, verdictGate, wallsGate, yourPriceGate, type Gate } from "../lib/marketplace";
import type { CaptureSummary } from "../lib/salesRep";
import type { HoldingMetrics, WatchlistRow } from "../lib/types";
import { BOOTH_BANNED } from "./salHypeWordsV2";
import { HYPE_WORDS, PARTNER_V3, SAL_WORDS, WHISPERERS, WINDOW_WORDS, gateLineV3, heardNoteV3, runnersLineV3 } from "./salHypeWordsV3";

const MONEY = /\b(buy|sell|hold|avoid|invest|recommend|cheap|undervalued)\b/i;
const metrics = (computed: Record<string, string>) => ({ computed, skipped: {} }) as unknown as HoldingMetrics;
const row = (status: string) => ({ status, buy_below_price: "100", buy_below_currency: "NOK", distance_to_buy_pct: "4" }) as unknown as WatchlistRow;

const GATES: Gate[] = [
  ...(["Wide", "Narrow", "None", null] as const).map(moatGate),
  ...(["Strong Buy", "Buy", "Hold", "Sell", "Avoid", null] as const).map((r) => verdictGate(r)),
  ...([5, 200, 900, null] as const).map(evidenceGate),
  ...(["intact", "review", "tripwire_fired", null] as const).map(thesisGate),
  wallsGate("stock", null, null), wallsGate("fund", null, null), wallsGate("stock", null, metrics({ net_debt: "5", net_debt_to_ebitda: "2.5", interest_coverage: "1.2" })),
  earningsGate("stock", null, null), earningsGate("fund", null, null), earningsGate("stock", null, metrics({ roic: "0.18" })),
  priceGate(null, null), priceGate(null, { margin_of_safety_base: "0.12" } as unknown as WatchlistRow),
  yourPriceGate(null), ...["buy_zone", "near", "above", "no_target", "no_price", "currency_mismatch"].map((s) => yourPriceGate(row(s))),
];

const flat = (o: object): string[] => Object.values(o).flatMap((v) => (typeof v === "string" ? [v] : Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []));

describe("stall window words (3D, V3)", () => {
  it("no system words and no money advice, on the face, in House rules or on any gate", () => {
    const outcomes = ["captured", "up_to_date", "empty", "not_found", "not_oslo", "switched_off", "failed"] as const;
    const s = (outcome: (typeof outcomes)[number]): CaptureSummary => ({ outcome, annualCount: 3, halfYearCount: 2, newlyImported: 1, alreadyOnFile: 1, notes: [], detail: "boom" });
    const lines = [...flat(SAL_WORDS), ...flat(HYPE_WORDS), ...flat(WINDOW_WORDS), ...Object.values(PARTNER_V3).flatMap((p) => [p.label, p.line]), ...outcomes.map((o) => runnersLineV3(s(o))), ...GATES.map(gateLineV3)];
    for (const l of lines) {
      for (const re of BOOTH_BANNED) expect(l, l).not.toMatch(re);
      expect(l, l).not.toMatch(MONEY);
    }
  });

  it("the analyst's rating word never reaches the 3D world", () => {
    for (const r of ["Strong Buy", "Buy", "Hold", "Sell", "Avoid"] as const) expect(gateLineV3(verdictGate(r))).not.toContain(r);
  });

  it("never changes a number: every figure in a known gate's reading is still there", () => {
    for (const g of GATES) {
      if (g.id === "verdict" || g.status === "unknown") continue;
      for (const n of g.reading.match(/\d+(\.\d+)?/g) ?? []) expect(gateLineV3(g)).toContain(n);
    }
  });

  it("the tip note never guesses who told you", () => {
    expect(heardNoteV3(null, "Ola", "2026-12-29T10:00:00Z")).toBe("Heard a tip on 2026-12-29, source not given.");
    expect(heardNoteV3("a friend", " Ola ", "2026-12-29T10:00:00Z")).toBe("Heard from a friend (Ola) on 2026-12-29.");
    expect(WHISPERERS).toHaveLength(6);
  });
});
