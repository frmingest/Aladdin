import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api";
import { formatDate } from "../lib/format";
import { CAPSULE_CLASS, CAPSULE_MARK, capsuleLabel, capsuleState } from "../lib/capsules";
import {
  actionLabel,
  daysText,
  filterRecords,
  priceLine,
  verdictLine,
} from "../lib/rituals";
import type { Calibration, DecisionRecord, Records } from "../lib/types";
import { useVerdictWord } from "../lib/verdictWord";
import { Card, EmptyState, LoadError, PageHeader } from "../components/ui";
import { describeError } from "../lib/errors";
import { useGameMode } from "../lib/gameMode";
import GameFooter from "../components/fortress/GameFooter";
import HallOfRecords from "../components/fortress/kit/HallOfRecords";
import LedgerPanel from "../components/fortress/kit/LedgerPanel";
import ThenAndNow from "../components/ThenAndNow";
import { HALL_COPY } from "../lib/hall";

/** The Hall of Records (game mode G18): the decision journal as a library. Hindsight, not a score:
 * there is no hit rate, no ranking and no "good or bad decision" label. Each record shows what you
 * wrote then, the analyst verdict then and now, the price then and now, and which written reviews
 * are owed. Read-only; to write a review or a new entry, open the Journal. */

function Review({ months, state, text }: { months: 6 | 12; state: DecisionRecord["review_6m"]; text: string | null }) {
  const capsule = capsuleState(state);
  return (
    <div className="min-w-0">
      <p className="text-xs">
        <span className={`rounded-full px-2 py-0.5 font-semibold ${CAPSULE_CLASS[capsule]}`}>
          <span aria-hidden="true">{CAPSULE_MARK[capsule]} </span>
          {capsuleLabel(months, state)}
        </span>
      </p>
      {text && <p className="mt-1 whitespace-pre-wrap text-sm text-ink">{text}</p>}
    </div>
  );
}

function RecordCard({ r, demo }: { r: DecisionRecord; demo: boolean }) {
  const word = useVerdictWord();
  return (
    <Card>
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h2 className="text-base font-semibold text-ink">
          {actionLabel(r.action)}{" "}
          {r.holding_id ? (
            <Link to={`/holdings/${r.holding_id}`} className="text-accent hover:underline">
              {r.company_name}
            </Link>
          ) : (
            r.company_name
          )}
        </h2>
        <span className="text-xs text-ink-faint">
          {formatDate(r.decided_on)} · {daysText(r.days_since)}
          {r.confidence !== null && ` · confidence ${r.confidence} of 5`}
        </span>
      </div>
      <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-xs uppercase tracking-wide text-ink-faint">What you wrote then</dt>
          <dd className="mt-1 whitespace-pre-wrap text-ink">{r.thesis}</dd>
        </div>
        <div>
          <dt className="text-xs uppercase tracking-wide text-ink-faint">What would prove it wrong</dt>
          <dd className="mt-1 whitespace-pre-wrap text-ink">
            {r.invalidation ?? <span className="text-ink-faint">Nothing was written.</span>}
          </dd>
        </div>
      </dl>
      <p className="mt-3 text-sm text-ink-muted">{priceLine(r)}</p>
      <p className="text-sm text-ink-muted">{verdictLine(r, word)}</p>
      <div className="mt-3 grid gap-3 border-t border-border-subtle pt-3 sm:grid-cols-2">
        <Review months={6} state={r.review_6m} text={r.review_6m_text} />
        <Review months={12} state={r.review_12m} text={r.review_12m_text} />
      </div>
      {!demo && r.holding_id && <ThenAndNow entryId={r.id} />}
    </Card>
  );
}

export default function RecordsPage() {
  const [records, setRecords] = useState<Records | null>(null);
  const [error, setError] = useState<{ message: string; retryable: boolean } | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [onlyOwed, setOnlyOwed] = useState(false);
  const [calibration, setCalibration] = useState<Calibration | null>(null);

  // The ledger is extra: if it fails to load the records page still works, so no error is shown for it.
  useEffect(() => {
    let live = true;
    api
      .getCalibration()
      .then((c) => live && setCalibration(c))
      .catch(() => live && setCalibration(null));
    return () => {
      live = false;
    };
  }, [attempt]);

  useEffect(() => {
    let live = true;
    setError(null);
    api
      .getRecords()
      .then((r) => live && setRecords(r))
      .catch((e: unknown) => live && setError(describeError(e, "the records")));
    return () => {
      live = false;
    };
  }, [attempt]);

  const { gameMode } = useGameMode();
  const painted = gameMode;
  const shown = useMemo(() => (records ? filterRecords(records.records, onlyOwed) : []), [records, onlyOwed]);

  return (
    <div>
      <PageHeader
        title="Hall of Records"
        subtitle={painted ? HALL_COPY.subtitle : "Your decision journal as a library: what you wrote, what the price did, which reviews are owed."}
        actions={
          <span className="flex gap-3 text-sm">
            <Link to="/journal" className="text-accent underline underline-offset-2">
              Open the Journal
            </Link>
            <Link to="/fortress" className="text-accent hover:underline">
              Back to the Fortress
            </Link>
          </span>
        }
      />
      {error && <LoadError message={error.message} retryable={error.retryable} onRetry={() => setAttempt((n) => n + 1)} />}
      {!error && !records && <p className="text-sm text-ink-muted">Opening the archive…</p>}
      {records && painted && (
        <div className="space-y-4">
          <HallOfRecords records={records} />
          {calibration && <LedgerPanel data={calibration} />}
          <GameFooter rules={`Records ${records.rules_version}. Read-only: nothing here grades a decision.`} />
        </div>
      )}
      {records && !painted && (
        <div className="space-y-4">
          <Card>
            <p className="text-sm text-ink">{records.caption}</p>
            <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-ink-muted">
              {records.demo && (
                <span className="rounded-full bg-caution-subtle px-2.5 py-0.5 text-xs font-semibold text-caution">Demo data</span>
              )}
              <span>
                {records.records.length} {records.records.length === 1 ? "record" : "records"} · {records.reviews_due}{" "}
                {records.reviews_due === 1 ? "review" : "reviews"} owed
              </span>
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={onlyOwed} onChange={(e) => setOnlyOwed(e.target.checked)} />
                Only those with a review owed
              </label>
            </div>
          </Card>
          {records.records.length === 0 ? (
            <EmptyState>
              The archive is empty. Decisions you log in the <Link to="/journal" className="text-accent hover:underline">Journal</Link> are
              shelved here.
            </EmptyState>
          ) : shown.length === 0 ? (
            <EmptyState>No record has a review owed.</EmptyState>
          ) : (
            shown.map((r) => <RecordCard key={r.id} r={r} demo={records.demo} />)
          )}
          {calibration && <LedgerPanel data={calibration} />}
        </div>
      )}
    </div>
  );
}
