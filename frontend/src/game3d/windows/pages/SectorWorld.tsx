import { Link, useParams } from "react-router-dom";
import { api } from "../../../lib/api";
import { formatPct100 } from "../../../lib/format";
import { sortTowers } from "../../../lib/fortress";
import { useCachedQuery } from "../../../lib/queryCache";
import type { GameState } from "../../../lib/types";
import { shareKnown } from "../../../lib/worldPages";
import { SECTOR_WORDS as T } from "../../hallPagesWordsV1";
import { MOAT_WORD, ROLL_WORDS, WALL_WORD } from "../../worldPagesWordsV1";
import { SHELL_VARS } from "../shell";
import { Again } from "./RollCallWorld";
import { TowerArt } from "./TowerArt";
import "../worldWindow.css";
import "./worldPages.css";
import "./hall.css";

/** A trade. Visual verb and scene: walk down its street. Your towers in this trade stand above the research, which is the page itself. */
export default function SectorWorld() {
  const { sector = "" } = useParams<{ sector: string }>();
  const q = useCachedQuery<GameState>("game-state", () => api.getGameState());
  const mine = sortTowers((q.data?.towers ?? []).filter((t) => t.sector === sector));
  return (
    <section style={SHELL_VARS} className="wp">
      <div className="wp-top"><Link to="/macro" className="ww-btn">{T.back}</Link></div>
      {(q.data || q.error) && (
        <div>
          <h2>{T.yours}</h2>
          {!q.data ? <Again line={T.unread} onRetry={() => q.reload()} /> : mine.length === 0 ? <p>{T.none}</p> : (
            <>
              <ul className="wp-wall">
                {mine.map((t) => (
                  <li key={t.holding_id}>
                    <Link to={`/holdings/${t.holding_id}`} className="wp-stand">
                      <span className="wp-sky"><TowerArt size={shareKnown(t) ? t.size_class : "unknown"} wall={t.wall} moat={t.moat} thesis={t.thesis} scale={0.8} /></span>
                      <span className="ww-tag"><b>{t.name}</b><span className="tabular">{shareKnown(t) ? formatPct100(t.weight_pct) : ROLL_WORDS.shareUnknown}</span><span>{WALL_WORD[t.wall]} · {MOAT_WORD[t.moat]}</span>{ROLL_WORDS.flag[t.thesis] && <span className="wp-flag">{ROLL_WORDS.flag[t.thesis]}</span>}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              <p className="wp-key">{T.key}</p>
            </>
          )}
        </div>
      )}
    </section>
  );
}
