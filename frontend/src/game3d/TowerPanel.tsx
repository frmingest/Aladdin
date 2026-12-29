import type { WorldModel } from "./stateToWorld";
import { anyUnread, plainMarkLines } from "./marks";
import type { HoldingMarks } from "./marks";
import { MARK_WORDS } from "./marksWordsV1";
import { TowerArt } from "./windows/pages/TowerArt";
import { SHELL_VARS } from "./windows/shell";
import { MarkArt } from "./windows/panels/StandArt";
import type { DayStatus } from "./HourglassPanel";
import { HOURGLASS_FRAME_FAILED, HOURGLASS_GAP, HOURGLASS_LOADING } from "./hourglassWordsV1";
import type { MarkKind } from "./marks";
import { MOAT_LABEL, SIZE_LABEL, THESIS_LABEL, WALL_LABEL } from "../lib/fortress";

interface Props {
  world: WorldModel;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onClose?: () => void;
  /** The marks in words (raven, smoke, bell), for every holding including those with no room in the yard. */
  marks?: HoldingMarks;
  /** Watchlist companies whose stall is lit, and the sheets pinned on the Watch Post (0 to 3): the same facts, in words. */
  lit?: ReadonlySet<string>;
  noticeSheets?: number;
  /** Looking back: what the day on screen is. The panel hangs lower, under the banner that says which day it is. */
  past?: DayStatus | "turning";
}

type Tone = "good" | "warn" | "bad" | "fog" | "";

/** Colour is never the only signal: each tone also has its own mark in front of the words. */
const MARK: Record<Tone, string> = { good: "✓ ", warn: "! ", bad: "✕ ", fog: "? ", "": "" };

const WALL_TONE: Record<string, Tone> = { basalt: "good", granite: "good", brick: "warn", timber: "warn", rotted: "bad" };
const MOAT_TONE: Record<string, Tone> = { wide: "good", narrow: "warn", none: "bad" };
const THESIS_TONE: Record<string, Tone> = { intact: "good", review: "warn", breached: "bad" };

/** The drawing beside each mark's words. "Not reported" has none: it is not a mark. */
const MARK_OF: Record<string, MarkKind | undefined> = Object.fromEntries((["raven", "smoke", "bell", "lamp"] as const).map((k) => [MARK_WORDS[k], k]));

/** An empty yard in the past is a day with no picture, never "you had no towers". */
const PAST_EMPTY: Record<DayStatus | "turning", string> = {
  frame: "No towers stood on this day.",
  gap: HOURGLASS_GAP,
  failed: HOURGLASS_FRAME_FAILED,
  turning: HOURGLASS_LOADING,
};

function Chip({ tone, children }: { tone: Tone; children: string }) {
  return (
    <li className={`g3d-chip ${tone}`}>
      {MARK[tone]}
      {children}
    </li>
  );
}

/**
 * The facts live here, not in the 3D scene: the scene is for mood and
 * walking, this list says exactly what each tower stands for. Unknown stays
 * "not surveyed" in the words, same as the fog in the picture.
 */
export default function TowerPanel({ world, loading, error, onRetry, onClose, marks, lit, noticeSheets = 0, past }: Props) {
  return (
    <aside
      aria-label="Your towers in words"
      style={SHELL_VARS}
      className={`g3d-panel g3d-slide absolute bottom-3 right-3 ${past ? "top-60 z-20 md:top-28" : "top-[4.5rem] z-40 md:top-14 md:z-20"} w-[21rem] max-w-[86%] sm:max-w-[40%] overflow-y-auto p-3 text-sm`}
    >
      <header className="g3d-head">
        <h2>🏰 Your towers</h2>
        {onClose && (
          <button type="button" className="g3d-x" aria-label="Close towers" onClick={onClose}>×</button>
        )}
      </header>
      {world.demo && <p className="g3d-demo">Sample fortress, not your holdings.</p>}
      {loading && <p className="g3d-muted mt-2">Counting your towers...</p>}
      {error && (
        <div className="mt-2">
          <p className="g3d-muted">{error}</p>
          <button type="button" onClick={onRetry} className="g3d-btn mt-2">Try again</button>
        </div>
      )}
      {!loading && !error && world.plain.length === 0 && <p className="g3d-muted mt-2">{past === undefined ? "No towers yet. The pads are bare." : PAST_EMPTY[past]}</p>}
      {marks && (anyUnread(marks) || noticeSheets > 0) && (
        <p className="g3d-muted mt-2">
          {MARK_WORDS.row}: {[noticeSheets > 0 ? MARK_WORDS.notice : null, anyUnread(marks) ? MARK_WORDS.unread : null].filter(Boolean).join(" · ")}
        </p>
      )}
      <ol className="mt-2 space-y-2">
        {world.plain.map((t) => {
          const f = t.facts;
          const markLines = marks ? plainMarkLines(t, marks, lit) : [];
          const facts: [Tone, string][] = [
            [f.size === "unknown" ? "fog" : "good", SIZE_LABEL[f.size]],
            [WALL_TONE[f.wall] ?? "fog", WALL_LABEL[f.wall]],
            [MOAT_TONE[f.moat] ?? "fog", MOAT_LABEL[f.moat]],
            [THESIS_TONE[f.thesis] ?? "fog", THESIS_LABEL[f.thesis]],
          ];
          return (
            <li key={t.holdingId} className="g3d-card pw-tower !mt-0">
              <span className="pw-plot"><TowerArt size={f.size} wall={f.wall} moat={f.moat} thesis={f.thesis} scale={0.5} /></span>
              <div className="min-w-0">
                <div className="flex items-baseline justify-between gap-2">
                  <h3>{t.name}</h3>
                  {f.weightPct !== null && <span className="g3d-weight">{Math.round(Number(f.weightPct))}%</span>}
                </div>
                {t.slot >= world.towers.length && <p className="g3d-muted">(no room in the yard)</p>}
                {/* What stands well is said in one quiet line; only what is thin, broken or unknown gets a chip. */}
                <p className="g3d-muted">{facts.filter(([tone]) => tone === "good").map(([, w]) => w).join(" · ")}</p>
                <ul className="mt-1 flex flex-wrap gap-1 empty:hidden">
                  {facts.filter(([tone]) => tone !== "good").map(([tone, w]) => <Chip key={w} tone={tone}>{w}</Chip>)}
                  {t.gap && <Chip tone="fog">{`Gap: ${t.gap}`}</Chip>}
                </ul>
                {markLines.length > 0 && (
                  <p className="pw-marks">
                    <span className="sr-only">{MARK_WORDS.row}: </span>
                    {markLines.map((l) => <span key={l}>{MARK_OF[l] && <MarkArt kind={MARK_OF[l]} />}{l}</span>)}
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ol>
      {world.hiddenCount > 0 && (
        <p className="g3d-muted mt-2">{world.hiddenCount} more than the yard has room for. All are listed above.</p>
      )}
    </aside>
  );
}
