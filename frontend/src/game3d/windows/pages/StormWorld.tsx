import { Link } from "react-router-dom";
import { api } from "../../../lib/api";
import { formatNok, formatPct100 } from "../../../lib/format";
import { formatShock } from "../../../lib/fortress";
import { useCachedQuery } from "../../../lib/queryCache";
import type { PortfolioRisk } from "../../../lib/types";
import { STORM_WORDS as T } from "../../hallPagesWordsV1";
import { WallArt } from "../panels/StandArt";
import { Hall, waiting, type HallProps } from "./Hall";
import { RopeArt, SkyArt } from "./HallArt";

/** The Storm. Visual verb and scene: look up at the sky, then along the walls. Bricks are what a bad storm takes, ropes tie what falls together. */
export default function StormWorld({ onPlain }: HallProps) {
  const q = useCachedQuery<PortfolioRisk>("risk", () => api.getPortfolioRisk());
  const r = q.data;
  if (!r) return waiting(q);
  if (r.as_of === null) return <Hall onPlain={onPlain}><p className="wp-line">{T.empty}</p></Hall>;
  const seen = r.regime.data_complete;
  const { portfolio_shock_pct: cost, portfolio_drawdown_nok: kr, holdings } = r.stress;
  const tested = holdings.filter((h) => h.shock_pct !== null).length;
  const { pairs, excluded } = r.correlation;
  return (
    <Hall onPlain={onPlain}>
      <div className="hall-sky">
        <SkyArt sky={seen ? r.regime.regime : "unknown"} />
        <div className="ww-tag"><b>{seen ? T.sky[r.regime.regime] : T.skyFog}</b><span>{seen ? T.skyWhy[r.regime.regime] : T.skyFogWhy}</span></div>
        <p className="ww-tag"><b className="tabular">{cost === null ? T.costFog : T.cost(formatShock(cost), kr === null ? null : formatNok(kr))}</b>{tested > 0 && tested < holdings.length && <span>{T.tested(tested, holdings.length)}</span>}</p>
      </div>
      <ul className="hall-cards">
        {holdings.map((h) => (
          <li key={h.holding_id}>
            <Link to={`/holdings/${h.holding_id}`} className="hall-card">
              <WallArt loss={h.shock_pct === null ? null : Math.max(0, -Number(h.shock_pct) * 100)} />
              <span><b>{h.name}</b><span className="tabular">{h.shock_pct === null ? T.unknown : `${formatShock(h.shock_pct)}${h.contribution_nok === null ? "" : ` · ${formatNok(h.contribution_nok)}`}`}</span>{h.method === "dcf_bear" && h.shock_pct !== null && Number(h.shock_pct) === 0 && <small>{T.under}</small>}</span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="wp-key">{T.wall}</p>
      <div>
        <h2>{T.ropes}</h2>
        {r.clusters.length === 0 ? <p className="wp-key">{pairs.length === 0 || excluded.length > 0 ? T.ropesFog : T.noRopes}</p> : (
          <>
            <ul className="hall-plates">
              {r.clusters.map((c) => <li key={c.tickers.join()} className="ww-tag hall-rope"><RopeArt /><span><b>{c.names.join(", ")}</b><span className="tabular">{T.rope(formatPct100(c.combined_weight_pct))}</span></span></li>)}
            </ul>
            <p className="wp-key">{T.ropesWhy}</p>
          </>
        )}
      </div>
    </Hall>
  );
}
