import { describe, expect, it } from "vitest";
import { BOARD_PX_H, MAX_PINS, boardPx, drawBoard, pinPlan } from "./townHallBoardArt";
import type { BoardFace } from "./townHallBoardArt";
import { TOWN_HALL_WORDS } from "./townHallWordsV1";
import { BOARDS } from "./townHallRoomLogic";

/** A recording stand-in for a 2D canvas context: every call is a no-op, every `fillText` is kept, dashes are counted. */
function fakeCtx() {
  const texts: string[] = [];
  let dashed = 0;
  const state: Record<string, unknown> = {};
  const ctx = new Proxy(state, {
    get(target, prop: string) {
      if (prop === "measureText") return (t: string) => ({ width: t.length * 14 });
      if (prop === "fillText") return (t: string) => void texts.push(t);
      if (prop === "setLineDash") return (d: number[]) => void (dashed += d.length > 0 ? 1 : 0);
      if (prop in target) return target[prop];
      return () => undefined;
    },
    set(target, prop: string, value) {
      target[prop] = value;
      return true;
    },
  }) as unknown as CanvasRenderingContext2D;
  return { ctx, texts, dashed: () => dashed };
}

const face = (over: Partial<BoardFace> = {}): BoardFace => ({
  title: "The Big Board",
  kind: TOWN_HALL_WORDS.kind.dashboard,
  facts: [{ label: "Portfolio value", value: "2 500 000 kr" }],
  pins: null,
  ...over,
});

describe("boardPx", () => {
  it("keeps the face's own shape, so nothing is stretched", () => {
    const px = boardPx({ w: 5, h: 3.8 });
    expect(px.h).toBe(BOARD_PX_H);
    expect(px.w / px.h).toBeCloseTo(5 / 3.8, 2);
  });
});

describe("drawBoard", () => {
  it("paints the title, the plain page name, the label and the number exactly as handed in", () => {
    const { ctx, texts } = fakeCtx();
    drawBoard(ctx, boardPx({ w: 5, h: 3.8 }), face(), false);
    expect(texts).toEqual(["The Big Board", TOWN_HALL_WORDS.kind.dashboard, "Portfolio value", "2 500 000 kr"]);
  });

  it("says \"No number yet\" with a dashed rim when no number is known, and paints no digit", () => {
    const { ctx, texts, dashed } = fakeCtx();
    drawBoard(ctx, boardPx({ w: 3.8, h: 3 }), face({ facts: null }), false);
    expect(texts).toContain(TOWN_HALL_WORDS.notReadYet);
    expect(texts.join(" ")).not.toMatch(/\d/);
    expect(dashed()).toBeGreaterThan(0);
  });

  it("treats the page's own \"—\" as no number, not a giant dash", () => {
    const { ctx, texts, dashed } = fakeCtx();
    drawBoard(ctx, boardPx({ w: 3.8, h: 3 }), face({ facts: [{ label: "Total return", value: "—" }] }), false);
    expect(texts).toContain(TOWN_HALL_WORDS.notReadYet);
    expect(texts).not.toContain("—");
    expect(dashed()).toBeGreaterThan(0);
  });

  it("paints both of the Reasons board's numbers, each under its own name", () => {
    const { ctx, texts } = fakeCtx();
    const facts = [
      { label: "Reasons", value: "2 intact, 1 tripwire" },
      { label: "Metals", value: "120 000 kr" },
    ];
    drawBoard(ctx, boardPx({ w: 3.8, h: 3 }), face({ facts }), false);
    expect(texts.slice(2)).toEqual(["Reasons", "2 intact, 1 tripwire", "Metals", "120 000 kr"]);
  });

  it("keeps a short count on one line (was \"9\" over \"holdings\")", () => {
    const { ctx, texts } = fakeCtx();
    drawBoard(ctx, boardPx({ w: 3.8, h: 3 }), face({ facts: [{ label: null, value: "9 holdings" }], pins: { filled: 9, hollow: 0 } }), false);
    expect(texts).toContain("9 holdings");
  });

  it("writes \"+N\" only when there are more pins than room", () => {
    const few = fakeCtx();
    drawBoard(few.ctx, boardPx({ w: 3.8, h: 3 }), face({ facts: [{ label: null, value: "8 holdings" }], pins: { filled: 8, hollow: 0 } }), false);
    expect(few.texts.some((t) => t.startsWith("+"))).toBe(false);
    const many = fakeCtx();
    drawBoard(many.ctx, boardPx({ w: 3.8, h: 3 }), face({ facts: [{ label: null, value: "30 holdings" }], pins: { filled: 30, hollow: 0 } }), false);
    expect(many.texts).toContain(TOWN_HALL_WORDS.morePins(30 - (MAX_PINS - 1)));
  });
});

describe("pinPlan", () => {
  it("draws one pin per counted thing, filled first, hollow for not counted yet", () => {
    expect(pinPlan({ filled: 2, hollow: 1 })).toEqual({ pins: ["filled", "filled", "hollow"], more: 0 });
    expect(pinPlan({ filled: 0, hollow: 0 })).toEqual({ pins: [], more: 0 });
  });
  it("caps at the board's room, keeping the last slot for \"+N\"", () => {
    const p = pinPlan({ filled: 20, hollow: 10 });
    expect(p.pins).toHaveLength(MAX_PINS - 1);
    expect(p.pins.length + p.more).toBe(30);
    expect(pinPlan({ filled: MAX_PINS, hollow: 0 })).toEqual({ pins: Array(MAX_PINS).fill("filled"), more: 0 });
  });
});

describe("Town Hall words v1", () => {
  it("names a page for every board, with no number and no buy or sell", () => {
    for (const b of BOARDS) {
      const k = TOWN_HALL_WORDS.kind[b.id];
      expect(k.length).toBeGreaterThan(0);
      expect(k).not.toMatch(/\d/);
      expect(k).not.toMatch(/\b(buy|sell|trade|invest|good|bad)\b/i);
    }
    expect(TOWN_HALL_WORDS.notReadYet).not.toMatch(/\d/);
  });
});
