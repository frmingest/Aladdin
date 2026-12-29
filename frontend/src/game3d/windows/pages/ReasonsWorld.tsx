import { Link } from "react-router-dom";
import { api } from "../../../lib/api";
import { formatDate } from "../../../lib/format";
import { THESIS_STATUS_ORDER } from "../../../lib/headlines";
import { useCachedQuery } from "../../../lib/queryCache";
import type { RealmTone } from "../../../lib/realmVerdict";
import type { ThesisMonitor, ThesisStatus } from "../../../lib/types";
import { REASON_WORDS as T } from "../../hallPagesWordsV1";
import { PennantArt } from "../panels/PanelArt";
import { Hall, waiting, type HallProps } from "./Hall";

/** The same flags as the whole fortress and the towers. */
const TONE: Record<ThesisStatus, RealmTone> = { intact: "good", review: "watch", tripwire_fired: "bad", not_analyzed: "unknown" };

/** Reasons. Visual verb and scene: walk the wall and look at the flags. The ones that need you come first. */
export default function ReasonsWorld({ onPlain }: HallProps) {
  const q = useCachedQuery<ThesisMonitor>("thesis-monitor", () => api.getThesisMonitor());
  const m = q.data;
  if (!m) return waiting(q);
  const rows = [...m.rows].sort((a, b) => THESIS_STATUS_ORDER.indexOf(a.status) - THESIS_STATUS_ORDER.indexOf(b.status));
  return (
    <Hall onPlain={onPlain}>
      {rows.length === 0 ? <p className="wp-line">{T.empty}</p> : (
        <>
          <p className="wp-line">{T.standing(rows.filter((r) => r.status === "intact").length, rows.length)}</p>
          <ul className="hall-flags">
            {rows.map((r) => (
              <li key={r.holding_id}>
                <Link to={`/holdings/${r.holding_id}`} className="hall-flag" data-status={r.status}>
                  <PennantArt tone={TONE[r.status]} size={62} />
                  <span className="hall-stone"><b>{r.name}</b><span>{T.state[r.status]}</span><small>{r.analyzed_at ? T.looked(formatDate(r.analyzed_at)) : T.never}</small></span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="wp-key">{T.key} {m.last_check_at ? T.round(formatDate(m.last_check_at)) : T.noRound}</p>
        </>
      )}
    </Hall>
  );
}
