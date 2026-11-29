import { describe, expect, it } from "vitest";
import { CHEER_SECONDS, chooseClip } from "./animClips";
import { CHEERED_STORAGE_KEY, celebrationDue, cheerKind, cheerVisible, loadCheered, saveCheered } from "./celebrate";
import { CHEER_STILL_MS, CHEER_WORDS } from "./cheerWordsV1";
import type { QuestStatus } from "./quest";

describe("quest-done celebration", () => {
  it("fires only for done, on real data, the first time", () => {
    expect(celebrationDue("done", false, false)).toBe(true);
    const others: QuestStatus[] = ["loading", "unreadable", "empty", "open"];
    for (const s of others) expect(celebrationDue(s, false, false), s).toBe(false);
  });
  it("never cheers for the sample journal, and never twice", () => {
    expect(celebrationDue("done", true, false)).toBe(false);
    expect(celebrationDue("done", false, true)).toBe(false);
  });
});

/** A small in-memory storage, so each test starts from a known browser. */
function store(init: Record<string, string> = {}) {
  const m = new Map(Object.entries(init));
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, String(v)) };
}

/** The page's rule in one step: the cheer fires, and is spent, only when it is due and can be seen. */
function visit(s: ReturnType<typeof store>, status: QuestStatus, where = { area: "courtyard", inPast: false, reduced: false, demo: false }): "burst" | "still" | null {
  const seen = loadCheered(s);
  if (!celebrationDue(status, where.demo, seen) || !cheerVisible(where.area, where.inPast)) return null;
  saveCheered(s);
  return cheerKind(where.reduced);
}

describe("once ever in this browser (#546)", () => {
  const courtyard = { area: "courtyard", inPast: false, reduced: false, demo: false };

  it("cheers the first time quest 1 is done, then never again, load after load", () => {
    const s = store();
    expect(visit(s, "open")).toBeNull();
    expect(visit(s, "done")).toBe("burst");
    for (let i = 0; i < 5; i++) expect(visit(s, "done"), `load ${i}`).toBeNull();
    expect(s.getItem(CHEERED_STORAGE_KEY)).toBe("1");
  });

  it("never on the sample journal, and the sample spends nothing", () => {
    const s = store();
    expect(visit(s, "done", { ...courtyard, demo: true })).toBeNull();
    expect(loadCheered(s)).toBe(false);
  });

  it("with reduced motion: no burst, one still line instead, and that spends it", () => {
    const s = store();
    expect(visit(s, "done", { ...courtyard, reduced: true })).toBe("still");
    expect(loadCheered(s)).toBe(true);
    expect(visit(s, "done")).toBeNull();
  });

  it("the still line says the quest's fact plainly: short, no cheer word, no count, long enough to read", () => {
    expect(CHEER_WORDS.still.split(/\s+/).length).toBeLessThanOrEqual(8);
    expect(CHEER_WORDS.still).not.toMatch(/!|\d|\b(buy|sell|hold|pay)\b/i);
    expect(CHEER_STILL_MS).toBeGreaterThanOrEqual(3000);
  });

  it("is spent only where it can be seen: the courtyard, today", () => {
    for (const area of ["practice", "townhall", "records", "weather", "mint", "quarter", "holding"]) {
      expect(cheerVisible(area, false), area).toBe(false);
    }
    expect(cheerVisible("courtyard", true)).toBe(false);
    expect(cheerVisible("courtyard", false)).toBe(true);
    const s = store();
    expect(visit(s, "done", { ...courtyard, area: "practice" })).toBeNull();
    expect(loadCheered(s)).toBe(false);
  });

  it("storage that refuses or throws: a read counts as not seen, a write never throws", () => {
    const broken = { getItem: () => { throw new Error("blocked"); }, setItem: () => { throw new Error("blocked"); } };
    expect(loadCheered(broken)).toBe(false);
    expect(() => saveCheered(broken)).not.toThrow();
    expect(loadCheered(null)).toBe(false);
    expect(() => saveCheered(null)).not.toThrow();
  });
});

describe("clip choice with cheer and cast", () => {
  const still = { moving: false, running: false };
  it("cheer beats a held pose, which beats walking", () => {
    expect(chooseClip({ moving: true, running: true }, false, "Spellcasting", true)).toBe("Cheer");
    expect(chooseClip(still, false, "Spellcasting", false)).toBe("Spellcasting");
    expect(chooseClip({ moving: true, running: false }, false, null, false)).toBe("Walking_A");
  });
  it("reduced motion holds Idle: no cheer, no casting", () => {
    expect(chooseClip({ moving: true, running: false }, true, "Spellcasting", true)).toBe("Idle");
  });
  it("the cheer is short", () => {
    expect(CHEER_SECONDS).toBeLessThanOrEqual(3);
  });
});
