import { describe, expect, it } from "vitest";
import type { DecisionRecord } from "../lib/types";
import { firstPull, lookBackOwed, nextPull, todayFlag } from "./pullBook";
import { PULL_BOOK_WORDS, flagWords, pullBookStrings } from "./pullBookWordsV1";
import { CAPACITY } from "./recordsHallRoomLogic";

const rec = (id: string, over: Partial<DecisionRecord> = {}): DecisionRecord => ({
  id,
  holding_id: `h-${id}`,
  ticker: "T",
  company_name: `Co ${id}`,
  action: "add",
  decided_on: "2026-01-02",
  days_since: 40,
  thesis: "It makes money",
  invalidation: "Debt doubles",
  confidence: null,
  verdict_then: null,
  verdict_now: null,
  price_then: null,
  price_now: null,
  price_now_at: null,
  currency: null,
  price_change_pct: null,
  price_note: null,
  review_6m: "not_due",
  review_12m: "not_due",
  review_6m_text: null,
  review_12m_text: null,
  ...over,
} as DecisionRecord);

describe("pull a book (#551)", () => {
  it("pulls the first book that owes a look-back, else the first; none from bare shelves", () => {
    expect(firstPull([])).toBeNull();
    expect(firstPull([rec("a"), rec("b")])?.id).toBe("a");
    expect(firstPull([rec("a"), rec("b", { review_6m: "due" })])?.id).toBe("b");
  });

  it("Next book goes along the shelves and round again; only books on the shelves", () => {
    const list = [rec("a"), rec("b"), rec("c")];
    expect(nextPull(list, "a")?.id).toBe("b");
    expect(nextPull(list, "c")?.id).toBe("a");
    expect(nextPull(list, "gone")?.id).toBe("a");
    const many = Array.from({ length: CAPACITY + 3 }, (_, i) => rec(`r${i}`));
    expect(nextPull(many, `r${CAPACITY - 1}`)?.id).toBe("r0");
  });

  it("today's flag is the tower's stored thesis state; no tower is 'gone'; unread is unknown", () => {
    const r = rec("a");
    expect(todayFlag(r, [{ holding_id: "h-a", thesis: "review" }])).toBe("review");
    expect(todayFlag(r, [{ holding_id: "h-x", thesis: "intact" }])).toBe("gone");
    expect(todayFlag(rec("n", { holding_id: null }), [])).toBe("gone");
    expect(todayFlag(r, null)).toBeNull();
  });

  it("the flag is only on the newest book for a holding: an older one says a newer why came since", () => {
    const old = rec("old", { holding_id: "h", decided_on: "2025-03-01" });
    const mid = rec("mid", { holding_id: "h", decided_on: "2025-09-01" });
    const now = rec("now", { holding_id: "h", decided_on: "2026-02-01" });
    const list = [old, mid, now];
    const towers = [{ holding_id: "h", thesis: "intact" as const }];
    expect(todayFlag(now, towers, list)).toBe("intact");
    expect(todayFlag(old, towers, list)).toEqual({ newer: "2026-02-01" });
    expect(flagWords({ newer: "2026-02-01" })).toBe("A newer why since 2026-02-01");
  });

  it("a book owes a look-back exactly when it wears the ribbon", () => {
    expect(lookBackOwed(rec("a"))).toBe(false);
    expect(lookBackOwed(rec("a", { review_12m: "due" }))).toBe(true);
  });

  it("words: the flag reads as the tower shelf says it; short, no trade word", () => {
    expect(flagWords("intact")).toBe("Your why still stands");
    expect(flagWords("gone")).toBe(PULL_BOOK_WORDS.gone);
    expect(flagWords(null)).toBe(PULL_BOOK_WORDS.notRead);
    for (const t of pullBookStrings()) {
      expect(t.split(/\s+/).length, t).toBeLessThan(12);
      expect(t, t).not.toMatch(/\b(hold|sell|sold|buy|bought|pay|paid|trade)\w*/i);
    }
  });
});
