import { useId, type ReactNode } from "react";
import { HILL, ROAD, roadAt, type Drift, type Hill } from "../../../lib/townHall";
import type { BoardZone, MacroRegime } from "../../../lib/types";
import { LABEL_TOKENS as L, ON_WOOD, WINDOW_TOKENS as W } from "../../gameTokens";

/** Drawings for the town hall pages (2026-12-29, #606). Every state has its own shape, never only a colour. */
const line = { stroke: L.outline, strokeWidth: 2.5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
/** A line with nothing filled behind it, drawn straight on the wood: the dark outline would vanish there (#615). */
const bare = { ...line, stroke: ON_WOOD };
const fog = { fill: L.fogPlate, stroke: L.fogRim, strokeWidth: 2.5, strokeDasharray: "6 5" };
const Ask = ({ x, y, size = 24 }: { x: number; y: number; size?: number }) => <text x={x} y={y} textAnchor="middle" fontSize={size} fontWeight="800" fill={L.fogInk}>?</text>;

function Art({ w, h, width, children, ...data }: { w: number; h: number; width?: number | string; children: ReactNode; [data: `data-${string}`]: unknown }) {
  return <svg viewBox={`0 0 ${w} ${h}`} width={width ?? w} aria-hidden focusable="false" className="hall-art" {...data}>{children}</svg>;
}

/** An account's chest: a coin for each 5% of everything you own. Nothing in it is an open, bare chest; null, no known value, is a chest in fog. */
export function ChestArt({ coins }: { coins: number | null }) {
  if (coins === null) return <Art w={170} h={120} data-coins="unknown"><path d="M20 62h130v50H20z" {...fog} /><path d="M20 62c0-30 130-30 130 0" {...fog} /><Ask x={85} y={96} /></Art>;
  return (
    <Art w={170} h={120} data-coins={coins}>
      <path d="M22 46L34 8h102l12 38z" fill={W.timberDark} {...line} />
      {Array.from({ length: coins }, (_, i) => <ellipse key={i} cx={36 + (i % 7) * 16.4 + (Math.floor(i / 7) % 2) * 6} cy={58 - Math.floor(i / 7) * 11} rx="10" ry="7" fill={W.yellow} {...line} strokeWidth={2} />)}
      <path d="M18 62h134v50H18z" fill={W.timberLight} {...line} />
      <path d="M18 78h134M38 62v50M132 62v50" fill="none" {...line} />
      <path d="M76 70h18v18H76z" fill={W.brass} {...line} /><path d="M85 77v5" {...line} />
    </Art>
  );
}

/** Your return as a hill: solid ground above the start line, a hatched pit below it. You are the climber at the end of it (a flag means "your reason stands" everywhere else). The index is a dashed path with a round marker. */
export function HillArt({ hill }: { hill: Hill }) {
  const { w, h } = HILL;
  const id = useId();
  const over = `${id}over`;
  const under = `${id}under`;
  const pit = `${id}pit`;
  return (
    <Art w={w} h={h} width="100%">
      <defs>
        <clipPath id={over}><path d={`M0 0h${w}v${hill.zero}H0z`} /></clipPath>
        <clipPath id={under}><path d={`M0 ${hill.zero}h${w}v${h - hill.zero}H0z`} /></clipPath>
        <pattern id={pit} width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0v9" stroke={L.outline} strokeWidth="3" opacity="0.6" /></pattern>
      </defs>
      <path d={hill.area} fill={W.sack} clipPath={`url(#${over})`} />
      <path d={hill.area} fill={W.slate} clipPath={`url(#${under})`} />
      <path d={hill.area} fill={`url(#${pit})`} clipPath={`url(#${under})`} />
      <path d={`M0 ${hill.zero}h${w}`} {...line} strokeWidth={2} />
      {hill.other && <path d={hill.other} fill="none" {...line} strokeDasharray="7 7" />}
      <path d={hill.you} fill="none" {...line} strokeWidth={4.5} />
      {hill.otherEnd && <circle cx={hill.otherEnd.x} cy={hill.otherEnd.y} r="7" fill={L.plate} {...line} />}
      <g transform={`translate(${hill.youEnd.x} ${hill.youEnd.y})`}><path d="M-9-2L-5-20h10L9-2z" fill={W.teal} {...line} /><circle cy="-26" r="6.5" fill={W.sack} {...line} /></g>
    </Art>
  );
}

const CLOUD = "M14 44c-14-3-11-24 4-23C22 4 50 4 53 18c16-3 20 23 3 26z";
/** The sky over your towers. Missing readings are a fog bank, never a clear sky. */
export function SkyArt({ sky }: { sky: MacroRegime | "unknown" }) {
  return (
    <Art w={130} h={84} data-sky={sky}>
      {sky === "baseline" && <><circle cx="65" cy="42" r="18" fill={W.yellow} {...line} /><path d="M65 14V6M65 78v-8M37 42h-8M101 42h-8M45 22l-6-6M91 68l-6-6M45 62l-6 6M91 16l-6 6" fill="none" {...line} strokeWidth={3.5} /></>}
      {sky === "stagflation" && <><circle cx="65" cy="30" r="18" fill={W.yellow} {...line} /><path d="M20 50c12-8 18 8 30 0s18 8 30 0 18 8 30 0M20 66c12-8 18 8 30 0s18 8 30 0 18 8 30 0" fill="none" {...line} strokeWidth={4} /></>}
      {sky === "crisis" && <><g transform="translate(30 0)"><path d={CLOUD} fill={W.slateDark} {...line} /></g><path d="M66 46L52 64h12l-6 16 20-22H66l8-12z" fill={W.yellow} {...line} /><path d="M42 52l-5 14M96 52l-5 14" fill="none" {...line} /></>}
      {sky === "unknown" && <><g transform="translate(30 14)"><path d={CLOUD} {...fog} /></g><Ask x={66} y={50} /></>}
    </Art>
  );
}

/** A rope tied round two posts. */
export const RopeArt = () => <Art w={64} h={40}><path d="M8 6h11v30H8zM45 6h11v30H45z" fill={W.slate} {...line} /><path d="M19 16c9 7 17 7 26 0M19 23c9 7 17 7 26 0" fill="none" {...bare} strokeWidth={3.5} /></Art>;

const pillow = (y: number) => <path d={`M18 ${y}c-9-6-9-14 0-18 20-5 84-5 104 0 9 4 9 12 0 18-20 5-84 5-104 0z`} fill={W.teal} {...line} />;
/** What the price sits on: two cushions, one, a thin mat, or bare stone. */
export function CushionArt({ zone }: { zone: BoardZone }) {
  const seat = { below_bear: 48, bear_to_base: 68, base_to_bull: 80, above_bull: 72, unavailable: 84 }[zone];
  return (
    <Art w={140} h={100} data-zone={zone}>
      {zone === "unavailable" ? (
        <><path d="M34 40h72v46H34z" {...fog} /><Ask x={70} y={72} /></>
      ) : (
        <>
          {zone === "below_bear" && <>{pillow(86)}{pillow(68)}</>}
          {zone === "bear_to_base" && pillow(86)}
          {zone === "base_to_bull" && <path d="M12 82h116v7H12z" fill={W.sack} {...line} />}
          {zone === "above_bull" && <><path d="M16 74h108v15H16z" fill={W.slate} {...line} /><path d="M52 74v15M88 74v15" fill="none" {...line} /></>}
          <g transform={`translate(0 ${seat})`}><path d="M46-6c-9-16 4-26 14-28h20c10 2 23 12 14 28z" fill={W.leather} {...line} /><path d="M58-34l-4-9h32l-4 9z" fill={W.sack} {...line} /></g>
        </>
      )}
      <path d="M4 91h132" fill="none" {...line} strokeWidth={3.5} />
    </Art>
  );
}

/** The road to your price: a post where you named it, a cart where the price is today. Either one missing is fog. */
export function RoadArt({ distance, named }: { distance: number | null; named: boolean }) {
  const at = (pct: number) => 24 + pct * 2.72;
  const post = at(roadAt(0));
  const past = distance === null ? 0 : distance > ROAD.max ? 1 : distance < ROAD.min ? -1 : 0;
  return (
    <Art w={320} h={70} width="100%" data-road={distance === null ? "unknown" : roadAt(distance).toFixed(1)}>
      <path d="M4 52h312v12H4z" fill={W.sack} {...line} /><path d="M14 58h292" fill="none" {...line} strokeWidth={2} strokeDasharray="10 9" />
      {named ? <><path d={`M${post} 52V8`} fill="none" {...bare} strokeWidth={4} /><path d={`M${post} 10h26l7 8-7 8h-26z`} fill={W.cream} {...line} /></> : <><path d={`M${post - 14} 8h28v32h-28z`} {...fog} /><Ask x={post} y={32} /></>}
      {past !== 0 && <path d={past > 0 ? "M300 8l12 8-12 8M284 16h26" : "M20 8L8 16l12 8M36 16H10"} fill="none" {...bare} strokeWidth={4} />}
      {named && distance === null && <><path d="M36 22h34v28H36z" {...fog} /><Ask x={53} y={45} /></>}
      {distance !== null && (
        <g transform={`translate(${at(roadAt(distance))} 0)`}><path d="M-16 28h32l-4 16h-24z" fill={W.timberLight} {...line} /><circle cx="-8" cy="47" r="6" fill={W.brass} {...line} /><circle cx="8" cy="47" r="6" fill={W.brass} {...line} /></g>
      )}
    </Art>
  );
}

/** A pile of coins in tens. Gold carries a crown, silver a moon, so the metal is never only a colour. */
export function CoinPile({ metal, coins }: { metal: "gold" | "silver"; coins: number }) {
  const stacks = Math.max(1, Math.ceil(coins / 10));
  const w = 34 + stacks * 46;
  return (
    <Art w={w} h={130} data-metal={metal} data-coins={coins}>
      {Array.from({ length: coins }, (_, i) => {
        const x = 38 + Math.floor(i / 10) * 46;
        const y = 112 - (i % 10) * 9;
        return <path key={i} d={`M${x - 19} ${y}v-5a19 6 0 0 1 38 0v5a19 6 0 0 1-38 0z`} fill={metal === "gold" ? W.yellow : W.slate} {...line} strokeWidth={2} />;
      })}
      {coins > 0 && Array.from({ length: stacks }, (_, s) => {
        const n = s < stacks - 1 ? 10 : coins - s * 10;
        return <g key={s} transform={`translate(${38 + s * 46} ${107 - (n - 1) * 9})`}>{metal === "gold" ? <path d="M-8 3v-6l4 3 4-5 4 5 4-3v6z" fill={L.outline} /> : <path d="M4-4a6 4 0 1 0 0 7 7 4 0 0 1 0-7z" fill={L.outline} />}</g>;
      })}
      <path d={`M6 121h${w - 12}`} fill="none" {...line} strokeWidth={5} stroke={W.timber} />
    </Art>
  );
}

const VANE: Record<Drift, ReactNode> = {
  up: <path d="M12 40L44 16M30 14l17-1-3 17" fill="none" {...bare} strokeWidth={5} />,
  down: <path d="M12 14l32 24M47 24l-1 16-16-1" fill="none" {...bare} strokeWidth={5} />,
  level: <path d="M10 27h38M37 15l12 12-12 12" fill="none" {...bare} strokeWidth={5} />,
  unknown: <><path d="M12 8h34v36H12z" {...fog} /><Ask x={29} y={35} /></>,
};
/** A weather vane: which way a reading moved in a year. */
export const VaneArt = ({ drift }: { drift: Drift }) => <Art w={58} h={76} data-drift={drift}><path d="M29 46v24M17 71h24" fill="none" {...line} strokeWidth={3.5} stroke={W.timberDark} />{VANE[drift]}</Art>;

