import { Link } from "react-router-dom";
import { api } from "../../../lib/api";
import { formatDecimal, formatPercent } from "../../../lib/format";
import { useCachedQuery } from "../../../lib/queryCache";
import type { BoardRow, MarginOfSafetyBoard } from "../../../lib/types";
import { CUSHION_WORDS as T } from "../../hallPagesWordsV1";
import { Hall, waiting, type HallProps } from "./Hall";
import { CushionArt } from "./HallArt";

/** The Cushion. Visual verb and scene: sit each company down. What it lands on is where its price sits among the three guesses. */
export default function CushionWorld({ onPlain }: HallProps) {
  const q = useCachedQuery<MarginOfSafetyBoard>("board", () => api.getMarginOfSafetyBoard());
  const b = q.data;
  if (!b) return waiting(q);
  const soft = b.zone_counts.below_bear + b.zone_counts.bear_to_base;
  return (
    <Hall onPlain={onPlain}>
      {b.rows.length === 0 ? <p className="wp-line">{T.empty}</p> : (
        <>
          <p className="wp-line">{T.soft(soft, b.rows.length)}</p>
          <ul className="hall-floor">{b.rows.map((r) => <li key={r.holding_id}><Seat row={r} /></li>)}</ul>
          <p className="wp-key">{T.key} {T.caveat}</p>
        </>
      )}
    </Hall>
  );
}

function Seat({ row: r }: { row: BoardRow }) {
  const gap = r.zone === "unavailable" || r.margin_of_safety_base === null ? null : Number(r.margin_of_safety_base);
  return (
    <Link to={`/holdings/${r.holding_id}`} className="hall-seat">
      <CushionArt zone={r.zone} />
      <span className="ww-tag">
        <b>{r.name}</b>
        <span>{T.zone[r.zone]}</span>
        {gap !== null && <span className="tabular">{gap >= 0 ? T.under(formatPercent(String(gap))) : T.over(formatPercent(String(-gap)))}</span>}
        {r.price !== null && <span className="tabular">{T.price} {formatDecimal(r.price)}{r.zone !== "unavailable" && r.base !== null && ` · ${T.guess} ${formatDecimal(r.base)}`} {r.valuation_currency}</span>}
      </span>
    </Link>
  );
}
