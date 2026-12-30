import { describe, expect, it } from "vitest";
import { landPlainRows } from "./landPlain";
import type { PlainTower } from "./landPlain";
import type { TowerFog } from "../lib/survey";

const base: PlainTower = {
  name: "Acme",
  ticker: "ACME",
  weight_pct: "12.44",
  value_nok: "84200",
  wall: "brick",
  wall_reason: "net debt is 1.4x EBITDA (brick: up to 2.5x)",
  wall_inputs: { net_debt_to_ebitda: "1.40" },
  wall_margins: [
    { metric: "net_debt_to_ebitda", label: "Net debt / EBITDA", value: "1.4", boundary: "2.5", direction: "weaker", to_tier: "timber", distance: "1.1", near: false, text: "Net debt / EBITDA is 1.4x; timber begins above 2.5x (1.1x of room)." },
  ],
  freshness: "weathered",
  analysis_age_days: 140,
  moat: "narrow",
  land: "discount",
  land_reason: "price below the middle case",
  margin_of_safety_pct: "18.2702702702702702",
  thesis: "intact",
  siege_exposure: "exposed",
  siege_shock_pct: "-0.25",
};

describe("land Plain view rows (#550)", () => {
  it("shows the backend's stored text and numbers, only formatted", () => {
    const rows = Object.fromEntries(landPlainRows(base, null).map((r) => [r.key, r.values]));
    expect(rows.walls).toEqual(["Brick", "net debt is 1.4x EBITDA (brick: up to 2.5x)"]);
    expect(rows.wallNumbers).toEqual(["net debt / EBITDA: 1.40×"]);
    expect(rows.edges).toEqual(["Net debt / EBITDA is 1.4x; timber begins above 2.5x (1.1x of room)."]);
    expect(rows.look).toEqual(["140 days ago", "Figures are ageing (ivy on the walls)"]);
    expect(rows.moat).toEqual(["Narrow"]);
    expect(rows.price).toEqual(["On offer: below the middle case", "Margin of safety 18.3%", "price below the middle case"]);
    expect(rows.storm).toEqual(["Exposed when the storm hits", "-25.0% in the stored stress scenario"]);
  });

  it("says unknown plainly and invents nothing", () => {
    const rows = Object.fromEntries(
      landPlainRows({ ...base, wall: "unsurveyed", wall_inputs: {}, wall_margins: undefined, analysis_age_days: null, margin_of_safety_pct: null, siege_shock_pct: null }, null).map((r) => [r.key, r.values]),
    );
    expect(rows.walls[0]).toBe("Not surveyed");
    expect(rows.wallNumbers).toEqual(["None stored"]);
    expect(rows.edges).toEqual(["None stored"]);
    expect(rows.look[0]).toBe("No analysis stored");
    expect(rows.price).toHaveLength(2);
    expect(rows.storm).toHaveLength(1);
  });

  it("carries what the name plate says, and each survey check with its own reason (#610)", () => {
    const survey = {
      holdingId: "h", name: "Acme", ticker: "ACME", weightPct: 12.4, clear: 1, judged: 2,
      checks: [
        { id: "report", label: "Latest report opened", state: "clear", reason: "Opened here." },
        { id: "analysis", label: "Analysis fresh", state: "fog", reason: "It is old." },
        { id: "thesis", label: "Invalidation written", state: "not_judged", reason: "A fund." },
      ],
    } as TowerFog;
    const rows = Object.fromEntries(landPlainRows(base, survey).map((r) => [r.key, r.values]));
    expect(rows.share).toEqual(["12.4% of the realm", "NOK 84 200"]);
    expect(rows.survey).toEqual([
      "Latest report opened: Yes. Opened here.",
      "Analysis fresh: Not yet. It is old.",
      "Invalidation written: Not judged. A fund.",
    ]);
    const none = Object.fromEntries(landPlainRows({ ...base, weight_pct: null, value_nok: null }, null).map((r) => [r.key, r.values]));
    expect(none.share).toEqual(["Weight not known", "Value not known"]);
    expect(none.survey).toEqual(["Not read yet"]);
  });
});
