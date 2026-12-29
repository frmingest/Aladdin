import type { RavenDirection } from "../lib/types";

/** Words added to four windows of the world (2026-12-29, #601): towers, Storm Drill, ravens, the Hourglass. */
export const STAND_WORDS = {
  cloud: "One cloud: 5% off the market.",
  wall: "Dashed bricks: what the fall takes, to the nearest brick.",
  kept: "Moon: a picture is kept.",
  gap: "Dashed: no picture.",
  news: "News, not advice.",
} as const;

/** The key under the ravens' stones: shape first, then the word the list uses. */
export const MOVE_KEY: readonly { direction: RavenDirection; word: string }[] = [
  { direction: "better", word: "Better" },
  { direction: "worse", word: "Worse" },
  { direction: "steady", word: "Steady" },
  { direction: "unknown", word: "Not comparable" },
];
