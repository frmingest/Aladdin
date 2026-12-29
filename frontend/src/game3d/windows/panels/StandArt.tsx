import type { ReactNode } from "react";
import type { RavenDirection } from "../../../lib/types";
import { LABEL_TOKENS as L, TOUCH_TOKENS as T, WINDOW_TOKENS as W } from "../../gameTokens";
import type { MarkKind } from "../../marks";
import { FALL_STEP } from "../../stormDrill";

/** Drawings for the towers, Storm Drill, ravens and Hourglass windows (2026-12-29, #601). Every state has its own shape, never only a colour. */
const line = { stroke: L.outline, strokeWidth: 2.5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const fog = { fill: L.fogPlate, stroke: L.fogRim, strokeWidth: 2, strokeDasharray: "4 3" };

function Art({ w, h, size, children, ...data }: { w: number; h: number; size: number; children: ReactNode; [data: `data-${string}`]: unknown }) {
  return <svg viewBox={`0 0 ${w} ${h}`} width={(size * w) / h} height={size} aria-hidden focusable="false" className="shrink-0" {...data}>{children}</svg>;
}

const MARK: Record<MarkKind, ReactNode> = {
  raven: <path d="M2 11l5-4c1-4 7-5 9-1l6 9-7-2-3 5-3-4c-3 0-4-1-4-4z" fill={L.outline} {...line} strokeWidth={1.5} />,
  smoke: <path d="M8 22c-6-4 3-6-1-10-3-4 1-8 5-10-2 5 5 6 3 11-1 3 2 5-1 9z" fill={W.slate} {...line} strokeWidth={2} />,
  bell: <><path d="M4 18c3-2 2-12 8-12s5 10 8 12z" fill={W.brass} {...line} strokeWidth={2} /><path d="M12 6V3M10 21h4" fill="none" {...line} /></>,
  lamp: <><path d="M7 8h10l2 11H5z" fill={W.yellow} {...line} strokeWidth={2} /><path d="M9 8V4h6v4M12 12v4" fill="none" {...line} strokeWidth={2} /></>,
  notice: <><path d="M5 5h14v16H5z" fill={W.paper} {...line} strokeWidth={2} /><path d="M9 11h6M9 15h6" fill="none" {...line} strokeWidth={2} /><circle cx="12" cy="5" r="2.500" fill={T.wax} {...line} strokeWidth={1.5} /></>,
};
/** The same mark that hangs on the tower outside. */
export const MarkArt = ({ kind }: { kind: MarkKind }) => <Art w={24} h={24} size={20} data-mark={kind}>{MARK[kind]}</Art>;

const CLOUD = "M4 14c-4-1-3-7 1-7 1-5 9-5 10-1 5-1 6 7 1 8z";
/** The storm you picked: one cloud for each 5% of the fall, over a wall. */
export function StormArt({ fall }: { fall: number }) {
  const clouds = Math.round(fall / FALL_STEP);
  return (
    <svg viewBox="0 0 276 74" width="100%" aria-hidden focusable="false" className="pw-storm" data-clouds={clouds}>
      <path d="M0 74V56h14v7h14v-7h14v7h14v-7h14v7h14v-7h14v7h14v-7h14v7h14v-7h14v7h14v-7h14v7h14v-7h14v7h14v-7h14v7h14v-7h14v7h10v11z" fill={W.slate} {...line} />
      {Array.from({ length: clouds }, (_, i) => (
        <g key={i} transform={`translate(${5 + (i % 12) * 22.5} ${i % 2 ? 12 : 4})`}>
          <path d="M5 20l-3 9M12 20l-3 9" fill="none" {...line} strokeWidth={2} />
          <path d={CLOUD} fill={W.slateDark} {...line} strokeWidth={2} />
        </g>
      ))}
    </svg>
  );
}

const COLS = 5;
const ROWS = 4;
/** How many of the 20 bricks a loss takes: the nearest brick, and at least one when anything is lost, never all when something stands. */
export function lostBricks(pct: number): number {
  if (pct <= 0) return 0;
  if (pct >= 100) return COLS * ROWS;
  return Math.min(COLS * ROWS - 1, Math.max(1, Math.round((pct / 100) * COLS * ROWS)));
}
/** One tower's wall after the fall: bricks go from the top. Null is a tower nobody could test: fog and a "?". */
export function WallArt({ loss }: { loss: number | null }) {
  if (loss === null) {
    return <Art w={62} h={42} size={38} data-lost="unknown"><path d="M3 3h56v36H3z" {...fog} /><text x="31" y="29" textAnchor="middle" fontSize="20" fontWeight="800" fill={L.fogInk}>?</text></Art>;
  }
  const lost = lostBricks(loss);
  return (
    <Art w={62} h={42} size={38} data-lost={lost}>
      {Array.from({ length: COLS * ROWS }, (_, i) => {
        const at = { x: 3 + (i % COLS) * 11.2, y: 3 + Math.floor(i / COLS) * 9, width: 11.2, height: 9 };
        return i < lost ? <rect key={i} {...at} fill="none" stroke={L.fogRim} strokeWidth="1.500" strokeDasharray="2.500 2.500" /> : <rect key={i} {...at} fill={W.slate} {...line} strokeWidth={2} />;
      })}
    </Art>
  );
}

/** A raven with what it brought: an open letter when there are figures to compare, a sealed roll when there is only text. */
export function RavenArt({ figures, size = 58 }: { figures: boolean; size?: number }) {
  return (
    <Art w={66} h={58} size={size} data-raven={figures ? "figures" : "text"}>
      <path d="M20 21c2-10 15-13 22-4l20 25-19-3c-9 4-22-2-23-18z" fill={W.iron} {...line} />
      <path d="M21 17L6 21l15 5z" fill={W.brass} {...line} strokeWidth={2} />
      <path d="M33 27c6 1 13 6 17 12-8 1-16-3-17-12zM33 42v12M41 42v12M28 54h18" fill="none" {...line} stroke={L.outline} />
      <circle cx="28" cy="18" r="2" fill={W.cream} />
      {figures ? (
        <><path d="M2 27h17v23H2z" fill={W.paper} {...line} strokeWidth={2} /><path d="M6 33h9M6 38h9M6 43h5" fill="none" {...line} strokeWidth={1.5} /></>
      ) : (
        <><path d="M2 28h18v10H2z" fill={W.sack} {...line} strokeWidth={2} /><circle cx="11" cy="33" r="3.500" fill={T.wax} {...line} strokeWidth={1.5} /></>
      )}
    </Art>
  );
}

const MOVE: Record<RavenDirection, ReactNode> = {
  better: <path d="M12 3l9 10h-5v8H8v-8H3z" fill={W.paper} {...line} strokeWidth={2} />,
  worse: <path d="M12 21l9-10h-5V3H8v8H3z" fill={W.slate} {...line} strokeWidth={2} />,
  steady: <path d="M3 9h18v6H3z" fill={W.sack} {...line} strokeWidth={2} />,
  unknown: <><path d="M3 3h18v18H3z" {...fog} strokeWidth={1.5} /><text x="12" y="17" textAnchor="middle" fontSize="13" fontWeight="800" fill={L.fogInk}>?</text></>,
};
/** How one figure moved between two reports. */
export const MoveArt = ({ direction }: { direction: RavenDirection }) => <Art w={24} h={24} size={20} data-move={direction}>{MOVE[direction]}</Art>;

/**
 * The glass: how much sand is still in the top says how far back you look. Today it has all run down; on the oldest kept night
 * it is nearly full. Null is no history to turn: an empty glass in fog.
 */
export function GlassArt({ back }: { back: number | null }) {
  const b = back === null ? 0 : Math.min(1, Math.max(0, back));
  const top = 34 - 22 * b;
  const heap = 22 * (1 - b);
  return (
    <Art w={60} h={84} size={104} data-back={back === null ? "none" : b.toFixed(2)}>
      <path d="M14 10h32c0 16-10 22-12 32 2 10 12 16 12 32H14c0-16 10-22 12-32-2-10-12-16-12-32z" fill={back === null ? L.fogPlate : W.paper} {...line} {...(back === null ? { stroke: L.fogRim, strokeDasharray: "4 3" } : {})} />
      {b > 0 && <path d={`M${15.5 + (1 - b) * 9} ${top}h${29 - (1 - b) * 18}C${43 - (1 - b) * 6} ${top + 12} 34 34 30 41 26 34 ${17 + (1 - b) * 6} ${top + 12} ${15.5 + (1 - b) * 9} ${top}z`} fill={W.brass} />}
      {back !== null && b < 1 && <path d={`M16 73c1-${(heap * 0.5).toFixed(1)} 8-${heap.toFixed(1)} 14-${heap.toFixed(1)}s13 ${(heap * 0.5).toFixed(1)} 14 ${heap.toFixed(1)}z`} fill={W.brass} />}
      <path d="M6 3h48v7H6zM6 74h48v7H6z" fill={W.timber} {...line} />
      <path d="M10 10v64M50 10v64" fill="none" {...line} strokeWidth={3.5} stroke={W.timberDark} />
    </Art>
  );
}

/** One night of the strip: a moon when its picture is kept; the gap is an empty dashed place, drawn by the button itself. */
export const MoonArt = () => <Art w={18} h={18} size={14}><path d="M12 2a7.500 7.500 0 1 0 4 11A7 7 0 0 1 12 2z" fill={W.cream} /></Art>;
