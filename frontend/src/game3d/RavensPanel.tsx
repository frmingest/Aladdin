import { Link } from "react-router-dom";
import RavensCard from "../components/fortress/RavensCard";
import type { RavenLook } from "../components/fortress/RavensCard";
import type { Ravens } from "../lib/types";
import { PANEL_CLOSE, RAVENS_PANEL_TITLE } from "./watchWordsV1";
import { MOVE_KEY, STAND_WORDS } from "./standPanelWordsV1";
import { MoveArt, RavenArt } from "./windows/panels/StandArt";
import "./windows/panels/panels.css";
import { PLAIN_VIEW_LINK } from "./glossaryWordsV1";

const LOOK: RavenLook = {
  bird: (r) => <RavenArt figures={r.kind === "figures"} />,
  // A figures report with nothing to compare it to (the first one we hold) gets one "?" stone.
  moves: (r) => r.kind === "figures" && (
    <span className="pw-moves" aria-hidden>
      {r.lines.length === 0 ? <MoveArt direction="unknown" /> : r.lines.map((l) => <span key={l.metric} title={l.label}><MoveArt direction={l.direction} /></span>)}
    </span>
  ),
  smallPrint: STAND_WORDS.news,
};

/**
 * The ravens panel (S16, PR 2): the flat Fortress's own Ravens card in the world, with its own "Read the report" button
 * and "Mark as seen". "Seen" is the same per-browser list the flat page keeps, so a raven marked here is gone there too and
 * the birds on the perch follow. Nothing is copied; no line says what to do.
 */
export default function RavensPanel({
  ravens,
  seen,
  onSeen,
  onClose,
}: {
  ravens: Ravens;
  seen: Set<string>;
  onSeen: (ids: string[]) => void;
  onClose: () => void;
}) {
  // The key names only the stones on the perch right now.
  const used = new Set(ravens.ravens.filter((r) => r.kind === "figures" && !seen.has(r.id)).flatMap((r) => (r.lines.length === 0 ? ["unknown"] : r.lines.map((l) => l.direction))));
  return (
    <aside
      aria-label={RAVENS_PANEL_TITLE}
      className="g3d-panel absolute inset-x-3 top-14 z-40 flex max-h-[calc(100%-4.5rem)] flex-col overflow-hidden p-2 text-sm md:inset-x-[20%]"
    >
      <header className="g3d-head">
        <h2>{RAVENS_PANEL_TITLE}</h2>
        <span className="flex items-center gap-2">
          <Link to="/fortress" className="g3d-btn">{PLAIN_VIEW_LINK}</Link>
          <button type="button" className="g3d-x" aria-label={PANEL_CLOSE} onClick={onClose}>×</button>
        </span>
      </header>
      <div className="mt-2 min-h-0 flex-1 overflow-y-auto pw-perch">
        <RavensCard ravens={ravens} seen={seen} onSeen={onSeen} look={LOOK} />
        {used.size > 0 && (
          <ul className="pw-movekey">{MOVE_KEY.filter((k) => used.has(k.direction)).map((k) => <li key={k.direction}><MoveArt direction={k.direction} />{k.word}</li>)}</ul>
        )}
      </div>
    </aside>
  );
}
