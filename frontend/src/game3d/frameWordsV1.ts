/** Words for the frame round a page that opens inside the 3D world (2026-12-29, #589). */
export const FRAME_WORDS = { sample: "Sample numbers. All made up.", loading: "Opening the shutter…" } as const;

/** The analyst's rating in world words: nothing in the 3D world says what to do with money. Plain view keeps the exact word. */
export const VERDICT_WORLD: Record<string, string> = {
  "Strong Buy": "Analyst loved it", Buy: "Analyst liked it", Hold: "Analyst lukewarm", Sell: "Analyst against it", Avoid: "Analyst dead against it",
};
export const VERDICT_WORLD_ENDS = ["Dead against it", "Loved it"] as const;
export const VERDICT_WORLD_NONE = "Analyst's word in fog";
