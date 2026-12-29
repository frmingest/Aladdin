import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { storePath } from "../../lib/marketplace";
import {
  CURRENCIES,
  DEMO_LINE,
  DUPLICATE_LINE,
  FAILED_ADD_LINE,
  addedLine,
  addedMood,
  addingLine,
  captureLine,
  captureMood,
  captureProgressLine,
  captureStartLine,
  checkTicker,
  hintText,
  introLine,
  type Mood,
} from "../../lib/salesRep";
import {
  BACK_TO_SHELVES_LABEL,
  SHELVES_EMPTY_LINE,
  SHELVES_ERROR_LINE,
  STOCKING_LINE,
  shopIntroLine,
} from "../../lib/salShop";
import type { Watchlist, WatchlistRow } from "../../lib/types";
import { CoinBurst, RunnerStrip } from "./SalesRepArt";
import SalPortrait from "./SalPortrait";
import SalesShop from "./SalesShop";
import { useSalBooth } from "./useSalBooth";

/**
 * Sal's booth as a pop-up on the flat Marketplace (/game3d draws its own window, game3d/windows/SalWindow). One short conversation:
 *   shop (pick a company from the shelves) or form (type a ticker) → adding → added (price check) → [Newsweb runners → done]
 * The shelves (2026-11-11) are the Oslo ticker catalogue the PC worker stocks; the typed form stays for anything not
 * on them (other exchanges) and for a shelf that is empty or unreachable.
 * The only writes are the ones the Watchlist page already makes: add a company to the watchlist,
 * and fetch its reports from Oslo Børs Newsweb. Nothing is bought or sold. Sal's words are in
 * lib/salesRep.ts; this file only draws and sequences them.
 */

const reducedMotion = (): boolean => typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Types a line out like a speech bubble. Instant under reduced motion; press the bubble to finish. */
function useTypewriter(text: string): { shown: string; finish: () => void } {
  const [n, setN] = useState(() => (reducedMotion() ? text.length : 0));
  useEffect(() => {
    if (reducedMotion()) {
      setN(text.length);
      return;
    }
    setN(0);
    const id = window.setInterval(() => {
      setN((v) => {
        if (v >= text.length) {
          window.clearInterval(id);
          return v;
        }
        return v + 2;
      });
    }, 16);
    return () => window.clearInterval(id);
  }, [text]);
  return { shown: text.slice(0, n), finish: () => setN(text.length) };
}

export function Bubble({ text, mood }: { text: string; mood: Mood }) {
  const { shown, finish } = useTypewriter(text);
  return (
    <div className={`market-bubble sal-bubble sal-bubble-${mood}`} onClick={finish} role="presentation">
      {/* The full line is announced once; the typed copy is for the eyes. */}
      <p className="sr-only" aria-live="polite">
        {text}
      </p>
      <p aria-hidden className="text-[0.95rem] leading-relaxed">
        {shown}
        {shown.length < text.length && <span className="sal-caret">▍</span>}
      </p>
    </div>
  );
}

const hintTone = (kind: string): string => (kind === "oslo" ? "text-[#7fe0a0]" : kind === "fix_oslo" || kind === "invalid" || kind === "no_suffix" ? "text-[#f2c98a]" : "text-[#cdbb97]");

