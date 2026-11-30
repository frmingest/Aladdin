/**
 * The yard's one focus rule (#548): when a card closes or acts, focus leaves the card for the world, so the arrow keys,
 * WASD and E work at once without a click. Every yard card calls this; none moves focus its own way.
 *
 * The 3D canvas has no tab stop, so today focus lands on the page body, where the world's keys listen (checked in a
 * browser on 2026-11-29, the same before and after the move). Giving the canvas a tab stop would change what a keyboard
 * or screen-reader player meets, so it is not done here.
 */
export function focusWorld(): void {
  document.querySelector<HTMLCanvasElement>("canvas")?.focus();
}
