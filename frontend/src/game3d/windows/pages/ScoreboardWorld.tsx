import { useMemo, useState } from "react";
import { api } from "../../../lib/api";
import { formatDate, formatNok, formatPct100 } from "../../../lib/format";
import { useCachedQuery } from "../../../lib/queryCache";
import { hill } from "../../../lib/townHall";
import type { DailyValue, PortfolioPerformance } from "../../../lib/types";
import { SCORE_WORDS as T } from "../../hallPagesWordsV1";
import { Hall, waiting, type HallProps } from "./Hall";
import { HillArt } from "./HallArt";

const RANGES = [30, 90, 365, 730] as const;

/** The Scoreboard. Visual verb and scene: climb the hill. Your return is the hill, the index a dashed path over the same days. */
export default function ScoreboardWorld({ onPlain }: HallProps) {
  const [days, setDays] = useState<number>(365);
  const q = useCachedQuery<PortfolioPerformance>(`performance:${days}`, () => api.getPortfolioPerformance({ lookbackDays: days }));
  const p = q.data;
  const shape = useMemo(() => (p ? hill(p.series, p.benchmark_available) : null), [p]);
  const total = p?.total_return_pct ?? null;
  const pct = formatPct100(total === null ? null : Math.abs(Number(total)));
  // The reading at the end of the dashed line, from the server.
  const lastOther = p?.benchmark_available ? [...p.series].reverse().find((d) => d.benchmark_return_pct !== null)?.benchmark_return_pct ?? null : null;
  return (
    <Hall onPlain={onPlain}>
      <div className="wp-top">
        {p && (
          <p className="wp-line" role="status">
            {total === null ? T.total : Number(total) > 0 ? T.climbed(pct) : Number(total) < 0 ? T.slid(pct) : T.level}
            {total !== null && p.full_coverage_from && ` ${T.since(formatDate(p.full_coverage_from))}`}
          </p>
        )}
        <div className="ww-sizes wp-end hall-ranges" role="group" aria-label={T.pick}>
          {RANGES.map((d) => <button key={d} type="button" className="ww-size" aria-pressed={days === d} onClick={() => setDays(d)}>{T.ranges[d]}</button>)}
        </div>
      </div>
      {!p ? waiting(q) : !shape ? <p>{T.empty}</p> : (
        <>
          <div className="hall-hill"><HillArt hill={shape} /></div>
          <ul className="hall-plates">
            <Day label={T.best} day={p.best_day} />
            <Day label={T.worst} day={p.worst_day} />
            <li className={lastOther === null ? "ww-tag fog" : "ww-tag"}><b className="tabular">{lastOther === null ? T.otherFog : T.other(formatPct100(lastOther))}</b></li>
          </ul>
          <p className="wp-key">{T.key} {shape.other && T.keyOther} {shape.otherFrom && T.otherLate(formatDate(shape.otherFrom))}</p>
          <p className="wp-key">{T.caveat} {p.covered_pct !== null && T.covered(formatPct100(p.covered_pct))}</p>
        </>
      )}
    </Hall>
  );
}

const Day = ({ label, day }: { label: string; day: DailyValue | null }) =>
  day && day.daily_pnl_nok !== null
    ? <li className="ww-tag"><span>{label}</span><b className="tabular">{formatNok(day.daily_pnl_nok)}</b><span>{formatDate(day.on)}</span></li>
    : <li className="ww-tag fog"><span>{label}</span><b>{T.dayFog}</b></li>;
