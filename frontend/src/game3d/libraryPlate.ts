/**
 * The name plate on a library's north wall: the holding's name, its share of the realm and its value (#610; the same facts the
 * old gate stone carried). Pure. Unknown stays unknown, never a zero.
 */
import type { GameTower } from "../lib/types";

export interface NamePlate {
  title: string;
  /** "12.4% of the realm", or "Weight not known". */
  weight: string;
  /** "NOK 84 200", or "Value not known". */
  value: string;
  /** "Not surveyed yet", when nobody has read this tower's walls. */
  note: string | null;
}

function formatNok(raw: string | null): string | null {
  if (raw === null) return null;
  const n = Number(raw);
  if (!Number.isFinite(n)) return null;
  const digits = String(Math.abs(Math.round(n))).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  return `NOK ${n < 0 ? "-" : ""}${digits}`;
}

export function namePlateFor(t: Pick<GameTower, "name" | "weight_pct" | "value_nok" | "wall">): NamePlate {
  const w = t.weight_pct === null ? NaN : Number(t.weight_pct);
  return {
    title: t.name,
    weight: Number.isFinite(w) ? `${w.toFixed(1)}% of the realm` : "Weight not known",
    value: formatNok(t.value_nok) ?? "Value not known",
    note: t.wall === "unsurveyed" ? "Not surveyed yet" : null,
  };
}

/** The painted lines, name first. */
export function plateLines(p: NamePlate, ticker: string, gap: string | null): string[] {
  return [p.title, [ticker, gap ? `Gap: ${gap}` : null, p.note].filter(Boolean).join(" · "), `${p.weight} · ${p.value}`];
}
