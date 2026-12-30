/**
 * The bare signboard every world sign is painted on (#612): a dark timber board with a faint grain and a lighter timber edge.
 * Pure drawing on a 2D canvas context. State is shape first: an unknown sign has a dashed edge, the one you face an edge twice as
 * thick, and a sign can be both.
 */
import { SIGNBOARD_TOKENS as T } from "./gameTokens";

export type BoardState = "known" | "unknown" | "facing" | "unknown-facing";

const isUnknown = (s: BoardState) => s === "unknown" || s === "unknown-facing";
const isFacing = (s: BoardState) => s === "facing" || s === "unknown-facing";

/** Letters and small print for a board in this state. */
export function boardInk(state: BoardState): { ink: string; small: string } {
  return isUnknown(state) ? { ink: T.fogInk, small: T.fogInk } : { ink: T.ink, small: T.small };
}

/** Darker streaks along the board. Fixed by position, and only ever darker than the ground, so they cannot cost contrast. */
const GRAIN = "rgb(0 0 0 / 0.13)";
const GRAIN_AT = [0.13, 0.29, 0.46, 0.63, 0.81, 0.92] as const;

function outline(g: CanvasRenderingContext2D, w: number, h: number, inset: number, radius: number) {
  g.beginPath();
  g.roundRect(inset, inset, w - inset * 2, h - inset * 2, Math.max(0, radius - inset / 2));
}

/** Paint the empty board over the whole canvas. `edge` is the edge's thickness in canvas pixels; `radius` rounds the corners. */
export function paintBoard(g: CanvasRenderingContext2D, w: number, h: number, state: BoardState, edge: number, radius = 0): void {
  const unknown = isUnknown(state);
  const facing = isFacing(state);
  g.fillStyle = unknown ? T.fogGround : T.ground;
  outline(g, w, h, 0, radius);
  g.fill();
  if (!unknown) {
    g.fillStyle = GRAIN;
    GRAIN_AT.forEach((at, i) => {
      const from = i % 2 === 0 ? 0 : w * 0.18;
      g.fillRect(from, h * at, w * (i % 3 === 0 ? 1 : 0.74) - from, Math.max(1.5, h * 0.012));
    });
  }
  const thick = facing ? edge * 2 : edge;
  g.strokeStyle = facing ? T.nowEdge : unknown ? T.fogEdge : T.edge;
  g.lineWidth = thick;
  g.setLineDash(unknown ? [edge * 2.8, edge * 1.6] : []);
  outline(g, w, h, thick / 2 + (unknown ? edge * 0.6 : 0), radius);
  g.stroke();
  g.setLineDash([]);
}

export interface NameRow {
  text: string;
  /** Centre of the row in canvas pixels. */
  y: number;
  size: number;
  small?: boolean;
}

/** A name plate: a board with one or more centred rows. Every post, stall and stand in the world uses this one painter. */
export function namePlate(w: number, h: number, rows: readonly NameRow[], unknown = false): (g: CanvasRenderingContext2D) => void {
  return (g) => {
    const state: BoardState = unknown ? "unknown" : "known";
    paintBoard(g, w, h, state, 7);
    const { ink, small } = boardInk(state);
    g.textAlign = "center";
    g.textBaseline = "middle";
    for (const r of rows) {
      g.fillStyle = r.small ? small : ink;
      g.font = `${r.small ? 600 : 700} ${r.size}px "Segoe UI", system-ui, sans-serif`;
      g.fillText(r.text, w / 2, r.y, w - 36);
    }
  };
}
