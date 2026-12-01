/**
 * Where the Siege Field stands on the meadow (moved out of `siegeFieldLogic.ts` for #551, unchanged, so the Storm Drill post
 * in `stormDrill.ts` can stand on the field without the two files importing each other). Pure maths, no imports.
 */

/**
 * The field is part of the main map (issue #466): a compact camp on the open lawn south-west of the fortress, between the lane round the
 * wall and the edge of the meadow, in sight of the Town. It is not a place of its own any more: no gate, no fade, no way back.
 *
 * Local coordinates are the field's own (x across the wall line, z down the field, the wall line at the north end, so camera yaw 0 looks up
 * the field). `SIEGE_PLOT` puts that frame on the meadow: its origin, and a turn so the wall line stands on the far (outer) side and the open
 * south end faces the fortress. The turn is the courtyard's own rule for "outward": local north (0, -1) maps to the radial direction at the
 * plot's angle round the wall (-46 degrees, so the plot sits south-west of the gate road). The plot is 50 wide and 34 deep, fitted to the ground between the lane round the wall (r 58.6) and the walkable edge of the meadow (r 104).
 */
export const SIEGE_PLOT = { x: -56.7, z: 54.7, yaw: Math.PI + (-46 * Math.PI) / 180 } as const;
export interface Pt {
  x: number;
  z: number;
}

/** A point in the field's own frame, as a point on the meadow (the courtyard's world frame). */
export function fieldToWorld(p: Pt): Pt {
  const c = Math.cos(SIEGE_PLOT.yaw);
  const s = Math.sin(SIEGE_PLOT.yaw);
  return { x: SIEGE_PLOT.x + p.x * c + p.z * s, z: SIEGE_PLOT.z - p.x * s + p.z * c };
}

