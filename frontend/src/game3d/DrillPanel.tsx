import { useState } from "react";
import { saveErrorDetail } from "./saveError";
import type { StormDrillInput } from "../lib/types";
import { YardResults } from "./SiegeYardResults";
import { SAVE_FAILED } from "./voiceV2";
import { useSiegeYard } from "./useSiegeYard";
import { FALL_DEFAULT, FALL_MAX, FALL_MIN, FALL_STEP, drillInput, drillReady, fallPercent } from "./stormDrill";
import type { DrillBlock } from "./stormDrill";
import {
  DRILL_BLOCK_WORDS,
  DRILL_FALL_LABEL,
  DRILL_PANEL_SUB,
  DRILL_PANEL_TITLE,
  DRILL_PLAN_LABEL,
  DRILL_SAVE,
  DRILL_SAVING,
} from "./stormDrillWordsV1";
import { STAND_WORDS } from "./standPanelWordsV1";
import { QuillArt, SealArt } from "./windows/panels/PanelArt";
import { SHELL_VARS } from "./windows/shell";
import { StormArt } from "./windows/panels/StandArt";
import { useTouchScreen } from "./useTouchScreen";
import { keyWords } from "./touchWordsV2";

/**
 * The Storm Drill panel: pick a fall (the camp is already standing), write what you would do,
 * press "Write it down". It creates one NEW drill note; it never edits or deletes an old one. If
 * the save fails the words stay where they are and the panel says so. Nothing is saved until the
 * button is pressed.
 */
export default function DrillPanel({
  count,
  block,
  onSave,
  onClose,
}: {
  count: number;
  block: DrillBlock | null;
  onSave: (input: StormDrillInput) => Promise<void>;
  onClose: () => void;
}) {
  const touch = useTouchScreen();
  const [fall, setFall] = useState(FALL_DEFAULT);
  const [plan, setPlan] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  // What this fall does to each tower, from the same call as the flat Siege Simulator.
  const yard = useSiegeYard(fall);
  // The clouds move at once; until the walls catch up with them they are dimmed as "counting again".
  const shown = yard.status === "ready" && Math.abs(yard.view.drop - fall) > 0.001 ? { ...yard, refreshing: true } : yard;
  const draft = { fall, plan };
  const ready = drillReady(draft) && block === null && !saving;

  const save = async () => {
    if (!ready) return;
    setSaving(true);
    setError(null);
    try {
      await onSave(drillInput(draft));
      setSaved(true);
      setPlan("");
    } catch (e) {
      setError(saveErrorDetail(e) || SAVE_FAILED);
    } finally {
      setSaving(false);
    }
  };

  return (
    <aside aria-label="Storm Drill" style={SHELL_VARS} className="g3d-panel g3d-slide pw-desk absolute right-3 top-[4.5rem] z-40 md:z-20 max-h-[calc(100%-5.25rem)] md:top-14 md:max-h-[calc(100%-4.5rem)] w-[23rem] max-w-[94%] md:max-w-[44%] overflow-y-auto p-3 text-sm">
      <header className="g3d-head">
        <h2>⚔️ {DRILL_PANEL_TITLE}</h2>
        <button type="button" className="g3d-x" aria-label="Close the drill" onClick={onClose}>×</button>
      </header>
      <div className="pw-sheet">
      <p className="g3d-muted">{DRILL_PANEL_SUB}</p>
      {block ? (
        <p className="g3d-demo" role="status">{DRILL_BLOCK_WORDS[block]}</p>
      ) : (
        <p className="g3d-muted mt-1">{count === 0 ? "No drills written yet." : `${count} written so far.`}</p>
      )}

      <label className="g3d-label" htmlFor="drill-fall"><span>{DRILL_FALL_LABEL} <b className="text-lg">{fallPercent(fall)}</b></span></label>
      <StormArt fall={fall} />
      <input
        id="drill-fall"
        type="range"
        className="w-full"
        min={FALL_MIN}
        max={FALL_MAX}
        step={FALL_STEP}
        value={fall}
        aria-valuetext={fallPercent(fall)}
        disabled={block !== null || saving}
        onChange={(e) => {
          setFall(Number(e.target.value));
          setSaved(false);
        }}
      />
      <p className="pw-key">{STAND_WORDS.cloud}</p>
      </div>

      <div className="pw-sheet"><YardResults state={shown} /></div>

      <div className="pw-sheet">
      <label className="g3d-label" htmlFor="drill-plan"><QuillArt />{DRILL_PLAN_LABEL}</label>
      <textarea
        id="drill-plan"
        className="g3d-field pw-lines"
        rows={4}
        value={plan}
        disabled={block !== null || saving}
        onChange={(e) => setPlan(e.target.value)}
      />
      </div>

      <div className="mt-3 flex items-center gap-2">
        <button type="button" className="g3d-btn pw-tool pw-seal" disabled={!ready} onClick={save}>
          <SealArt />
          {saving ? DRILL_SAVING : DRILL_SAVE}
        </button>
        <button type="button" className="g3d-btn pw-tool" onClick={onClose}>{keyWords("Close (E)", touch)}</button>
      </div>

      <div aria-live="polite">
        {saved && !error && <p className="pw-mark">Written down.</p>}
        {error && <p className="g3d-demo" role="alert" title={error}>{SAVE_FAILED} Your words are still here.</p>}
      </div>

    </aside>
  );
}
