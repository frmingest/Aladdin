import { describe, expect, it } from "vitest";
import { areaLine, areaName } from "./areaWordsV3";
import { areaLine as areaLineV2, areaName as areaNameV2 } from "./areaWordsV2";
import type { AreaRef } from "./areas";
import { LAND_WORDS } from "./holdingLandWordsV2";
import { loadingLine } from "./loadingWordsV3";
import { loadingLine as loadingLineV2 } from "./loadingWordsV2";

const inside: AreaRef = { id: "holding", holdingId: "h" };
const others: AreaRef[] = (["courtyard", "townhall", "records", "weather", "mint", "quarter", "practice"] as const).map((id) => ({ id }));
const words = (s: string) => s.split(/\s+/).length;

describe("a holding opens into its library: plate, title and loading line (#610)", () => {
  it("names the library, and invents no name when it is unknown", () => {
    expect(areaLine(inside, "Vår Energi")).toBe("Into Vår Energi's library");
    expect(areaLine(inside)).toBe("Into the library");
    expect(areaName(inside, "Vår Energi")).toBe("Vår Energi's library");
    expect(areaName(inside)).toBe("Holding library");
    expect(loadingLine(inside, "Apple Inc.")).toBe("Opening the library of Apple Inc.…");
    expect(loadingLine(inside, null)).toBe("Opening the library…");
  });
  it("keeps every other place's words from the version before", () => {
    for (const ref of others) {
      expect(areaLine(ref)).toBe(areaLineV2(ref));
      expect(areaName(ref)).toBe(areaNameV2(ref));
      expect(loadingLine(ref)).toBe(loadingLineV2(ref));
    }
  });
  it("stays short", () => {
    expect(words(LAND_WORDS.plate("Acme"))).toBeLessThanOrEqual(6);
    expect(words(LAND_WORDS.doorPrompt)).toBeLessThanOrEqual(8);
    expect(words(LAND_WORDS.loadingNoName)).toBeLessThanOrEqual(6);
  });
});
