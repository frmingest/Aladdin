import { Link } from "react-router-dom";
import { api } from "../../../lib/api";
import { formatDate, formatDecimal, formatPct100 } from "../../../lib/format";
import { useCachedQuery } from "../../../lib/queryCache";
import type { Watchlist } from "../../../lib/types";
import { HALL_WORDS, WATCH_WORDS as T } from "../../hallPagesWordsV1";
import { Hall, waiting, type HallProps } from "./Hall";
import { RoadArt } from "./HallArt";

/** The Watchlist. Visual verb and scene: watch the carts come down the road. The post is the price you named, the cart the last price seen. */
export default function WatchlistWorld({ onPlain }: HallProps) {
  const q = useCachedQuery<Watchlist>("watchlist", () => api.getWatchlist());
  const w = q.data;
  if (!w) return waiting(q);
  return (
    <Hall onPlain={onPlain} act={T.add}>
      {w.rows.length === 0 ? <p className="wp-line">{T.empty}</p> : (
        <>
          <ul className="hall-roads">
            {w.rows.map((r) => {
              const d = r.distance_to_buy_pct === null ? null : Number(r.distance_to_buy_pct);
              return (
                <li key={r.id}>
                  <Link to={`/holdings/${r.holding_id}`} className="hall-card">
                    <span><b>{r.name}</b><span>{T.state[r.status]}</span>{r.owned && <small>{T.owned}</small>}</span>
                    <RoadArt distance={d} named={r.buy_below_price !== null} />
                    <span className="tabular">
                      {d !== null && <b>{d > 0 ? T.away(formatPct100(d)) : T.under(formatPct100(-d))}</b>}
                      {r.price !== null && <span>{T.now(`${formatDecimal(r.price)} ${r.price_currency ?? ""}`.trim(), r.price_as_of ? formatDate(r.price_as_of) : HALL_WORDS.noDate)}</span>}
                      {r.buy_below_price !== null && <span>{T.yours} {formatDecimal(r.buy_below_price)} {r.buy_below_currency}</span>}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
          <p className="wp-key">{T.key} {T.ends}</p>
        </>
      )}
    </Hall>
  );
}
