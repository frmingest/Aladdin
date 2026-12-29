import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { WINDOW_WORDS } from "../salHypeWordsV3";
import { Awning, CrossArt, SHELL_VARS, type Cloth } from "./shell";
import "./worldWindow.css";

/**
 * The shell of a window that opens from the world: a stall front, not a dialog box. The place's cloth and hanging board on top,
 * two timber posts, a parchment or shaded inside, and the counter lip below. Only the inside scrolls.
 * Contract (docs/game/game3d-windows-redesign-2026-12-29.md, section 1): focus moves in, stays in and goes back; Escape, the
 * cross and a tap outside close it; typed letters never reach the world.
 */
const FOCUSABLE = 'button:not([disabled]), input:not([disabled]), select:not([disabled]), a[href], summary, [tabindex="0"]';

export default function WorldWindow({
  title,
  cloth,
  rules,
  locked = false,
  onClose,
  foot,
  wide = false,
  children,
}: {
  title: string;
  cloth: Cloth;
  /** House rules: the caveats, one tap away. */
  rules: readonly string[];
  /** A write is on its way: closing waits for it. */
  locked?: boolean;
  onClose: () => void;
  foot: ReactNode;
  wide?: boolean;
  children: ReactNode;
}) {
  const box = useRef<HTMLDivElement>(null);
  const id = useId();
  const [showRules, setShowRules] = useState(false);
  const live = useRef({ locked, onClose });
  live.current = { locked, onClose };
  const close = () => {
    if (!live.current.locked) live.current.onClose();
  };

  useEffect(() => {
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    box.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      e.stopPropagation();
      if (!live.current.locked) live.current.onClose();
    };
    window.addEventListener("keydown", onKey, true);
    return () => {
      window.removeEventListener("keydown", onKey, true);
      opener?.focus({ preventScroll: true });
    };
  }, []);

  // A control that had the focus can vanish when the scene changes (a picked item leaves its plank): take the focus back, so
  // the next letter typed does not walk the hero. The scene's first control ([data-first]) gets it when it arrives, unless you
  // are already on something else; on a touch screen the box keeps it, so no keyboard pops up over the stall.
  const firstSeen = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (!box.current) return;
    const at = document.activeElement;
    const lost = !box.current.contains(at);
    const first = window.matchMedia("(pointer: coarse)").matches ? null : box.current.querySelector<HTMLElement>("[data-first]");
    if (lost || (at === box.current && first !== firstSeen.current)) (first ?? box.current).focus({ preventScroll: true });
    firstSeen.current = first;
  });

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Tab" && box.current) {
      const all = [...box.current.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((x) => x.offsetParent !== null);
      const first = all[0];
      const last = all[all.length - 1];
      const at = document.activeElement;
      if (first && last && e.shiftKey && (at === first || at === box.current)) {
        e.preventDefault();
        last.focus();
      } else if (first && last && !e.shiftKey && at === last) {
        e.preventDefault();
        first.focus();
      }
    }
    if (!e.ctrlKey && !e.metaKey && !e.altKey) e.stopPropagation();
  };

  return (
    <div className="ww-veil" style={SHELL_VARS}>
      <div className="ww-out" aria-hidden onClick={close} />
      <div ref={box} role="dialog" aria-modal="true" aria-labelledby={`${id}-t`} tabIndex={-1} data-cloth={cloth} className={`ww${wide ? " ww-wide" : ""}`} onKeyDown={onKeyDown}>
        <header className="ww-head">
          <Awning cloth={cloth} />
          <h2 id={`${id}-t`} className="ww-board">{title}</h2>
          <button type="button" className="ww-x" aria-label={WINDOW_WORDS.close} onClick={close} disabled={locked}>
            <CrossArt />
          </button>
        </header>
        <div className="ww-body">{children}</div>
        <footer className="ww-foot">
          {showRules && (
            <ul id={`${id}-r`} className="ww-rules">
              {rules.map((r) => <li key={r}>{r}</li>)}
            </ul>
          )}
          <div className="ww-lip">
            {foot}
            <button type="button" className="ww-quiet" aria-expanded={showRules} aria-controls={`${id}-r`} onClick={() => setShowRules((v) => !v)}>{WINDOW_WORDS.rules}</button>
          </div>
        </footer>
      </div>
    </div>
  );
}
