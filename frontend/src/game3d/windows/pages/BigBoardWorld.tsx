import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../../lib/api";
import { buildAttention } from "../../../lib/attention";
import { formatDate, formatPct100 } from "../../../lib/format";
import { portfolioValueText } from "../../../lib/headlines";
import { useCachedQuery } from "../../../lib/queryCache";
import type { FortressMoat, MonitorRow, PortfolioOverview } from "../../../lib/types";
import { VIEWS, cratesFor, type AllocationView, type Crate } from "../../../lib/worldPages";
import { SHELL_VARS } from "../shell";
import { BOARD_WORDS as T, PAGE_WORDS } from "../../worldPagesWordsV1";
import { MarkArt } from "../GoodsArt";
import { Again } from "./RollCallWorld";
import "../worldWindow.css";
import "./worldPages.css";

/**
 * The Big Board inside the 3D world (2026-12-29, #589). Visual verb and scene: read the board, look at the loaded wagon. The slate
 * has the total, the wagon carries one crate per slice and a wider crate is a bigger share, and what needs a look is pinned beside
 * it. Same calls and same numbers as the Dashboard, which is the plain list. No verdict words here.
 */
const MOAT_ART: Record<string, FortressMoat> = { Wide: "wide", Narrow: "narrow", None: "none", "Not analyzed": "unsurveyed" };

export default function BigBoardWorld({ onPlain }: { onPlain: () => void }) {
  const q = useCachedQuery<PortfolioOverview>("overview", () => api.getPortfolioOverview(), { errorText: T.unread });
  const thesis = useCachedQuery<{ rows: MonitorRow[] }>("thesis-monitor", () => api.getThesisMonitor());
  const [view, setView] = useState<AllocationView>("sector");
  const o = q.data;
  const crates = useMemo(() => (o ? cratesFor(o, view) : []), [o, view]);

  if (!o) return q.error ? <Again line={T.unread} onRetry={() => q.reload()} /> : <p className="wp-line" role="status">{T.loading}</p>;
  if (o.as_of === null)
    return (
      <div style={SHELL_VARS} className="wp wp-top">
        <p className="wp-line">{T.empty}</p>
        <Link to="/portfolio" className="ww-btn big">{T.bring}</Link>
      </div>
    );

  const notes = buildAttention(o.summary, thesis.data?.rows ?? []).items;
  const notesLost = thesis.error !== null && !thesis.data;
  return (
    <section style={SHELL_VARS} className="wp">
      <div className="wp-board">
        <div className="wp-slate">
          <p>{T.purse}</p>
          <p className="wp-total tabular">{portfolioValueText(o)}</p>
          <p>{T.holdings(o.holding_count, o.accounts.length)}</p>
          <p className="tabular">{T.topFive(formatPct100(o.concentration.top5_pct))}</p>
          {o.positions_missing_value > 0 && <p>{T.missing(o.positions_missing_value)}</p>}
          <p>{T.asOf(formatDate(o.as_of))}</p>
        </div>
        <div className="wp-pinned">
          <h2>{T.notes}</h2>
          <ul>
            {notes.map((n) => (
              <li key={n.id}>
                {n.to ? <Link to={n.to}><b>{plainNote(n.title)}</b>{n.detail && <span>{n.detail}</span>}</Link> : <p><b>{plainNote(n.title)}</b>{n.detail && <span>{n.detail}</span>}</p>}
              </li>
            ))}
            {notes.length === 0 && thesis.data && <li><p>{T.allClear}</p></li>}
            {notesLost && <li className="fog"><p>{T.notesUnread}</p></li>}
          </ul>
        </div>
      </div>

      <div className="wp-load">
        <div className="wp-top">
          <h2>{T.wagon}</h2>
          <div className="ww-sizes" role="group" aria-label={T.wagon}>
            {VIEWS.map((v) => <button key={v} type="button" className="ww-size" aria-pressed={view === v} onClick={() => setView(v)}>{T.views[v]}</button>)}
          </div>
        </div>
        <div className="wp-wagon" aria-hidden>
          {crates.map((c) => <span key={c.key} className={`wp-crate${c.unknown ? " fog" : ""}`} style={{ flexGrow: Math.max(c.pct, 0) }}><i><Mark mark={c.mark} size={26} /></i></span>)}
          <b className="wp-wheel" /><b className="wp-wheel right" />
        </div>
        <ul className="wp-legend">
          {crates.map((c) => <li key={c.key}><Mark mark={c.mark} size={18} /><b>{c.label}</b><span className="tabular">{c.pctText}</span><span className="tabular">{c.value}</span></li>)}
        </ul>
        <p className="wp-key">{T.wagonWhy}</p>
      </div>

      <div className="wp-moats">
        <h2>{T.moats}</h2>
        <ul>
          {o.moats.map((m) => (
            <li key={m.rating} className="ww-tag" data-moat={MOAT_ART[m.rating]}><MoatArt moat={MOAT_ART[m.rating] ?? "unsurveyed"} /><b>{T.moat[m.rating] ?? m.rating}</b><span className="tabular">{m.holding_count}</span></li>
          ))}
        </ul>
        <p className="wp-key tabular">{T.looked(o.analyzed_equity_count, o.equity_count)}</p>
      </div>
      <footer className="wp-top">
        <Link to="/holdings" className="ww-btn big">{T.roll}</Link>
        <button type="button" className="ww-btn" onClick={onPlain}>{PAGE_WORDS.plain}</button>
      </footer>
    </section>
  );
}

const Mark = ({ mark, size }: { mark: Crate["mark"]; size: number }) => (typeof mark === "number" ? <em className="tabular">{mark}</em> : <MarkArt mark={mark} size={size} />);

/** The rule engine's own sentence, without the rating words. */
const plainNote = (s: string) => s.replace(/^Latest analysis rates (\d+) holding\(s\) Sell or Avoid/, (_, n: string) => T.against(n));

/** The water alone, by width: a tower's moat without its tower. */
function MoatArt({ moat }: { moat: FortressMoat }) {
  return <span className="wp-moat" data-moat={moat} aria-hidden>{moat === "unsurveyed" ? "?" : ""}</span>;
}
