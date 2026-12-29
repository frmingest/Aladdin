import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it } from "vitest";
import { VerdictBadge } from "../../../components/ui";
import { setCached } from "../../../lib/queryCache";
import type { DecisionRecord, FortressMoat, FortressSize, FortressThesis, FortressWall, GameState, GameTower, Holding, PortfolioOverview } from "../../../lib/types";
import { verdictLine } from "../../../lib/rituals";
import { WorldFrameContext } from "../../../lib/worldFrame";
import { FRAME_WORDS, VERDICT_WORLD, VERDICT_WORLD_ENDS, VERDICT_WORLD_NONE } from "../../frameWordsV1";
import { BOOTH_BANNED } from "../../salHypeWordsV2";
import { BOARD_WORDS, HOLDING_WORDS, MOAT_WORD, PAGE_WORDS, ROLL_WORDS, SIZE_WORD, WALL_WORD } from "../../worldPagesWordsV1";
import WorldPanel from "../../WorldPanel";
import { REGISTER, boardTitle } from "../../parity3d";
import BigBoardWorld from "./BigBoardWorld";
import HoldingWorldCard from "./HoldingWorldCard";
import RollCallWorld from "./RollCallWorld";
import { TowerArt } from "./TowerArt";

const none = () => {};
const page = (el: React.ReactElement) => renderToStaticMarkup(<MemoryRouter>{el}</MemoryRouter>);
const tower = (over: Partial<GameTower> = {}): GameTower =>
  ({ holding_id: "h1", ticker: "T", name: "Test AS", instrument_type: "stock", sector: null, structure: "keep", value_nok: "100", weight_pct: "12.5", size_class: "medium", moat: "wide", wall: "brick", wall_reason: "", wall_inputs: {}, wall_margins: [], freshness: "fresh", analysis_age_days: 1, verdict_rating: "Buy", land: "fog", land_reason: "", margin_of_safety_pct: null, thesis: "intact", tripwires_fired: 0, siege_exposure: "unsurveyed", siege_shock_pct: null, siege_method: null, shared_wall_with: [], ...over }) as GameTower;

const said = (v: unknown): string[] =>
  typeof v === "string" ? [v] : typeof v === "function" ? [String((v as (...a: unknown[]) => unknown)(2, 2))] : v && typeof v === "object" ? Object.values(v).flatMap(said) : [];

describe("words inside the world", () => {
  const lines = [FRAME_WORDS, VERDICT_WORLD, VERDICT_WORLD_ENDS, VERDICT_WORLD_NONE, PAGE_WORDS, ROLL_WORDS, WALL_WORD, MOAT_WORD, SIZE_WORD, BOARD_WORDS, HOLDING_WORDS].flatMap(said);
  it("never tell you what to do with money, and stay short", () => {
    for (const l of lines) {
      expect(l).not.toMatch(/\b(buy|sell|avoid|hold on to|should|target)\b/i);
      for (const re of BOOTH_BANNED) expect(l, l).not.toMatch(re);
      expect(l.split(" ").length, l).toBeLessThanOrEqual(16);
    }
  });
  it("five ratings keep five different names, so a change is never hidden", () => {
    expect(new Set(Object.values(VERDICT_WORLD)).size).toBe(5);
    const r = { verdict_then: "Buy", verdict_now: "Strong Buy" } as DecisionRecord;
    expect(verdictLine(r, (w) => VERDICT_WORLD[w])).toBe("Analyst verdict then: Analyst liked it; now: Analyst loved it");
  });
});

describe("VerdictBadge", () => {
  it("says the exact word in the app and the world's word in the frame", () => {
    expect(page(<VerdictBadge rating="Buy" />)).toContain(">Buy<");
    expect(page(<VerdictBadge rating={null} />)).toContain("Not analyzed");
    const framed = page(<WorldFrameContext.Provider value={true}><VerdictBadge rating="Buy" /><VerdictBadge rating={null} /></WorldFrameContext.Provider>);
    expect(framed).toContain("Analyst liked it");
    expect(framed).toContain("word in fog");
    expect(framed).not.toMatch(/>Buy</);
  });
});

describe("TowerArt", () => {
  const art = (wall: FortressWall, moat: FortressMoat, size: FortressSize, thesis: FortressThesis = "intact") =>
    renderToStaticMarkup(<TowerArt wall={wall} moat={moat} size={size} thesis={thesis} />).replace(/data-[a-z]+="[^"]*"|id="[^"]*"|url\([^)]*\)|(fill|stroke)="[^"]*"/g, "");
  it("every wall, moat and size has its own shape, not just its own colour", () => {
    const walls: FortressWall[] = ["basalt", "granite", "brick", "timber", "rotted", "unsurveyed"];
    expect(new Set(walls.map((w) => art(w, "wide", "medium"))).size).toBe(walls.length);
    const moats: FortressMoat[] = ["wide", "narrow", "none", "unsurveyed"];
    expect(new Set(moats.map((m) => art("brick", m, "medium"))).size).toBe(4);
    const sizes: FortressSize[] = ["great", "medium", "small", "tiny"];
    expect(new Set(sizes.map((s) => art("brick", "wide", s))).size).toBe(4);
    const flags: FortressThesis[] = ["intact", "review", "breached", "not_analyzed"];
    expect(new Set(flags.map((f) => art("brick", "wide", "medium", f))).size).toBe(4);
    expect(art("unsurveyed", "wide", "medium", "breached")).not.toBe(art("unsurveyed", "wide", "medium", "intact"));
  });
  it("unknown is a question mark, never a guess", () => {
    expect(art("unsurveyed", "wide", "medium")).toContain(">?<");
    expect(art("brick", "wide", "unknown")).toContain(">?<");
    expect(art("brick", "unsurveyed", "medium")).toContain(">?<");
  });
});

