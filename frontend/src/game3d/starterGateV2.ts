/**
 * The newcomer gate, version 2 (2026-12-01; #551, "Close the loop" step 4: keys from the Book). Pure: no three.js, no
 * React, no network. Plan: `docs/game/game3d-next-phase-contest-2026-11-28.md` (sprint 4, decision 3); notes in
 * `docs/game/game3d-keys-from-the-book-2026-12-01.md`.
 *
 * Why a new version: `starterGateV1.ts` is on main and has been shown. In V1 finishing the practice opened every place at
 * once. Here places open because you understood something: a Book page is the key to a door. V1 is left as it was
 * (CLAUDE.md rule 3); who is new, the yard on a bare `/game3d`, Skip, First Steps and the real steps are V1's, re-exported.
 *
 * For a newcomer (a browser the gate called "new" that has not skipped):
 * - **Storms** opens the Storm Drill post, **Write it down** opens the Hall of Records, **Room to be wrong** opens the
 *   Market Quarter. Until then the door says which page opens it (or "After practice" while the practice is on).
 * - **The Town Hall, the Weather Tower and the Royal Mint stay "Later"** until the Book holds V1's five pages (the banner's
 *   test). A page missed in run 1 is earned by "Play again", so every door can be opened by playing.
 * - **Skip opens everything**, as in V1: under a locked door the player can always open all doors in one tap.
 *
 * A veteran (any older 3D key in the browser) sees no change: nothing is locked. Nothing is deleted: no place, link or save.
 * A locked door stays drawn; only its E and its "Where to?" rows wait.
 */
import { expertHidden } from "./starterGateV1";
import type { PlaceId } from "./parity3d";
import { PAGES as ALL_PAGES, bookFull } from "./starterPlanV5";
import type { PageId, StarterSaved } from "./starterPlanV5";
import type { BuildingId } from "./townPlan";

export {
  OLDER_KEYS,
  expertHidden,
  gateAtLoad,
  keepsFirstSteps,
  opensInYard,
  realSteps,
  realStepsShown,
  skipPractice,
  statusFrom,
} from "./starterGateV1";
export type { GateStatus, RealSteps } from "./starterGateV1";

/** The places a Book page opens. */
export type KeyedPlace = "drill" | "records" | "quarter";
export const KEYED_PLACES: readonly KeyedPlace[] = ["drill", "records", "quarter"];

/** Which page is the key to which place. */
export const KEY_PAGE: Readonly<Record<KeyedPlace, PageId>> = { drill: "storms", records: "why", quarter: "room" };

/** The buildings that stay "Later" until the Book is full, and their "Where to?" places. */
export const LATER_BUILDINGS: readonly BuildingId[] = ["townhall", "weather", "mint"];
export const LATER_PLACES: readonly PlaceId[] = ["townhall", "mint"];
/** The first five pages, which "Later" waits for (the banner's own test, `bookFull`). */
const BANNER_PAGES = ALL_PAGES.filter((p) => p !== "check");

/** A newcomer still learning: the gate called this browser new, and the player has not skipped. Finishing alone is not enough. */
export function learning(s: StarterSaved): boolean {
  return s.status === "new" && !s.skipped;
}

/** Why a door is shut, or null when it is open. */
export type Lock = { kind: "practice" } | { kind: "page"; page: PageId } | { kind: "later"; missing: readonly PageId[] };

/** The lock on a place a Book page opens: "After practice" while the practice is on, then the page it waits for. */
export function keyedLock(s: StarterSaved, place: KeyedPlace): Lock | null {
  if (!learning(s) || s.pages.includes(KEY_PAGE[place])) return null;
  return expertHidden(s) ? { kind: "practice" } : { kind: "page", page: KEY_PAGE[place] };
}

/** The lock on the Town Hall, the Weather Tower and the Royal Mint: "After practice", then "Later" until the Book is full. */
export function laterLock(s: StarterSaved): Lock | null {
  if (!learning(s) || bookFull(s)) return null;
  // The door names what is missing: "the Book is full" would be untrue, the Book has a sixth page (game-designer review).
  return expertHidden(s) ? { kind: "practice" } : { kind: "later", missing: BANNER_PAGES.filter((p) => !s.pages.includes(p)) };
}

/** The lock on a building's door in the Town, or null when it opens. Buildings that are not gated are always open. */
export function buildingLock(s: StarterSaved, id: BuildingId): Lock | null {
  if (id === "records") return keyedLock(s, "records");
  return LATER_BUILDINGS.includes(id) ? laterLock(s) : null;
}

/** V1's name, kept for the call sites: is this building's door shut? */
export function buildingHidden(s: StarterSaved, id: BuildingId): boolean {
  return buildingLock(s, id) !== null;
}

/** The "Where to?" places a newcomer does not see yet: the Town Hall pages and the Mint, until the Book is full. */
export function hiddenPlaces(s: StarterSaved): readonly PlaceId[] {
  return laterLock(s) ? LATER_PLACES : [];
}

/** The keyed places that are shut: their "Where to?" rows (and the Hall of Records page) wait with their door. */
export function shutPlaces(s: StarterSaved): readonly KeyedPlace[] {
  return KEYED_PLACES.filter((p) => keyedLock(s, p) !== null);
}
