/**
 * Words for the quest-1 cheer (#546), version 1 (2026-11-29). With reduced motion there is no confetti and every figure holds
 * still, so this one line is the cheer: shown once ever, then never again. It says the fact the quest checks (every holding has
 * a written reason), not a cheer word. Game voice: short and plain, no count, no "!".
 */
export const CHEER_WORDS = {
  still: "Every tower has its reason.",
} as const;

/** How long the still line stays up: long enough to read one short line. */
export const CHEER_STILL_MS = 4000;
