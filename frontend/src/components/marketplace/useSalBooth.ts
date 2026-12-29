import { useEffect, useMemo, useRef, useState } from "react";
import { api, ApiError } from "../../lib/api";
import { checkTicker, rowHasPrice, summariseCapture, type CaptureSummary } from "../../lib/salesRep";
import { stallInput, takenTickers } from "../../lib/salShop";
import type { Catalogue, CatalogueItem, Watchlist, WatchlistRow } from "../../lib/types";

/**
 * What Sal does, without how he looks. The flat Marketplace pop-up (SalesRepDialog) and the 3D stall window
 * (game3d/windows/SalWindow) draw the same conversation from this one hook, so they make the same calls:
 *   shop (pick a company from the shelves) or form (type a ticker) → adding → added (price check) → [Newsweb runners → done]
 * The only writes are the ones the Watchlist page already makes. Nothing is bought or sold.
 */

export type Phase = "shop" | "form" | "adding" | "added" | "duplicate" | "capturing" | "done";

export function useSalBooth({ demoMode, rows, onAdded }: { demoMode: boolean; rows: WatchlistRow[]; onAdded: (list: Watchlist) => void }) {
  const [phase, setPhase] = useState<Phase>("shop");
  const [catalogue, setCatalogue] = useState<Catalogue | null>(null);
  const [formNote, setFormNote] = useState<"empty" | "error" | null>(null);
  const [tickerRaw, setTickerRaw] = useState("");
  const [name, setName] = useState("");
  const [currency, setCurrency] = useState("NOK");
  const [currencyTouched, setCurrencyTouched] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [created, setCreated] = useState<WatchlistRow | null>(null);
  const [hasPrice, setHasPrice] = useState<boolean | null>(null);
  const [priceChecking, setPriceChecking] = useState(false);
  const [summary, setSummary] = useState<CaptureSummary | null>(null);
  const [tick, setTick] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [burstKey, setBurstKey] = useState(0);
  const [seed] = useState(() => Math.floor(Math.random() * 1000));
  const mounted = useRef(true);
  const dupRow = useRef<WatchlistRow | null>(null);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const check = useMemo(() => checkTicker(tickerRaw), [tickerRaw]);
  const taken = useMemo(() => takenTickers(rows), [rows]);

  // Stock the shelves once. An empty or unreachable catalogue drops you straight into the typed form, with a word from Sal.
  useEffect(() => {
    let alive = true;
    const fallBack = (note: "empty" | "error") => {
      if (!alive) return;
      setFormNote(note);
      setPhase((p) => (p === "shop" ? "form" : p));
    };
    api
      .getCatalogue()
      .then((c) => {
        if (!alive) return;
        if (c.status === "ready" && c.items.length > 0) setCatalogue(c);
        else fallBack("empty");
      })
      .catch(() => fallBack("error"));
    return () => {
      alive = false;
    };
  }, []);

  // The symbol decides the currency until the user picks one themselves.
  useEffect(() => {
    if (!currencyTouched && check.kind !== "empty" && check.kind !== "invalid" && check.kind !== "fix_oslo") {
      setCurrency(check.currency ?? "");
    }
  }, [check.currency, check.kind, currencyTouched]);

  // Banter and a stopwatch while the runners are out.
  useEffect(() => {
    if (phase !== "capturing") return;
    const started = Date.now();
    const id = window.setInterval(() => {
      setTick((t) => t + 1);
      setElapsed(Math.round((Date.now() - started) / 1000));
    }, 3500);
    const clock = window.setInterval(() => setElapsed(Math.round((Date.now() - started) / 1000)), 1000);
    return () => {
      window.clearInterval(id);
      window.clearInterval(clock);
    };
  }, [phase]);

  const canSubmit = !demoMode && check.valid && name.trim().length > 0 && currency.trim().length === 3;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit) return;
    await openStall({ ticker: check.ticker, name: name.trim(), currency: currency.trim().toUpperCase() });
  }

  /** One tap on a shelf card: fill the details in (so a failed add leaves the form ready) and open the stall. */
  function pickFromShelf(item: CatalogueItem) {
    if (demoMode) return;
    const input = stallInput(item);
    setTickerRaw(input.ticker);
    setName(input.name);
    setCurrency(input.currency);
    setCurrencyTouched(true);
    void openStall(input);
  }

  async function openStall(input: { ticker: string; name: string; currency: string; sector?: string | null }) {
    setFormError(null);
    const existing = rows.find((r) => r.ticker.toUpperCase() === input.ticker);
    if (existing) {
      dupRow.current = existing;
      setCreated(existing);
      setPhase("duplicate");
      return;
    }
    setPhase("adding");
    try {
      // The shelf's sector rides along so the Map and the sector pages know the company from day one.
      const row = await api.addToWatchlist({
        ticker: input.ticker,
        name: input.name,
        trading_currency: input.currency,
        ...(input.sector ? { sector: input.sector } : {}),
      });
      if (!mounted.current) return;
      setCreated(row);
      setHasPrice(null);
      setBurstKey((k) => k + 1);
      setPhase("added");
      setPriceChecking(true);
      api
        .getWatchlist()
        .then((list) => {
          if (!mounted.current) return;
          onAdded(list);
          setHasPrice(rowHasPrice(list.rows.find((r) => r.holding_id === row.holding_id)));
        })
        .catch(() => undefined)
        .finally(() => mounted.current && setPriceChecking(false));
    } catch (err) {
      if (!mounted.current) return;
      if (err instanceof ApiError && err.status === 409) {
        setCreated(null);
        dupRow.current = null;
        setPhase("duplicate");
        return;
      }
      setFormError(err instanceof ApiError ? err.message : "Could not reach the server.");
      setPhase("form");
    }
  }

  async function sendRunners() {
    if (!created) return;
    setSummary(null);
    setTick(0);
    setElapsed(0);
    setPhase("capturing");
    const [annual, interim] = await Promise.allSettled([api.importNewswebAnnualReports(created.holding_id), api.importNewswebInterimReports(created.holding_id)]);
    if (!mounted.current) return;
    const s = summariseCapture(annual, interim);
    setSummary(s);
    if (s.outcome === "captured") setBurstKey((k) => k + 1);
    setPhase("done");
  }

  function another() {
    setTickerRaw("");
    setName("");
    setCurrencyTouched(false);
    setCurrency("NOK");
    setCreated(null);
    setSummary(null);
    setHasPrice(null);
    setFormError(null);
    setPhase(catalogue ? "shop" : "form");
  }

  return {
    phase,
    setPhase,
    catalogue,
    formNote,
    tickerRaw,
    setTickerRaw,
    name,
    setName,
    currency,
    setCurrency,
    setCurrencyTouched,
    formError,
    created,
    hasPrice,
    priceChecking,
    summary,
    tick,
    elapsed,
    burstKey,
    seed,
    check,
    taken,
    canSubmit,
    submit,
    pickFromShelf,
    sendRunners,
    another,
    /** The company that already has a stall, by name. */
    duplicateName: dupRow.current?.name ?? (check.ticker || "That company"),
  };
}
