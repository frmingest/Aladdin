import type { AllocationView } from "../lib/worldPages";
import type { FortressFreshness, FortressLand, FortressMoat, FortressSiegeExposure, FortressSize, FortressThesis, FortressWall } from "../lib/types";

/** Words for the pages that open inside the 3D world (2026-12-29, #589): Roll Call, the Big Board, a holding. */

export const PAGE_WORDS = { plain: "Plain list", picture: "Back to the picture", retry: "Try again" } as const;

export const ROLL_WORDS = {
  scene: "Your towers, biggest first",
  present: (n: number) => (n === 1 ? "1 tower, present!" : `${n} towers, all present!`),
  tripped: (n: number, down: number) => `${n} ${n === 1 ? "tower" : "towers"}. ${down} ${down === 1 ? "tripwire" : "tripwires"} went off.`,
  key: "A taller step is a bigger share. The water is its moat.",
  keyWalls: "Walls, best first: basalt, granite, brick, timber, rotted.",
  keyFlags: "Flag up: your why stands. Snapped pole: a tripwire went off.",
  flag: { breached: "Tripwire went off", review: "Read your why again" } as Partial<Record<FortressThesis, string>>,
  waiting: "Waiting outside the wall",
  waitingWhy: "Known to the town, but not in your purse.",
  loading: "Calling the roll…",
  unread: "Couldn't read the names. Try again.",
  noTowers: "Couldn't read the towers. They stand in fog.",
  empty: "Nobody on the wall yet. See Sal for a first stall.",
  shareUnknown: "Share in fog",
} as const;

export const WALL_WORD: Record<FortressWall, string> = {
  basalt: "Basalt", granite: "Granite", brick: "Brick", timber: "Timber", rotted: "Rotted", unsurveyed: "Walls in fog", not_applicable: "No walls to judge",
};
export const MOAT_WORD: Record<FortressMoat, string> = {
  wide: "Wide moat", narrow: "Narrow moat", none: "No moat", unsurveyed: "Moat in fog", not_applicable: "No moat to judge",
};
export const SIZE_WORD: Record<FortressSize, string> = { great: "Great", medium: "Medium", small: "Small", tiny: "Tiny", unknown: "Size in fog" };

export const BOARD_WORDS = {
  purse: "In your purse",
  holdings: (n: number, accounts: number) => `${n} ${n === 1 ? "company or fund" : "companies and funds"} · ${accounts} ${accounts === 1 ? "account" : "accounts"}`,
  asOf: (d: string) => `Counted ${d}`,
  topFive: (p: string) => `The five biggest hold ${p}`,
  missing: (n: number) => `${n} without a value, left out`,
  wagon: "What's on the wagon",
  wagonWhy: "A wider crate is a bigger share.",
  views: { sector: "Trade", type: "Kind", currency: "Currency", account: "Account" } as Record<AllocationView, string>,
  notes: "Pinned up",
  against: (n: string) => `The analyst is against ${n} of them`,
  allClear: "Nothing pinned up.",
  notesUnread: "Couldn't read the tripwires, so a note may be missing.",
  moats: "Moats",
  moat: { Wide: "Wide", Narrow: "Narrow", None: "None", "Not analyzed": "In fog" } as Record<string, string>,
  looked: (a: number, b: number) => `${a} of ${b} have been looked at`,
  roll: "Call the roll",
  loading: "Chalking up the board…",
  unread: "Couldn't read the board. Try again.",
  empty: "The board is bare. Bring in your holdings first.",
  bring: "Bring in my holdings",
} as const;

export const HOLDING_WORDS = {
  back: "← Roll Call",
  scene: "Its tower",
  labels: { share: "Share", walls: "Walls", moat: "Moat", land: "Price", why: "Your why", look: "Last look", storm: "In a storm" },
  land: { bargain: "Under even the gloomy guess", discount: "Under the middle guess", full_price: "Over the middle guess", overpriced: "Over even the sunny guess", fog: "In fog" } as Record<FortressLand, string>,
  why: { intact: "Still standing", review: "Something changed. Read it again.", breached: "A tripwire went off", not_analyzed: "In fog", not_applicable: "Doesn't apply" } as Record<FortressThesis, string>,
  look: { fresh: "Fresh", weathered: "Getting old", overgrown: "Overgrown", unsurveyed: "Never", not_applicable: "Doesn't apply" } as Record<FortressFreshness, string>,
  storm: { sheltered: "Sheltered", exposed: "Exposed", breach_risk: "The wall could break", unsurveyed: "In fog" } as Record<FortressSiegeExposure, string>,
  days: (n: number) => (n === 0 ? "today" : n === 1 ? "1 day ago" : `${n} days ago`),
  unread: "Couldn't read its tower. It stands in fog.",
  everyNumber: "Every number behind it",
} as const;
