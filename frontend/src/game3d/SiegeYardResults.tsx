import { Link } from "react-router-dom";
import { STAND_WORDS } from "./standPanelWordsV1";
import { WallArt } from "./windows/panels/StandArt";
import type { YardView } from "./siegeYard";
import type { YardState } from "./useSiegeYard";
import {
  YARD_SWAY,
  YARD_SWAY_HOVER,
  YARD_GAP_HOVER,
  YARD_BOOK,
  YARD_COVERAGE,
  YARD_EMPTY,
  YARD_FAILED,
  YARD_FLAT,
  YARD_LOSS,
  YARD_READING,
  YARD_REFRESHING,
  YARD_ROUGH,
  YARD_TITLE,
  YARD_UNKNOWN,
  yardFogTitle,
  yardMoreLine,
} from "./siegeYardWordsV2";

/** The results block of the Storm Drill panel: what the chosen fall does to each tower. Read-only. */
export function YardResults({ state }: { state: YardState }) {
  return (
    <section aria-label={YARD_TITLE} aria-live="polite">
      <h3 className="g3d-label">{YARD_TITLE}</h3>
      {state.status === "reading" && <p className="g3d-muted mt-1">{YARD_READING}</p>}
      {state.status === "failed" && <p className="g3d-demo mt-1" role="status">{YARD_FAILED}</p>}
      {state.status === "ready" && <YardBody view={state.view} refreshing={state.refreshing} />}
      <p className="g3d-muted mt-2">
        <Link to="/fortress/siege" className="underline">{YARD_FLAT}</Link>
      </p>
    </section>
  );
}

function YardBody({ view, refreshing }: { view: YardView; refreshing: boolean }) {
  if (view.towers === 0) return <p className="g3d-muted mt-1">{YARD_EMPTY}</p>;
  return (
    <div className={refreshing ? "opacity-60" : undefined}>
      {refreshing && <p className="g3d-muted mt-1">{YARD_REFRESHING}</p>}
      <p className="mt-1">
        <strong>{view.level}.</strong> {view.headline}
      </p>
      {view.book && (
        <dl className="mt-1 grid grid-cols-2 gap-x-3 gap-y-1 text-xs">
          <div><dt className="g3d-muted">{YARD_BOOK}</dt><dd>{view.book.shock}</dd></div>
          <div><dt className="g3d-muted">{YARD_LOSS}</dt><dd>{view.book.loss}</dd></div>
          <div><dt className="g3d-muted" title={YARD_SWAY_HOVER}>{YARD_SWAY}</dt><dd>{view.book.beta}</dd></div>
          <div><dt className="g3d-muted">{YARD_COVERAGE}</dt><dd>{view.book.coverage}</dd></div>
        </dl>
      )}
      <ul className="mt-2 space-y-1.5">
        {view.rows.map((r) => (
          <li key={r.id} className="pw-hit">
            <WallArt loss={r.lossPct} />
            <div className="min-w-0">
            <Link to={`/holdings/${r.id}`} className="block truncate underline">{r.name}</Link>
            <p className="tabular-nums">{r.shock} · {r.loss}</p>
            <p className="g3d-muted text-xs">
              {r.status}
              {r.rough ? ` · ${YARD_ROUGH}` : ""}
              {r.gap ? <span title={YARD_GAP_HOVER}>{` · ${r.gap}`}</span> : null}
            </p>
            </div>
          </li>
        ))}
      </ul>
      {view.rows.length > 0 && <p className="pw-key">{STAND_WORDS.wall}</p>}
      {view.more > 0 && <p className="g3d-muted mt-1">{yardMoreLine(view.more)}</p>}
      {view.fog.length > 0 && (
        <div className="mt-2">
          <p className="font-medium">{yardFogTitle(view.fog.length)}</p>
          <ul className="g3d-muted mt-1 space-y-1.5 text-xs">
            {view.fog.map((f) => (
              <li key={f.id} className="pw-hit">
                <WallArt loss={null} />
                <span>{YARD_UNKNOWN} <Link to={`/holdings/${f.id}`} className="underline">{f.name}</Link>: {f.reason}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      {view.book && <p className="g3d-muted mt-2 text-xs">{view.book.coverageLine}</p>}
    </div>
  );
}
