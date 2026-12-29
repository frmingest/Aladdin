import { api } from "../../../lib/api";
import { formatDate, formatNok, formatPct100 } from "../../../lib/format";
import { portfolioValueText } from "../../../lib/headlines";
import { useCachedQuery } from "../../../lib/queryCache";
import { coinsForShare } from "../../../lib/townHall";
import type { PortfolioOverview } from "../../../lib/types";
import { PURSE_WORDS as T } from "../../hallPagesWordsV1";
import { Hall, waiting, type HallProps } from "./Hall";
import { ChestArt } from "./HallArt";

/** The Purse. Visual verb and scene: open the chests. One chest per account, and its coins are its share. */
export default function PurseWorld({ onPlain }: HallProps) {
  const q = useCachedQuery<PortfolioOverview>("overview", () => api.getPortfolioOverview());
  const o = q.data;
  if (!o) return waiting(q);
  const total = Number(o.total_value_nok);
  const share = (v: string) => (total > 0 ? (Number(v) / total) * 100 : 0);
  return (
    <Hall onPlain={onPlain} act={T.bring}>
      {o.accounts.length === 0 ? <p className="wp-line">{T.empty}</p> : (
        <>
          <p className="wp-line">{T.total}: <span className="tabular">{portfolioValueText(o)}</span></p>
          <ul className="hall-floor">
            {[...o.accounts].sort((a, b) => Number(b.value_nok) - Number(a.value_nok)).map((a) => {
              const pct = share(a.value_nok);
              return (
                <li key={a.account_id ?? a.name}>
                  <ChestArt coins={coinsForShare(pct)} />
                  <span className="ww-tag">
                    <b>{a.name}</b>
                    <span className="tabular">{pct > 0 ? `${formatNok(a.value_nok)} · ${T.share(formatPct100(pct))}` : T.noValue}</span>
                    <span>{T.positions(a.position_count)}</span>
                    <span>{T.counted(formatDate(a.snapshot_at))}</span>
                    {a.stale && <span className="wp-flag">{T.stale}</span>}
                  </span>
                </li>
              );
            })}
          </ul>
          <p className="wp-key">{T.key}</p>
        </>
      )}
    </Hall>
  );
}
