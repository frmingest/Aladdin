/**
 * The wall stone's words and the "Which walls?" card's words (#550), version 1. Once shown to Faiz or a player, a change
 * is a new `wallStoneWordsV2.ts` (CLAUDE.md rule 3).
 *
 * Game voice: one breath per line, words a 12-year-old knows, the Book's own words ("years of its yearly money", the
 * practice yard's "Knock on the walls"). Numbers are the backend's, only rounded for show. No buy, sell or hold wording:
 * the card asks what the walls are, never what to do. Grown-up words go in the Plain view only.
 */
import type { Line } from "./starterWordsV3";

export const WALL_STONE_WORDS_VERSION = "v1";

export type StoneTier = "basalt" | "granite" | "brick" | "timber" | "rotted";

export const TIER_NAME: Record<StoneTier, string> = {
  basalt: "Basalt",
  granite: "Granite",
  brick: "Brick",
  timber: "Timber",
  rotted: "Rotted",
};

/** One decimal, the way the stone and the ruler both show a number. */
export const one = (n: number): string => n.toFixed(1);

export const WALL_STONE_WORDS = {
  /** The carved title. */
  walls: (tier: StoneTier) => `${TIER_NAME[tier]} walls`,
  fog: "?",
  fogLine: "Nobody read these walls yet",
  none: "No walls to judge",
  noneLine: "Funds and metals have no walls",
  /** Before the one "Which walls?" card is answered, the stone it waits at does not say its tier. */
  knock: "Knock to read",
  sample: "Sample",

  /** The number that decided the tier, in the Book's words. */
  years: (n: number) => `Owes ${one(n)} years of its yearly money`,
  /** Basalt is net debt of zero or less: cash covers all of it (numbers review: "more cash" is untrue at exactly zero). */
  netCash: "Cash covers all its debt",
  noMoney: "Owes money, made no money last year",
  ownMoney: (pct: number) => `Own money: ${one(pct)}% of everything it has`,
  /** One clause (UX review): why the tier is one weaker is the backend's reason, in the Plain view. */
  // Two decimals: 2.96 must never show as "3.0", the threshold itself (numbers review).
  cover: (n: number) => `Covers its interest only ${n.toFixed(2)} times`,

  /** How old the look is. Moss says it too; this says it in words. */
  age: (days: number) => (days === 1 ? "Looked at 1 day ago" : `Looked at ${days} days ago`),
  never: "Never looked at",

  /** E at the stone. */
  prompt: "Press E to knock on the walls",
  /** Shown at the stone once its walls are read: nothing to press, the stone says it. */
  read: "The stone says its walls",

  /** The "Which walls?" card. */
  card: {
    /** The practice card asked "Knock on the walls. Which walls?"; here the knock is the E you just pressed. */
    title: "Which walls?",
    taught: { who: "barren", text: "Strong walls: it makes money and owes little." } as Line,
    close: "Close",
    miss: (fact: string): Line => ({ who: "marlie", text: `Look again. ${fact}.` }),
    result: (tier: StoneTier) => `${TIER_NAME[tier]} walls. You read a real tower.`,
    /** A right pick after the choices ran out: the walls, and where the page can still be earned. */
    resultNoPage: (tier: StoneTier) => `${TIER_NAME[tier]} walls. Another tower's stone earns the page.`,
    page: "New page: Read a real tower",
  },

  /** The ruler's lines, built from the backend's own tier edges. Each line is one choice on the card. */
  ruler: {
    netCash: (tier: StoneTier) => `${TIER_NAME[tier]}: cash covers all its debt`,
    upTo: (tier: StoneTier, n: number) => `${TIER_NAME[tier]}: ${one(n)} years or less`,
    upToOrStronger: (tier: StoneTier, n: number) => `${TIER_NAME[tier]} or stronger: ${one(n)} years or less`,
    between: (tier: StoneTier, a: number, b: number) => `${TIER_NAME[tier]}: over ${one(a)}, up to ${one(b)} years`,
    over: (tier: StoneTier, n: number) => `${TIER_NAME[tier]}: over ${one(n)} years`,
    overOrWeaker: (tier: StoneTier, n: number) => `${TIER_NAME[tier]} or weaker: over ${one(n)} years`,
  },

  /** Over the "Show me" ring, so the mark is a word as well as a gold ring (UX review). */
  showHere: "Look here",

  /** The Book page the card earns. */
  bookPage: {
    title: "Read a real tower",
    lines: ["Every real tower has a wall stone.", "Moss means an old look. Mist means nobody looked."],
    grownUp: "Grown-ups call it net debt to EBITDA.",
  },
} as const;
