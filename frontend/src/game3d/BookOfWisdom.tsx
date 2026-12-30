import { useEffect, useRef } from "react";
import { PAGES } from "./starterPlanV5";
import type { PageId } from "./starterPlanV5";
import { STARTER_WORDS } from "./starterWordsV6";
import { SHOW_OF_PAGE } from "./libraryShow";
import { useTouchScreen } from "./useTouchScreen";
import { keyWords } from "./touchWordsV2";

const svg = { width: 44, height: 36, viewBox: "0 0 44 36", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinejoin: "round" as const };

/** The look each page taught, drawn small. Only the pages this build unlocks have one; the rest are never shown unlocked yet. */
function PageDrawing({ id }: { id: PageId }) {
  if (id === "walls") {
    return (
      <svg {...svg} aria-hidden>
        <path d="M6 32 V10 H10 V6 H14 V10 H18 V6 H22 V10 H26 V6 H30 V10 H34 V6 H38 V32 Z" />
        <path d="M6 18 H38 M6 25 H38 M16 10 V18 M28 10 V18 M12 18 V25 M22 18 V25 M32 18 V25 M16 25 V32 M28 25 V32" />
      </svg>
    );
  }
  if (id === "moat") {
    return (
      <svg {...svg} aria-hidden>
        <path d="M17 26 V8 H20 V5 H24 V8 H27 V26" />
        <path d="M3 30 Q8 26 13 30 T23 30 T33 30 T43 30" />
        <path d="M3 34 Q8 30 13 34 T23 34 T33 34 T43 34" />
      </svg>
    );
  }
  if (id === "room") {
    // A scale tipped toward worth: weights low on the left, one coin high on the right (#495).
    return (
      <svg {...svg} aria-hidden>
        <path d="M22 32 V8 M14 33 H30" />
        <path d="M6 12 L38 4" />
        <path d="M6 12 V20 M38 4 V12" />
        <path d="M1 20 H11 M33 12 H43" />
        <rect x="3" y="15" width="6" height="5" />
        <path d="M36 9 H40" />
      </svg>
    );
  }
  if (id === "storms") {
    // A cloud over a tower that still stands straight (#495).
    return (
      <svg {...svg} aria-hidden>
        <path d="M8 14 a5 5 0 0 1 5 -6 a7 7 0 0 1 13 -1 a5 5 0 0 1 8 5 a3 3 0 0 1 -1 6 H11 a3 3 0 0 1 -3 -4 Z" />
        <path d="M16 34 V24 H18 V22 H21 V24 H23 V22 H26 V24 H28 V34 Z" />
      </svg>
    );
  }
  if (id === "check") {
    // A bell on a post's arm, swung a little: the bell by the tower that rings when your "wrong if" comes true (#549).
    return (
      <svg {...svg} aria-hidden>
        <path d="M10 34 V6 H30" />
        <path d="M28 6 V10" />
        <path d="M22 22 Q22 12 28 11 Q34 12 34 22 Z" />
        <path d="M20 22 H36" />
        <path d="M28 22 V25" />
        <path d="M38 14 Q40 17 38 20 M41 12 Q44 17 41 22" />
      </svg>
    );
  }
  return null;
}

/** "Read a real tower" (#550): a library shelf with books on it (#610). */
function ShelfDrawing() {
  return (
    <svg {...svg} aria-hidden>
      <path d="M6 33 V4 H38 V33 M6 18 H38 M6 32 H38" />
      <path d="M11 18 V8 H15 V18 M15 10 H20 V18 M23 18 L26 8 L30 9 L27 18 M11 32 V23 H16 V32 M16 22 H20 V32" />
    </svg>
  );
}

/** An iron key: a learned page that opens a door wears it (#551). Shape and words, never colour alone. */
function KeyMark() {
  return (
    <svg width="22" height="14" viewBox="0 0 22 14" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden>
      <circle cx="5" cy="7" r="3.5" />
      <path d="M8.5 7 H20 M16 7 V11 M19 7 V10" />
    </svg>
  );
}

/** A closed clasp over a fogged page: shape and words say "not learned yet", never the fog alone. */
function Clasp() {
  return (
    <svg {...svg} aria-hidden>
      <rect x="12" y="15" width="20" height="16" rx="2" />
      <path d="M16 15 V10 a6 6 0 0 1 12 0 V15" />
      <path d="M22 21 V25" />
    </svg>
  );
}

/** A ribbon down the corner of a learned page. */
function Ribbon() {
  return (
    <svg width="14" height="26" viewBox="0 0 14 26" aria-hidden fill="currentColor">
      <path d="M1 0 H13 V25 L7 19 L1 25 Z" />
    </svg>
  );
}

/**
 * The Book of Wisdom (#494, spec section 4): one page per idea checked in practice, and a cover that is always open. A
 * learned page shows the look it taught, the one sentence, the Pip's fact behind it, the grown-up word and where to see it on
 * real towers. A locked page shows its title, a clasp and "Not learned yet". No number anywhere: no "3 of 5", no bar.
 * Opened as a dialog from the lectern in the yard, or from the Quests panel outside; the same keyboard path as the other
 * panels (focus moves in, Escape closes, focus goes back).
 */
