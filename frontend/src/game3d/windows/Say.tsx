import ObjectArtImage from "../../components/ObjectArtImage";
import { LABEL_TOKENS as L, WINDOW_TOKENS as W } from "../gameTokens";

/** What the person behind the counter says: a cream speech plate, one line, with a smaller second line when a fact needs it. */
export function Say({ line, small = null }: { line: string; small?: string | null }) {
  return (
    <div className="ww-say" role="status" aria-live="polite">
      <p>{line}</p>
      {small && <p className="ww-say-small">{small}</p>}
    </div>
  );
}

/** The runners are out: a raven on the counter and a clock. The bird bobs only when motion is allowed. */
export function RavenRun({ seconds }: { seconds: number }) {
  return (
    <div className="ww-raven">
      <ObjectArtImage id="raven" width={120} fallback={<span aria-hidden />} />
      <span className="ww-tag tabular">{seconds} s</span>
    </div>
  );
}

/** The rope across the counter on a sample day: look, don't touch. The words say it too. */
export function Rope() {
  return (
    <svg className="ww-rope" viewBox="0 0 600 80" preserveAspectRatio="none" aria-hidden focusable="false">
      {[L.outline, W.sack].map((c, i) => <path key={c} d="M0 10Q150 105 300 10Q450 105 600 10" fill="none" stroke={c} strokeWidth={i === 0 ? 15 : 8} vectorEffect="non-scaling-stroke" />)}
      <rect x="296" y="0" width="8" height="24" rx="2" fill={W.brass} stroke={L.outline} strokeWidth={3} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
