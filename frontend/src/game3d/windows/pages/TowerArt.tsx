import { useId } from "react";
import type { FortressMoat, FortressSize, FortressThesis, FortressWall } from "../../../lib/types";
import { LABEL_TOKENS as L, TOUCH_TOKENS as T, WINDOW_TOKENS as W } from "../../gameTokens";
import { SIZE_HEIGHT, SIZE_RADIUS, WALL_LOOK } from "../../towerLook";

/**
 * One tower, drawn from the same tables as the 3D towers (`towerLook.ts`): height and width are its share of the portfolio,
 * the wall is its balance sheet, the water at its foot is its moat, the flag is its written reason: whole when it stands, a pennant
 * with "!" when something changed, a snapped pole when a tripwire went off, and no flag when nothing is written. Each has its own
 * shape, so colour is never needed. Not known is a pale tower with a "?"; its flag still flies.
 */
export function TowerArt({ size, wall, moat, thesis, scale = 1 }: { size: FortressSize; wall: FortressWall; moat: FortressMoat; thesis: FortressThesis; scale?: number }) {
  const clip = useId();
  const h = SIZE_HEIGHT[size] * 9;
  const w = SIZE_RADIUS[size] * 28;
  const x = 80 - w / 2;
  const base = 150;
  const top = base - h;
  const fog = wall === "unsurveyed" || size === "unknown";
  const look = WALL_LOOK[wall];
  const line = { stroke: fog ? L.fogRim : L.outline, strokeWidth: 3, strokeLinejoin: "round" as const, strokeDasharray: fog ? "6 5" : undefined };
  const course = wall === "basalt" ? 22 : 12; // basalt is laid in great slabs
  const stone = wall === "brick" ? 13 : wall === "basalt" ? 40 : 24;
  const rows = Array.from({ length: Math.ceil(h / course) }, (_, i) => top + course * (i + 1));
  const seam = { stroke: L.outline, strokeWidth: 1.8, opacity: 0.55, fill: "none" };
  const teeth = fog ? 0 : Math.max(2, Math.round(look.crenels / 2));
  const tooth = w / (teeth * 2 - 1 || 1);
  return (
    <svg viewBox="0 -26 160 202" width={160 * scale} height={202 * scale} aria-hidden focusable="false" data-wall={wall} data-moat={moat} data-size={size} className="wp-tower">
      <defs><clipPath id={clip}><rect x={x} y={top} width={w} height={h} /></clipPath></defs>
      {Array.from({ length: teeth }, (_, i) => <rect key={i} x={x + i * tooth * 2} y={top - 9} width={tooth} height="12" fill={look.color} {...line} />)}
      <rect x={x} y={top} width={w} height={h} fill={fog ? L.fogPlate : look.color} {...line} />
      {!fog && (
        <g clipPath={`url(#${clip})`} {...seam}>
          {(wall === "brick" || wall === "granite" || wall === "basalt") && rows.map((y, i) => (
            <path key={y} d={`M${x} ${y}h${w}${Array.from({ length: 6 }, (_, k) => `M${x + (k + (i % 2) / 2) * stone} ${y - course}v${course}`).join("")}`} />
          ))}
          {wall === "timber" && Array.from({ length: 6 }, (_, i) => <path key={i} d={`M${x + (i + 1) * 11} ${top}v${h}`} />)}
          {wall === "rotted" && <path d={`M${x + w * 0.2} ${top}l9 20-12 16 10 22M${x + w * 0.75} ${top + 10}l-9 16 9 14-6 18`} strokeWidth="4" opacity="0.9" />}
        </g>
      )}
      {fog ? (
        <text x="80" y={base - h / 2 + 10} textAnchor="middle" fontSize="30" fontWeight="800" fill={L.fogInk}>?</text>
      ) : (
        <path d={`M${80 - 8} ${base}v-15a8 8 0 0 1 16 0v15z`} fill={L.outline} />
      )}
      <g stroke={L.outline} strokeWidth="2.500" strokeLinecap="round" strokeLinejoin="round">
        {thesis === "intact" && <path d={`M80 ${top - 2}v-20h24l-6 7 6 7H80`} fill={W.teal} />}
        {thesis === "review" && (
          <>
            <path d={`M80 ${top - 2}v-23l30 9-30 9`} fill={L.nowPlate} />
            <path d={`M87 ${top - 19}v5M87 ${top - 11.500}v.1`} fill="none" />
          </>
        )}
        {thesis === "breached" && <path d={`M80 ${top - 2}v-9l9-9 9 5M89 ${top - 20}l17 9-4 4 5 5-9-1-3 6-13-15`} fill={T.wax} />}
      </g>
      <path d="M0 151h160v25H0z" fill={W.sack} />
      <path d="M0 151h160" stroke={L.outline} strokeWidth="3" />
      {(moat === "wide" || moat === "narrow") && (
        <>
          <rect x={moat === "wide" ? 8 : 42} y="153" width={moat === "wide" ? 144 : 76} height={moat === "wide" ? 18 : 11} rx="6" fill={W.teal} stroke={L.outline} strokeWidth="2.500" />
          <path d={moat === "wide" ? "M22 162c5-4 9-4 14 0s9 4 14 0M70 162c5-4 9-4 14 0s9 4 14 0M112 162c5-4 9-4 14 0s9 4 14 0" : "M58 159c4-3 7-3 11 0s7 3 11 0 7-3 11 0"} fill="none" stroke={W.cream} strokeWidth="2.500" strokeLinecap="round" />
        </>
      )}
      {moat === "unsurveyed" && (
        <>
          <rect x="30" y="153" width="100" height="16" rx="8" fill={L.fogPlate} stroke={L.fogRim} strokeWidth="2.500" strokeDasharray="6 5" />
          <text x="80" y="167" textAnchor="middle" fontSize="15" fontWeight="800" fill={L.fogInk}>?</text>
        </>
      )}
    </svg>
  );
}
