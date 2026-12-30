/**
 * Name plate on arrival and the page title (version 3, 2026-12-30, #610): version 2's words for every place, except that a
 * holding is now its library room. A change to shown wording is a new version file (areaWordsV4.ts).
 */
import type { AreaRef } from "./areas";
import { AREA_STUCK, areaLine as areaLineV2, areaName as areaNameV2 } from "./areaWordsV2";
import { LAND_WORDS } from "./holdingLandWordsV2";

export const AREA_WORDS_VERSION = "v3";

export { AREA_STUCK };

/** The plate for a place. A holding names itself, so nothing is invented. */
export function areaLine(ref: AreaRef, holdingName?: string | null): string {
  if (ref.id === "holding") return holdingName ? LAND_WORDS.plate(holdingName) : LAND_WORDS.plateNoName;
  return areaLineV2(ref, holdingName);
}

/** The place's plain name, for the page title. */
export function areaName(ref: AreaRef, holdingName?: string | null): string {
  if (ref.id === "holding") return holdingName ? LAND_WORDS.title(holdingName) : LAND_WORDS.titleNoName;
  return areaNameV2(ref, holdingName);
}
