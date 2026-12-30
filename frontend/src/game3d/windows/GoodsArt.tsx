import type { GoodsShape, ShelfMark } from "../../lib/salGoods";
import { LABEL_TOKENS as L, ON_WOOD, WINDOW_TOKENS as W } from "../gameTokens";

/** Small marks for the categories: painted on the sign and stamped on the goods. 24 x 24, one path each. */
const MARK: Record<ShelfMark, string> = {
  all: "M4 4h7v7H4z M13 4h7v7h-7z M4 13h7v7H4z M13 13h7v7h-7z",
  drop: "M12 2c4 6 7 9 7 13a7 7 0 0 1-14 0c0-4 3-7 7-13z",
  coin: "M12 3a9 9 0 1 0 .01 0z M9.5 8.5h5v7h-5z",
  ship: "M11 2h2v3l7 7h-7v2h9l-3 7H5l-3-7h9z",
  fish: "M2 12c4-7 11-7 15-1l5-5v12l-5-5c-4 6-11 6-15-1z M7 10h2.4v2.4H7z",
  ingot: "M7 7h10l5 11H2z M9 10l-1.6 5h9.2L15 10z",
  gear: "M10 2h4v3l2 .9 2.2-2.1 2.8 2.8L18.900 8.800l.9 2.200H23v4h-3.200l-.9 2.200 2.100 2.200-2.800 2.800-2.200-2.100-2 .9v2h-4v-2l-2-.9-2.200 2.100L3 19.400l2.100-2.200L4.200 15H1v-4h3.200l.9-2.200L3 6.600l2.800-2.800L8 5.900l2-.9z M12 9.500a3.500 3.500 0 1 0 .01 0z",
  wheel: "M12 2a10 10 0 1 0 .01 0z M11 5v5L6.500 7.200A7 7 0 0 1 11 5z M13 5a7 7 0 0 1 4.500 2.200L13 10z M5.300 9.200 10 12l-4.700 2.800a7 7 0 0 1 0-5.600z M18.700 9.200a7 7 0 0 1 0 5.600L14 12z M11 14v5a7 7 0 0 1-4.500-2.200z M13 14l4.500 2.800A7 7 0 0 1 13 19z",
  leaf: "M9.500 3h5v6.500H21v5h-6.500V21h-5v-6.500H3v-5h6.500z",
  wave: "M2 9c3-4 5-4 8 0s5 4 8 0l4-2v4c-4 5-8 5-12 0-2-2.500-4-2.500-8 2z M2 17c3-4 5-4 8 0s5 4 8 0l4-2v3c-4 5-8 5-12 1-2-2-4-2-8 1z",
  bolt: "M13 2 4 14h6l-2 8 11-13h-7z",
  roof: "M12 3 1 12h3v9h6v-6h4v6h6v-9h3z",
  knot: "M12 3l3 6 6 3-6 3-3 6-3-6-6-3 6-3z",
};

export function MarkArt({ mark, size = 18 }: { mark: ShelfMark; size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden focusable="false"><path d={MARK[mark]} fill="currentColor" fillRule="evenodd" /></svg>
  );
}

const Stamp = ({ mark, x, y, s, color }: { mark: ShelfMark; x: number; y: number; s: number; color: string }) => (
  <path d={MARK[mark]} transform={`translate(${x - s / 2} ${y - s / 2}) scale(${s / 24})`} fill={color} fillRule="evenodd" />
);

/**
 * One company's goods. The shape and height are its size (`lib/salGoods.ts`); the stamp is its category. Drawn flat with an ink
 * line like the toon world, so a shelf of them needs no pictures.
 */