describe("the pages", () => {
  afterEach(() => { for (const k of ["holdings", "game-state", "overview", "thesis-monitor"]) setCached(k, undefined); });

  it("Roll Call: one link per tower, named for a screen reader, and the unowned wait outside", () => {
    setCached("holdings", [{ id: "h1", name: "Test AS", ticker: "T" }, { id: "h2", name: "Outside ASA", ticker: "O" }] as unknown as Holding[]);
    setCached("game-state", { towers: [tower()] } as unknown as GameState);
    const h = page(<RollCallWorld onPlain={none} />);
    expect(h.match(/href="\/holdings\/h1"/g)).toHaveLength(1);
    expect(h).toMatch(/aria-label="Test AS\. [^"]*Brick\. Wide moat"/);
    expect(h).toContain(ROLL_WORDS.waiting);
    expect(h).toContain("1 tower, present!");
    setCached("game-state", { towers: [tower({ thesis: "breached", weight_pct: "0" })] } as unknown as GameState);
    const down = page(<RollCallWorld onPlain={none} />);
    expect(down).toContain("1 tower. 1 tripwire went off.");
    expect(down).toMatch(/aria-label="[^"]*Tripwire went off"/);
    expect(down).toContain(ROLL_WORDS.shareUnknown);
    setCached("game-state", { towers: [] } as unknown as GameState);
    expect(page(<RollCallWorld onPlain={none} />)).not.toContain("present");
  });

  const overview = (over: object = {}) => ({
    as_of: "2026-12-29", total_value_nok: "200", holding_count: 1, accounts: [], concentration: { top5_pct: "100" }, positions_missing_value: 0, summary: [],
    by_sector: [], by_instrument_type: [], by_currency: [], moats: [{ rating: "Not analyzed", holding_count: 1 }], analyzed_equity_count: 0, equity_count: 1, ...over,
  }) as unknown as PortfolioOverview;

  it("the Big Board never says all is quiet before the tripwires are read", () => {
    setCached("overview", overview());
    expect(page(<BigBoardWorld onPlain={none} />)).not.toContain(BOARD_WORDS.allClear);
    setCached("thesis-monitor", { rows: [] });
    const h = page(<BigBoardWorld onPlain={none} />);
    expect(h).toContain(BOARD_WORDS.allClear);
    expect(h).toContain("In fog");
    setCached("overview", overview({ summary: [{ tone: "warn", text: "Latest analysis rates 2 holding(s) Sell or Avoid (9.0% of the portfolio): A, B." }] }));
    const noted = page(<BigBoardWorld onPlain={none} />);
    expect(noted).toContain(BOARD_WORDS.against("2"));
    expect(noted).not.toMatch(/Sell|Avoid/);
  });
  it("the Big Board says when values are missing, and points an empty purse to one place", () => {
    setCached("overview", overview({ positions_missing_value: 2 }));
    expect(page(<BigBoardWorld onPlain={none} />)).toContain(BOARD_WORDS.missing(2));
    setCached("overview", overview({ as_of: null }));
    expect(page(<BigBoardWorld onPlain={none} />)).toContain('href="/portfolio"');
  });

  it("a holding's card shows fog for what is not known and never the rating", () => {
    const h = page(<HoldingWorldCard tower={tower({ weight_pct: null, value_nok: null, wall: "unsurveyed" })} />).split("<details")[0];
    expect(h).toContain(ROLL_WORDS.shareUnknown);
    expect(h).toContain(WALL_WORD.unsurveyed);
    expect(h).not.toMatch(/\bBuy\b/);
  });
});

describe("the stall front round a page", () => {
  it("the board uses the world's name for a place, and the page's own title for a company", () => {
    expect(boardTitle("/holdings", "Holdings")).toBe("Roll Call");
    expect(boardTitle("/holdings/abc", "Test AS (T)")).toBe("Test AS (T)");
    expect(boardTitle("/holdings/abc", "")).toBeNull();
  });
  it("names the place, has one close button, and covers the page until it is ready", () => {
    const door = REGISTER.find((d) => d.route === "/holdings")!;
    const h = page(<WorldPanel door={door} onBack={none} onClose={none} />);
    expect(h).toContain(">Roll Call</h2>");
    expect(h.match(/<button[^>]*class="ww-x"/g)).toHaveLength(1);
    expect(h).toContain(FRAME_WORDS.loading);
    expect(h).toContain('href="/holdings"');
  });
});
