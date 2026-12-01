import { useCallback, useEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import { MARLIE_HEARTS, PLAYER_HEARTS, isOpen, isWindingUp, parryMark, startDuel, stepDuel, windupProgress, yieldDuel } from "./duelV1";
import type { DuelState } from "./duelV1";
import { nextLook, openLook } from "./duelLook";
import type { DuelLook } from "./duelLook";
import { DUEL_WORDS, EVENT_CALL, MARLIE_GROWLS } from "./duelWordsV1";
import { typingInField } from "./useKeys";

interface Props {
  /** The rule you called wrong: he shouts it back at you. */
  rule: string;
  /** A new number per duel: the hero steps onto the duel spot once for it. */
  spotKey: number;
  /** On a touch screen the buttons are big and the key letters go. */
  touch: boolean;
  /** What the courtyard shows; called only when it changes (a swing, a hit), never every frame. */
  onLook: (look: DuelLook) => void;
  /** Walk away: the duel closes and the world is yours again. */
  onClose: () => void;
}

/** A heart: filled while you still have it, an outline once it is gone. The shape carries it, not the colour. */
function Heart({ full }: { full: boolean }) {
  return (
    <svg viewBox="0 0 24 22" width="20" height="18" aria-hidden className={full ? "g3d-heart full" : "g3d-heart"}>
      <path d="M12 21 C 4 14, 1 10, 1 6.5 A 5.5 5.5 0 0 1 12 4 A 5.5 5.5 0 0 1 23 6.5 C 23 10, 20 14, 12 21 Z" />
    </svg>
  );
}

function Hearts({ who, left, of }: { who: string; left: number; of: number }) {
  return (
    <span className="g3d-duel-hearts" role="img" aria-label={`${who}: ${left} of ${of} hearts`}>
      {Array.from({ length: of }, (_, i) => (
        <Heart key={i} full={i < left} />
      ))}
    </span>
  );
}

/**
 * What the HUD draws of the fight. The frame loop re-renders only when this changes (a heart, a stance, the countdown's
 * word, the fuse in 5 % steps), not 60 times a second.
 */
function shownKey(s: DuelState): string {
  const fuse = Math.round(windupProgress(s) * 20);
  return [s.phase, s.stance, s.playerHearts, s.marlieHearts, Math.ceil(s.timer), s.blockHeld !== null, fuse, s.hitsLanded, s.parries].join("|");
}

const newSeed = () => (Math.floor(Math.random() * 0x7fffffff) | 0) || 1;

/**
 * Trial by combat with Marlie Chunger (#566): the fight runs here (one frame loop, the keys, the two buttons) and the
 * courtyard only hears about a swing, a hit or the end. Keys: J or Space strikes, hold K to block, Esc yields.
 */
export default function DuelHud({ rule, spotKey, touch, onLook, onClose }: Props) {
  const [fight, setFight] = useState<DuelState>(() => startDuel(newSeed()));
  const [call, setCall] = useState<string>("");
  const [growl, setGrowl] = useState<string | null>(null);
  const state = useRef(fight);
  const strike = useRef(false);
  const block = useRef(false);
  const look = useRef<DuelLook>(openLook(spotKey));
  const key = useRef(0);
  const endButton = useRef<HTMLButtonElement>(null);
  const backDownButton = useRef<HTMLButtonElement>(null);

  // The world draws the duel from the first frame: swords out, the hero on the spot.
  useEffect(() => {
    onLook(look.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // The frame loop: step the rules with the time that passed and what was pressed.
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.25, (now - last) / 1000);
      last = now;
      const prev = state.current;
      if (prev.phase === "countdown" || prev.phase === "fight") {
        const step = stepDuel(prev, dt, { strike: strike.current, block: block.current });
        strike.current = false;
        state.current = step.state;
        if (step.events.length) {
          const next = nextLook(look.current, step.events, step.state, ++key.current);
          if (next !== look.current) {
            look.current = next;
            onLook(next);
          }
          const said = [...step.events].reverse().map((e) => EVENT_CALL[e]).find((x) => !!x);
          if (said) setCall(said);
          if (step.events.includes("hit")) setGrowl(MARLIE_GROWLS[(MARLIE_HEARTS - step.state.marlieHearts - 1) % MARLIE_GROWLS.length]);
        }
        if (shownKey(step.state) !== shownKey(prev)) setFight(step.state);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [onLook]);

  const over = fight.phase === "won" || fight.phase === "lost" || fight.phase === "yielded";

  const yieldNow = useCallback(() => {
    state.current = yieldDuel(state.current);
    setFight(state.current);
  }, []);

  const rematch = useCallback(() => {
    const s = startDuel(newSeed());
    state.current = s;
    strike.current = false;
    block.current = false;
    look.current = openLook(spotKey);
    onLook(look.current);
    setCall("");
    setGrowl(null);
    setFight(s);
  }, [spotKey, onLook]);

  // Keys. Esc yields mid-fight and walks away once it is over.
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (typingInField(e.target) || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.code === "Escape") {
        e.preventDefault();
        if (state.current.phase === "countdown" || state.current.phase === "fight") yieldNow();
        else onClose();
        return;
      }
      if (e.code === "KeyJ" || e.code === "Space") {
        // Space on a focused button is that button's own press.
        if (e.code === "Space" && (e.target as HTMLElement | null)?.tagName === "BUTTON") return;
        e.preventDefault();
        if (!e.repeat) strike.current = true;
      } else if (e.code === "KeyK") {
        e.preventDefault();
        block.current = true;
      }
    };
    const up = (e: KeyboardEvent) => {
      if (e.code === "KeyK") block.current = false;
    };
    const release = () => {
      block.current = false;
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", release);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", release);
    };
  }, [onClose, yieldNow]);

  // At the end the first button takes focus, so Enter rematches and Tab reaches Walk away.
  useEffect(() => {
    if (over) endButton.current?.focus();
  }, [over]);
  // While he shouts, Back down has focus: Enter backs down, as Esc does.
  const counting = fight.phase === "countdown";
  useEffect(() => {
    if (counting) backDownButton.current?.focus();
  }, [counting]);

  const blockDown = (e: ReactPointerEvent) => {
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
    block.current = true;
  };
  const blockUp = () => {
    block.current = false;
  };

  const winding = isWindingUp(fight);
  const open = isOpen(fight) && !winding;
  // One live region for the whole duel: it is the first child of every phase's fragment, so React keeps the same node and a
  // screen reader hears "Fight!" and every call after it (a region mounted already holding its text is often not read).
  const live = <p className="sr-only" role="status" aria-live="assertive">{over ? "" : call}</p>;

  if (fight.phase === "countdown") {
    return (
      <>
      {live}
      <section role="dialog" aria-label={DUEL_WORDS.angryTitle} className="g3d-panel g3d-slide g3d-duel-angry absolute bottom-16 left-1/2 z-20 w-[30rem] max-w-[92%] -translate-x-1/2 p-4 text-sm">
        <header className="flex items-center gap-3">
          <span aria-hidden className="g3d-portrait g3d-portrait-angry">M</span>
          <div>
            <h2 className="g3d-name">{DUEL_WORDS.angryTitle}</h2>
            <p className="g3d-muted">“{rule}”</p>
          </div>
        </header>
        <div className="mt-3 space-y-1 border-t border-[#5a4220] pt-3 text-[0.95rem] leading-relaxed">
          {DUEL_WORDS.angry.map((l) => (
            <p key={l}>{l}</p>
          ))}
          <p className="g3d-muted pt-1">{DUEL_WORDS.howTo}</p>
        </div>
        <div className="mt-3 flex items-center justify-between gap-2">
          <span className="g3d-duel-count" aria-live="polite">{DUEL_WORDS.countdown(fight.timer)}</span>
          <button ref={backDownButton} type="button" onClick={yieldNow} className="g3d-btn">
            {DUEL_WORDS.backDown}{touch ? "" : " (Esc)"}
          </button>
        </div>
      </section>
      </>
    );
  }

  if (over) {
    const title = fight.phase === "won" ? DUEL_WORDS.wonTitle : fight.phase === "lost" ? DUEL_WORDS.lostTitle : DUEL_WORDS.yieldedTitle;
    const line = fight.phase === "won" ? DUEL_WORDS.won : fight.phase === "lost" ? DUEL_WORDS.lost : DUEL_WORDS.yielded;
    return (
      <>
      {live}
      <section role="dialog" aria-label={title} className="g3d-panel g3d-slide absolute bottom-16 left-1/2 z-20 w-[26rem] max-w-[92%] -translate-x-1/2 p-4 text-sm">
        <header className="flex items-center gap-3">
          <span aria-hidden className={fight.phase === "won" ? "g3d-seal-badge won" : "g3d-seal-badge"}>{fight.phase === "won" ? "★" : "⚔"}</span>
          <div>
            <h2 className="g3d-name">{title}</h2>
            {fight.phase !== "yielded" && <p className="g3d-muted">{DUEL_WORDS.score(fight.hitsLanded, fight.parries)}</p>}
          </div>
        </header>
        <p className="mt-3 border-t border-[#5a4220] pt-3 text-[0.95rem] leading-relaxed">
          <span className="g3d-muted">Marlie: </span>
          {line}
        </p>
        <div className="mt-3 flex gap-2">
          <button ref={endButton} type="button" onClick={rematch} className="g3d-btn">{DUEL_WORDS.rematch}</button>
          <button type="button" onClick={onClose} className="g3d-btn">{DUEL_WORDS.walkAway}{touch ? "" : " (Esc)"}</button>
        </div>
      </section>
      </>
    );
  }

  return (
    <>
    {live}
    <div className="pointer-events-none absolute inset-0 z-20" data-testid="duel-hud">
      <div className="g3d-panel g3d-duel-score">
        <span className="g3d-duel-side">
          <span className="g3d-duel-who">{DUEL_WORDS.you}</span>
          <Hearts who={DUEL_WORDS.you} left={fight.playerHearts} of={PLAYER_HEARTS} />
        </span>
        <span aria-hidden className="g3d-duel-vs">⚔</span>
        <span className="g3d-duel-side him">
          <span className="g3d-duel-who">{DUEL_WORDS.him}</span>
          <Hearts who={DUEL_WORDS.him} left={fight.marlieHearts} of={MARLIE_HEARTS} />
        </span>
      </div>

      {(winding || open) && (
        <div className={winding ? "g3d-duel-cue warn" : "g3d-duel-cue open"} aria-hidden>
          <span>{winding ? DUEL_WORDS.windupCall : DUEL_WORDS.openCall}</span>
          {winding && (
            <span className="g3d-duel-fuse">
              <i style={{ width: `${Math.round(windupProgress(fight) * 100)}%` }} />
              {/* The parry mark: block once the fuse passes it. */}
              <b className="g3d-duel-notch" style={{ left: `${Math.round(parryMark(fight) * 100)}%` }} />
            </span>
          )}
        </div>
      )}
      {growl && <p className="g3d-duel-growl" aria-hidden key={fight.hitsLanded}>Marlie: “{growl}”</p>}

      <div className="g3d-duel-controls pointer-events-auto absolute bottom-4 left-1/2 -translate-x-1/2">
        <p className={winding ? "g3d-duel-call warn" : "g3d-duel-call"} aria-hidden>{call || " "}</p>
        <div className="flex gap-3">
          <button
            type="button"
            className={touch ? "g3d-duel-btn big" : "g3d-duel-btn"}
            onPointerDown={() => (strike.current = true)}
            onClick={(e) => {
              // A keyboard press of the focused button (no pointer) strikes too.
              if (e.detail === 0) strike.current = true;
            }}
          >
            {!touch && <kbd className="g3d-keycap">{DUEL_WORDS.strikeKey}</kbd>}
            {DUEL_WORDS.strike}
          </button>
          <button
            type="button"
            className={touch ? "g3d-duel-btn big" : "g3d-duel-btn"}
            aria-pressed={fight.blockHeld !== null}
            onPointerDown={blockDown}
            onKeyDown={(e) => {
              // Enter or Space held on the focused button holds the block, as K does.
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                block.current = true;
              }
            }}
            onKeyUp={(e) => {
              if (e.key === "Enter" || e.key === " ") block.current = false;
            }}
            onBlur={blockUp}
            onPointerUp={blockUp}
            onPointerCancel={blockUp}
            onLostPointerCapture={blockUp}
          >
            {!touch && <kbd className="g3d-keycap">{DUEL_WORDS.blockKey}</kbd>}
            {DUEL_WORDS.block}
          </button>
          <button type="button" className="g3d-duel-btn quiet self-center" onClick={yieldNow}>
            {DUEL_WORDS.backDown}{touch ? "" : " (Esc)"}
          </button>
        </div>
      </div>
    </div>
    </>
  );
}
