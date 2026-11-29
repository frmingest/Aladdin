import type { FortressSiegeLevel } from "../lib/types";
import type { CueKind } from "../lib/fortressSound";
import { AREAS, type AreaId } from "./areas";

/**
 * Opt-in sound for the 3D town (polish pass 5). Pure rules, no audio here: the noise itself is the Fortress's
 * synthesized ambience (lib/fortressSound.ts), so there are no files and no network. It is OFF until the player
 * presses the Sound button (or M), it is never remembered across loads, and it carries no fact a sighted player
 * lacks: it follows the same stored siege level the sky and clouds already show, and it never plays on a trade.
 */

/** M flips the sound. Not a movement key, E (talk), P (stats) or a panel key (Q, T). */
export const SOUND_KEY = "KeyM";

/**
 * Which weather bed to play. Out in the open it follows the siege level (soft wind when calm, a fuller roar as
 * the weather turns, a low rumble in a siege). Indoors the walls shut the weather out, so every room gets the
 * quietest bed. An unknown level is the quiet bed too: unknown never sounds like a storm.
 */
export function ambienceLevel(areaId: AreaId, siege: FortressSiegeLevel | null | undefined): FortressSiegeLevel | null {
  if (AREAS[areaId].kind === "indoor") return null;
  return siege ?? null;
}

/** The button's words and its screen-reader state. Short and plain, like the other game buttons. */
export function soundLabel(on: boolean): { label: string; icon: string; title: string } {
  return on
    ? { label: "Sound on", icon: "🔊", title: "Soft wind and weather. Press to turn it off (M)" }
    : { label: "Sound off", icon: "🔇", title: "Soft wind and weather, off until you ask (M)" };
}

/**
 * One-shot cues in the practice yard (#498, the starter spec's cut line). Made by code (`lib/fortressSound.ts`), no sound
 * files. They play only while the player has turned sound on, like the weather bed. Each one marks something the screen
 * already shows, so a player with sound off misses nothing. The walls thud when they change either way (granite on the
 * walls check, brick when the second storm hits), so sound does not mark only good news. A wrong pick never makes a sound
 * (no sound of failure), and
 * nothing here is tied to a real trade: the yard is made up.
 */

/** What just happened in the yard that may want a cue. */
export type YardEvent =
  | { kind: "rise" }
  /** Beat 6b: the second storm turns the walls from granite to brick (the new debt). A neutral thud, the same as any wall change. */
  | { kind: "brick" }
  | { kind: "check"; beat: "walls" | "moat" | "price" | "storm"; right: boolean; page: "new" | "held" | "locked" }
  | { kind: "why"; page: "new" | "held" };

/** A cue and how long after the event it starts (the page turn waits for the world's cue to finish). */
export type CueStep = { cue: CueKind; atMs: number };

/** The page turn comes after the world's cue, so two sounds never start together. */
export const PAGE_CUE_DELAY_MS = 450;

/** The world's cue for a right check: stone for the walls, water for the moat, coins on the scale for the price. */
const CHECK_CUE: Record<"walls" | "moat" | "price" | "storm", CueKind | null> = {
  walls: "thud",
  moat: "water",
  price: "clink",
  // No cue for the storm's right answer, though its clouds clear: a cheer there would make a price drop (or, in beat 6b, new
  // debt) sound like a win. Only its page can sound, when the Storms page is new.
  storm: null,
};

/** The cues for one yard event, in order. Empty for a wrong pick, and a page already held never turns again. */
export function yardCues(e: YardEvent): CueStep[] {
  if (e.kind === "rise" || e.kind === "brick") return [{ cue: "thud", atMs: 0 }];
  if (e.kind === "why") return e.page === "new" ? [{ cue: "page", atMs: 0 }] : [];
  if (!e.right) return [];
  const world = CHECK_CUE[e.beat];
  const out: CueStep[] = world ? [{ cue: world, atMs: 0 }] : [];
  if (e.page === "new") out.push({ cue: "page", atMs: world ? PAGE_CUE_DELAY_MS : 0 });
  return out;
}
