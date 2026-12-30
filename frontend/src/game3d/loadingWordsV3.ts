/**
 * The loading line's words (version 3, 2026-12-30, #610): version 2's line for every place, except that a holding is now its
 * library room. A change to shown wording is a new version file (`loadingWordsV4.ts`).
 */
import type { AreaRef } from "./areas";
import { LAND_WORDS } from "./holdingLandWordsV2";
import { LOADING_SLOW, loadingLine as loadingLineV2 } from "./loadingWordsV2";

export const LOADING_WORDS_VERSION = "v3";

export { LOADING_SLOW };

/** One line per place. A holding names itself, so nothing is invented. */
export function loadingLine(ref: AreaRef, holdingName?: string | null): string {
  if (ref.id === "holding") return holdingName ? LAND_WORDS.loading(holdingName) : LAND_WORDS.loadingNoName;
  return loadingLineV2(ref, holdingName);
}
