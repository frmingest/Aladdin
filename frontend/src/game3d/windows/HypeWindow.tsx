import { useEffect, useMemo, useRef, useState } from "react";
import { Portrait } from "../../components/fortress/AdvisorsCard";
import ObjectArtImage from "../../components/ObjectArtImage";
import SalPortrait from "../../components/marketplace/SalPortrait";
import { GATE_ORDER, gateLook, gatesFor } from "../../lib/hypeGates";
import { CURRENCIES, checkTicker, type Mood } from "../../lib/salesRep";
import { ALL, filterCatalogue } from "../../lib/salShop";
import type { Gate, GateId } from "../../lib/marketplace";
import type { Watchlist, WatchlistRow } from "../../lib/types";
import { HYPE_WORDS as T, PARTNER_V3, SAL_WORDS, WHISPERERS, WINDOW_WORDS, gateLineV3, runnersLineV3 } from "../salHypeWordsV3";
import GateArt, { WhisperArt } from "./GateArt";
import { Say } from "./Say";
import { useHypeBooth, type Tag, type Tip } from "./useHypeBooth";
import WorldWindow from "./WorldWindow";

/**
 * The Hype Booth in /game3d (2026-12-29). Visual verb and scene: pin the note, watch the gates. One scene, no steps: tap a name
 * and the eight `market-v1` gates answer by shape. No score and no total. Spec: docs/game/game3d-windows-redesign-2026-12-29.md.
 */
const NAMES = 6;
const TAG_MARK: Record<Tag, string> = { todo: "", running: "…", ok: "✓", failed: "✗", skipped: "–" };
const TAG_WORD: Record<Tag, string> = { todo: "to do", running: "running", ok: "done", failed: "failed", skipped: "skipped" };

