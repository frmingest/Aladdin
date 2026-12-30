import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { LAND_PLAIN_WORDS as W } from "./landPlainWordsV2";
import { landPlainRows } from "./landPlain";
import type { PlainTower } from "./landPlain";
import type { TowerFog } from "../lib/survey";

/**
 * A holding's own Plain view (#550): the same facts as its library (the name plate and the shelves) and the four survey
 * checks, as plain labelled lines, for anyone who would rather read than look, and for screen readers. A link goes on to the whole fortress,
 * plain. The same keyboard path as the other panels: focus moves in, Escape closes, focus goes back.
 */
export default function LandPlainPanel({ tower, survey, sample, onClose }: { tower: PlainTower; survey: TowerFog | null; sample: boolean; onClose: () => void }) {
  const close = useRef<HTMLButtonElement>(null);
  // Read through a ref: the page passes a new function on every draw, and that must not pull focus back to the close button.
  const leave = useRef(onClose);
  useEffect(() => {
    leave.current = onClose;
  }, [onClose]);
  useEffect(() => {
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    close.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.code !== "Escape") return;
      e.preventDefault();
      leave.current();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      opener?.focus();
    };
  }, []);
  const title = W.title(tower.name);
  return (
    <aside
      aria-label={title}
      data-testid="land-plain"
      className="g3d-panel g3d-slide absolute bottom-3 left-3 top-[7.5rem] z-30 md:top-[6.25rem] w-80 max-w-[94%] overflow-y-auto p-3 text-sm"
    >
      <header className="g3d-head">
        <h2>{title}</h2>
        <button ref={close} type="button" className="g3d-x [@media(pointer:coarse)]:min-h-[44px] [@media(pointer:coarse)]:min-w-[44px]" aria-label={W.close} onClick={onClose}>
          ×
        </button>
      </header>
      <p className="g3d-muted mt-1">
        {tower.ticker}. {sample ? W.sample : W.intro}
      </p>
      <dl className="mt-2 space-y-1">
        {landPlainRows(tower, survey).map((r) => (
          <div key={r.key} className="g3d-card">
            <dt className="g3d-tag">{r.label}</dt>
            {r.values.map((v, i) => (
              <dd key={i} className={i === 0 ? "" : "g3d-muted"}>
                {v}
              </dd>
            ))}
          </div>
        ))}
      </dl>
      <Link to="/fortress" className="g3d-btn mt-2 inline-block px-3 py-1.5">
        {W.whole}
      </Link>
    </aside>
  );
}
