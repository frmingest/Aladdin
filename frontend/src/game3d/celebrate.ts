/**
 * The quest-done celebration (S8): the one place a model shows a fact, so the rule is narrow.
 * It cheers only when quest 1 reads exactly "done" from the person's own journal, never on the
 * sample journal, and only once ever in this browser (#546): a reward is earned once and never
 * repeats (#476). Pure, so every status is tested; the storage helpers are guarded like the
 * panels' (`hudPanels.ts`), because storage can be missing or throw (private windows).
 *
 * "Once ever" is spent only where the cheer can be seen: in the courtyard (the confetti and the
 * cheering advisors stand there), not while looking back at an old day, and not with reduced
 * motion, which draws no confetti and holds every figure still. A browser whose storage refuses
 * the write falls back to once per page load, as before.
 *
 * A browser that had quest 1 done before this change cheers one last time on its next courtyard
 * visit: nothing stored says it already saw the cheer.
 */
import type { QuestStatus } from "./quest";

export const CHEERED_STORAGE_KEY = "aladdin.game3d.cheered.v1";

type Store = Pick<Storage, "getItem" | "setItem">;

function browserStore(): Store | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    return null;
  }
}

export function celebrationDue(status: QuestStatus, demo: boolean, alreadyDone: boolean): boolean {
  return status === "done" && !demo && !alreadyDone;
}

/** Whether the cheer would be seen right now. Only then is the one cheer spent. */
export function cheerVisible(areaId: string, inPast: boolean, reducedMotion: boolean): boolean {
  return areaId === "courtyard" && !inPast && !reducedMotion;
}

/** Has this browser seen the cheer before? A read that fails counts as no. */
export function loadCheered(store: Store | null = browserStore()): boolean {
  try {
    return store?.getItem(CHEERED_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

export function saveCheered(store: Store | null = browserStore()): void {
  try {
    store?.setItem(CHEERED_STORAGE_KEY, "1");
  } catch {
    /* nothing to do: the cheer then comes once per page load, as before */
  }
}
