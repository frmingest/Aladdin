import type { CSSProperties } from "react";
import { LABEL_TOKENS as L, SIGNBOARD_TOKENS as S, WINDOW_TOKENS as W, WOOD_TOKENS as D } from "../gameTokens";

/** The pieces every stall window shares: the colours as CSS variables, and the cloth on top. */
export type Cloth = "teal" | "yellow";

export const SHELL_VARS = {
  "--ww-plate": S.ground, "--ww-ink": S.ink, "--ww-soft": S.small, "--ww-line": L.outline, "--ww-edge": S.edge, "--ww-now": S.nowEdge, "--ww-now-ink": D.nowInk,
  "--ww-fog": S.fogGround, "--ww-fog-ink": S.fogInk, "--ww-fog-rim": S.fogEdge,
  "--ww-timber": W.timber, "--ww-timber-dark": W.timberDark, "--ww-timber-light": W.timberLight, "--ww-shade": W.shade,
  "--ww-deep": D.deep, "--ww-slate": W.slate, "--ww-slate-dark": W.slateDark, "--ww-brass": W.brass, "--ww-sack": W.sack, "--ww-well": D.well, "--ww-sky": W.sky, "--ww-water": W.teal,
} as CSSProperties;

const CLOTH: Record<Cloth, { main: string; dark: string }> = {
  teal: { main: W.teal, dark: W.tealDark },
  yellow: { main: W.yellow, dark: W.yellowDark },
};

export function Awning({ cloth }: { cloth: Cloth }) {
  const c = CLOTH[cloth];
  const n = 15;
  return (
    <svg className="ww-awning" viewBox={`0 0 ${n * 40} 66`} preserveAspectRatio="none" aria-hidden focusable="false">
      {Array.from({ length: n }, (_, i) => (
        <path key={i} d={`M${i * 40} 2h40v42a20 19 0 0 1 -40 0z`} fill={i % 2 === 0 ? c.main : W.cream} stroke={L.outline} strokeWidth="3" vectorEffect="non-scaling-stroke" />
      ))}
      <rect x="0" y="0" width={n * 40} height="12" fill={c.dark} stroke={L.outline} strokeWidth="3" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export const CrossArt = () => (
  <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden><path d="M4 4l12 12M16 4L4 16" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" /></svg>
);
