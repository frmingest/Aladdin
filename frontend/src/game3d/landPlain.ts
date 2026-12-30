/**
 * The rows of a holding's own Plain view (#550). Pure: every value is the backend's stored text or number, only
 * formatted; nothing is worked out here.
 */
import { formatWallInput } from "../lib/fortress";
import type { TowerFog } from "../lib/survey";
import type { GameTower } from "../lib/types";
import { namePlateFor } from "./libraryPlate";
import { FRESH_WORDS, LAND_WORDS, STORM_WORDS, WHY_WORDS } from "./shelfSignsV2";
import { LAND_PLAIN_WORDS as W } from "./landPlainWordsV2";

export type PlainTower = Pick<
  GameTower,
  | "name"
  | "ticker"
  | "weight_pct"
  | "value_nok"
  | "wall"
  | "wall_reason"
  | "wall_inputs"
  | "wall_margins"
  | "freshness"
  | "analysis_age_days"
  | "moat"
  | "land"
  | "land_reason"
  | "margin_of_safety_pct"
  | "thesis"
  | "siege_exposure"
  | "siege_shock_pct"
>;

export interface PlainRow {
  key: keyof typeof W.rows;
  label: string;
  values: string[];
}

/** One decimal of a stored fraction, as a percent, for show only. */
function pctOfFraction(raw: string | null): string | null {
  if (raw === null) return null;
  const n = Number(raw);
  return Number.isFinite(n) ? (n * 100).toFixed(1) : null;
}

/** The holding's facts as labelled lines. `survey` is the four checks (null: not read yet, never shown as done). Every value is the backend's stored text or number, only formatted. */
export function landPlainRows(t: PlainTower, survey: TowerFog | null): PlainRow[] {
  const inputs = Object.entries(t.wall_inputs ?? {}).map(([k, v]) => formatWallInput(k, v));
  const edges = (t.wall_margins ?? []).map((m) => m.text).filter(Boolean);
  const shock = pctOfFraction(t.siege_shock_pct);
  // Already a percent (18.3 = 18.3%), stored unrounded: one decimal for show (numbers review).
  const mosN = t.margin_of_safety_pct === null ? NaN : Number(t.margin_of_safety_pct);
  const mos = Number.isFinite(mosN) ? mosN.toFixed(1) : null;
  const plate = namePlateFor(t);
  return [
    { key: "share", label: W.rows.share, values: [plate.weight, plate.value] },
    { key: "walls", label: W.rows.walls, values: [W.wall[t.wall] ?? t.wall, t.wall_reason] },
    { key: "wallNumbers", label: W.rows.wallNumbers, values: inputs.length > 0 ? inputs : [W.none] },
    { key: "edges", label: W.rows.edges, values: edges.length > 0 ? edges : [W.none] },
    { key: "look", label: W.rows.look, values: [t.analysis_age_days === null ? W.never : W.age(t.analysis_age_days), FRESH_WORDS[t.freshness]] },
    { key: "moat", label: W.rows.moat, values: [W.moat[t.moat] ?? t.moat] },
    {
      key: "price",
      label: W.rows.price,
      values: [LAND_WORDS[t.land], ...(mos !== null ? [W.mos(mos)] : []), t.land_reason],
    },
    { key: "why", label: W.rows.why, values: [WHY_WORDS[t.thesis]] },
    { key: "storm", label: W.rows.storm, values: [STORM_WORDS[t.siege_exposure], ...(shock !== null ? [W.shock(shock)] : [])] },
    {
      key: "survey",
      label: W.rows.survey,
      values: survey ? survey.checks.map((c) => `${c.label}: ${W.survey[c.state]}. ${c.reason}`) : [W.surveyUnread],
    },
  ];
}
