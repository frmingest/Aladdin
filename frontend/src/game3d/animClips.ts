/**
 * Which animation clip plays for what the character is doing. Pure, so it can be tested.
 * Clip names are from the KayKit Adventurers pack; a missing name falls back to Idle, then to the
 * first clip in the file, then to nothing.
 */

export interface Motion {
  moving: boolean;
  running: boolean;
}

export const CLIP = { idle: "Idle", walk: "Walking_A", run: "Running_A", cheer: "Cheer", cast: "Spellcasting",
  // In every character file since S20 (2026-11-02): a seated scribe, a keeper using an item.
  // Held at the Market Street stands (merchants): Sal works the counter, the Hype barker cheers.
  sit: "Sit_Chair_Idle",
  interact: "Interact",
  useItem: "Use_Item",
  // Trial by combat (#566). Not in the character files: bound by bone name from clips-work.glb (chop, sit on the floor)
  // and clips-duel.glb (slice, hit), both animation-only files on the same 41-bone rig.
  chop: "1H_Melee_Attack_Chop",
  slice: "1H_Melee_Attack_Slice_Horizontal",
  hit: "Hit_A",
  sitFloor: "Sit_Floor_Idle",
} as const;

/** The clip we want for this motion. With reduced motion the character holds Idle. */
export function wantedClip(motion: Motion, reducedMotion: boolean): string {
  if (reducedMotion || !motion.moving) return CLIP.idle;
  return motion.running ? CLIP.run : CLIP.walk;
}

/**
 * Poses that stay on screen with reduced motion: a seated person must not stand up because the player asked for
 * less movement. Sitting is a slow breathing loop, not a gesture.
 */
export const STILL_POSES: readonly string[] = [CLIP.sit, CLIP.sitFloor];

/** The wanted clip if the file has it, else Idle, else the first clip, else null. */
export function resolveClip(wanted: string, available: readonly string[]): string | null {
  if (available.includes(wanted)) return wanted;
  if (available.includes(CLIP.idle)) return CLIP.idle;
  return available[0] ?? null;
}

/** Seconds to cross-fade between two clips. */
export const FADE_SECONDS = 0.2;

/** Seconds the quest-done cheer lasts. */
export const CHEER_SECONDS = 3;

/**
 * The clip for this moment. Reduced motion always holds Idle (no cheer, no casting), except a still pose (sitting).
 * Otherwise a cheer wins, then a held pose (the Oracle casting while he talks), then walk/run/idle.
 */
export function chooseClip(motion: Motion, reducedMotion: boolean, pose: string | null, cheering: boolean): string {
  if (reducedMotion) return pose && STILL_POSES.includes(pose) ? pose : CLIP.idle;
  if (cheering) return CLIP.cheer;
  if (pose) return pose;
  return wantedClip(motion, false);
}
