import { describe, expect, it } from "vitest";
import { EMPTY_GUIDE } from "./guideQuests";
import { GATE_WORDS, REAL_WORDS, gateStrings } from "./guideWordsV3";
import { countVisit } from "./hintLine";
import { STARTER_KEY, emptyStarter, loadStarter } from "./starterPlanV4";
import type { StarterSaved } from "./starterPlanV4";
import {
  HIDDEN_BUILDINGS,
  OLDER_KEYS,
  buildingHidden,
  expertHidden,
  gateAtLoad,
  hiddenPlaces,
  keepsFirstSteps,
  opensInYard,
  realSteps,
  realStepsShown,
  skipPractice,
  statusFrom,
} from "./starterGateV1";
import { screensOfBeats } from "./starterWordsV3";

/** A small in-memory storage, so each test starts from a known browser. */
function store(init: Record<string, string> = {}): Storage {
  const m = new Map(Object.entries(init));
  return {
    get length() {
      return m.size;
    },
    clear: () => m.clear(),
    getItem: (k) => m.get(k) ?? null,
    key: (i) => [...m.keys()][i] ?? null,
    removeItem: (k) => void m.delete(k),
    setItem: (k, v) => void m.set(k, String(v)),
  };
}

const withStatus = (status: "new" | "veteran", more: Partial<StarterSaved> = {}): StarterSaved => ({ ...emptyStarter(), status, ...more });

describe("who is new (decided once per browser)", () => {
  it("a browser with no 3D key at all is new", () => {
    expect(statusFrom(emptyStarter(), store())).toBe("new");
  });

  it("any one older 3D key means veteran", () => {
    for (const k of OLDER_KEYS) expect(statusFrom(emptyStarter(), store({ [k]: "x" })), k).toBe("veteran");
  });

  it("other sites' keys and the flat game's keys do not count", () => {
    expect(statusFrom(emptyStarter(), store({ "aladdin-game-mode": "on", "aladdin.marketView": "list" }))).toBe("new");
  });

  it("a stored answer wins over the older keys, both ways", () => {
    expect(statusFrom(withStatus("new"), store({ [OLDER_KEYS[0]]: "3" }))).toBe("new");
    expect(statusFrom(withStatus("veteran"), store())).toBe("veteran");
  });

  it("storage the browser refuses counts as new; a throwing read too", () => {
    expect(statusFrom(emptyStarter(), null)).toBe("new");
    const broken = { getItem: () => { throw new Error("blocked"); } };
    expect(statusFrom(emptyStarter(), broken)).toBe("new");
  });

  it("the order: the older keys are read before this load counts its visit", () => {
    // A brand-new browser: the gate reads first, so this load's own visit write does not make it a veteran.
    const fresh = store();
    const first = gateAtLoad(loadStarter(fresh), fresh);
    countVisit(fresh);
    expect(first.saved.status).toBe("new");
    // Had the visit been counted first, the same browser would read as a veteran. The page must call the gate first.
    const wrongOrder = store();
    countVisit(wrongOrder);
    expect(gateAtLoad(loadStarter(wrongOrder), wrongOrder).saved.status).toBe("veteran");
  });

  it("a browser with only the visits key from before is a veteran", () => {
    const s = store({ "aladdin.game3d.visits.v1": "4" });
    expect(gateAtLoad(loadStarter(s), s).saved.status).toBe("veteran");
  });

  it("a starter key from builds 1 to 4 (no status) is decided by the same rule", () => {
    const old = JSON.stringify({ pages: ["walls"], finished: false, skipped: false, run: { beat: "moat", picks: { company: "pip", walls: ["granite"] } } });
    const s = store({ [STARTER_KEY]: old, "aladdin.game3d.visits.v1": "2" });
    const { saved, write } = gateAtLoad(loadStarter(s), s);
    expect(saved.status).toBe("veteran");
    expect(write).toBe(true);
    expect(saved.pages).toEqual(["walls"]);
  });

  it("writes only when the status was missing; a newcomer stays new on the next visit", () => {
    const s = store();
    const first = gateAtLoad(loadStarter(s), s);
    expect(first.write).toBe(true);
    s.setItem(STARTER_KEY, JSON.stringify(first.saved));
    countVisit(s);
    const second = gateAtLoad(loadStarter(s), s);
    expect(second.write).toBe(false);
    expect(second.saved.status).toBe("new");
  });
});

