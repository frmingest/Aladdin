import { describe, expect, it } from "vitest";
import { STORM_FALL_MS } from "./starterPlanV3";
import { STARTER_WORDS } from "./starterWordsV3";
import { FRIDGE_HOLD_MS, fallMs, stormStart } from "./stormBeat";

describe("beat 6's steps (#547)", () => {
  it("the first storm keeps its 1.4 s fall; the second holds the fridge plate longer", () => {
    expect(fallMs(false)).toBe(STORM_FALL_MS);
    expect(fallMs(true)).toBe(FRIDGE_HOLD_MS);
    expect(FRIDGE_HOLD_MS).toBeGreaterThan(STORM_FALL_MS);
  });

  it("gives the fridge plate at least 2.5 words a second's worth of time (a young reader)", () => {
    const words = STARTER_WORDS.storm2.fridge.split(/\s+/).length;
    expect(words).toBe(7);
    expect(FRIDGE_HOLD_MS / 1000).toBeGreaterThanOrEqual(words / 2.5);
  });

  it("from the price card, both storms play the whole sequence", () => {
    expect(stormStart(true, false)).toBe("coming");
    expect(stormStart(true, true)).toBe("coming");
  });

  it("on a reload the first storm opens its card at once; the second shows its fridge plate first", () => {
    expect(stormStart(false, false)).toBe("in");
    expect(stormStart(false, true)).toBe("falling");
  });
});
