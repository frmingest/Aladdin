import { describe, expect, it } from "vitest";
import { goodsFor, markOf } from "./salGoods";
import type { CatalogueItem, CatalogueSizeBand } from "./types";

const item = (band: CatalogueSizeBand, cap: string | null, currency = "NOK", sector: string | null = "Energy"): CatalogueItem => ({ ticker: "T.OL", name: "Test", currency, sector, size_band: band, market_cap: cap });

describe("Sal's goods: size as a thing", () => {
  it("each band has its own shape, and a bigger band is always taller", () => {
    const all = (["giant", "big", "small", "tiny"] as const).map((b) => goodsFor(item(b, "5000000000")));
    expect(all.map((g) => g.shape)).toEqual(["chest", "barrel", "sack", "pouch"]);
    for (let i = 1; i < all.length; i++) expect(all[i - 1]!.heightPx).toBeGreaterThan(all[i]!.heightPx);
    expect(all.some((g) => g.covered)).toBe(false);
  });

  it("an unknown size stays under the cover, with words and no number", () => {
    const g = goodsFor(item("unknown", null));
    expect(g).toMatchObject({ shape: "covered", covered: true, word: "Size in fog", tag: "Size in fog" });
    expect(g.tag).not.toMatch(/\d/);
  });

  it("a value in another currency has no band, so it stays covered, but the known number is told with its currency", () => {
    expect(goodsFor(item("unknown", "3000000000", "SEK"))).toMatchObject({ shape: "covered", tag: "SEK 3 bn" });
  });

  it("the stamp is the category; a company with none gets the knot", () => {
    expect(markOf(item("big", "1", "NOK", "Financials"))).toBe("coin");
    expect(markOf(item("big", "1", "NOK", null))).toBe("knot");
  });
});
