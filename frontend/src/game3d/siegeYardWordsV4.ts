/**
 * The siege yard in the world: the words (version 4, 2026-12-28, issue #581). Version 3 stays as it was shown; the count
 * line is still its own (`yardFogTag`). This file adds one small line under it that says why the towers are in fog, because
 * a new, empty database fogs every tower and "?" alone did not say so. The full reason per tower stays in the drill panel.
 */
import type { YardFog } from "./siegeYard";

export const YARD_WORLD_WORDS_VERSION = "v4";

export const YARD_FOG_WHY = "No price history yet";

/** The why line, only when every fogged tower's own reason is a missing price history; otherwise null (never a guess). */
export function yardFogWhy(fog: readonly YardFog[]): string | null {
  return fog.length > 0 && fog.every((f) => /no price history stored/i.test(f.reason)) ? YARD_FOG_WHY : null;
}
