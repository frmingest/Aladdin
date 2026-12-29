import { api } from "../../../lib/api";
import { formatDate, formatNok } from "../../../lib/format";
import { portfolioValueText } from "../../../lib/headlines";
import { useCachedQuery } from "../../../lib/queryCache";
import { coinsForShare } from "../../../lib/townHall";
import type { PortfolioOverview } from "../../../lib/types";
import { cratesFor } from "../../../lib/worldPages";
import { PURSE_WORDS as T } from "../../hallPagesWordsV1";
import { Hall, waiting, type HallProps } from "./Hall";
import { ChestArt } from "./HallArt";

/** The Purse. Visual verb and scene: open the chests. One chest per account, and its coins are its share. */
export default function PurseWorld({ onPlain }: HallProps) {
  const q = useCachedQuery<PortfolioOverview>("overview", () => api.getPortfolioOverview());
  const o = q.data;
  if (!o) return waiting(q);
  // The same shares as the Big Board's "Account" crates.
  const share = new Map(cratesFor(o, "account").map((c) => [c.key, c]));
  return (
    <Hall onPlain={onPlain} act={T.bring}>
      {o.accounts.length === 0 ? <p className="wp-line">{T.empty}</p> : (
        <>
          <p className="wp-line">{T.total}: <span className="tabular">{portfolioValueText(o)}</span></p>
          {o.positions_missing_value > 0 && <p className="wp-flag">{T.missing(o.positions_missing_value)}</p>}
          <ul className="hall-floor">
            {[...o.accounts].sort((a, b) => Number(b.value_nok) - Number(a.value_nok)).map((a) => {
              const crate = share.get(a.account_id ?? a.name);
              const pct = crate?.pct ?? 0;
              const bare = a.position_count === 0;
              return (
                <li key={a.account_id ?? a.name}>
                  <ChestArt coins={bare ? 0 : pct > 0 ? coinsForShare(pct) : null} />
                  <span className="ww-tag">
                    <b>{a.name}</b>
                    <span className="tabular">{pct > 0 ? `${formatNok(a.value_nok)} · ${T.share(crate!.pctText)}` : bare ? T.bare : T.noValue}</span>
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
