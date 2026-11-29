/**
 * Words for the lemon gate (#545), version 1 (2026-11-29). Game voice: short, plain, written for the player's act.
 * The sign says where it goes; the prompt says what E does. No buy or sell wording, no count, no cheer.
 */
export const LEMON_GATE_WORDS = {
  /** On the plank over the arch. The same name as the "Where to?" row, so both read as one place. */
  label: "Practice yard",
  prompt: "Press E to walk into the practice yard",
} as const;

export function lemonGateStrings(): string[] {
  return [LEMON_GATE_WORDS.label, LEMON_GATE_WORDS.prompt];
}
