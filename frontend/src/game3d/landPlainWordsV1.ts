/**
 * A holding land's own Plain view (#550), version 1: the labels of its rows. Neutral and exact; grown-up words are allowed
 * here (this is where they live). Every value under a label is the backend's stored text or number, only formatted. Once
 * shown, a change is a new `landPlainWordsV2.ts` (CLAUDE.md rule 3).
 */
import type { FortressMoat } from "../lib/types";

export const LAND_PLAIN_VERSION = "v1";

export const LAND_PLAIN_WORDS = {
  title: (name: string) => `${name}, plain`,
  intro: "The same facts as this land, as plain lines.",
  close: "Close",
  sample: "Sample fortress, not yours.",
  rows: {
    walls: "Walls",
    wallNumbers: "Numbers behind the walls",
    edges: "Distance to the next tier",
    look: "Last analysis",
    moat: "Moat",
    price: "Price",
    why: "Your why",
    storm: "Stress test",
  },
  wall: {
    basalt: "Basalt",
    granite: "Granite",
    brick: "Brick",
    timber: "Timber",
    rotted: "Rotted",
    unsurveyed: "Not surveyed",
    not_applicable: "Does not apply",
  } as Record<string, string>,
  moat: { wide: "Wide", narrow: "Narrow", none: "None", unsurveyed: "Not surveyed", not_applicable: "Does not apply" } as Record<FortressMoat, string>,
  none: "None stored",
  age: (days: number) => (days === 1 ? "1 day ago" : `${days} days ago`),
  never: "No analysis stored",
  mos: (pct: string) => `Margin of safety ${pct}%`,
  shock: (pct: string) => `${pct}% in the stored stress scenario`,
  whole: "The whole fortress, plain",
} as const;
