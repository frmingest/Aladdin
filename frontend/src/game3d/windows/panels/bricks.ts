/** A tower's wall in the Storm Drill: 5 bricks wide, 4 high. */
export const COLS = 5;
export const ROWS = 4;
/** How many of the 20 bricks a loss takes: the nearest brick, and at least one when anything is lost, never all when something stands. */
export function lostBricks(pct: number): number {
  if (pct <= 0) return 0;
  if (pct >= 100) return COLS * ROWS;
  return Math.min(COLS * ROWS - 1, Math.max(1, Math.round((pct / 100) * COLS * ROWS)));
}