export default function HypeWindow({
  demoMode,
  rows,
  onClose,
  onAdded,
  onEnter,
}: {
  demoMode: boolean;
  rows: WatchlistRow[];
  onClose: () => void;
  onAdded: (list: Watchlist) => void;
  onEnter: (holdingId: string) => void;
}) {
  const b = useHypeBooth({ demoMode, rows, onAdded });
  const { tip, reading } = b;
  const [query, setQuery] = useState("");
  const [typing, setTyping] = useState(false);
  const [gate, setGate] = useState<GateId | null>(null);
  const [plain, setPlain] = useState(false);

  const street = useMemo<Tip[]>(
    () =>
      [...rows]
        .sort((x, y) => x.name.localeCompare(y.name))
        .slice(0, NAMES)
        .map((r) => ({ ticker: r.ticker.toUpperCase(), name: r.name, currency: r.price_currency ?? r.buy_below_currency ?? "", sector: r.sector })),
    [rows],
  );
  const found = useMemo(() => (query.trim() ? filterCatalogue(b.names.items, { shelf: ALL, band: null, query }).slice(0, NAMES) : []), [b.names.items, query]);

  const gates = reading ? gatesFor(reading) : null;
  const wall = gates ?? GATE_ORDER.map((g) => ({ ...g, status: null }));
  const chosen = gates?.find((g) => g.id === gate) ?? null;
  const fresh = reading?.key === "nothing";
  // With a gate unread the Partner only says what still holds: a closed big gate, or too foggy.
  const partner = reading ? PARTNER_V3[b.unread.length > 0 && reading.key !== "pass" ? "unknown" : reading.key] : null;
  const lineOf = (g: Gate) => (b.unread.includes(g.id) ? T.gateUnread : gateLineV3(g));
  const verdict = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (gate) verdict.current?.scrollIntoView({ block: "nearest" });
  }, [gate]);
  const slip = !tip && !demoMode && (typing || b.names.status === "none");

  let mood: Mood = "pitch";
  let line: string = T.start;
  let small: string | null = null;
  if (demoMode) [mood, line] = ["think", T.demo];
  else if (b.failed) [mood, line] = ["oops", T.unread];
  else if (tip && !reading && !b.running) [mood, line] = ["think", T.reading];
  else if (b.running) line = T.running;
  else if (b.opening && !b.running) {
    mood = b.opening.stall === "failed" ? "oops" : "think";
    line = b.opening.stall === "failed" ? T.openFailed : b.partly ? T.partly : b.opening.analysis === "ok" ? T.fetched : (b.problem ?? T.queueFailed);
    small = b.summary ? runnersLineV3(b.summary) : null;
  } else if (reading) {
    mood = reading.key === "ready" ? "pitch" : "think";
    line = b.partly ? T.partly : T.tapGate;
  } else if (b.names.status === "none") line = T.noNames;

  const pick = (go: () => void) => {
    setGate(null);
    go();
  };
  const another = () => {
    setQuery("");
    setGate(null);
    setTyping(false);
    b.another();
  };

  return (
    <WorldWindow
      title={T.sign}
      cloth="yellow"
      wide
      rules={T.rules}
      locked={b.opening?.stall === "running"}
      onClose={onClose}
      foot={
        <>
          {reading && fresh && !b.opening && <button type="button" className="ww-btn big" onClick={() => void b.openStall()}>{T.open}</button>}
          {b.opening?.stall === "failed" && <button type="button" className="ww-btn big" onClick={() => void b.openStall()}>{T.retry}</button>}
          {b.holdingId && reading && <button type="button" className="ww-btn big" onClick={() => onEnter(b.holdingId!)}>{T.inside}</button>}
          {(b.failed || (b.partly && !b.running)) && <button type="button" className="ww-btn" onClick={b.retry}>{T.retry}</button>}
          {b.entry && reading && !b.opening && b.note !== "kept" && <button type="button" className="ww-btn" disabled={b.note === "saving"} onClick={() => void b.keepNote()}>{T.keep}</button>}
          {tip && !b.running && <button type="button" className="ww-quiet" onClick={another}>{T.another}</button>}
          {reading && <button type="button" className="ww-quiet" aria-pressed={plain} onClick={() => setPlain((v) => !v)}>{plain ? WINDOW_WORDS.picture : WINDOW_WORDS.plain}</button>}
          <span className="ww-foot-note" role="status">{b.note === "failed" ? T.keepFailed : b.note === "kept" ? `✓ ${T.kept}` : T.foot}</span>
        </>
      }
    >
      <div className="ww-stall ww-hype">
        <div className="ww-keeper">
          <ObjectArtImage id="ledger-lantern" width={84} className="ww-lantern" fallback={null} />
          <Say line={line} small={small} />
          <SalPortrait mood={mood} size={190} className="ww-bust" />
        </div>

        <div className="ww-inside ww-scene">
          <div className="ww-top">
            <section className="ww-note" aria-label="The rumour">
              <span className="ww-pin" aria-hidden />
              {tip ? (
                <p className="ww-rumour"><i>{T.psst}</i> <b>{tip.name || tip.ticker}</b><span className="tabular">{tip.ticker}</span></p>
              ) : slip ? (
                <TickerSlip first={query} onTest={(t) => pick(() => b.test(t))} onNames={b.names.status === "ready" ? () => setTyping(false) : undefined} />
              ) : (
                <>
                  <label className="ww-ask">
                    <i>{T.psst}</i>
                    <input className="ww-input" data-first type="search" value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && found.length === 1) pick(() => b.testItem(found[0]!)); }} placeholder={T.which} aria-label={T.which} autoComplete="off" spellCheck={false} disabled={demoMode} />
                  </label>
                  {!demoMode && (
                    <>
                      {(query.trim() ? found.length > 0 : street.length > 0) && <p className="ww-cap">{query.trim() ? T.onShelves : T.onStreet}</p>}
                      <div className="ww-names">
                        {query.trim()
                          ? found.map((i) => <button key={i.ticker} type="button" className="ww-name" onClick={() => pick(() => b.testItem(i))}>{i.name} <span className="tabular">{i.ticker}</span></button>)
                          : street.map((t) => <button key={t.ticker} type="button" className="ww-name" onClick={() => pick(() => b.test(t))}>{t.name} <span className="tabular">{t.ticker}</span></button>)}
                      </div>
                      {query.trim() !== "" && found.length === 0 && <p className="ww-hint" role="status">{b.names.status === "loading" ? T.loadingNames : T.noName}</p>}
                      <button type="button" className="ww-link" onClick={() => setTyping(true)}>{T.typeInstead}</button>
                    </>
                  )}
                </>
              )}
            </section>

            <section className="ww-who" aria-label={T.who}>
              <h3>{T.who}</h3>
              <div className="ww-tokens">
                {WHISPERERS.map((w) => (
                  <button key={w.id} type="button" className="ww-token" aria-pressed={b.who === w.id} disabled={demoMode || b.note === "kept"} onClick={() => b.setWho(b.who === w.id ? null : w.id)}>
                    <span><WhisperArt who={w.id} /></span>
                    {w.label}
                  </button>
                ))}
              </div>
              {b.who && b.note !== "kept" && <input className="ww-input" value={b.detail} onChange={(e) => b.setDetail(e.target.value)} maxLength={60} placeholder={T.wherePlaceholder} aria-label={T.where} autoComplete="off" />}
            </section>
          </div>

          {plain && gates ? (
            <ul className="ww-list ww-gatelist" aria-label={T.gates}>
              {gates.map((g) => <li key={g.id}><b>{g.title}</b><span>{gateLook(g.status).word}</span><span>{lineOf(g)}</span></li>)}
            </ul>
          ) : (
            <div className="ww-wall" role="group" aria-label={T.gates} aria-busy={tip !== null && !reading && !b.failed}>
              {wall.map((g, i) => {
                const look = g.status ? gateLook(g.status) : null;
                return (
                  <button key={g.id} type="button" className="ww-gate" data-first={(i === 0 && look !== null) || undefined} data-status={g.status ?? "blank"} disabled={!look} aria-pressed={gate === g.id} aria-label={look ? `${g.title}: ${look.word}` : g.title} onClick={() => setGate(gate === g.id ? null : g.id)}>
                    <GateArt shape={look?.shape ?? null} />
                    <span className="ww-gate-plate"><b>{g.title}</b>{look && <span>{look.word}</span>}</span>
                  </button>
                );
              })}
            </div>
          )}

          <div className="ww-verdict" role="status" ref={verdict}>
            {chosen && !plain ? (
              <p className="ww-plate"><b>{chosen.title}. {gateLook(chosen.status).word}.</b> {lineOf(chosen)}</p>
            ) : partner && (
              <div className="ww-plate ww-partner"><Portrait who="partner" /><p><b>{partner.label}.</b> {partner.line}</p></div>
            )}
            {fresh && (!b.opening || b.running) && (
              <ul className="ww-threetags" aria-label={T.open}>
                {T.opens.map((o, i) => {
                  const st: Tag = b.opening ? [b.opening.stall, b.opening.reports, b.opening.analysis][i]! : i === 1 && tip && !checkTicker(tip.ticker).oslo ? "skipped" : "todo";
                  return <li key={o} data-tag={st} aria-label={`${o}: ${TAG_WORD[st]}`}><span aria-hidden>{TAG_MARK[st]}</span> {o}</li>;
                })}
              </ul>
            )}
            {fresh && !b.opening && <p className="ww-hint">{tip && checkTicker(tip.ticker).oslo ? T.opensWhy : T.opensWhyNoReports}</p>}
            {b.problem && <p className="ww-hint" role="alert">{b.problem}</p>}
          </div>
        </div>
      </div>
    </WorldWindow>
  );
}

