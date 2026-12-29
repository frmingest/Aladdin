import { Link } from "react-router-dom";
import { api } from "../../../lib/api";
import { formatIndicatorChange, formatIndicatorValue } from "../../../lib/format";
import { useCachedQuery } from "../../../lib/queryCache";
import { drift } from "../../../lib/townHall";
import type { Holding, MacroIndicator, MacroIndicators } from "../../../lib/types";
import { WEATHER_WORDS as T } from "../../hallPagesWordsV1";
import { Hall, waiting, type HallProps } from "./Hall";
import { VaneArt } from "./HallArt";

/** The Wide Weather. Visual verb and scene: read the vanes on the roof. The arrow is which way a reading moved in a year. */
export default function WeatherWorld({ onPlain }: HallProps) {
  const q = useCachedQuery<MacroIndicators>("macro-indicators", () => api.getMacroIndicators());
  const names = useCachedQuery<Holding[]>("holdings", () => api.listHoldings());
  const m = q.data;
  if (!m) return waiting(q);
  const all = [...m.indicators, ...m.derived];
  // Both skies are always named, so one that was never read shows as fog instead of vanishing.
  const regions = [...new Set(["NO", "US", ...all.map((i) => i.region)])];
  // "Diversified Fund" is a fund bucket, not a trade: it has no page (same rule as the plain list).
  const trades = [...new Set((names.data ?? []).map((h) => h.sector).filter((s): s is string => Boolean(s) && s !== "Diversified Fund"))].sort();
  return (
    <Hall onPlain={onPlain} act={T.news}>
      {all.length === 0 && <p className="wp-line">{T.empty}</p>}
      {all.length > 0 && regions.map((r) => (
        <div key={r}>
          <h2>{T.region[r] ?? r}</h2>
          {all.some((i) => i.region === r) ? <ul className="hall-cards">{all.filter((i) => i.region === r).map((i) => <li key={i.key}><Vane i={i} /></li>)}</ul> : <p className="wp-key">{T.regionFog}</p>}
        </div>
      ))}
      {all.length > 0 && <p className="wp-key">{T.key}</p>}
      {trades.length > 0 && (
        <div className="wp-wait">
          <h2>{T.trades}</h2>
          <ul>{trades.map((s) => <li key={s}><Link to={`/sectors/${encodeURIComponent(s)}`} className="ww-name">{s}</Link></li>)}</ul>
        </div>
      )}
    </Hall>
  );
}

function Vane({ i }: { i: MacroIndicator }) {
  return (
    <div className="hall-card" title={i.description}>
      <VaneArt drift={drift(i)} />
      <span>
        <span>{i.label}</span>
        <b className="tabular hall-big">{i.value === null ? T.fog : formatIndicatorValue(i)}</b>
        <span className="tabular">{i.value === null || i.change_12m === null ? T.yearFog : T.year(formatIndicatorChange(i.change_12m, i.change_kind))}</span>
        {i.stale && <span className="wp-flag">{T.old}</span>}
      </span>
    </div>
  );
}
