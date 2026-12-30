import { describe, expect, it } from "vitest";
import { namePlateFor, plateLines } from "./libraryPlate";

describe("the library's name plate (#610)", () => {
  it("prints name, share and value from the stored row", () => {
    const p = namePlateFor({ name: "Equinor", weight_pct: "12.44", value_nok: "84200", wall: "granite" });
    expect(p).toEqual({ title: "Equinor", weight: "12.4% of the realm", value: "NOK 84 200", note: null });
    expect(plateLines(p, "EQNR", null)).toEqual(["Equinor", "EQNR", "12.4% of the realm", "NOK 84 200"]);
  });
  it("keeps unknown unknown, never a zero, and names the gap", () => {
    const p = namePlateFor({ name: "Equinor", weight_pct: null, value_nok: "oops", wall: "unsurveyed" });
    expect(plateLines(p, "EQNR", "no tagged filing")).toEqual(["Equinor", "EQNR · Gap: no tagged filing · Not surveyed yet", "Weight not known", "Value not known"]);
  });
  it("does not call a fund unsurveyed: it has no walls to survey", () => {
    expect(namePlateFor({ name: "Fund", weight_pct: "1", value_nok: "1", wall: "not_applicable" }).note).toBeNull();
  });
});