/** A ticker that is not on Sal's shelves. Only here does the booth need a name and a currency. */
function TickerSlip({ first, onTest, onNames }: { first: string; onTest: (t: Tip) => void; onNames?: () => void }) {
  const [raw, setRaw] = useState(first);
  const [name, setName] = useState("");
  const [currency, setCurrency] = useState<string | null>(null);
  const check = checkTicker(raw);
  const cur = currency ?? check.currency ?? "";
  const ok = check.valid && name.trim() !== "" && cur.length === 3;
  return (
    <form
      className="ww-slip"
      onSubmit={(e) => {
        e.preventDefault();
        if (ok) onTest({ ticker: check.ticker, name: name.trim(), currency: cur, sector: null });
      }}
    >
      <label>{SAL_WORDS.ticker}<input className="ww-input ww-upper" autoFocus value={raw} onChange={(e) => setRaw(e.target.value)} placeholder="EQNR.OL" autoCapitalize="characters" autoComplete="off" spellCheck={false} /></label>
      {check.kind === "fix_oslo" && check.suggestion ? (
        <button type="button" className="ww-btn" onClick={() => setRaw(check.suggestion!)}>{SAL_WORDS.didYouMean(check.suggestion)}</button>
      ) : (
        <p className="ww-hint">{SAL_WORDS.tickerHint}</p>
      )}
      <div className="ww-pair">
        <label>{SAL_WORDS.company}<input className="ww-input" value={name} onChange={(e) => setName(e.target.value)} maxLength={120} autoComplete="off" /></label>
        <label>
          {SAL_WORDS.currency}
          <select className="ww-input" value={cur} onChange={(e) => setCurrency(e.target.value)}>
            <option value="">Pick…</option>
            {CURRENCIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </label>
      </div>
      <div className="ww-acts">
        <button type="submit" className="ww-btn" disabled={!ok}>{T.test}</button>
        {onNames && <button type="button" className="ww-link" onClick={onNames}>{T.names}</button>}
      </div>
    </form>
  );
}
