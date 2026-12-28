import { useEffect, useRef, useState } from "react";
import type { MutableRefObject } from "react";
import { useFrame } from "@react-three/fiber";
import { prefersReducedMotion } from "./motionPref";
import { fallenBy, isLargestFall, planAssault, planRetreat } from "./siegeAssaultLogic";
import type { Assault } from "./siegeAssaultLogic";
import { ATTACKERS, sectionsFor, worldToField } from "./siegeFieldLogic";
import type { Section } from "./siegeFieldLogic";
import type { Pt } from "./siegePlot";
import type { YardView } from "./siegeYard";

export interface Stage {
  /** `home`: in their ranks. `charge`: at the towers, until the fall is wound back. `retreat`: walking home. */
  phase: "home" | "charge" | "retreat";
  now: readonly Section[];
  /** The line as it stood at the last fall, for towers not struck yet. */
  before: readonly Section[];
  assault: Assault | null;
}

const NONE: readonly string[] = [];
/** The hero must be this clear of every rank place before the skeletons there are solid again. */
const CLEAR = 1.3;

/**
 * Plays the assault (issue #581): starts it when an answer for the largest fall arrives, sends the skeletons home when the
 * fall is wound back, and says which towers have given way. It follows the backend's answer, not the winch, so the towers
 * never fall for a number that has not been read. Reduced motion: everything is in its end state at once.
 */
export function useAssault(view: YardView | null, pos: MutableRefObject<Pt>, active: MutableRefObject<boolean>) {
  const [stage, setStage] = useState<Stage>({ phase: "home", now: [], before: [], assault: null });
  const [fallen, setFallen] = useState<readonly string[]>(NONE);
  const time = useRef(0);
  const places = useRef<Pt[]>(ATTACKERS.map((a) => ({ x: a.x, z: a.z })));
  const current = useRef(stage);
  const count = useRef(0);

  useEffect(() => {
    const go = (next: Stage, down: readonly string[]) => {
      current.current = next;
      count.current = down.length;
      setStage(next);
      setFallen(down);
    };
    const was = current.current;
    const now = view ? sectionsFor(view.rows) : [];
    const largest = view !== null && isLargestFall(view.drop, view.dropMax);
    const still = prefersReducedMotion();
    if (largest && was.phase === "charge") {
      // Already there and the yardstick changed: the new answer stands at once, and nobody runs again.
      go({ ...was, now, before: now, assault: was.assault && { ...was.assault, fallsAt: {} } }, NONE);
      return;
    }
    const plan = largest ? planAssault(ATTACKERS, now, places.current) : null;
    if (plan) {
      time.current = still ? plan.ends : 0;
      go({ phase: "charge", now, before: was.now, assault: plan }, still ? Object.keys(plan.fallsAt) : NONE);
    } else if (was.phase === "charge") {
      const back = planRetreat(ATTACKERS, places.current);
      time.current = still ? back.ends : 0;
      go({ phase: "retreat", now, before: now, assault: back }, NONE);
    } else {
      go({ ...was, now, before: now }, NONE);
    }
  }, [view]);

  useFrame((_, delta) => {
    const s = current.current;
    if (!active.current || s.phase === "home" || !s.assault) return;
    // A long frame (a tab coming back) must not skip the whole charge.
    time.current += Math.min(delta, 0.25);
    if (s.phase === "charge") {
      const down = fallenBy(s.assault.fallsAt, time.current);
      if (down.length !== count.current) {
        count.current = down.length;
        setFallen(down);
      }
      return;
    }
    if (time.current < s.assault.ends) return;
    const hero = worldToField(pos.current);
    if (ATTACKERS.some((a) => Math.hypot(a.x - hero.x, a.z - hero.z) < CLEAR)) return;
    const home: Stage = { ...s, phase: "home", assault: null };
    current.current = home;
    setStage(home);
  });

  return { stage, fallen, time, places };
}
