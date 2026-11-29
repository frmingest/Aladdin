/**
 * The newcomer gate, version 1 (2026-11-29; #477 build step 5 is #497). Pure: no three.js, no React, no network.
 * Spec: `docs/game/game3d-starter-level-spec-2026-11-22.md` section 7, with Faiz's answers 6 and 10 (section 14).
 *
 * - **Who is new** is decided once per browser, the first time this code runs. A browser that already holds any older 3D key
 *   (visits, First Steps, the round, the panels) is a veteran: nothing is hidden. A browser with none of them is new. The
 *   answer is kept in the starter's own key (`status`), so a newcomer's second visit is still a newcomer until the practice
 *   is finished or skipped. A starter key from builds 1 to 4 has no `status`; it is decided by the same rule (such a browser
 *   always holds the visits key too, so it is a veteran). Storage the browser refuses: new, every visit; Skip stays one tap.
 * - **The order matters:** the page counts every visit in the visits key, so the gate must read the older keys before that
 *   write. `gateAtLoad` is called first thing on the page, before anything else reads or writes storage.
 * - **What a newcomer meets:** a bare `/game3d` opens in the practice yard. Any explicit `?at=` opens its place, newcomer or
 *   not, so links, bookmarks and tests never drop into the yard. Three expert doors (Town Hall, Weather Tower, Royal Mint)
 *   stay drawn but say "After practice", and their pages leave "Where to?". The Standing and round cards are not shown; the
 *   Standing torches stay drawn (Faiz, answer 10). Finishing or skipping shows everything.
 * - **First Steps is absorbed** by the starter. A browser that made a start on First Steps keeps it exactly as it is (no tick
 *   lost). Every other browser gets the two real steps (a stall, a why) after the practice, and First Steps is never written.
 *
 * Nothing is deleted: no place, link or save. Turning the gate off is `expertHidden` returning false.
 */
import { GUIDE_STORAGE_KEY } from "./guideQuests";
import type { GuideSaved } from "./guideQuests";
import { VISITS_STORAGE_KEY } from "./hintLine";
import { PANELS_STORAGE_KEY } from "./hudPanels";
import type { PlaceId } from "./parity3d";
import { ROUND_STORAGE_KEY } from "./round";
import type { StarterSaved } from "./starterPlanV4";
import type { BuildingId } from "./townPlan";

/** The keys the 3D game wrote before the gate existed. Any one of them means this browser has been here before. */
export const OLDER_KEYS = [VISITS_STORAGE_KEY, GUIDE_STORAGE_KEY, ROUND_STORAGE_KEY, PANELS_STORAGE_KEY] as const;

export type GateStatus = "new" | "veteran";

/** The browser's answer: the stored one, else read from the older keys. Storage that cannot be read counts as new. */
export function statusFrom(saved: StarterSaved, store: Pick<Storage, "getItem"> | null): GateStatus {
  if (saved.status) return saved.status;
  if (!store) return "new";
  try {
    return OLDER_KEYS.some((k) => store.getItem(k) !== null) ? "veteran" : "new";
  } catch {
    return "new";
  }
}

/** First thing on the page: the starter with its status settled, and whether it must be written (only when it was missing). */
export function gateAtLoad(saved: StarterSaved, store: Pick<Storage, "getItem"> | null): { saved: StarterSaved; write: boolean } {
  if (saved.status) return { saved, write: false };
  return { saved: { ...saved, status: statusFrom(saved, store) }, write: true };
}

/** The expert places are hidden for a new browser until the practice is finished or skipped. */
export function expertHidden(s: StarterSaved): boolean {
  return s.status === "new" && !s.finished && !s.skipped;
}

/** A bare `/game3d` opens in the yard while the expert places are hidden. Any explicit `?at=` wins, `courtyard` included. */
export function opensInYard(s: StarterSaved, search: string): boolean {
  return expertHidden(s) && !new URLSearchParams(search).has("at");
}

/** "Skip practice": one tap, no confirm. Everything shows; the Book is untouched and no page unlocks for it. */
export function skipPractice(s: StarterSaved): StarterSaved {
  return s.skipped ? s : { ...s, skipped: true };
}

/** The doors that say "After practice" for a newcomer. The buildings stay drawn: no layout or draw-call change. */
export const HIDDEN_BUILDINGS: readonly BuildingId[] = ["townhall", "weather", "mint"];
/** The "Where to?" places a newcomer does not see: the Town Hall boards' pages and the Mint. */
export const HIDDEN_PLACES: readonly PlaceId[] = ["townhall", "mint"];

export function buildingHidden(s: StarterSaved, id: BuildingId): boolean {
  return expertHidden(s) && HIDDEN_BUILDINGS.includes(id);
}

export function hiddenPlaces(s: StarterSaved): readonly PlaceId[] {
  return expertHidden(s) ? HIDDEN_PLACES : [];
}

/**
 * Does this browser keep First Steps? Only if it made a start on it. The page writes First Steps' key on every load, so
 * having the key is not a start; a met advisor, a taken step, a visit, a read sky or a replay is.
 */
export function keepsFirstSteps(g: GuideSaved): boolean {
  return g.met.length > 0 || g.taken.length > 0 || g.salVisited || g.weatherVisited || g.skyRead === true || g.baseline !== null;
}

/** The two real steps after the practice: done once the fact is known and there is at least one. Unknown stays open. */
export interface RealSteps {
  stall: boolean;
  why: boolean;
}

export function realSteps(facts: { stalls: number | null; whys: number | null }): RealSteps {
  return { stall: facts.stalls !== null && facts.stalls > 0, why: facts.whys !== null && facts.whys > 0 };
}

/** The real steps show once the practice is behind the player (or for a veteran), and only where First Steps is absorbed. */
export function realStepsShown(s: StarterSaved, absorbed: boolean): boolean {
  return absorbed && !expertHidden(s);
}
