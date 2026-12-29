import { describe, expect, it } from "vitest";
import { inWorldFrame, readWorldMessage } from "./worldFrame";

describe("what the framed page may tell the window", () => {
  it("reads the three known messages and nothing else", () => {
    expect(readWorldMessage({ aladdinWorld: "close" })).toEqual({ aladdinWorld: "close" });
    expect(readWorldMessage({ aladdinWorld: "ready", extra: 1 })).toEqual({ aladdinWorld: "ready" });
    expect(readWorldMessage({ aladdinWorld: "title", title: "Risk", path: "/risk" })).toEqual({ aladdinWorld: "title", title: "Risk", path: "/risk" });
    for (const bad of [null, "close", 3, {}, { aladdinWorld: "title", title: 4, path: "/" }, { aladdinWorld: "title", title: "x" }, { aladdinWorld: "run" }]) expect(readWorldMessage(bad)).toBeNull();
  });
  it("a page is in the world only with the flag", () => {
    expect(inWorldFrame("?embed=world")).toBe(true);
    expect(inWorldFrame("?embed=other")).toBe(false);
    expect(inWorldFrame("")).toBe(false);
  });
});
