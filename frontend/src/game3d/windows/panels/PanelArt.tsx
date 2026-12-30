import type { ReactNode } from "react";
import type { RealmTone } from "../../../lib/realmVerdict";
import { LABEL_TOKENS as L, ON_WOOD, TOUCH_TOKENS as T, WINDOW_TOKENS as W } from "../../gameTokens";
import type { PlaceId } from "../../parity3d";
import "./panels.css";

/** The small windows' drawings (2026-12-29, #595). Flat shapes with one ink line; every state has its own shape, never only a colour. */
const line = { stroke: L.outline, strokeWidth: 2.5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
/** A line with nothing filled behind it, drawn straight on the wood: the dark outline would vanish there (#615). */
const bare = { ...line, stroke: ON_WOOD };

function Art({ w, h, size, children }: { w: number; h: number; size: number; children: ReactNode }) {
  return <svg viewBox={`0 0 ${w} ${h}`} width={(size * w) / h} height={size} aria-hidden focusable="false" className="shrink-0">{children}</svg>;
}

/** One holding's written reason: a rolled scroll with a wax seal, or an empty dashed place. */
export function ScrollArt({ written, size = 34 }: { written: boolean; size?: number }) {
  return (
    <Art w={24} h={34} size={size}>
      {written ? (
        <>
          <path d="M4.500 7h15v20h-15z" fill={W.paper} {...line} />
          <path d="M2 3h20v4H2zM2 27h20v4H2z" fill={W.sack} {...line} />
          <circle cx="12" cy="17" r="4.500" fill={T.wax} {...line} strokeWidth={2} />
        </>
      ) : (
        <path d="M6 5h12v24H6z" fill={L.fogPlate} stroke={L.fogRim} strokeWidth="2" strokeDasharray="4 3" />
      )}
    </Art>
  );
}

/** One place per holding, the written ones first. The count is always said in words beside it. */
export function ScrollRack({ written, total }: { written: number; total: number }) {
  return (
    <div className="pw-rack" data-written={written} data-total={total} aria-hidden>
      {Array.from({ length: total }, (_, i) => <ScrollArt key={i} written={i < written} size={total > 16 ? 22 : 32} />)}
    </div>
  );
}

/** An old entry as a book: a ribbon when a look-back is due, a dashed page when the wrong-if line was never written. */
export function BookArt({ due, gap, size = 74 }: { due: boolean; gap: boolean; size?: number }) {
  return (
    <Art w={60} h={74} size={size}>
      <path d="M8 6h44v58H8z" fill={W.leather} {...line} />
      <path d="M8 6h8v58H8z" fill={W.timberDark} {...line} />
      <path d="M23 17h22v9H23z" fill={W.sack} {...line} strokeWidth={2} />
      {gap ? <path d="M22 34h24v20H22z" fill={L.fogPlate} stroke={L.fogRim} strokeWidth="2" strokeDasharray="4 3" /> : <path d="M23 36h22M23 43h22M23 50h14" fill="none" {...line} strokeWidth={2} stroke={W.sack} />}
      {due && <path d="M36 60h10v13l-5-4-5 4z" fill={T.wax} {...line} strokeWidth={2} />}
    </Art>
  );
}

/** A quill for "why", a wire between two pegs for "what proves me wrong". Plain tools: nothing here is judged yet. */
export const QuillArt = () => <Art w={28} h={28} size={24}><path d="M5 24C8 12 14 5 25 3c0 10-6 16-16 17z" fill={W.paper} {...line} /><path d="M4 26L16 12" fill="none" {...bare} /></Art>;
export const WireArt = () => <Art w={28} h={28} size={24}><path d="M4 8h4v16H4zM20 8h4v16h-4z" fill={W.timberLight} {...bare} strokeWidth={2} /><path d="M8 14c4 4 8 4 12 0" fill="none" {...bare} /></Art>;

export function LampArt() {
  return (
    <Art w={48} h={34} size={26}>
      <path d="M12 17c0-5 5-8 11-8s10 3 12 7l10-5c-1 8-6 13-13 15H17c-7-1-12-5-14-11 4-2 8-1 9 2z" fill={W.brass} {...line} />
      <path d="M15 31h18M23 9V4" fill="none" {...bare} strokeWidth={4} />
    </Art>
  );
}

export const SealArt = () => <Art w={24} h={24} size={22}><path d="M12 2l3 2 4 0 1 4 2 4-2 4-1 4-4 0-3 2-3-2-4 0-1-4-2-4 2-4 1-4 4 0z" fill={T.wax} {...line} strokeWidth={2} /><path d="M8 12l3 3 5-6" fill="none" stroke={T.waxInk} strokeWidth="2.500" strokeLinecap="round" /></Art>;

/** One sign of the whole fortress as a flag on a pole: up, half down, snapped, or a "?" in fog. The same language as the towers' flags. */
export function PennantArt({ tone, size = 32, onWood = false }: { tone: RealmTone; size?: number; onWood?: boolean }) {
  const edge = onWood ? bare : line;
  return (
    <Art w={36} h={40} size={size}>
      {tone === "unknown" ? (
        <>
          <path d="M6 4h24v20H6z" fill={L.fogPlate} stroke={L.fogRim} strokeWidth="2" strokeDasharray="4 3" />
          <text x="18" y="20" textAnchor="middle" fontSize="16" fontWeight="800" fill={L.fogInk}>?</text>
        </>
      ) : tone === "bad" ? (
        <path d="M8 38V20l10-10 13 8-5 4 5 7-11-2-3-9" fill={T.wax} {...edge} />
      ) : (
        <>
          <path d="M8 38V3" fill="none" {...edge} />
          {tone === "good" ? <path d="M8 4h24l-6 7 6 7H8z" fill={W.teal} {...edge} /> : <path d="M8 17c8 1 12 4 13 9l1 9c-6-4-10-4-14-4z" fill={W.yellow} {...edge} />}
        </>
      )}
    </Art>
  );
}

const PLACE: Record<PlaceId, ReactNode> = {
  practice: <><path d="M10 44V20h6v24M40 44V20h6v24M6 14h44v7H6z" fill={W.timberLight} {...line} /><ellipse cx="28" cy="8" rx="9" ry="6" fill={W.yellow} {...line} /></>,
  fortress: <><path d="M8 44V14h6v5h6v-5h6v30M30 44V14h6v5h6v-5h6v30" fill={W.slate} {...line} /><path d="M18 44V26h20v18z" fill={W.slate} {...line} /><path d="M24 44v-8a4 4 0 0 1 8 0v8z" fill={L.outline} /></>,
  market: <><path d="M10 22v22h36V22" fill={W.timberLight} {...line} /><path d="M6 10h44v10a5 5 0 0 1-9 0 5 5 0 0 1-9 0 5 5 0 0 1-9 0 5 5 0 0 1-9 0 5 5 0 0 1-8 0z" fill={W.teal} {...line} /><path d="M8 34h40" {...line} /></>,
  town: <><path d="M6 44V26l11-10 11 10v18z" fill={W.cream} {...line} /><path d="M28 44V20l11-12 11 12v24z" fill={W.sack} {...line} /><path d="M14 44v-9h6v9M36 44v-9h6v9" fill={W.timberDark} {...line} /></>,
  townhall: <><path d="M8 44V24h40v20z" fill={W.cream} {...line} /><path d="M4 24L28 8l24 16z" fill={W.yellow} {...line} /><path d="M16 44V28M24 44V28M32 44V28M40 44V28" {...line} /></>,
  workshop: <><path d="M8 44V22l14-8v8l14-8v8l12-7v29z" fill={W.leather} {...line} /><path d="M14 30h8v7h-8zM30 30h8v7h-8z" fill={W.sack} {...line} /></>,
  keep: <><path d="M14 44V12h5v5h6v-5h6v5h6v-5h5v32z" fill={W.slateDark} {...line} /><path d="M28 12V3h11l-3 3 3 3H28" fill={W.teal} {...line} /><path d="M24 44v-9a4 4 0 0 1 8 0v9z" fill={L.outline} /></>,
  mint: <><path d="M8 44V24h40v20z" fill={W.iron} {...line} /><circle cx="28" cy="16" r="11" fill={W.brass} {...line} /><path d="M28 10v12M24 13h8" {...line} /></>,
};
export const PlaceArt = ({ place }: { place: PlaceId }) => <Art w={56} h={48} size={44}>{PLACE[place]}</Art>;
