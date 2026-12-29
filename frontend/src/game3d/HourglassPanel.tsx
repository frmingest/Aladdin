import { useEffect, useRef } from "react";
import {
  HOURGLASS_EARLIER,
  HOURGLASS_EMPTY,
  HOURGLASS_INTRO,
  HOURGLASS_KEPT,
  HOURGLASS_LATER,
  HOURGLASS_LOADING,
  HOURGLASS_NIGHT_GAP,
  HOURGLASS_NOW,
  HOURGLASS_PANEL_TITLE,
  HOURGLASS_PLAY,
  HOURGLASS_RETRY,
  HOURGLASS_SAMPLE,
  HOURGLASS_STRIP,
  HOURGLASS_UNREADABLE,
} from "./hourglassWordsV1";
import { dayLabel } from "./hourglassPlan";
import type { TimelineDay } from "./hourglassPlan";
import { STAND_WORDS } from "./standPanelWordsV1";
import { GlassArt, MoonArt } from "./windows/panels/StandArt";
import "./windows/panels/panels.css";
import { PANEL_CLOSE } from "./watchWordsV1";

export type HistoryStatus = "idle" | "loading" | "ready" | "failed";
/** What the day on screen turned out to be: a stored picture, a gap (nothing stored) or one that could not be read. */
export type DayStatus = "frame" | "gap" | "failed";

/** How many of the newest nights get a button each (the daily frames the backend keeps are the last 90). */
const STRIP_NIGHTS = 90;

interface Props {
  status: HistoryStatus;
  demo: boolean;
  timeline: readonly TimelineDay[];
  /** The night on screen; null is today. */
  day: string | null;
  dayStatus: DayStatus | null;
  /** A day is being read. */
  turning: boolean;
  playing: boolean;
  onPick: (day: string) => void;
  onEarlier: () => void;
  onLater: () => void;
  onPlayToggle: () => void;
  onToday: () => void;
  onRetry: () => void;
  onClose: () => void;
}

/**
 * The Hourglass panel (#414): step or play through the stored nights, see the gaps as gaps. It only chooses a day; the
 * page draws that day with the same `stateToWorld` as today. Nothing here writes anything.
 */
export default function HourglassPanel(p: Props) {
  const gaps = p.timeline.filter((t) => !t.stored).length;
  const kept = p.timeline.length - gaps;
  const index = p.day === null ? -1 : p.timeline.findIndex((t) => t.day === p.day);
  // How far back you stand, from today (0) to the oldest night kept (1). No history to turn: null.
  const back = p.status !== "ready" || p.demo || p.timeline.length === 0 ? null : index < 0 ? 0 : (p.timeline.length - index) / p.timeline.length;
  const strip = p.timeline.slice(-STRIP_NIGHTS);
  // The row scrolls sideways; it starts at the newest night and keeps the chosen night in view.
  const row = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const el = row.current;
    if (!el) return;
    const chosen = el.querySelector<HTMLElement>("[aria-pressed='true']");
    if (chosen) chosen.scrollIntoView({ inline: "center", block: "nearest" });
    else el.scrollLeft = el.scrollWidth;
  }, [p.day, p.status, strip.length]);
  return (
    <aside
      aria-label={HOURGLASS_PANEL_TITLE}
      className="g3d-panel absolute inset-x-3 top-60 z-40 md:top-28 flex max-h-[calc(100%-16rem)] md:max-h-[calc(100%-8rem)] flex-col overflow-hidden p-2 text-sm md:inset-x-[25%]"
    >
      <header className="g3d-head">
        <h2>{HOURGLASS_PANEL_TITLE}</h2>
        <button type="button" className="g3d-x" aria-label={PANEL_CLOSE} onClick={p.onClose}>×</button>
      </header>
      <div className="mt-2 min-h-0 flex-1 overflow-y-auto pw-glass">
        <GlassArt back={back} />
        <div className="min-w-0 space-y-3">
        <p className="text-ink-muted">{HOURGLASS_INTRO}</p>
        {p.status === "loading" && <p role="status">{HOURGLASS_LOADING}</p>}
        {p.status === "failed" && (
          <p role="alert">
            {HOURGLASS_UNREADABLE}{" "}
            <button type="button" className="g3d-btn pw-tool" onClick={p.onRetry}>{HOURGLASS_RETRY}</button>
          </p>
        )}
        {p.status === "ready" && p.demo && <p>{HOURGLASS_SAMPLE}</p>}
        {p.status === "ready" && !p.demo && p.timeline.length === 0 && <p>{HOURGLASS_EMPTY}</p>}
        {p.status === "ready" && !p.demo && p.timeline.length > 0 && (
          <>
            <p className="text-lg font-bold text-ink" aria-live="polite">
              {p.day === null ? HOURGLASS_NOW : dayLabel(p.day)}
            </p>
            {p.turning && <p role="status">{HOURGLASS_LOADING}</p>}
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" className="g3d-btn pw-tool" onClick={p.onEarlier} disabled={index === 0}>{HOURGLASS_EARLIER}</button>
              <button type="button" className="g3d-btn pw-tool" onClick={p.onLater} disabled={p.day === null}>{HOURGLASS_LATER}</button>
              {/* Looking back, Play, Pause and the way home live on the banner (once on screen, not twice). */}
              {p.day === null && <button type="button" className="g3d-btn pw-tool" onClick={p.onPlayToggle}>{HOURGLASS_PLAY}</button>}
            </div>
            <div>
              <p className="text-ink-muted">{HOURGLASS_STRIP}</p>
              <ul ref={row} className="mt-1 flex gap-1.5 overflow-x-auto pb-2 pt-1" aria-label={HOURGLASS_STRIP}>
                {strip.map((t) => (
                  <li key={t.day}>
                    <button
                      type="button"
                      onClick={() => p.onPick(t.day)}
                      title={t.stored ? dayLabel(t.day) : `${dayLabel(t.day)}: ${HOURGLASS_NIGHT_GAP}`}
                      aria-label={t.stored ? dayLabel(t.day) : `${dayLabel(t.day)}, ${HOURGLASS_NIGHT_GAP}`}
                      aria-pressed={t.day === p.day}
                      // A kept night has a moon, a gap is an empty dashed place: the shape says it, not the colour.
                      className={`h-11 w-9 shrink-0 pw-night ${t.stored ? "kept" : "gap"}`}
                    >
                      {t.stored && <MoonArt />}{Number(t.day.slice(8))}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
            <p className="text-ink-muted">{HOURGLASS_KEPT(kept, gaps)}</p>
            <p className="pw-key">{STAND_WORDS.kept}{gaps > 0 ? ` ${STAND_WORDS.gap}` : ""}</p>
          </>
        )}
        </div>
      </div>
    </aside>
  );
}