export default function BookOfWisdom({
  pages,
  blocked,
  onClose,
  realRead = false,
  onShow,
  noTowers = false,
  keys = {},
}: {
  pages: readonly PageId[];
  blocked: boolean;
  onClose: () => void;
  /** The "Which walls?" card was answered (#550): the page "Read a real tower" is learned. */
  realRead?: boolean;
  /** "Show me" (#550): walk into your largest tower's library and ring the shelf. */
  onShow?: (page: keyof typeof SHOW_OF_PAGE) => void;
  /** No holdings at all: the page says your towers show this later, instead of a button. */
  noTowers?: boolean;
  /** Keys from the Book (#551), for a newcomer only: on a learned page that opens a door, which door (a key hangs by it). */
  keys?: Partial<Record<PageId, string>>;
}) {
  const touch = useTouchScreen();
  const b = STARTER_WORDS.book;
  const close = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    close.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.code !== "Escape") return;
      e.preventDefault();
      e.stopPropagation();
      onClose();
    };
    window.addEventListener("keydown", onKey, true);
    return () => {
      window.removeEventListener("keydown", onKey, true);
      opener?.focus();
    };
  }, [onClose]);
  return (
    <section
      role="dialog"
      aria-label={b.title}
      // Below the practice tag (on a phone it sits lower, under the toolbar), so a screenshot of the yard always says practice.
      className="g3d-panel g3d-slide absolute bottom-3 left-1/2 top-[12rem] z-40 w-[30rem] max-w-[94%] -translate-x-1/2 overflow-y-auto p-3 text-sm sm:top-[8rem]"
    >
      <header className="g3d-head">
        <h2>{b.title}</h2>
        <button ref={close} type="button" className="g3d-x [@media(pointer:coarse)]:min-h-[44px] [@media(pointer:coarse)]:min-w-[44px]" aria-label={b.close} onClick={onClose}>
          ×
        </button>
      </header>
      {/* Labelled practice wherever it opens: outside the yard it sits beside real towers (Faiz's decision 2). */}
      <p className="g3d-worldtag mt-2 inline-block">
        <span aria-hidden>🍋 </span>
        {STARTER_WORDS.tag}
      </p>
      <div className="g3d-card mt-2 text-center">
        {b.cover.map((l) => (
          <p key={l} className="leading-snug">
            {l}
          </p>
        ))}
      </div>
      {blocked && <p className="g3d-muted mt-2">{b.blocked}</p>}
      <ol className="mt-2 space-y-2">
        {PAGES.map((id) => {
          const p = b.pages[id];
          const learned = pages.includes(id) && !!p.lines;
          return (
            <li key={id} className="g3d-card relative flex gap-3">
              {/* Only the drawing is dimmed on a locked page: its words keep full contrast. */}
              <span className={`shrink-0 pt-1 text-ink ${learned ? "" : "opacity-60"}`}>{learned ? <PageDrawing id={id} /> : <Clasp />}</span>
              <div className="flex-1">
                <h3 className="font-semibold">
                  {p.title}
                  {learned && <span className="sr-only"> ({b.learned})</span>}
                </h3>
                {learned ? (
                  <>
                    {p.lines?.map((l) => (
                      <p key={l} className="leading-snug">
                        {l}
                      </p>
                    ))}
                    {p.fact && <p className="g3d-muted mt-1">{p.fact}</p>}
                    {p.grownUp && <p className="g3d-muted italic">{p.grownUp}</p>}
                    {p.real && <p className="g3d-muted mt-1">{keyWords(p.real, touch)}</p>}
                    {keys[id] && (
                      <p className="g3d-tag mt-1 flex items-center gap-1" data-testid="book-key">
                        <KeyMark />
                        {keys[id]}
                      </p>
                    )}
                    {id in SHOW_OF_PAGE &&
                      (onShow ? (
                        <button
                          type="button"
                          onClick={() => onShow(id as keyof typeof SHOW_OF_PAGE)}
                          className="g3d-btn mt-1 min-h-[44px] px-3 font-semibold"
                          aria-label={`${b.show}: ${p.title}`}
                        >
                          {b.show}
                        </button>
                      ) : noTowers ? (
                        <p className="g3d-muted mt-1 italic">{b.showNone}</p>
                      ) : null)}
                  </>
                ) : (
                  <p className="g3d-muted italic">{b.locked}</p>
                )}
              </div>
              {learned && (
                <span className="absolute right-2 top-0 text-caution">
                  <Ribbon />
                </span>
              )}
            </li>
          );
        })}
        {/* The page the "Which walls?" card earns (#550), after V4's six. Locked until the card is answered at a real tower's shelf. */}
        <li className="g3d-card relative flex gap-3">
          <span className={`shrink-0 pt-1 text-ink ${realRead ? "" : "opacity-60"}`}>{realRead ? <ShelfDrawing /> : <Clasp />}</span>
          <div className="flex-1">
            <h3 className="font-semibold">
              {b.realPage.title}
              {realRead && <span className="sr-only"> ({b.learned})</span>}
            </h3>
            {realRead ? (
              <>
                {b.realPage.lines?.map((l) => (
                  <p key={l} className="leading-snug">
                    {l}
                  </p>
                ))}
                {b.realPage.grownUp && <p className="g3d-muted italic">{b.realPage.grownUp}</p>}
              </>
            ) : (
              <p className="g3d-muted italic">{b.locked}</p>
            )}
          </div>
          {realRead && (
            <span className="absolute right-2 top-0 text-caution">
              <Ribbon />
            </span>
          )}
        </li>
      </ol>
    </section>
  );
}
