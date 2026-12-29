import { useMemo, useState } from "react";
import SalPortrait from "../../components/marketplace/SalPortrait";
import { useSalBooth } from "../../components/marketplace/useSalBooth";
import { CURRENCIES, addedMood, captureMood, checkTicker, type Mood } from "../../lib/salesRep";
import { goodsFor, goodsLook, markOf, markOfShelf } from "../../lib/salGoods";
import { ALL, SIZE_FILTERS, SIZE_HINT, filterCatalogue, isDusty, shelfCounts, shelfInfo, shelfOf, stockedLine } from "../../lib/salShop";
import type { CatalogueItem, CatalogueSizeBand, Watchlist, WatchlistRow } from "../../lib/types";
import { SAL_WORDS as T, WINDOW_WORDS, runnersLineV3 } from "../salHypeWordsV3";
import { GoodsArt, MarkArt, StreetFlag } from "./GoodsArt";
import { RavenRun, Rope, Say } from "./Say";
import WorldWindow from "./WorldWindow";

/**
 * Sal's counter in /game3d (2026-12-29). Visual verb and scene: take it off the shelf. The window is the stall front, and every
 * company is a thing on a plank whose size is the company's size band. One tap opens its stall, as before; the calls are the
 * flat pop-up's own (`useSalBooth`). Spec: docs/game/game3d-windows-redesign-2026-12-29.md.
 */
const PAGE = 48;

