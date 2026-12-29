import type { PartnerKey } from "../lib/hype";
import type { HeardFrom } from "../lib/hype";
import type { Gate, GateStatus } from "../lib/marketplace";
import type { CaptureSummary } from "../lib/salesRep";
import { RUNNERS_TRIPPED_V2, SWITCHED_OFF_V2 } from "./salHypeWordsV2";

/**
 * Words of the two stall windows in /game3d (2026-12-29): Sal's counter and the Hype Booth. V1 and V2 stay as they were
 * (the flat Marketplace keeps V1). Short lines, player verbs; the caveats live in House rules. Nothing says what to do with money.
 */
export const WINDOW_WORDS = {
  plain: "Plain list",
  picture: "Back to the stall",
  rules: "House rules",
  close: "Close",
} as const;

export const SAL_WORDS = {
  sign: "Sal's counter",
  pick: "Take one off the shelf. I'll nail up its sign.",
  stocking: "Stocking the shelves…",
  empty: "Bare shelves. Type a ticker.",
  error: "Shutter's stuck. Type a ticker.",
  demo: "Sample day. Look, don't touch.",
  noMatch: "Nothing here by that name.",
  clear: "Clear the search",
  dusty: "A bit dusty",
  noStockDate: "Stocked: no date",
  onShelf: "on the shelf",
  find: "Find a name",
  anySize: "Any size",
  more: (n: number) => `More goods (${n})`,
  type: "Type a ticker",
  shelves: "Back to the shelves",
  watched: "On your street",
  ask: (name: string, size: string) => `Put ${name} on your street. ${size}.`,
  slipTitle: "Order slip",
  ticker: "Ticker",
  company: "Company name",
  currency: "Currency",
  tickerHint: "Oslo tickers end in .OL, like EQNR.OL.",
  didYouMean: (t: string) => `Use ${t}`,
  order: "Nail it up",
  adding: "Hammer, nails, sign…",
  failed: "Hammer slipped. Try again.",
  added: (name: string) => `${name} is on your street!`,
  owned: "It's one of yours, too.",
  priceChecking: "Checking for a price…",
  noPrice: (t: string) => `No price for ${t}. Check the ticker.`,
  priceUnread: "Couldn't check the price.",
  duplicate: (name: string) => `${name} already has a stall. Go on in.`,
  send: "Send the runners",
  sendWhy: "They fetch its reports from the Oslo exchange. Free.",
  noRunners: "Runners only cover Oslo. Add a report by hand.",
  running: "Runners are out.",
  runningNote: "A minute or two. You can close this; they keep going.",
  again: "Send them again",
  inside: "Step inside",
  another: "Pick another",
  back: (yearly: number, half: number, fresh: number) => `Back with ${yearly} yearly and ${half} half-year reports, ${fresh} new.`,
  nothingNew: (n: number) => `Nothing new. All ${n} reports were here already.`,
  noReports: "No reports out there yet.",
  notFound: "The exchange doesn't know this one. Check the ticker.",
  foot: "Nothing is traded here.",
  rules: [
    "Sal is made up. He never tells you what to do with money.",
    "Taking one off the shelf adds it to your watchlist. Nothing is traded.",
    "Bigger goods mean a bigger company: chest over 50 bn NOK, barrel 10 to 50, sack 1 to 10, pouch under 1. Steps, not to scale.",
    "A dust cover means we don't know the size.",
    "Biggest first. That is an order, not a ranking.",
    "The shelves carry the Oslo companies Yahoo listed last time.",
  ],
} as const;

export function runnersLineV3(s: CaptureSummary): string {
  switch (s.outcome) {
    case "captured":
      return SAL_WORDS.back(s.annualCount, s.halfYearCount, s.newlyImported);
    case "up_to_date":
      return SAL_WORDS.nothingNew(s.annualCount + s.halfYearCount);
    case "empty":
      return SAL_WORDS.noReports;
    case "not_found":
      return SAL_WORDS.notFound;
    case "not_oslo":
      return SAL_WORDS.noRunners;
    case "switched_off":
      return SWITCHED_OFF_V2;
    case "failed":
      return RUNNERS_TRIPPED_V2;
  }
}