describe("what a newcomer meets", () => {
  it("hidden only for a new browser that has neither finished nor skipped", () => {
    expect(expertHidden(withStatus("new"))).toBe(true);
    expect(expertHidden(withStatus("new", { finished: true }))).toBe(false);
    expect(expertHidden(withStatus("new", { skipped: true }))).toBe(false);
    expect(expertHidden(withStatus("veteran"))).toBe(false);
    expect(expertHidden(emptyStarter())).toBe(false);
  });

  it("a bare load opens in the yard; any explicit place link wins", () => {
    const s = withStatus("new");
    expect(opensInYard(s, "")).toBe(true);
    expect(opensInYard(s, "?demo=1")).toBe(true);
    for (const at of ["courtyard", "mint", "weather", "townhall", "records", "quarter", "holding:abc", "practice"]) {
      expect(opensInYard(s, `?at=${at}`), at).toBe(false);
    }
    expect(opensInYard(withStatus("veteran"), "")).toBe(false);
    expect(opensInYard(withStatus("new", { finished: true }), "")).toBe(false);
  });

  it("three doors say After practice; the others stay open", () => {
    const s = withStatus("new");
    expect(HIDDEN_BUILDINGS).toEqual(["townhall", "weather", "mint"]);
    for (const id of ["records", "cartographer", "archive", "workshop"] as const) expect(buildingHidden(s, id), id).toBe(false);
    for (const id of HIDDEN_BUILDINGS) {
      expect(buildingHidden(s, id), id).toBe(true);
      expect(buildingHidden(skipPractice(s), id), id).toBe(false);
    }
  });

  it("Where to? drops the Town Hall pages and the Mint for a newcomer only", () => {
    expect(hiddenPlaces(withStatus("new"))).toEqual(["townhall", "mint"]);
    expect(hiddenPlaces(withStatus("veteran"))).toEqual([]);
  });

  it("Skip sets skipped and nothing else: the Book and the run are untouched", () => {
    const s = withStatus("new", { pages: ["walls"] });
    const out = skipPractice(s);
    expect(out).toEqual({ ...s, skipped: true });
    expect(skipPractice(out)).toBe(out);
  });
});

describe("First Steps absorbed", () => {
  it("only a browser that made a start keeps First Steps", () => {
    expect(keepsFirstSteps(EMPTY_GUIDE)).toBe(false);
    expect(keepsFirstSteps({ ...EMPTY_GUIDE, met: ["oracle"] })).toBe(true);
    expect(keepsFirstSteps({ ...EMPTY_GUIDE, salVisited: true })).toBe(true);
    expect(keepsFirstSteps({ ...EMPTY_GUIDE, skyRead: true })).toBe(true);
    expect(keepsFirstSteps({ ...EMPTY_GUIDE, weatherVisited: true })).toBe(true);
    expect(keepsFirstSteps({ ...EMPTY_GUIDE, taken: ["sal"] })).toBe(true);
    expect(keepsFirstSteps({ ...EMPTY_GUIDE, baseline: { stalls: 0, whys: 0 } })).toBe(true);
  });

  it("the real steps tick from facts; unknown stays open", () => {
    expect(realSteps({ stalls: null, whys: null })).toEqual({ stall: false, why: false });
    expect(realSteps({ stalls: 0, whys: 2 })).toEqual({ stall: false, why: true });
    expect(realSteps({ stalls: 1, whys: 0 })).toEqual({ stall: true, why: false });
  });

  it("the real steps show after the practice, and never where First Steps is kept", () => {
    expect(realStepsShown(withStatus("new"), true)).toBe(false);
    expect(realStepsShown(withStatus("new", { finished: true }), true)).toBe(true);
    expect(realStepsShown(withStatus("new", { skipped: true }), true)).toBe(true);
    expect(realStepsShown(withStatus("veteran"), true)).toBe(true);
    expect(realStepsShown(withStatus("veteran"), false)).toBe(false);
  });
});

describe("the gate's words", () => {
  const words = (s: string) => s.split(/\s+/).filter(Boolean).length;

  it("no buy, sell, hold or pay wording, no count, no cheer", () => {
    for (const s of gateStrings()) {
      expect(s, s).not.toMatch(/\b(buy|buys|buying|sell|sells|selling|hold|holds|holding|pay|pays)\b/i);
      expect(s, s).not.toMatch(/\d+\s*of\s*\d+|!/);
    }
  });

  it("every line fits in one breath (12 words or fewer)", () => {
    for (const s of gateStrings()) expect(words(s), s).toBeLessThanOrEqual(12);
  });

  it("the yard's skip mark adds no word: every yard screen stays at 35 words or fewer", () => {
    expect(GATE_WORDS.skipMark).not.toMatch(/\p{L}/u);
    for (const { beat, strings } of screensOfBeats()) {
      const n = strings.reduce((a, s) => a + words(s), 0);
      expect(n, beat).toBeLessThanOrEqual(35);
    }
  });

  it("the real steps keep First Steps' own step titles", () => {
    expect(REAL_WORDS.steps.stall.title).toBe("Stock a stall");
    expect(REAL_WORDS.steps.why.title).toBe("Write your first why");
  });
});