export default function SalWindow({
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
  /** Step into a company's store, still inside the world. */
  onEnter: (holdingId: string) => void;
}) {
  const b = useSalBooth({ demoMode, rows, onAdded });
  const { phase, catalogue, created, summary } = b;
  const [shelf, setShelf] = useState(ALL);
  const [band, setBand] = useState<CatalogueSizeBand | null>(null);
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(PAGE);
  const [plain, setPlain] = useState(false);
  const [picked, setPicked] = useState<CatalogueItem | null>(null);

  const signs = useMemo(() => shelfCounts(catalogue?.items ?? []), [catalogue]);
  const found = useMemo(() => filterCatalogue(catalogue?.items ?? [], { shelf, band, query }), [catalogue, shelf, band, query]);
  const shown = found.slice(0, limit);
  const again = () => setLimit(PAGE);
  const take = (item: CatalogueItem) => {
    if (demoMode) return;
    setPicked(item);
    b.pickFromShelf(item);
  };
  const another = () => {
    setPicked(null);
    b.another();
  };

  const name = created?.name ?? b.name;
  const oslo = created ? checkTicker(created.ticker).oslo : false;
  let mood: Mood = "pitch";
  let line: string = demoMode ? T.demo : T.pick;
  let small: string | null = null;
  if (phase === "shop") {
    mood = demoMode ? "think" : "pitch";
    if (!catalogue) line = T.stocking;
  } else if (phase === "form") {
    if (!demoMode && b.formError) [mood, line, small] = ["oops", T.failed, b.formError];
    else if (!demoMode && b.formNote) [mood, line] = ["think", b.formNote === "empty" ? T.empty : T.error];
    else if (demoMode) mood = "think";
    else line = T.type;
  } else if (phase === "adding") [mood, line] = ["think", T.adding];
  else if (phase === "added" && created) {
    mood = addedMood({ name, ticker: created.ticker, owned: created.owned, hasPrice: b.hasPrice, oslo });
    line = T.added(created.name);
    small = b.priceChecking ? T.priceChecking : b.hasPrice === false ? T.noPrice(created.ticker) : b.hasPrice === null ? T.priceUnread : created.owned ? T.owned : null;
  } else if (phase === "duplicate") [mood, line] = ["think", T.duplicate(b.duplicateName)];
  else if (phase === "capturing") [line, small] = [T.running, T.runningNote];
  else if (phase === "done" && summary) [mood, line] = [captureMood(summary.outcome), runnersLineV3(summary)];

  const stocked = catalogue ? (stockedLine(catalogue.as_of) ?? T.noStockDate) : null;
  const dusty = catalogue ? isDusty(catalogue.as_of) : false;
  const sizeOf = (item: CatalogueItem) => {
    const g = goodsFor(item);
    return g.word === g.tag ? g.word : `${g.word} · ${g.tag}`;
  };
  const label = (item: CatalogueItem, watched: boolean) => (watched ? `${item.name}, ${item.ticker}. ${T.watched}.` : `${T.ask(item.name, sizeOf(item))} ${item.ticker}.`);

  const enter = () => created && onEnter(created.holding_id);

  return (
    <WorldWindow
      title={T.sign}
      cloth="teal"
      wide
      rules={T.rules}
      locked={phase === "adding"}
      onClose={onClose}
      foot={
        <>
          {phase === "shop" && catalogue && (
            <>
              {found.length > shown.length && <button type="button" className="ww-btn" onClick={() => setLimit((n) => n + PAGE)}>{T.more(found.length - shown.length)}</button>}
              <button type="button" className="ww-quiet" onClick={() => b.setPhase("form")}>{T.type}</button>
              <button type="button" className="ww-quiet" aria-pressed={plain} onClick={() => setPlain((v) => !v)}>{plain ? WINDOW_WORDS.picture : WINDOW_WORDS.plain}</button>
            </>
          )}
          {phase === "form" && catalogue && <button type="button" className="ww-quiet" onClick={() => b.setPhase("shop")}>{T.shelves}</button>}
          <span className="ww-foot-note">{T.foot}</span>
          {demoMode && phase === "shop" && catalogue && <Rope />}
        </>
      }
    >
      <div className="ww-stall">
        <div className="ww-keeper">
          {phase === "shop" && catalogue && (
            <p className="ww-slate"><b className="tabular">{found.length}</b><span>{T.onShelf}</span><span>{stocked}{dusty && `. ${T.dusty}`}</span></p>
          )}
          <Say line={line} small={small} />
          {/* The cheering picture is cut off at both sleeves, which shows on a bare wall; the open hand does that job here. */}
          <SalPortrait mood={mood === "cheer" ? "pitch" : mood} size={190} className="ww-bust" />
        </div>

        {phase === "shop" && !catalogue && <div className="ww-inside ww-shutter" aria-hidden />}

        {phase === "shop" && catalogue && (
          <div className="ww-inside">
            <div className="ww-signs" role="group" aria-label="Shelves">
              {signs.map((s) => (
                <button key={s.key} type="button" className="ww-sign" aria-pressed={shelf === s.key} title={s.real} onClick={() => { setShelf(s.key); again(); }}>
                  <MarkArt mark={markOfShelf(s.key)} />
                  <span>{s.title}</span>
                  <span className="ww-count tabular">{s.count}</span>
                </button>
              ))}
            </div>
            <div className="ww-tools">
              <input
                className="ww-input"
                type="search"
                data-first
                value={query}
                onChange={(e) => { setQuery(e.target.value); again(); }}
                placeholder={T.find}
                aria-label={T.find}
                autoComplete="off"
                spellCheck={false}
              />
              <div className="ww-sizes" role="group" aria-label="Size">
                <button type="button" className="ww-size" aria-pressed={band === null} onClick={() => { setBand(null); again(); }}>{T.anySize}</button>
                {SIZE_FILTERS.map((s) => {
                  const look = goodsLook(s);
                  return (
                    <button key={s} type="button" className="ww-size" aria-pressed={band === s} title={SIZE_HINT[s]} onClick={() => { setBand(band === s ? null : s); again(); }}>
                      <GoodsArt shape={look.shape} height={Math.max(14, Math.round(look.heightPx * 0.34))} mark="all" />
                      {look.word}
                    </button>
                  );
                })}
              </div>
            </div>
            <p className="sr-only" role="status">{found.length} of {catalogue.items.length}</p>

            {found.length === 0 ? (
              <div className="ww-bare">
                <p className="ww-tag">{T.noMatch}</p>
                <button type="button" className="ww-btn" onClick={() => { setQuery(""); setBand(null); setShelf(ALL); }}>{T.clear}</button>
              </div>
            ) : plain ? (
              <ul className="ww-list" aria-label={WINDOW_WORDS.plain}>
                {shown.map((item) => {
                  const watched = b.taken.has(item.ticker.toUpperCase());
                  return (
                    <li key={item.ticker}>
                      <button type="button" disabled={watched || demoMode} onClick={() => take(item)}>
                        <b>{item.name}</b>
                        <span className="tabular">{item.ticker}</span>
                        <span>{shelfInfo(shelfOf(item)).real}</span>
                        <span className="tabular">{sizeOf(item)}</span>
                        <span>{watched ? T.watched : ""}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <ul className="ww-planks" data-rope={demoMode || undefined} aria-label="Goods">
                {shown.map((item) => {
                  const g = goodsFor(item);
                  const watched = b.taken.has(item.ticker.toUpperCase());
                  return (
                    <li key={item.ticker}>
                      <button type="button" className="ww-good" data-shape={g.shape} disabled={watched || demoMode} onClick={() => take(item)} aria-label={label(item, watched)}>
                        <span className="ww-stand">
                          <GoodsArt shape={g.shape} height={g.heightPx} mark={markOf(item)} />
                          {watched && <StreetFlag />}
                        </span>
                        <span className={`ww-tag${g.covered ? " fog" : ""}`}>
                          <b>{item.name}</b>
                          <span className="tabular">{watched ? T.watched : sizeOf(item)}</span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}

        {phase === "form" && (
          <form className="ww-inside ww-paper" onSubmit={(e) => { setPicked(null); void b.submit(e); }} aria-label={T.slipTitle}>
            <h3>{T.slipTitle}</h3>
            <label>
              {T.ticker}
              <input className="ww-input ww-upper" autoFocus value={b.tickerRaw} onChange={(e) => b.setTickerRaw(e.target.value)} placeholder="EQNR.OL" autoCapitalize="characters" autoComplete="off" spellCheck={false} disabled={demoMode} />
            </label>
            <p className="ww-hint">
              {b.check.kind === "fix_oslo" && b.check.suggestion ? <button type="button" className="ww-btn" onClick={() => b.setTickerRaw(b.check.suggestion!)}>{T.didYouMean(b.check.suggestion)}</button> : b.check.kind === "other_exchange" ? T.noRunners : T.tickerHint}
            </p>
            <div className="ww-pair">
              <label>
                {T.company}
                <input className="ww-input" value={b.name} onChange={(e) => b.setName(e.target.value)} maxLength={120} autoComplete="off" disabled={demoMode} />
              </label>
              <label>
                {T.currency}
                <select className="ww-input" value={b.currency} disabled={demoMode} onChange={(e) => { b.setCurrency(e.target.value); b.setCurrencyTouched(true); }}>
                  <option value="">Pick…</option>
                  {CURRENCIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </label>
            </div>
            <button type="submit" className="ww-btn big" disabled={!b.canSubmit}>{T.order}</button>
          </form>
        )}

        {(phase === "adding" || phase === "added" || phase === "duplicate" || phase === "capturing" || phase === "done") && (
          <div className="ww-inside ww-counter">
            {phase === "capturing" ? (
              <RavenRun seconds={b.elapsed} />
            ) : (
              <div className={`ww-onlip${phase === "adding" ? " busy" : ""}`}>
                <span className="ww-stand">
                  {picked ? <GoodsArt shape={goodsFor(picked).shape} height={Math.round(goodsFor(picked).heightPx * 1.9)} mark={markOf(picked)} /> : <GoodsArt shape="covered" height={96} mark="knot" />}
                  {phase !== "adding" && <StreetFlag />}
                </span>
                <span className="ww-tag"><b>{phase === "duplicate" ? b.duplicateName : name}</b><span className="tabular">{created?.ticker ?? b.check.ticker}</span></span>
              </div>
            )}
            {phase === "done" && summary && summary.notes.length > 0 && (
              <ul className="ww-notes">{summary.notes.slice(0, 4).map((n) => <li key={n}>{n}</li>)}</ul>
            )}
            {phase !== "adding" && phase !== "capturing" && (
              <div className="ww-acts">
                {phase === "added" && oslo && <button type="button" className="ww-btn big" onClick={b.sendRunners}>{T.send}</button>}
                {phase === "done" && summary?.outcome === "failed" && <button type="button" className="ww-btn big" onClick={b.sendRunners}>{T.again}</button>}
                {created && <button type="button" className={`ww-btn${(phase === "added" && oslo) || summary?.outcome === "failed" ? "" : " big"}`} onClick={enter}>{T.inside}</button>}
                <button type="button" className="ww-btn" onClick={another}>{T.another}</button>
              </div>
            )}
            {phase === "added" && <p className="ww-hint">{oslo ? T.sendWhy : T.noRunners}</p>}
          </div>
        )}
      </div>
    </WorldWindow>
  );
}
