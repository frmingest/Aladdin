import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import type { JournalEntryInput } from "../lib/types";
import { saveErrorDetail } from "./saveError";
import { DESK_BLOCK_WORDS, deskInput, deskReady } from "./deskForm";
import type { DeskBlock } from "./deskForm";
import { DESK_READ_BOOKS, deskDueLine } from "./journalWordsV1";
import { DESK_JOURNAL_LEAD, DESK_JOURNAL_LINK, DESK_LAMP_HINT, DESK_PROGRESS, DESK_PROGRESS_LABEL } from "./deskWordsV2";
import { LAMP_BUTTON } from "./realmWordsV1";
import { SAVE_FAILED } from "./voiceV2";
import type { TowerView } from "./stateToWorld";
import { useTouchScreen } from "./useTouchScreen";
import { keyWords } from "./touchWordsV2";

/**
 * The writing desk panel (Standing 2): pick a holding (the biggest one still unwritten is already
 * chosen), write two lines, press "Write it down". It creates one NEW journal entry through the
 * journal write the app already has; it never edits or deletes an old one. If the save fails the
 * words stay where they are and the panel says so. Nothing is saved until the button is pressed.
 */
export default function DeskPanel({
  holdings,
  missing,
  written,
  block,
  onSave,
  onClose,
  entries = 0,
  due = 0,
  onReadBooks,
  onRubLamp,
}: {
  holdings: readonly TowerView[];
  /** Holdings that still lack a reason or a wrong-if line, biggest first. */
  missing: readonly TowerView[];
  written: number;
  /** Why saving is off right now (sample, unreadable, ...), or null. */
  block: DeskBlock | null;
  onSave: (input: JournalEntryInput) => Promise<void>;
  onClose: () => void;
  /** How many old entries the journal holds (what the books on the shelf are made of). */
  entries?: number;
  /** How many look-backs are due, as the backend counts them. */
  due?: number;
  /** Opens the old entries to read. Absent: no button (the journal could not be read). */
  onReadBooks?: () => void;
  /** Rubs the Magic Lamp on the desk: the flat Fortress's Genie opens. Absent: no lamp button. */
  onRubLamp?: () => void;
}) {
  const touch = useTouchScreen();
  const firstId = (missing[0] ?? holdings[0])?.holdingId ?? "";
  const [holdingId, setHoldingId] = useState(firstId);
  const [why, setWhy] = useState("");
  const [wrongIf, setWrongIf] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedName, setSavedName] = useState<string | null>(null);

  // After a save the next unwritten holding is picked for you; a holding you chose yourself stays.
  const known = holdings.some((h) => h.holdingId === holdingId);
  useEffect(() => {
    if (!known && firstId) setHoldingId(firstId);
  }, [known, firstId]);

  const draft = { holdingId, why, wrongIf };
  const ready = deskReady(draft) && block === null && !saving;
  const total = holdings.length;

  const save = async () => {
    if (!ready) return;
    setSaving(true);
    setError(null);
    try {
      await onSave(deskInput(draft));
      const name = holdings.find((h) => h.holdingId === holdingId)?.name ?? "it";
      setSavedName(name);
      setWhy("");
      setWrongIf("");
      // Move on to the next holding that still needs words, if any.
      const next = missing.find((m) => m.holdingId !== holdingId);
      if (next) setHoldingId(next.holdingId);
    } catch (e) {
      // Keep what was typed so nothing is lost.
      setError(saveErrorDetail(e) || SAVE_FAILED);
    } finally {
      setSaving(false);
    }
  };

  return (
    <aside aria-label="Writing desk" className="g3d-panel g3d-slide absolute right-3 top-[4.5rem] z-20 max-h-[calc(100%-5.25rem)] md:top-14 md:max-h-[calc(100%-4.5rem)] w-80 max-w-[44%] overflow-y-auto p-3 text-sm">
      <header className="g3d-head">
        <h2>✒️ Writing desk</h2>
        <button type="button" className="g3d-x" aria-label="Close the desk" onClick={onClose}>×</button>
      </header>

      {block ? (
        <p className="g3d-demo" role="status">{DESK_BLOCK_WORDS[block]}</p>
      ) : (
        <div className="mt-1" role="group" aria-label={DESK_PROGRESS_LABEL}>
          <p className="g3d-muted flex justify-between"><span>{DESK_PROGRESS_LABEL}</span><span>{DESK_PROGRESS(written, total)}</span></p>
          <div className="mt-1 h-1.5 overflow-hidden rounded border border-ink bg-raised" aria-hidden="true">
            <div className="h-full rounded bg-accent" style={{ width: `${total > 0 ? Math.round((written / total) * 100) : 0}%` }} />
          </div>
        </div>
      )}

      <label className="g3d-label" htmlFor="desk-holding">Holding</label>
      <select
        id="desk-holding"
        className="g3d-field"
        value={holdingId}
        disabled={block !== null || saving}
        onChange={(e) => {
          setHoldingId(e.target.value);
          setSavedName(null);
        }}
      >
        {holdings.map((h) => (
          <option key={h.holdingId} value={h.holdingId}>{h.name}</option>
        ))}
      </select>

      <label className="g3d-label" htmlFor="desk-why">Why I own it</label>
      <textarea id="desk-why" className="g3d-field" rows={3} value={why} disabled={block !== null || saving} onChange={(e) => setWhy(e.target.value)} />

      <label className="g3d-label" htmlFor="desk-wrong">What proves me wrong</label>
      <textarea id="desk-wrong" className="g3d-field" rows={3} value={wrongIf} disabled={block !== null || saving} onChange={(e) => setWrongIf(e.target.value)} />

      <div className="mt-3 flex items-center gap-2">
        <button type="button" className="g3d-btn" disabled={!ready} onClick={save}>
          {saving ? "Writing..." : "Write it down"}
        </button>
        <button type="button" className="g3d-btn" onClick={onClose}>{keyWords("Close (E)", touch)}</button>
      </div>

      <div aria-live="polite">
        {savedName && !error && <p className="g3d-muted mt-2">Written down for {savedName}.</p>}
        {error && <p className="g3d-demo" role="alert" title={error}>{SAVE_FAILED} Your words are still here.</p>}
      </div>

      {onReadBooks && (
        <div className="mt-3">
          <button type="button" className="g3d-btn" onClick={onReadBooks}>
            {DESK_READ_BOOKS}{entries > 0 ? ` (${entries})` : ""}
          </button>
          {due > 0 && <p className="g3d-muted mt-1" role="status">{deskDueLine(due)}</p>}
        </div>
      )}

      {onRubLamp && (
        <div className="mt-3">
          <button type="button" className="g3d-btn" onClick={onRubLamp}>
            {LAMP_BUTTON}
          </button>
          <p className="g3d-muted mt-1">{DESK_LAMP_HINT}</p>
        </div>
      )}

      <p className="g3d-muted mt-3">
        {DESK_JOURNAL_LEAD} <Link to="/journal" className="underline">{DESK_JOURNAL_LINK}</Link>.
      </p>
    </aside>
  );
}
