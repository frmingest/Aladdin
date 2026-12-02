/**
 * The Town Hall board words (version 1, 2026-12-02, issue #573). The playful titles stay in `townHallRoomLogic.ts`; this
 * file adds the plain name of the page each board opens, so a new player knows what a board is from the door, and the
 * words a board shows while its number is not known. A change to any wording shown for real is a NEW version file,
 * never an edit of this one. No buy, sell, good or bad words.
 */
import type { BoardId } from "./townHallRoomLogic";

export const TOWN_HALL_WORDS_VERSION = "v1";

export const TOWN_HALL_WORDS = {
  /** The plain page names under each board's title. */
  kind: {
    dashboard: "Dashboard",
    purse: "Portfolio · Performance",
    storm: "Risk · Margin of safety",
    weather: "Macro",
    reasons: "Thesis · Metals",
    roll: "Holdings · Watchlist",
  } satisfies Record<BoardId, string>,
  /** On the board while its number is being read, the read failed, or the page itself has none ("—"): no placeholder digits. */
  notReadYet: "No number yet",
  /** After the last pin when there are more than the board has room for. */
  morePins: (n: number) => `+${n}`,
} as const;
