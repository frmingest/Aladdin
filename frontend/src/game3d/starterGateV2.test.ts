import { describe, expect, it } from "vitest";
import { emptyStarter } from "./starterPlanV5";
import type { PageId, StarterSaved } from "./starterPlanV5";
import { buildingHidden as buildingHiddenV1, hiddenPlaces as hiddenPlacesV1 } from "./starterGateV1";
import { KEY_PAGE, buildingLock, hiddenPlaces, keyedLock, laterLock, learning, shutPlaces, skipPractice } from "./starterGateV2";
import { BUILDINGS } from "./townPlan";

const FIVE: PageId[] = ["walls", "moat", "room", "storms", "why"];
const s = (over: Partial<StarterSaved>): StarterSaved => ({ ...emptyStarter(), ...over });

describe("starter gate v2 (#551): keys from the Book", () => {
  it("each key page opens its place: Storms the drill, Write it down the Hall, Room to be wrong the Quarter", () => {
    expect(KEY_PAGE).toEqual({ drill: "storms", records: "why", quarter: "room" });
  });

  it("a veteran sees no change: nothing is locked, as in V1", () => {
    const vet = s({ status: "veteran" });
    for (const b of BUILDINGS) {
      expect(buildingLock(vet, b.id), b.id).toBeNull();
      expect(buildingHiddenV1(vet, b.id)).toBe(false);
    }
    expect(shutPlaces(vet)).toEqual([]);
    expect(hiddenPlaces(vet)).toEqual(hiddenPlacesV1(vet));
  });

  it("during the practice every gated door says After practice", () => {
    const newbie = s({ status: "new" });
    expect(learning(newbie)).toBe(true);
    for (const id of ["records", "townhall", "weather", "mint"] as const) expect(buildingLock(newbie, id), id).toEqual({ kind: "practice" });
    expect(keyedLock(newbie, "drill")).toEqual({ kind: "practice" });
    expect(shutPlaces(newbie)).toEqual(["drill", "records", "quarter"]);
    expect(hiddenPlaces(newbie)).toEqual(["townhall", "mint"]);
  });

  it("after the practice a door opens only with its page; a missing page is named", () => {
    const done = s({ status: "new", finished: true, pages: ["walls", "moat", "why"] });
    expect(keyedLock(done, "records")).toBeNull();
    expect(keyedLock(done, "drill")).toEqual({ kind: "page", page: "storms" });
    expect(keyedLock(done, "quarter")).toEqual({ kind: "page", page: "room" });
    expect(shutPlaces(done)).toEqual(["drill", "quarter"]);
  });

  it("the Town Hall, the Weather Tower and the Mint stay Later until the Book is full, then open", () => {
    const four = s({ status: "new", finished: true, pages: ["walls", "moat", "room", "storms"] });
    expect(laterLock(four)).toEqual({ kind: "later", missing: ["why"] });
    for (const id of ["townhall", "weather", "mint"] as const) expect(buildingLock(four, id)).toEqual({ kind: "later", missing: ["why"] });
    expect(hiddenPlaces(four)).toEqual(["townhall", "mint"]);
    const full = s({ status: "new", finished: true, pages: FIVE });
    expect(laterLock(full)).toBeNull();
    expect(shutPlaces(full)).toEqual([]);
    expect(hiddenPlaces(full)).toEqual([]);
    for (const b of BUILDINGS) expect(buildingLock(full, b.id), b.id).toBeNull();
  });

  it("the extra pages (Check your why) are not needed: V1's five fill the Book", () => {
    expect(laterLock(s({ status: "new", finished: true, pages: FIVE }))).toBeNull();
  });

  it("Skip opens everything at any point, as in V1", () => {
    for (const before of [s({ status: "new" }), s({ status: "new", finished: true, pages: ["why"] })]) {
      const skipped = skipPractice(before);
      expect(learning(skipped)).toBe(false);
      expect(shutPlaces(skipped)).toEqual([]);
      for (const b of BUILDINGS) expect(buildingLock(skipped, b.id), b.id).toBeNull();
    }
  });

  it("buildings that are not gated (the Workshop, the Archive, the Library) are always open", () => {
    const newbie = s({ status: "new" });
    for (const b of BUILDINGS.filter((x) => !["records", "townhall", "weather", "mint"].includes(x.id))) expect(buildingLock(newbie, b.id), b.id).toBeNull();
  });
});
