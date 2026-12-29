import { Link } from "react-router-dom";
import { api } from "../../../lib/api";
import { formatDate, formatDecimal, formatPercent } from "../../../lib/format";
import { useCachedQuery } from "../../../lib/queryCache";
import type { BoardRow, MarginOfSafetyBoard } from "../../../lib/types";
import { HALL_WORDS, CUSHION_WORDS as T } from "../../hallPagesWordsV1";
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
          <p className="wp-line">{T.soft(soft, b.rows.length - b.zone_counts.unavailable)}{b.zone_counts.unavailable > 0 && ` · ${T.noGuess(b.zone_counts.unavailable)}`}</p>
          <ul className="hall-floor">{b.rows.map((r) => <li key={r.holding_id}><Seat row={r} /></li>)}</ul>
          <p className="wp-key">{T.key} {T.caveat}</p>
        </>
      )}
    </Hall>
  );
}

function Seat({ row: r }: { row: BoardRow }) {
  const gap = r.zone === "unavailable" || r.margin_of_safety_base === null ? null : Number(r.margin_of_safety_base);
  // Past the outer guesses "it" would name the wrong one, so the line says which guess it is measured from.
  const [under, over] = r.zone === "below_bear" || r.zone === "above_bull" ? [T.farUnder, T.farOver] : [T.under, T.over];
  return (
    <Link to={`/holdings/${r.holding_id}`} className="hall-seat">
      <CushionArt zone={r.zone} />
      <span className="ww-tag">
        <b>{r.name}</b>
        <span>{T.zone[r.zone]}</span>
        {gap !== null && <span className="tabular">{gap >= 0 ? under(formatPercent(String(gap))) : over(formatPercent(String(-gap)))}</span>}
        {r.price !== null && <span className="tabular">{T.price(`${formatDecimal(r.price)} ${r.valuation_currency ?? ""}`.trim(), r.price_as_of ? formatDate(r.price_as_of) : HALL_WORDS.noDate)}</span>}
      </span>
    </Link>
  );
}
