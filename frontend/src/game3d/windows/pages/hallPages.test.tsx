import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, describe, expect, it } from "vitest";
import { WorldPage } from "../../../components/WorldPage";
import { setCached } from "../../../lib/queryCache";
import type { BoardZone, MacroRegime } from "../../../lib/types";
import * as WORDS from "../../hallPagesWordsV1";
import { BOOTH_BANNED } from "../../salHypeWordsV2";
import CushionWorld from "./CushionWorld";
import { ChestArt, CoinPile, CushionArt, RoadArt, SkyArt, VaneArt } from "./HallArt";
import MetalWorld from "./MetalWorld";
import PurseWorld from "./PurseWorld";
import ReasonsWorld from "./ReasonsWorld";
import ScoreboardWorld from "./ScoreboardWorld";
import SectorWorld from "./SectorWorld";
import StormWorld from "./StormWorld";
import WatchlistWorld from "./WatchlistWorld";
import WeatherWorld from "./WeatherWorld";

const none = () => {};
const page = (el: React.ReactElement) => renderToStaticMarkup(<MemoryRouter>{el}</MemoryRouter>).replace(/&#x27;/g, "'");
const KEYS = ["overview", "performance:365", "risk", "board", "watchlist", "thesis-monitor", "game-state", "holdings", "metals-overview", "macro-indicators"];
const put = (key: string, data: unknown) => setCached(key, data);
afterEach(() => { for (const k of KEYS) put(k, undefined); });

const said = (v: unknown): string[] =>
  typeof v === "string" ? [v] : typeof v === "function" ? [String((v as (...a: unknown[]) => unknown)(2, 2))] : v && typeof v === "object" ? Object.values(v).flatMap(said) : [];

it("the words never tell you what to do with money, and stay short", () => {
  for (const l of said({ ...WORDS })) {
    expect(l).not.toMatch(/\b(buy|sell|avoid|should|target)\b/i);
    for (const re of BOOTH_BANNED) expect(l, l).not.toMatch(re);
    expect(l.split(" ").length, l).toBeLessThanOrEqual(16);
  }
});

describe("every state has its own shape, not only its own colour", () => {
  const bare = (el: React.ReactElement) => renderToStaticMarkup(el).replace(/data-[a-z]+="[^"]*"|(fill|stroke)="[^"]*"/g, "");
  it("skies, cushions and vanes", () => {
    const skies: (MacroRegime | "unknown")[] = ["baseline", "stagflation", "crisis", "unknown"];
    expect(new Set(skies.map((s) => bare(<SkyArt sky={s} />))).size).toBe(4);
    const zones: BoardZone[] = ["below_bear", "bear_to_base", "base_to_bull", "above_bull", "unavailable"];
    expect(new Set(zones.map((z) => bare(<CushionArt zone={z} />))).size).toBe(5);
    expect(new Set((["up", "down", "level", "unknown"] as const).map((d) => bare(<VaneArt drift={d} />))).size).toBe(4);
    expect(bare(<CoinPile metal="gold" coins={3} />)).not.toBe(bare(<CoinPile metal="silver" coins={3} />));
  });
  it("unknown is a question mark", () => {
    for (const el of [<SkyArt sky="unknown" />, <CushionArt zone="unavailable" />, <VaneArt drift="unknown" />, <ChestArt coins={null} />, <RoadArt distance={null} named />, <RoadArt distance={null} named={false} />]) expect(bare(el)).toContain(">?<");
  });
});

describe("the pages", () => {
  it("Purse: a chest per account, and a chest worth nothing known is fog", () => {
    const account = { account_id: "a", name: "ASK", value_nok: "750", position_count: 1, snapshot_at: "2026-12-01T00:00:00Z", stale: true };
    put("overview", { total_value_nok: "1000", positions_missing_value: 1, accounts: [account, { ...account, account_id: "b", name: "Other", value_nok: "0", stale: false }, { ...account, account_id: "c", name: "Bare", value_nok: "0", position_count: 0, stale: false }] });
    const h = page(<PurseWorld onPlain={none} />);
    expect(h).toContain('data-coins="15"');
    expect(h).toContain('data-coins="unknown"');
    expect(h).toContain('data-coins="0"');
    expect(h).toContain(WORDS.PURSE_WORDS.missing(1));
    expect(h.match(new RegExp(WORDS.PURSE_WORDS.noValue, "g"))).toHaveLength(1);
    expect(h.match(new RegExp(WORDS.PURSE_WORDS.stale, "g"))).toHaveLength(1);
  });

  it("Scoreboard: a slide says slid, no benchmark is fog, and the caveat stays", () => {
    const d = (r: string, on: string) => ({ on, portfolio_return_pct: r, benchmark_return_pct: null, daily_pnl_nok: "-5" });
    put("performance:365", { series: [d("0", "2026-01-01"), d("-4", "2026-01-02")], benchmark_available: false, total_return_pct: "-4", full_coverage_from: "2026-01-01", covered_pct: "90", best_day: null, worst_day: d("-4", "2026-01-02") });
    const h = page(<ScoreboardWorld onPlain={none} />);
    expect(h).toContain(WORDS.SCORE_WORDS.slid("4.0%"));
    expect(h).toContain(WORDS.SCORE_WORDS.otherFog);
    expect(h).toContain(WORDS.SCORE_WORDS.caveat);
    expect(h).toContain(WORDS.SCORE_WORDS.dayFog);
    expect(h).not.toContain(WORDS.SCORE_WORDS.keyOther);
  });

  const storm = (over: object, regime: object = {}) => ({ as_of: "2026-12-01T00:00:00Z", regime: { regime: "baseline", data_complete: true, ...regime }, clusters: [], correlation: { pairs: [], excluded: [] }, stress: { portfolio_shock_pct: null, portfolio_drawdown_nok: null, holdings: [{ holding_id: "h", name: "Test AS", shock_pct: null, contribution_nok: null }], ...over } });
  it("Storm: missing readings are never calm skies, and an untested wall says so", () => {
    put("risk", storm({}, { data_complete: false }));
    const h = page(<StormWorld onPlain={none} />);
    expect(h).toContain(WORDS.STORM_WORDS.skyFog);
    expect(h).not.toContain(WORDS.STORM_WORDS.sky.baseline);
    expect(h).toContain(WORDS.STORM_WORDS.costFog);
    expect(h).toContain(WORDS.STORM_WORDS.ropesFog);
    expect(h).toContain(WORDS.STORM_WORDS.unknown);
    put("risk", storm({ portfolio_shock_pct: "-0.146", portfolio_drawdown_nok: "-1000" }));
    expect(page(<StormWorld onPlain={none} />)).toMatch(/A bad storm: .14\.6%/);
    const w = (id: string, shock_pct: string | null) => ({ holding_id: id, name: id, method: "dcf_bear", shock_pct, contribution_nok: null });
    put("risk", { ...storm({ portfolio_shock_pct: "-0.1", holdings: [w("a", "0"), w("b", null)] }), correlation: { pairs: [{}], excluded: [] } });
    const part = page(<StormWorld onPlain={none} />);
    expect(part).toContain(WORDS.STORM_WORDS.tested(1, 2));
    expect(part).toContain(WORDS.STORM_WORDS.under);
    expect(part).toContain(WORDS.STORM_WORDS.noRopes);
  });

  it("Cushion: the gap is a fraction from the server, and a company with no guess shows none", () => {
    const row = { holding_id: "h", name: "Test AS", price: "10", base: "8", valuation_currency: "NOK", price_as_of: null, zone: "base_to_bull", margin_of_safety_base: "-0.25" };
    put("board", { rows: [row, { ...row, holding_id: "i", zone: "unavailable" }], zone_counts: { below_bear: 0, bear_to_base: 0, base_to_bull: 1, above_bull: 0, unavailable: 1 } });
    const h = page(<CushionWorld onPlain={none} />);
    expect(h.match(new RegExp(WORDS.CUSHION_WORDS.over("25.0%"), "g"))).toHaveLength(1);
    expect(h).toContain("0 of 1 under the middle guess · 1 with no guess");
    put("board", { rows: [{ ...row, zone: "below_bear", margin_of_safety_base: "0.4" }], zone_counts: { below_bear: 1, bear_to_base: 0, unavailable: 0 } });
    expect(page(<CushionWorld onPlain={none} />)).toContain(WORDS.CUSHION_WORDS.farUnder("40.0%"));
  });

  it("Reasons: what went off comes first", () => {
    const r = (id: string, status: string) => ({ holding_id: id, name: id, status, analyzed_at: null });
    put("thesis-monitor", { rows: [r("fine", "intact"), r("snapped", "tripwire_fired")], last_check_at: null });
    const h = page(<ReasonsWorld onPlain={none} />);
    expect(h.indexOf("snapped")).toBeLessThan(h.indexOf(">fine"));
    expect(h).toContain("1 of 2 reasons still standing");
    expect(h).toContain(WORDS.REASON_WORDS.never);
  });

  it("Watchlist: no price named means no post and no cart", () => {
    const row = { id: "w", holding_id: "h", name: "Test AS", owned: false, price: "10", price_currency: "NOK", status: "no_target", buy_below_price: null, buy_below_currency: null, distance_to_buy_pct: null };
    put("watchlist", { rows: [row] });
    expect(page(<WatchlistWorld onPlain={none} />)).toContain('data-road="unknown"');
    put("watchlist", { rows: [{ ...row, status: "above", buy_below_price: "8", buy_below_currency: "NOK", distance_to_buy_pct: "25" }] });
    const h = page(<WatchlistWorld onPlain={none} />);
    expect(h).toContain(WORDS.WATCH_WORDS.away("25.0%"));
    expect(h).toContain('data-road="68.8"');
  });

  it("Shiny Metal: no spot price is fog, and no coins is an empty shelf", () => {
    put("metals-overview", { total_oz_by_metal: { gold: "5" }, spots: [{ metal: "gold", available: false, price_nok_per_oz: null }], totals: {}, holdings: [] });
    const h = page(<MetalWorld onPlain={none} />);
    expect(h).toContain('data-metal="gold" data-coins="5"');
    expect(h).toContain('data-metal="silver" data-coins="0"');
    expect(h).toContain(WORDS.METAL_WORDS.spotFog);
    expect(h).toContain(WORDS.METAL_WORDS.totalFog);
    put("metals-overview", { total_oz_by_metal: { gold: "5", silver: "3" }, total_value_nok: "900", spots: [{ metal: "gold", available: true, price_nok_per_oz: "180" }], holdings: [] });
    expect(page(<MetalWorld onPlain={none} />)).toContain(WORDS.METAL_WORDS.without("silver"));
  });

  it("The Wide Weather: a reading that is missing or old says so", () => {
    const i = { key: "a", region: "NO", label: "Rate", description: "", value: null, change_12m: null, change_kind: "pp", unit: "pct", stale: false };
    put("macro-indicators", { indicators: [i, { ...i, key: "b", value: "4.5", stale: true }], derived: [] });
    put("holdings", [{ sector: "Energy" }, { sector: "Diversified Fund" }]);
    const h = page(<WeatherWorld onPlain={none} />);
    expect(h).toContain(WORDS.WEATHER_WORDS.fog);
    expect(h.match(new RegExp(WORDS.WEATHER_WORDS.old, "g"))).toHaveLength(1);
    expect(h).toContain(WORDS.WEATHER_WORDS.regionFog);
    expect(h).toContain('href="/sectors/Energy"');
    expect(h).not.toContain("Diversified");
  });

  it("A trade: only your towers in it, and a share that is not known is fog", () => {
    const t = { holding_id: "h", name: "Test AS", sector: "Energy", weight_pct: "0", value_nok: "0", size_class: "tiny", wall: "brick", moat: "wide", thesis: "intact" };
    put("game-state", { towers: [t, { ...t, holding_id: "i", name: "Bank ASA", sector: "Financials" }] });
    const h = renderToStaticMarkup(<MemoryRouter initialEntries={["/sectors/Energy"]}><Routes><Route path="/sectors/:sector" element={<SectorWorld />} /></Routes></MemoryRouter>);
    expect(h).toContain("Test AS");
    expect(h).not.toContain("Bank ASA");
    expect(h).toContain("Share in fog");
    expect(h).toContain("Wide moat");
  });

  it("outside the 3D world the page is left alone", () => {
    expect(page(<WorldPage hall="purse"><p>flat page</p></WorldPage>)).toBe("<p>flat page</p>");
  });
});
