import { useId } from "react";
import type { GateShape } from "../../lib/hypeGates";
import type { HeardFrom } from "../../lib/hype";
import { LABEL_TOKENS as L, WINDOW_TOKENS as W } from "../gameTokens";

/**
 * One gate in the wall. The status is the shape alone: portcullis up, halfway, down with a bar across, behind fog, or bricked
 * up. No status colour. `null` is the gate before any rumour is tested: an empty outline.
 */
export default function GateArt({ shape }: { shape: GateShape | null }) {
  const clip = useId();
  const arch = "M20 98V46a30 30 0 0 1 60 0v52z";
  const line = { stroke: L.outline, strokeWidth: 3.500, strokeLinejoin: "round" as const };
  const bars = (drop: number) => (
    <g transform={`translate(0 ${drop})`} stroke={L.outline} strokeLinecap="round">
      {[32, 44, 56, 68].map((x) => <path key={x} d={`M${x} -90V6l0 6`} strokeWidth="6" />)}
      {[-60, -38, -16].map((y) => <path key={y} d={`M18 ${y}h64`} strokeWidth="5" />)}
      {[32, 44, 56, 68].map((x) => <path key={`t${x}`} d={`M${x - 5} 6h10l-5 11z`} fill={L.outline} strokeWidth="1.500" />)}
    </g>
  );
  return (
    <svg className="ww-gate-art" viewBox="0 0 100 104" aria-hidden focusable="false" data-gate={shape ?? "blank"}>
      <defs><clipPath id={clip}><path d={arch} /></clipPath></defs>
      {shape === null ? (
        <path d={arch} fill="none" stroke={L.outline} strokeWidth="3" strokeDasharray="7 6" opacity="0.550" />
      ) : (
        <>
          <path d="M8 98V46a42 42 0 0 1 84 0v52z" fill={W.cream} {...line} />
          <path d="M50 4v13M21 17l9 10M79 17l-9 10M8 48h12M92 48H80M8 74h12M92 74H80" stroke={L.outline} strokeWidth="2.500" />
          <path d={arch} fill={shape === "bricked" ? W.slate : shape === "barred" ? W.iron : shape === "fog" ? L.fogPlate : W.sky} {...line} />
          <g clipPath={`url(#${clip})`}>
            {(shape === "up" || shape === "half") && <path d="M20 98V82c14-8 44-8 60 0v16z" fill={W.sack} stroke={L.outline} strokeWidth="2.500" />}
            {shape === "up" && bars(16)}
            {shape === "half" && bars(50)}
            {shape === "barred" && <g opacity="0.950"><rect x="20" y="10" width="60" height="90" fill={W.slateDark} />{bars(86)}</g>}
            {shape === "bricked" && (
              <path d="M20 34h60M20 50h60M20 66h60M20 82h60M36 34v16M62 34v16M48 50v16M30 66v16M66 66v16M46 82v16M50 16v18" stroke={L.outline} strokeWidth="2.500" />
            )}
          </g>
          {shape === "barred" && (
            <>
              <path d="M6 62h88" stroke={L.outline} strokeWidth="17" strokeLinecap="round" />
              <path d="M7 62h86" stroke={W.timberLight} strokeWidth="10" strokeLinecap="round" />
            </>
          )}
          {shape === "fog" && (
            <>
              <path d="M4 98C-4 84 6 72 18 74 14 56 32 46 42 54c4-16 28-16 32 0 14-6 26 8 18 20 12 2 14 18 4 24z" fill={L.fogPlate} stroke={L.fogRim} strokeWidth="3" strokeDasharray="7 5" />
              <text x="50" y="92" textAnchor="middle" fontSize="34" fontWeight="800" fill={L.fogInk}>?</text>
            </>
          )}
          <path d="M2 99h96" stroke={L.outline} strokeWidth="4" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
}

const FACE: Record<HeardFrom, string> = {
  "a friend": "M12 3a5 5 0 1 1-.01 0z M3 21c0-6 4-8 9-8s9 2 9 8z",
  Reddit: "M3 4h18v12h-9l-5 5v-5H3z M7 8h10v2H7z M7 11.500h7v2H7z",
  "a newsletter": "M2 5h20v14H2z M4.500 7l7.500 6 7.500-6z",
  "social media": "M3 9h5l10-6v18l-10-6H3z M20 9h2v6h-2z",
  "a podcast": "M9 2h6v11H9z M5 9h2v4a5 5 0 0 0 10 0V9h2v4a7 7 0 0 1-6 6.900V22h-2v-2.100A7 7 0 0 1 5 13z",
  "somewhere else": "M12 2C6 2 5 8 5 12L2 21h20l-3-9c0-4-1-10-7-10z M8.500 9h7v4h-7z",
};

export function WhisperArt({ who }: { who: HeardFrom }) {
  return <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden focusable="false"><path d={FACE[who]} fill="currentColor" fillRule="evenodd" /></svg>;
}