export default function SalesRepDialog({
  demoMode,
  rows,
  onClose,
  onAdded,
}: {
  demoMode: boolean;
  /** The street as loaded, to catch a ticker that already has a stall. */
  rows: WatchlistRow[];
  onClose: () => void;
  /** Called with the freshly priced watchlist so the street can update without a second load. */
  onAdded: (list: Watchlist) => void;
}) {
  const {
    phase, setPhase, catalogue, formNote, tickerRaw, setTickerRaw, name, setName, currency, setCurrency, setCurrencyTouched, formError, created,
    hasPrice, priceChecking, summary, tick, elapsed, burstKey, seed, check, taken, canSubmit, submit, pickFromShelf, sendRunners, another, duplicateName,
  } = useSalBooth({ demoMode, rows, onAdded });

  const busy = phase === "adding";
  const close = useCallback(() => {
    if (!busy) onClose();
  }, [busy, onClose]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [close]);

  // What Sal says, and how he looks while saying it.
  let mood: Mood = "pitch";
  let line = introLine(seed);
  if (phase === "shop") {
    line = demoMode ? DEMO_LINE : shopIntroLine(seed);
    mood = demoMode ? "think" : "pitch";
  } else if (phase === "form") {
    if (demoMode) {
      line = DEMO_LINE;
      mood = "think";
    } else if (formError) {
      line = FAILED_ADD_LINE(formError);
      mood = "oops";
    } else if (formNote) {
      line = formNote === "empty" ? SHELVES_EMPTY_LINE : SHELVES_ERROR_LINE;
      mood = "think";
    }
  } else if (phase === "adding") {
    mood = "think";
    line = addingLine(seed);
  } else if (phase === "added" && created) {
    const facts = { name: created.name, ticker: created.ticker, owned: created.owned, hasPrice, oslo: checkTicker(created.ticker).oslo };
    mood = addedMood(facts);
    line = addedLine(facts, seed);
  } else if (phase === "duplicate") {
    mood = "think";
    line = DUPLICATE_LINE(duplicateName);
  } else if (phase === "capturing") {
    mood = "pitch";
    line = tick === 0 ? captureStartLine(seed) : captureProgressLine(tick - 1);
  } else if (phase === "done" && summary) {
    mood = captureMood(summary.outcome);
    line = captureLine(summary);
  }

  const storeTo = created ? storePath(created.holding_id) : null;
  const oslo = created ? checkTicker(created.ticker).oslo : false;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
      <button type="button" aria-label="Close Sal's booth" className="absolute inset-0 bg-black/70" onClick={close} tabIndex={-1} />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Sal's booth"
        className={`sal-panel relative w-full ${phase === "shop" ? "max-w-4xl" : "max-w-2xl"}`}
        // In /game3d the world listens for letters on the window (A walks, M toggles sound, Q/T/G open panels).
        // Typing in the shop's search after tapping a shelf chip must not reach them. Escape and Ctrl/Cmd combos still pass.
        onKeyDown={(e) => {
          if (e.key !== "Escape" && !e.ctrlKey && !e.metaKey && !e.altKey) e.stopPropagation();
        }}
      >
        <div className="sal-panel-head">
          <span className="font-display text-sm tracking-wide text-[#f2d16b]">SAL&rsquo;S BOOTH · NEW STALLS &amp; NEWS RUNS</span>
          <button type="button" aria-label="Close" onClick={close} disabled={busy} className="sal-x">
            ✕
          </button>
        </div>

        {phase === "shop" ? (
          <div className="space-y-3 p-4 sm:p-5">
            <div className="flex items-center gap-3 sm:gap-4">
              <div className="w-[84px] shrink-0 sm:w-[96px]">
                <div className="sal-figure">
                  <SalPortrait mood={mood} size={96} className="h-auto w-full" />
                </div>
              </div>
              <div className="min-w-0 flex-1">
                <Bubble key={`${phase}-${mood}`} text={line} mood={mood} />
              </div>
            </div>
            {catalogue ? (
              <SalesShop catalogue={catalogue} taken={taken} disabled={demoMode} onPick={pickFromShelf} onTypeInstead={() => setPhase("form")} />
            ) : (
              <p className="sal-status" role="status">
                <span className="sal-spin" aria-hidden /> {STOCKING_LINE}
              </p>
            )}
          </div>
        ) : (
        <div className="grid gap-3 p-4 sm:grid-cols-[150px_1fr] sm:gap-5 sm:p-5">
          <div className="relative mx-auto w-[120px] sm:w-[150px]">
            <div className="sal-figure">
              <SalPortrait mood={mood} size={150} className="h-auto w-full" />
            </div>
            {burstKey > 0 && (phase === "added" || phase === "done") && <CoinBurst key={burstKey} />}
          </div>

          <div className="min-w-0 space-y-3">
            <Bubble key={`${phase}-${mood}-${tick}`} text={line} mood={mood} />

            {phase === "form" && (
              <form onSubmit={submit} className="space-y-3" aria-label="Open a new stall">
                <label className="sal-label">
                  Ticker (Yahoo Finance symbol)
                  <input
                    className="sal-input uppercase"
                    value={tickerRaw}
                    onChange={(e) => setTickerRaw(e.target.value)}
                    placeholder="EQNR.OL"
                    autoFocus
                    autoCapitalize="characters"
                    autoComplete="off"
                    spellCheck={false}
                    disabled={demoMode}
                    aria-describedby="sal-ticker-hint"
                  />
                </label>
                <p id="sal-ticker-hint" className={`text-xs leading-snug ${hintTone(check.kind)}`}>
                  {hintText(check)}{" "}
                  {check.kind === "fix_oslo" && check.suggestion && (
                    <button type="button" className="sal-link font-semibold" onClick={() => setTickerRaw(check.suggestion!)}>
                      Use {check.suggestion}
                    </button>
                  )}{" "}
                  <a className="sal-link" href="https://finance.yahoo.com/lookup" target="_blank" rel="noopener noreferrer">
                    Look it up on Yahoo Finance ↗
                  </a>
                </p>

                <div className="grid gap-3 sm:grid-cols-[1fr_110px]">
                  <label className="sal-label">
                    Company name
                    <input className="sal-input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Equinor ASA" maxLength={120} autoComplete="off" disabled={demoMode} />
                  </label>
                  <label className="sal-label">
                    Currency
                    <select
                      className="sal-input"
                      value={currency}
                      onChange={(e) => {
                        setCurrency(e.target.value);
                        setCurrencyTouched(true);
                      }}
                      disabled={demoMode}
                    >
                      <option value="">Pick…</option>
                      {CURRENCIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button type="submit" className="sal-btn" disabled={!canSubmit}>
                    Open the stall
                  </button>
                  {catalogue && (
                    <button type="button" className="sal-btn-ghost" onClick={() => setPhase("shop")}>
                      {BACK_TO_SHELVES_LABEL}
                    </button>
                  )}
                  <button type="button" className="sal-btn-ghost" onClick={close}>
                    Not today
                  </button>
                  {!demoMode && check.kind === "fix_oslo" && <span className="text-xs text-[#f2c98a]">Fix the symbol first.</span>}
                </div>
              </form>
            )}

            {phase === "adding" && (
              <p className="sal-status" role="status">
                <span className="sal-spin" aria-hidden /> Building the stall…
              </p>
            )}

            {phase === "added" && (
              <div className="space-y-3">
                {priceChecking && (
                  <p className="sal-status" role="status">
                    <span className="sal-spin" aria-hidden /> Checking the ticker tape for a price…
                  </p>
                )}
                <div className="flex flex-wrap gap-2">
                  {oslo && (
                    <button type="button" className="sal-btn" onClick={sendRunners} autoFocus>
                      Send the runners to Newsweb!
                    </button>
                  )}
                  {storeTo && (
                    <Link to={storeTo} className={oslo ? "sal-btn-ghost" : "sal-btn"} onClick={onClose}>
                      Enter the store
                    </Link>
                  )}
                  <button type="button" className="sal-btn-ghost" onClick={another}>
                    {oslo ? "Later. Another stall" : "Another stall"}
                  </button>
                </div>
              </div>
            )}

            {phase === "duplicate" && (
              <div className="flex flex-wrap gap-2">
                {storeTo && (
                  <Link to={storeTo} className="sal-btn" onClick={onClose} autoFocus>
                    Enter the store
                  </Link>
                )}
                <button type="button" className="sal-btn-ghost" onClick={another}>
                  Try another ticker
                </button>
              </div>
            )}

            {phase === "capturing" && (
              <div className="space-y-2" role="status">
                <RunnerStrip />
                <div className="sal-bar" aria-hidden>
                  <span />
                </div>
                <p className="text-xs text-[#cdbb97]">
                  {elapsed}s out. Big companies take a minute or two. You can close this: the runners keep going and the reports land on the holding page.
                </p>
              </div>
            )}

            {phase === "done" && summary && (
              <div className="space-y-3">
                {(summary.outcome === "captured" || summary.outcome === "up_to_date") && (
                  <dl className="flex flex-wrap gap-2 text-xs" aria-label="What the runners brought back">
                    {[
                      ["Annual reports", summary.annualCount],
                      ["Half-year reports", summary.halfYearCount],
                      ["New today", summary.newlyImported],
                    ].map(([k, v]) => (
                      <div key={k as string} className="sal-chip">
                        <dt>{k}</dt>
                        <dd className="tabular">{v}</dd>
                      </div>
                    ))}
                  </dl>
                )}
                {summary.notes.length > 0 && (
                  <ul className="space-y-0.5 text-xs text-[#f2c98a]">
                    {summary.notes.slice(0, 4).map((n) => (
                      <li key={n}>{n}</li>
                    ))}
                  </ul>
                )}
                <div className="flex flex-wrap gap-2">
                  {storeTo && (
                    <Link to={storeTo} className="sal-btn" onClick={onClose} autoFocus>
                      Enter the store
                    </Link>
                  )}
                  {created && (
                    <Link to={`/holdings/${created.holding_id}`} className="sal-btn-ghost" onClick={onClose}>
                      Open the holding page
                    </Link>
                  )}
                  {summary.outcome === "failed" && (
                    <button type="button" className="sal-btn-ghost" onClick={sendRunners}>
                      Send them again
                    </button>
                  )}
                  <button type="button" className="sal-btn-ghost" onClick={another}>
                    Another stall
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
        )}

        <p className="border-t border-[#3b2a16] px-4 py-2 text-[0.7rem] leading-snug text-[#a8977a] sm:px-5">
          Sal is an invented character, not a real person. He opens stalls and fetches filings; he never tells you what to buy or sell, and nothing here trades anything. Newsweb reports are free and need no key.
        </p>
      </div>
    </div>
  );
}
