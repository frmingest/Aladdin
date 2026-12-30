/**
 * A holding's own Plain view, version 2 (2026-12-30, #610): version 1's rows, plus what the name plate says (share and
 * value) and the four survey checks, which stood outdoors as lamps before a holding became one library room. Neutral and
 * exact. Once shown, a change is a new `landPlainWordsV3.ts` (CLAUDE.md rule 3).
 */
import { LAND_PLAIN_WORDS as V1 } from "./landPlainWordsV1";

export const LAND_PLAIN_VERSION = "v2";

export const LAND_PLAIN_WORDS = {
  ...V1,
  intro: "The main facts about this holding, as plain lines.",
  rows: { ...V1.rows, share: "Share and value", survey: "What has been checked" },
  survey: { clear: "Yes", fog: "Not yet", not_judged: "Not judged" },
  surveyUnread: "Not read yet",
} as const;
