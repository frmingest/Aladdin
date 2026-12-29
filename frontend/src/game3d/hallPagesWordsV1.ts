import type { BoardZone, MacroRegime, ThesisStatus, WatchlistStatus } from "../lib/types";

/** Words for the town hall pages that open inside the 3D world (2026-12-29, #606). Short, playful, never what to do with money. */

export const HALL_WORDS = {
  loading: "Fetching the ledger…",
  unread: "Couldn't read that page. Try again.",
  noDate: "day unknown",
} as const;

export const PURSE_WORDS = {
  total: "In all your chests",
  key: "One coin: 5% of what you own.",
  share: (p: string) => `${p} of the lot`,
  noValue: "Value in fog",
  bare: "Empty",
  missing: (n: number) => `${n} without a value, left out.`,
  positions: (n: number) => (n === 1 ? "1 position" : `${n} positions`),
  counted: (d: string) => `Counted ${d}`,
  stale: "An old count",
  empty: "No chests yet. Bring in your first count.",
  bring: "Bring in a new count",
} as const;

export const SCORE_WORDS = {
  ranges: { 30: "30 days", 90: "90 days", 365: "1 year", 730: "2 years" } as Record<number, string>,
  pick: "How far back",
  climbed: (p: string) => `You climbed ${p}`,
  slid: (p: string) => `You slid ${p}`,
  level: "Right where you started",
  since: (d: string) => `since ${d}`,
  total: "Climb in fog",
  you: "You",
  other: (p: string) => `The big American index: ${p}`,
  otherFog: "The other climber is in fog",
  otherLate: (d: string) => `The index joins ${d}.`,
  best: "Best day",
  worst: "Worst day",
  dayFog: "In fog",
  key: "Solid line: you. Flat line: where you started.",
  keyOther: "Dashed line: the index.",
  caveat: "Today's holdings, played backwards. Not your real trades.",
  covered: (p: string) => `Drawn from ${p} of your shares by value.`,
  empty: "Not enough days to draw a hill yet.",
} as const;

export const STORM_WORDS = {
  sky: { baseline: "Calm skies", stagflation: "Hot, still air", crisis: "Thunder about" } as Record<MacroRegime, string>,
  skyWhy: {
    baseline: "No storm signal in the numbers.",
    stagflation: "Prices rise fast while growth looks weak.",
    crisis: "Lenders are nervous.",
  } as Record<MacroRegime, string>,
  skyFog: "Sky in fog",
  skyFogWhy: "Some readings are missing.",
  cost: (p: string, kr: string | null) => (kr ? `A bad storm: ${p}, about ${kr}` : `A bad storm: ${p}`),
  tested: (n: number, all: number) => `Only ${n} of ${all} walls could be tested. The rest are left out.`,
  under: "Already under the gloomy guess",
  costFog: "Can't tell what a storm would cost.",
  wall: "Dashed bricks: what a bad storm takes, to the nearest brick.",
  unknown: "Too little history",
  ropes: "Roped together",
  ropesWhy: "They tend to move as one.",
  rope: (p: string) => `${p} of the lot`,
  noRopes: "None of your biggest are roped together.",
  ropesFog: "Ropes in fog: too few prices to tell for all of them.",
  empty: "Nothing to test yet. Bring in your holdings first.",
} as const;

export const CUSHION_WORDS = {
  zone: {
    below_bear: "Under even the gloomy guess",
    bear_to_base: "Under the middle guess",
    base_to_bull: "Over the middle guess",
    above_bull: "Over even the sunny guess",
    unavailable: "No guess yet",
  } as Record<BoardZone, string>,
  under: (p: string) => `${p} under it`,
  over: (p: string) => `${p} over it`,
  farUnder: (p: string) => `${p} under the middle one`,
  farOver: (p: string) => `${p} over the middle one`,
  price: (p: string, d: string) => `Price ${p}, ${d}`,
  soft: (n: number, all: number) => `${n} of ${all} under the middle guess`,
  noGuess: (n: number) => `${n} with no guess`,
  key: "Two cushions, one, a thin mat or bare stone: where the price sits among the guesses.",
  caveat: "Guesses come from a sum on past reports. They can be wrong.",
  empty: "Nothing to weigh yet. Bring in your holdings first.",
} as const;

export const REASON_WORDS = {
  state: { tripwire_fired: "A tripwire went off", review: "Something changed. Read it again.", not_analyzed: "In fog", intact: "Still standing" } as Record<ThesisStatus, string>,
  standing: (n: number, all: number) => `${n} of ${all} ${all === 1 ? "reason" : "reasons"} still standing`,
  looked: (d: string) => `Last look ${d}`,
  never: "Never looked at",
  round: (d: string) => `The night guard last walked ${d}.`,
  noRound: "The night guard hasn't walked yet, so this is from each last look.",
  key: "Flag up: still standing. Half down: read again. Snapped: a tripwire went off. \"?\": in fog.",
  empty: "No reasons on the wall yet.",
} as const;

export const WATCH_WORDS = {
  state: {
    buy_zone: "At your price, or under it",
    near: "Nearly at your price",
    above: "Still above your price",
    no_target: "You named no price yet",
    no_price: "Price in fog",
    currency_mismatch: "Two currencies, can't compare",
  } as Record<WatchlistStatus, string>,
  away: (p: string) => `${p} above`,
  under: (p: string) => `${p} under`,
  now: (p: string, d: string) => `${p}, ${d}`,
  yours: "Your price",
  owned: "You own some",
  key: "The post is the price you named. The cart is the last price we saw.",
  ends: "The road ends at 30% under and 50% above. An arrow means further.",
  add: "Watch a company, or change a price",
  empty: "Nobody to watch yet.",
} as const;

export const METAL_WORDS = {
  total: "The whole hoard",
  without: (m: string) => `The hoard without ${m}`,
  totalFog: "What the hoard is worth: in fog",
  name: { gold: "Gold", silver: "Silver" } as Record<"gold" | "silver", string>,
  ounces: (n: string) => `${n} oz`,
  spot: (kr: string) => `${kr} an ounce today`,
  spotFog: "Price in fog",
  coin: (oz: number) => (oz === 1 ? "One coin: 1 ounce, to the nearest one." : `One coin: ${oz} ounces, to the nearest one.`),
  none: "None yet",
  add: "Add or change coins",
} as const;

export const WEATHER_WORDS = {
  region: { NO: "Over Norway", US: "Over America" } as Record<string, string>,
  year: (c: string) => `${c} in a year`,
  yearFog: "A year ago: in fog",
  old: "Old reading",
  fog: "In fog",
  regionFog: "In fog: no readings yet.",
  key: "The arrow is the year's move. Up is not good, down is not bad.",
  trades: "Your trades",
  news: "Read the news behind it",
  empty: "No readings yet.",
} as const;

export const SECTOR_WORDS = {
  back: "← The Wide Weather",
  yours: "Yours in this trade",
  none: "You own nothing in this trade.",
  unread: "Couldn't read your towers.",
  key: "Taller tower: bigger share. The water is its moat.",
  about: "What's stirring in this trade",
} as const;
