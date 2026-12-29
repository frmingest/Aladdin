import { useCallback, useEffect, useRef, useState } from "react";
import { api, ApiError } from "../../lib/api";
import { readTip, withHeardNote, type HeardFrom, type HypeReading } from "../../lib/hype";
import { loadStore } from "../../lib/marketStore";
import { checkTicker, summariseCapture, type CaptureSummary } from "../../lib/salesRep";
import { unreadGates } from "../../lib/hypeGates";
import { stallInput } from "../../lib/salShop";
import type { CatalogueItem, Watchlist, WatchlistRow } from "../../lib/types";
import type { GateId } from "../../lib/marketplace";
import { HYPE_WORDS as T, heardNoteV3 } from "../salHypeWordsV3";

/**
 * What the Hype Booth does in /game3d. Picking a name reads the gates at once (reads only). The gates, the verdict and the four
 * writes (watchlist, tip note, report fetch, analysis queue) are the flat booth's own; each write waits for a named tap.
 * Unlike the flat booth, a holdings list that will not load is "can't read", never "never seen".
 */
export interface Tip {
  ticker: string;
  name: string;
  currency: string;
  sector: string | null;
}

export type Tag = "todo" | "running" | "ok" | "failed" | "skipped";
export interface Opening {
  stall: Tag;
  reports: Tag;
  analysis: Tag;
}
const NOTHING_YET: Opening = { stall: "todo", reports: "todo", analysis: "todo" };

const tipOf = (item: CatalogueItem): Tip => {
  const i = stallInput(item);
  return { ticker: i.ticker, name: i.name, currency: i.currency, sector: i.sector };
};