export function GoodsArt({ shape, height, mark }: { shape: GoodsShape; height: number; mark: ShelfMark }) {
  const line = { stroke: L.outline, strokeWidth: 3, strokeLinejoin: "round" as const, vectorEffect: "non-scaling-stroke" as const };
  const wide = shape === "chest" ? 128 : shape === "covered" ? 120 : 100;
  return (
    <svg viewBox={`-2 -2 ${wide + 4} 104`} height={height} width={(height * (wide + 4)) / 104} aria-hidden focusable="false" data-goods={shape}>
      {shape === "chest" && (
        <>
          <path d="M4 46V30C4 12 18 4 34 4h60c16 0 30 8 30 26v16z" fill={W.timberLight} {...line} />
          <path d="M4 46h120v52H4z" fill={W.timber} {...line} />
          <path d="M4 72h120" stroke={W.timberDark} strokeWidth="2.500" />
          <path d="M18 8.500V98M110 8.500V98" stroke={L.outline} strokeWidth="15" />
          <path d="M18 9V97M110 9V97" stroke={W.brass} strokeWidth="9" />
          <path d="M2 46h124" stroke={L.outline} strokeWidth="5" />
          <rect x="42" y="34" width="44" height="44" rx="7" fill={W.brass} {...line} />
          <Stamp mark={mark} x={64} y={56} s={29} color={L.ink} />
        </>
      )}
      {shape === "barrel" && (
        <>
          <path d="M18 4h64c14 28 14 66 0 94H18C4 70 4 32 18 4z" fill={W.timber} {...line} />
          <path d="M38 5c-7 28-7 64 0 92M62 5c7 28 7 64 0 92" stroke={W.timberDark} strokeWidth="2.500" fill="none" />
          <path d="M12 20h76M12 82h76" stroke={L.outline} strokeWidth="14" />
          <path d="M12 20h76M12 82h76" stroke={W.slateDark} strokeWidth="8" />
          <circle cx="50" cy="51" r="21" fill={L.plate} {...line} />
          <Stamp mark={mark} x={50} y={51} s={27} color={L.ink} />
        </>
      )}
      {shape === "sack" && (
        <>
          <path d="M36 26C10 44 2 98 14 98h72c12 0 4-54-22-72z" fill={W.sack} {...line} />
          <path d="M34 26 24 4c10 5 14 4 26 0 12 4 16 5 26 0L66 26z" fill={W.sack} {...line} />
          <path d="M31 26h38" stroke={L.outline} strokeWidth="11" strokeLinecap="round" />
          <path d="M32 26h36" stroke={W.leather} strokeWidth="6" strokeLinecap="round" />
          <Stamp mark={mark} x={50} y={64} s={36} color={W.timberDark} />
        </>
      )}
      {shape === "pouch" && (
        <>
          <path d="M34 36C6 48 0 98 22 98h56c22 0 16-50-12-62z" fill={W.leather} {...line} />
          <path d="M32 36 20 10l18 6 12-10 12 10 18-6-12 26z" fill={W.leather} {...line} />
          <path d="M30 37h40" stroke={L.outline} strokeWidth="12" strokeLinecap="round" />
          <path d="M31 37h38" stroke={W.brass} strokeWidth="6" strokeLinecap="round" />
          <Stamp mark={mark} x={50} y={69} s={40} color={L.plate} />
        </>
      )}
      {shape === "covered" && (
        <>
          <path d="M8 98C4 60 24 18 60 18s56 42 52 80l-12-7-13 7-14-7-13 7-13-7-14 7-13-7z" fill={L.fogPlate} strokeDasharray="7 5" {...line} stroke={L.fogRim} />
          <path d="M40 34c-10 16-14 34-15 50M82 36c9 14 12 32 13 46" stroke={L.fogRim} strokeWidth="2.500" fill="none" />
          <text x="60" y="76" textAnchor="middle" fontSize="46" fontWeight="800" fill={L.fogInk}>?</text>
        </>
      )}
    </svg>
  );
}

/** The flag that goes up on something you already watch. A flag and words, not only a colour. */
export function StreetFlag() {
  return (
    <svg className="ww-flag" viewBox="0 0 34 44" width="26" height="34" aria-hidden focusable="false">
      <path d="M6 3v40" stroke={ON_WOOD} strokeWidth="5" strokeLinecap="round" />
      <path d="M8 4h23l-6 8 6 8H8z" fill={W.teal} stroke={L.outline} strokeWidth="2.500" strokeLinejoin="round" />
    </svg>
  );
}
