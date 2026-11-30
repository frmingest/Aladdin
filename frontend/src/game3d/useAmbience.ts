import { useCallback, useEffect, useRef, useState } from "react";
import { soundSupported, startAmbience, type Ambience } from "../lib/fortressSound";
import type { FortressSiegeLevel } from "../lib/types";
import type { CueStep } from "./soundPlan";

/**
 * The 3D town's sound switch. Off on every load (browsers only allow audio after a press, and a surprise noise
 * on a page that shows real money is not wanted), follows the weather bed while on, and goes quiet when the page
 * is left. `supported` is false where there is no Web Audio, so the caller hides the button.
 */
export function useAmbience(level: FortressSiegeLevel | null) {
  const [on, setOn] = useState(false);
  const ambience = useRef<Ambience | null>(null);
  const supported = soundSupported();

  const cueTimers = useRef<number[]>([]);
  const dropCues = useCallback(() => {
    for (const t of cueTimers.current) window.clearTimeout(t);
    cueTimers.current = [];
  }, []);
  const stop = useCallback(() => {
    dropCues();
    ambience.current?.stop();
    ambience.current = null;
    setOn(false);
  }, [dropCues]);

  const toggle = useCallback(() => {
    if (ambience.current) {
      stop();
      return;
    }
    const a = startAmbience(level);
    if (a) {
      ambience.current = a;
      setOn(true);
    }
  }, [level, stop]);

  useEffect(() => {
    ambience.current?.setWeather(level);
  }, [level]);

  useEffect(
    () => () => {
      ambience.current?.stop();
      ambience.current = null;
    },
    [],
  );

  // One-shot cues (#498): a no-op unless the player turned sound on. Cues already waiting are dropped if it is turned off.
  const cue = useCallback((steps: CueStep[]) => {
    for (const { cue: kind, atMs } of steps) {
      if (atMs <= 0) ambience.current?.cue(kind);
      else {
        const id = window.setTimeout(() => {
          cueTimers.current = cueTimers.current.filter((t) => t !== id);
          ambience.current?.cue(kind);
        }, atMs);
        cueTimers.current.push(id);
      }
    }
  }, []);
  useEffect(() => dropCues, [dropCues]);

  return { supported, on, toggle, cue };
}
