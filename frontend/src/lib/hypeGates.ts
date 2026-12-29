import type { HypeReading } from "./hype";
import { buildGates, type Gate, type GateId, type GateStatus } from "./marketplace";

/**
 * The Hype Booth's eight gates as things on a wall (3D window, 2026-12-29). Pure mapping, tested. The rules, the statuses and
 * the numbers are the Marketplace's own (`market-v1`); this file only says how a status is drawn.
 */
export type GateShape = "up" | "half" | "barred" | "fog" | "bricked";

export interface GateLook {
  shape: GateShape;
  /** The status in one or two words, always written beside the drawing. */
  word: string;
}

const LOOK: Record<GateStatus, GateLook> = {
  open: { shape: "up", word: "Open" },
  ajar: { shape: "half", word: "Ajar" },
  closed: { shape: "barred", word: "Closed" },
  unknown: { shape: "fog", word: "In fog" },
  na: { shape: "bricked", word: "Doesn't apply" },
};

export const gateLook = (status: GateStatus): GateLook => LOOK[status];

/** The wall for a company the app has never seen: the same eight gates in the same order, all in fog. */
const UNSEEN: Gate[] = buildGates({ instrumentType: "stock", row: null, valuation: null, analysis: null, thesis: null, metrics: null }).map((g) => ({
  ...g,
  status: "unknown" as const,
  facts: [],
}));

export const GATE_ORDER: readonly { id: GateId; title: string }[] = UNSEEN.map((g) => ({ id: g.id, title: g.title }));

/** Always eight gates. An unseen company's reading has none, and must never leave an empty (or open) wall. */
export function gatesFor(reading: HypeReading): Gate[] {
  return reading.gates.length > 0 ? reading.gates : UNSEEN;
}

/** Which gates each read of a company feeds (`loadStore` names its failed reads at the start of each problem). */
const FED_BY: Record<string, GateId[]> = {
  Company: ["walls", "earnings"],
  "Watchlist entry": ["yourprice", "price", "moat", "verdict", "evidence"],
  Valuation: ["price"],
  Analysis: ["moat", "verdict", "evidence"],
  "Thesis monitor": ["thesis"],
  "Filing periods": ["walls", "earnings"],
  Ratios: ["walls", "earnings"],
};

/** Gates with no answer because a read they need failed. A gate that still got its answer from another source keeps it. */
export function unreadGates(problems: readonly string[], gates: readonly Gate[]): GateId[] {
  const lost = new Set(problems.flatMap((p) => FED_BY[p.slice(0, p.indexOf(":"))] ?? []));
  return gates.filter((g) => lost.has(g.id) && (g.status === "unknown" || g.status === "na")).map((g) => g.id);
}