export function useHypeBooth({ demoMode, rows, onAdded }: { demoMode: boolean; rows: WatchlistRow[]; onAdded: (list: Watchlist) => void }) {
  const [names, setNames] = useState<{ status: "loading" | "ready" | "none"; items: CatalogueItem[] }>({ status: "loading", items: [] });
  const [tip, setTip] = useState<Tip | null>(null);
  const [reading, setReading] = useState<HypeReading | null>(null);
  const [failed, setFailed] = useState(false);
  /** Gates whose own source would not load: fog, with "couldn't read this one", never a made-up reason. */
  const [unread, setUnread] = useState<GateId[]>([]);
  const [partly, setPartly] = useState(false);
  const [holdingId, setHoldingId] = useState<string | null>(null);
  const [entry, setEntry] = useState<WatchlistRow | null>(null);
  const [who, setWho] = useState<HeardFrom | null>(null);
  const [detail, setDetail] = useState("");
  const [note, setNote] = useState<"none" | "saving" | "kept" | "failed">("none");
  const [opening, setOpening] = useState<Opening | null>(null);
  const [summary, setSummary] = useState<CaptureSummary | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const alive = useRef(true);
  /** Only the newest read may speak: a slow answer for an earlier name is dropped. */
  const turn = useRef(0);

  useEffect(() => {
    alive.current = true;
    api
      .getCatalogue()
      .then((c) => alive.current && setNames(c.status === "ready" && c.items.length > 0 ? { status: "ready", items: c.items } : { status: "none", items: [] }))
      .catch(() => alive.current && setNames({ status: "none", items: [] }));
    return () => {
      alive.current = false;
    };
  }, []);

  const read = useCallback(
    async (t: Tip, knownId: string | null) => {
      const mine = ++turn.current;
      const live = () => alive.current && mine === turn.current;
      setFailed(false);
      setPartly(false);
      setUnread([]);
      setReading(null);
      try {
        const id =
          knownId ??
          rows.find((r) => r.ticker.toUpperCase() === t.ticker)?.holding_id ??
          (await api.listHoldings()).find((h) => h.ticker.toUpperCase() === t.ticker)?.id ??
          null;
        const data = id === null ? null : await loadStore(id);
        if (!live()) return;
        // Every read of a company the app does know came back broken: that is "can't read", not fog.
        if (data && data.holding === null && data.valuation === null && data.problems.length > 1) return setFailed(true);
        setHoldingId(id);
        setEntry(data?.row ?? rows.find((r) => r.holding_id === id) ?? null);
        setPartly((data?.problems.length ?? 0) > 0);
        const r = readTip(data, checkTicker(t.ticker).oslo);
        const lost = data ? unreadGates(data.problems, r.gates) : [];
        setUnread(lost);
        setReading({ ...r, gates: r.gates.map((g) => (lost.includes(g.id) ? { ...g, status: "unknown" as const, facts: [] } : g)) });
      } catch {
        if (live()) setFailed(true);
      }
    },
    [rows],
  );

  const test = (t: Tip) => {
    if (demoMode) return;
    setTip(t);
    setNote("none");
    setOpening(null);
    setSummary(null);
    setProblem(null);
    setHoldingId(null);
    setEntry(null);
    void read(t, null);
  };

  const another = () => {
    turn.current++;
    setTip(null);
    setReading(null);
    setFailed(false);
    setPartly(false);
    setHoldingId(null);
    setEntry(null);
    setWho(null);
    setDetail("");
    setNote("none");
    setOpening(null);
    setSummary(null);
    setProblem(null);
  };

  const heard = () => heardNoteV3(who, detail, new Date().toISOString());

  const keepNote = async () => {
    if (!entry || demoMode) return;
    const mine = turn.current;
    const live = () => alive.current && mine === turn.current;
    setNote("saving");
    try {
      await api.updateWatchlistEntry(entry.id, { notes: withHeardNote(entry.notes, heard()) });
      if (live()) setNote("kept");
    } catch {
      if (live()) setNote("failed");
    }
  };

  const openStall = async () => {
    if (!tip || demoMode) return;
    const t = tip;
    const oslo = checkTicker(t.ticker).oslo;
    const patch = (o: Partial<Opening>) => alive.current && setOpening((v) => ({ ...(v ?? NOTHING_YET), ...o }));
    setProblem(null);
    setSummary(null);
    setOpening({ ...NOTHING_YET, stall: "running" });
    let id: string;
    try {
      const row = await api.addToWatchlist({ ticker: t.ticker, name: t.name, trading_currency: t.currency, notes: heard(), ...(t.sector ? { sector: t.sector } : {}) });
      id = row.holding_id;
      if (alive.current) {
        setHoldingId(id);
        setNote("kept");
      }
      patch({ stall: "ok" });
      api.getWatchlist().then((l) => alive.current && onAdded(l)).catch(() => undefined);
    } catch (e) {
      patch({ stall: "failed", reports: "skipped", analysis: "skipped" });
      if (alive.current) setProblem(e instanceof ApiError ? `${T.openFailed} (${e.message})` : T.openFailed);
      return;
    }
    if (oslo) {
      patch({ reports: "running" });
      const [annual, interim] = await Promise.allSettled([api.importNewswebAnnualReports(id), api.importNewswebInterimReports(id)]);
      const s = summariseCapture(annual, interim);
      if (alive.current) setSummary(s);
      patch({ reports: s.outcome === "captured" || s.outcome === "up_to_date" ? "ok" : s.outcome === "empty" || s.outcome === "not_oslo" ? "skipped" : "failed" });
    } else patch({ reports: "skipped" });
    patch({ analysis: "running" });
    try {
      await api.queueAnalysis(id);
      patch({ analysis: "ok" });
    } catch {
      patch({ analysis: "failed" });
      if (alive.current) setProblem(T.queueFailed);
    }
    // The gates again, now that something may be on the shelf.
    if (alive.current) await read(t, id);
  };

  const running = opening !== null && Object.values(opening).includes("running");
  return {
    names, tip, reading, failed, partly, unread, holdingId, entry, who, setWho, detail, setDetail, note, opening, summary, problem, running,
    test, testItem: (item: CatalogueItem) => test(tipOf(item)), retry: () => tip && void read(tip, holdingId), another, keepNote, openStall,
  };
}