export const HYPE_WORDS = {
  sign: "Hype Booth",
  start: "Got a rumour? Pin it here.",
  psst: "Psst…",
  which: "Which company?",
  onStreet: "On your street",
  onShelves: "On the shelves",
  noName: "No one by that name.",
  noNames: "No names today. Type a ticker.",
  loadingNames: "Reading the names…",
  typeInstead: "Type a ticker",
  names: "Back to the names",
  test: "Test it",
  who: "Who whispered?",
  where: "Name or place",
  wherePlaceholder: "Ola, a forum…",
  reading: "The Partner is checking the gates…",
  unread: "Can't read that now. Try again.",
  partly: "Some of it wouldn't load. Try again.",
  gateUnread: "Couldn't read this one. Try again.",
  retry: "Try again",
  gates: "The eight gates",
  tapGate: "Tap a gate to see why.",
  open: "Open its stall",
  opens: ["Stall", "Reports", "Analysis"],
  opensWhy: "One tap does all three. Nothing is traded.",
  opensWhyNoReports: "Runners only cover Oslo. Add a report by hand.",
  running: "Runners are out.",
  fetched: "Analysis runs later on your PC. Still fog until then.",
  openFailed: "Couldn't open the stall. Try again.",
  queueFailed: "The analysis didn't queue. It may need reports first.",
  inside: "Step inside",
  keep: "Keep the note",
  kept: "Note kept",
  keepFailed: "The note didn't stick. Try again.",
  another: "Test another",
  demo: "Sample day. The booth is shut.",
  foot: "A rumour isn't proof.",
  rules: [
    "Sal and the Partner are made up. They never tell you what to do with money.",
    "The gates are the same ones as in the store, with the same rules.",
    "Fog means we don't know. It never counts as open.",
    "The moat and the analyst's word come from the analysis model. The rest are fixed rules.",
    "Open its stall adds the company to your watchlist, notes who told you, fetches its reports and queues the analysis.",
  ],
} as const;

/** The six people a tip can come from, short enough for a token. The saved note keeps the V1 words. */
export const WHISPERERS: readonly { id: HeardFrom; label: string }[] = [
  { id: "a friend", label: "Friend" },
  { id: "Reddit", label: "Reddit" },
  { id: "a newsletter", label: "Letter" },
  { id: "social media", label: "Social" },
  { id: "a podcast", label: "Podcast" },
  { id: "somewhere else", label: "Other" },
];

/** The note kept on the watchlist. Nobody tapped means nobody named: it never guesses "a friend". */
export function heardNoteV3(source: HeardFrom | null, detail: string, isoDate: string): string {
  const day = isoDate.slice(0, 10);
  if (source === null) return `Heard a tip on ${day}, source not given.`;
  const who = detail.trim();
  return `Heard from ${source}${who ? ` (${who})` : ""} on ${day}.`;
}

export const PARTNER_V3: Record<PartnerKey, { label: string; line: string }> = {
  ready: { label: "Gates open", line: "It holds so far. Now read the reports." },
  promising: { label: "Some doubts", line: "It stands, but look at the doubts." },
  wait: { label: "Price gate closed", line: "Good walls. The price is the snag." },
  pass: { label: "A big gate is closed", line: "Loud rumour, closed gate." },
  unknown: { label: "Too foggy", line: "I can't judge what I can't see." },
  nothing: { label: "All fog", line: "Never seen it." },
};

const VERDICT_LINE: Record<GateStatus, string> = {
  open: "The analyst liked it.",
  ajar: "The analyst was lukewarm.",
  closed: "The analyst was against it.",
  unknown: "No analysis yet.",
  na: "No analyst here.",
};

/**
 * What a gate says when you tap it: the gate's own reading in the world's words. Numbers are never changed. The analyst's
 * rating word stays on the store page, because nothing in the 3D world says what to do with money.
 */
export function gateLineV3(g: Gate): string {
  if (g.id === "verdict") return VERDICT_LINE[g.status];
  if (g.status === "unknown") {
    if (g.id === "walls" || g.id === "earnings") return "No reports to read this from yet.";
    if (g.id === "price") return g.reading.includes("withheld") ? "The worth estimate looked wrong, so it is left out." : "No worth estimate yet.";
    if (g.id === "moat") return "Nobody has surveyed the moat yet.";
    if (g.id === "thesis") return "No tripwires set yet.";
    if (g.id === "evidence") return "No analysis yet.";
    if (g.id === "yourprice" && g.reading.includes("stored")) return "No price today.";
    if (g.id === "yourprice" && !g.reading.includes("currenc")) return "You haven't named a price yet.";
  }
  if (g.id === "evidence" && /\b0 days old\b/.test(g.reading)) return "Checked today. Fresh.";
  return g.reading.replace(/\bfilings\b/g, "reports").replace(/\bfiling\b/g, "report");
}
