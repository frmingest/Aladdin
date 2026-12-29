import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import RavensCard from "../../../components/fortress/RavensCard";
import type { Raven, RavenDirection, Ravens } from "../../../lib/types";
import HourglassPanel from "../../HourglassPanel";
import { buildTimeline } from "../../hourglassPlan";
import type { MarkKind } from "../../marks";
import RavensPanel from "../../RavensPanel";
import { FALL_MAX, FALL_MIN, FALL_STEP } from "../../stormDrill";
import { lostBricks } from "./bricks";
import { GlassArt, MarkArt, MoveArt, RavenArt, StormArt, WallArt } from "./StandArt";

const none = () => {};
const html = (el: React.ReactElement) => renderToStaticMarkup(<MemoryRouter>{el}</MemoryRouter>);
/** The drawing without its colours or labels: two states must still differ. */
const shape = (el: React.ReactElement) => html(el).replace(/(fill|stroke|data-[a-z]+)="[^"]*"/g, "");

describe("drawings of the towers, drill, ravens and hourglass windows", () => {
  it("every mark, move and raven has its own shape, not just its own colour", () => {
    const marks: MarkKind[] = ["raven", "smoke", "bell", "lamp", "notice"];
    const moves: RavenDirection[] = ["better", "worse", "steady", "unknown"];
    expect(new Set(marks.map((k) => shape(<MarkArt kind={k} />))).size).toBe(5);
    expect(new Set(moves.map((d) => shape(<MoveArt direction={d} />))).size).toBe(4);
    expect(shape(<RavenArt figures />)).not.toBe(shape(<RavenArt figures={false} />));
  });
  it("draws one cloud for each 5% on every step of the slider", () => {
    for (let n = Math.round(FALL_MIN / FALL_STEP); n <= Math.round(FALL_MAX / FALL_STEP); n++) {
      expect(html(<StormArt fall={n * FALL_STEP} />)).toContain(`data-clouds="${n}"`);
    }
  });
  it("takes bricks to the nearest one, never none for a loss and never all while something stands", () => {
    expect([0, 0.4, 30, 36, 99.6, 100].map(lostBricks)).toEqual([0, 1, 6, 7, 19, 20]);
    expect(html(<WallArt loss={null} />)).toContain(">?<");
    expect(html(<WallArt loss={0} />)).not.toContain("dasharray");
  });
  it("runs the sand from today (all down) to the oldest night, and shows an empty glass with no history", () => {
    const at = (over: object) => html(<HourglassPanel status="ready" demo={false} timeline={buildTimeline(["2026-11-11", "2026-11-14"], "2026-11-15")} day={null} dayStatus={null} turning={false} playing={false} onPick={none} onEarlier={none} onLater={none} onPlayToggle={none} onToday={none} onRetry={none} onClose={none} {...over} />);
    expect(at({})).toContain('data-back="0.00"');
    expect(at({ day: "2026-11-13" })).toContain('data-back="0.50"');
    expect(at({ day: "2026-11-11" })).toContain('data-back="1.00"');
    for (const o of [{ demo: true, timeline: [] }, { timeline: [] }, { status: "failed", timeline: [] }, { status: "loading", timeline: [] }]) expect(at(o)).toContain('data-back="none"');
    expect(shape(<GlassArt back={0} />)).not.toBe(shape(<GlassArt back={null} />));
  });
  it("gives a raven one stone per figure; a text-only raven gets none, and the flat card stays as it was", () => {
    const line = (metric: string, direction: RavenDirection) => ({ metric, direction, label: metric, previous: "1", current: "2", text: metric });
    const raven = { id: "r", kind: "figures", holding_id: "h", ticker: "A", name: "A", in_portfolio: true, period: "Q3", previous_period: "Q2", captured_at: "2026-11-01T06:00:00Z", age_days: 0, document_id: null, summary: "s", better: 1, worse: 1, lines: [line("a", "better"), line("b", "worse")] } as Raven;
    const all = (r: Raven): Ravens => ({ rules_version: "v1", demo: false, as_of: "2026-11-01T08:00:00Z", window_days: 30, ravens: [r], notes: [] });
    const panel = (r: Raven) => html(<RavensPanel ravens={all(r)} seen={new Set()} onSeen={none} onClose={none} />);
    expect(panel(raven).split('class="pw-moves"')[1].split("<details")[0].match(/<svg/g)).toHaveLength(2);
    const text = panel({ ...raven, kind: "text_only", lines: [] });
    expect(text).toContain('data-raven="text"');
    expect(text).not.toContain("data-move");
    // The first figures report we hold: an open letter and one "?" stone, never the text-only roll.
    const first = panel({ ...raven, previous_period: null, lines: [] });
    expect(first).toContain('data-raven="figures"');
    expect(first.split('class="pw-moves"')[1]).toMatch(/^[^]*?data-move="unknown"/);
    expect(first).not.toContain('data-move="better"');
    const flat = html(<RavensCard ravens={all(raven)} seen={new Set()} onSeen={none} />);
    expect(flat).toContain("🪶");
    expect(flat).not.toContain("pw-");
  });
});
