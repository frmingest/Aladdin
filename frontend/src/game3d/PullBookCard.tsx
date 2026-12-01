import { useEffect, useRef } from "react";
import type { DecisionRecord } from "../lib/types";
import { lookBackOwed } from "./pullBook";
import type { TodayFlag } from "./pullBook";
import { PULL_BOOK_WORDS, flagWords } from "./pullBookWordsV1";

const svg = { width: 34, height: 30, viewBox: "0 0 34 30", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinejoin: "round" as const };

/**
 * Today's flag, drawn by shape so it never rests on colour (#551): whole and flying, half-way down (due a look), torn (a wire
 * rang), or a "?" on a bare pole when there is no flag to show.
 */
function FlagMark({ flag }: { flag: TodayFlag | null }) {
  if (flag === "intact") {
    return (
      <svg {...svg} aria-hidden>
        <path d="M6 28 V3" />
        <path d="M6 4 H28 L24 10 L28 16 H6 Z" />
      </svg>
    );
  }
  if (flag === "review") {
    return (
      <svg {...svg} aria-hidden>
        <path d="M6 28 V3" />
        <path d="M6 13 H26 L22 18 L26 23 H6 Z" />
      </svg>
    );
  }
  if (flag === "breached") {
    return (
      <svg {...svg} aria-hidden>
        <path d="M6 28 V3" />
        <path d="M6 4 H22 L18 7 L23 10 L17 13 L21 16 H6 Z" />
      </svg>
    );
  }
  // An older book: the flag on the pole belongs to a newer why, so this pole is bare.
  if (flag !== null && typeof flag === "object") {
    return (
      <svg {...svg} aria-hidden>
        <path d="M6 28 V3" />
      </svg>
    );
  }
  return (
    <svg {...svg} aria-hidden>
      <path d="M6 28 V3" />
      <path d="M15 9 a4 4 0 1 1 5 4 q-2 1 -2 4 M18 21 v1" />
    </svg>
  );
}

/**
 * The pulled book (#551): your old why, its "wrong if", and today's flag on that tower, side by side. A small parchment card
 * at the bottom, so the shelves and the pulled book stay in view. Selecting acts: "Next book" pulls the next one, "Read the
 * whole Hall" opens the Hall of Records page, the cross puts the book back. Focus lands on the book's title; Escape puts it
 * back. The why and the "wrong if" are your own words from the journal, shown as written.
 */
export default function PullBookCard({
  record,
  flag,
  canNext,
  onNext,
  onReadAll,
  onClose,
}: {
  record: DecisionRecord;
  flag: TodayFlag | null;
  canNext: boolean;
  onNext: () => void;
  onReadAll: () => void;
  onClose: () => void;
}) {
  const w = PULL_BOOK_WORDS;
  const head = useRef<HTMLHeadingElement>(null);
  // Focus moves in, and goes back to what had it (the world or a control) when the book is put back.
  useEffect(() => {
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    return () => opener?.focus();
  }, []);
  useEffect(() => {
    head.current?.focus();
  }, [record.id]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code !== "Escape") return;
      e.preventDefault();
      e.stopPropagation();
      onClose();
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [onClose]);
  return (
    <section
      role="dialog"
      aria-modal="false"
      aria-label={record.company_name}
      data-testid="pulled-book"
      className="g3d-panel g3d-slide absolute bottom-16 left-1/2 z-30 w-[28rem] max-w-[94%] -translate-x-1/2 space-y-2 p-3 text-sm"
    >
      <header className="g3d-head">
        <h2 ref={head} tabIndex={-1} className="outline-none">
          <span aria-hidden>📕 </span>
          {record.company_name}
        </h2>
        <button type="button" className="g3d-x [@media(pointer:coarse)]:min-h-[44px] [@media(pointer:coarse)]:min-w-[44px]" aria-label={w.close} onClick={onClose}>
          ×
        </button>
      </header>
      <p className="g3d-muted">
        {w.written(record.decided_on)}
        {lookBackOwed(record) && <span className="g3d-tag ml-2"><span aria-hidden>🎗 </span>{w.owed}</span>}
      </p>
      <div className="grid gap-2 sm:grid-cols-[1fr_auto]">
        <div className="g3d-card">
          <p className="g3d-tag">{w.then}</p>
          <p className="line-clamp-4 leading-snug">{record.thesis}</p>
          <p className="g3d-tag mt-1">{w.wrongIf}</p>
          <p className={`line-clamp-2 leading-snug ${record.invalidation ? "" : "g3d-muted italic"}`}>{record.invalidation || w.noWrongIf}</p>
        </div>
        <div className="g3d-card flex flex-col items-center text-center sm:w-36" data-testid="pulled-book-flag">
          <p className="g3d-tag">{w.today}</p>
          <FlagMark flag={flag} />
          <p className="leading-snug">{flagWords(flag)}</p>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        {canNext && (
          <button type="button" onClick={onNext} className="g3d-btn min-h-[44px] flex-1 px-3 font-semibold">
            {w.next}
          </button>
        )}
        <button type="button" onClick={onReadAll} className="g3d-btn min-h-[44px] flex-1 px-3">
          {w.readAll}
        </button>
      </div>
    </section>
  );
}
