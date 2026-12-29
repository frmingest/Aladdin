import TowerSurvey from "../../../components/fortress/TowerSurvey";
import { formatNok, formatPct100 } from "../../../lib/format";
import type { GameTower } from "../../../lib/types";
import { shareKnown } from "../../../lib/worldPages";
import { SHELL_VARS } from "../shell";
import { HOLDING_WORDS as T, MOAT_WORD, WALL_WORD, ROLL_WORDS } from "../../worldPagesWordsV1";
import { TowerArt } from "./TowerArt";
import "../worldWindow.css";
import "./worldPages.css";

/**
 * The top of a holding's page inside the 3D world: its own tower, with the facts nailed up beside it. Every plate repeats what
 * `GET /game/state` already decided; the numbers behind them are one tap away.
 */
export default function HoldingWorldCard({ tower: t }: { tower: GameTower }) {
  const known = shareKnown(t);
  const facts: [string, string, string | null, boolean][] = [
    [T.labels.share, known ? formatPct100(t.weight_pct) : ROLL_WORDS.shareUnknown, known ? formatNok(t.value_nok) : null, !known],
    [T.labels.walls, WALL_WORD[t.wall], null, t.wall === "unsurveyed"],
    [T.labels.moat, MOAT_WORD[t.moat], null, t.moat === "unsurveyed"],
    [T.labels.land, T.land[t.land], null, t.land === "fog"],
    [T.labels.why, T.why[t.thesis], null, t.thesis === "not_analyzed"],
    [T.labels.storm, T.storm[t.siege_exposure], null, t.siege_exposure === "unsurveyed"],
    [T.labels.look, T.look[t.freshness], t.analysis_age_days !== null ? T.days(t.analysis_age_days) : null, t.freshness === "unsurveyed"],
  ];
  return (
    <section style={SHELL_VARS} className="wp wp-holding" aria-label={T.scene}>
      <div className="wp-scene">
        <span className="wp-sky"><TowerArt size={known ? t.size_class : "unknown"} wall={t.wall} moat={t.moat} thesis={t.thesis} scale={1.45} /></span>
        <dl>
          {facts.map(([k, v, small, fog]) => <div key={k} className={`ww-tag${fog ? " fog" : ""}`}><dt>{k}</dt><dd>{v}</dd>{small && <dd className="tabular small">{small}</dd>}</div>)}
        </dl>
      </div>
      <details className="wp-more"><summary>{T.everyNumber}</summary><TowerSurvey tower={t} compact /></details>
    </section>
  );
}
