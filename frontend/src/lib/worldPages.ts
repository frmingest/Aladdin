import { formatNok, formatPct100 } from "./format";
import { sortTowers } from "./fortress";
import { markOfShelf, type ShelfMark } from "./salGoods";
import type { GameTower, Holding, PortfolioOverview } from "./types";
import { INSTRUMENT_TYPE_LABELS } from "./types";

/** Pure helpers for the pages drawn inside the 3D world (2026-12-29, #589). Shares and sizes are the server's own numbers. */

export interface RollCall {
  /** In the portfolio, biggest first: the fortress's own towers and order. */
  standing: GameTower[];
  /** Known to the app, but without a tower (watched, not owned). A to Z. */
  waiting: Holding[];
}

export function rollCall(holdings: readonly Holding[], towers: readonly GameTower[]): RollCall {
  const has = new Set(towers.map((t) => t.holding_id));
  return { standing: sortTowers([...towers]), waiting: holdings.filter((h) => !has.has(h.id)).sort((a, b) => a.name.localeCompare(b.name)) };
}

/** The server counts a holding without a stored price as worth nothing (issue #593), so a share of zero is "not known", never "tiny". */
export const shareKnown = (t: GameTower | null): boolean => t !== null && t.weight_pct !== null && Number(t.weight_pct) > 0;

export type AllocationView = "sector" | "type" | "currency" | "account";
export const VIEWS: readonly AllocationView[] = ["sector", "type", "currency", "account"];

export interface Crate {
  key: string;
  label: string;
  pct: number;
  pctText: string;
  value: string;
  /** The stamp on the crate and in the legend. Kinds and accounts have no picture, so they carry their number instead. */
  mark: ShelfMark | number;
  /** Nobody has said what it is: drawn in fog. */
  unknown: boolean;
}

/** The sector names two sources use for the same trade (Yahoo's and the exchange's), for the stamp only. */
const TRADE: Record<string, string> = {
  Technology: "Information Technology", Healthcare: "Health Care", "Financial Services": "Financials", "Consumer Defensive": "Consumer Staples",
  "Consumer Cyclical": "Consumer Discretionary", "Basic Materials": "Materials",
};

/** One crate per slice of the portfolio, widest first. The percentages are the overview's; only an account's share is divided here. */
export function cratesFor(o: PortfolioOverview, view: AllocationView): Crate[] {
  const total = Number(o.total_value_nok);
  const rows: Crate[] =
    view === "account"
      ? o.accounts.map((a) => {
          const pct = total > 0 ? (Number(a.value_nok) / total) * 100 : 0;
          return { key: a.account_id ?? a.name, label: a.name, pct, pctText: formatPct100(pct), value: formatNok(a.value_nok), mark: 0, unknown: false };
        })
      : (view === "sector" ? o.by_sector : view === "type" ? o.by_instrument_type : o.by_currency).map((s) => ({
          key: s.key,
          label: view === "type" ? (INSTRUMENT_TYPE_LABELS[s.key] ?? s.label) : s.label,
          pct: Number(s.weight_pct),
          pctText: formatPct100(s.weight_pct),
          value: formatNok(s.value_nok),
          mark: view === "sector" ? markOfShelf(TRADE[s.key] ?? s.key) : 0,
          unknown: s.key === "Unclassified",
        }));
  const sorted = rows.sort((a, b) => b.pct - a.pct);
  // Two crates with the same stamp could not be told apart, so every stamp is used once and the rest are numbered.
  const used = new Set<string>();
  return sorted.map((c, i) => {
    if (typeof c.mark === "number" || c.mark === "all" || used.has(c.mark)) return { ...c, mark: i + 1 };
    used.add(c.mark);
    return c;
  });
}
