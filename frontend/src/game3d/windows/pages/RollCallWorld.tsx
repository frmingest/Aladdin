import { useMemo } from "react";
import { Link } from "react-router-dom";
import { api } from "../../../lib/api";
import { formatPct100 } from "../../../lib/format";
import { useCachedQuery } from "../../../lib/queryCache";
import type { GameState, GameTower, Holding } from "../../../lib/types";
import { rollCall, shareKnown } from "../../../lib/worldPages";
import { SHELL_VARS } from "../shell";
import { MOAT_WORD, PAGE_WORDS, ROLL_WORDS as T, WALL_WORD } from "../../worldPagesWordsV1";
import { TowerArt } from "./TowerArt";
import "../worldWindow.css";
import "./worldPages.css";

/**
 * Roll Call inside the 3D world (2026-12-29, #589). Visual verb and scene: call the roll, and every company you own answers as
 * its tower on the wall. One tap opens its page. The table, with its edit boxes, is one tap away as the plain list.
 */
export default function RollCallWorld({ onPlain }: { onPlain: () => void }) {
  const names = useCachedQuery<Holding[]>("holdings", () => api.listHoldings(), { errorText: T.unread });
  const state = useCachedQuery<GameState>("game-state", () => api.getGameState(), { errorText: T.noTowers });
  const roll = useMemo(() => (names.data && state.data ? rollCall(names.data, state.data.towers) : null), [names.data, state.data]);

  if (names.error && !names.data) return <Again line={T.unread} onRetry={() => names.reload()} />;
  const lost = state.error !== null && !state.data;
  if (!names.data || (!roll && !lost)) return <p className="wp-line" role="status">{T.loading}</p>;

  const down = roll?.standing.filter((t) => t.thesis === "breached").length ?? 0;
  return (
    <section style={SHELL_VARS} className="wp" aria-label={T.scene}>
      <header className="wp-top">
        <p className="wp-line" role="status">{lost ? T.noTowers : roll!.standing.length === 0 ? T.empty : down > 0 ? T.tripped(roll!.standing.length, down) : T.present(roll!.standing.length)}</p>
        {lost && <button type="button" className="ww-btn" onClick={() => state.reload()}>{PAGE_WORDS.retry}</button>}
        <button type="button" className="ww-btn wp-end" onClick={onPlain}>{PAGE_WORDS.plain}</button>
      </header>
      {lost ? (
        <ul className="wp-wall">{names.data.map((h) => <Stand key={h.id} id={h.id} name={h.name} tower={null} />)}</ul>
      ) : roll!.standing.length > 0 && (
        <ul className="wp-wall">{roll!.standing.map((t) => <Stand key={t.holding_id} id={t.holding_id} name={t.name} tower={t} />)}</ul>
      )}
      {!lost && roll!.standing.length > 0 && <p className="wp-key">{T.key} {T.keyWalls} {T.keyFlags}</p>}
      {roll && roll.waiting.length > 0 && (
        <div className="wp-wait">
          <h2>{T.waiting}</h2>
          <p>{T.waitingWhy}</p>
          <ul>{roll.waiting.map((h) => <li key={h.id}><Link to={`/holdings/${h.id}`} className="ww-name">{h.name} <span className="tabular">{h.ticker}</span></Link></li>)}</ul>
        </div>
      )}
    </section>
  );
}

function Stand({ id, name, tower: t }: { id: string; name: string; tower: GameTower | null }) {
  const known = shareKnown(t);
  const share = known ? formatPct100(t!.weight_pct) : T.shareUnknown;
  const flag = t ? T.flag[t.thesis] : undefined;
  const wall = WALL_WORD[t?.wall ?? "unsurveyed"];
  const moat = MOAT_WORD[t?.moat ?? "unsurveyed"];
  return (
    <li>
      <Link to={`/holdings/${id}`} className="wp-stand" aria-label={[name.replace(/\.$/, ""), share, wall, moat, flag].filter(Boolean).join(". ")}>
        <span className="wp-sky"><TowerArt size={known ? t!.size_class : "unknown"} wall={t?.wall ?? "unsurveyed"} moat={t?.moat ?? "unsurveyed"} thesis={t?.thesis ?? "not_analyzed"} /></span>
        <span className="ww-tag"><b>{name}</b><span className="tabular">{share}</span><span>{wall}</span>{flag && <span className="wp-flag">{flag}</span>}</span>
      </Link>
    </li>
  );
}

export function Again({ line, onRetry }: { line: string; onRetry: () => void }) {
  return (
    <div style={SHELL_VARS} className="wp wp-top">
      <p className="wp-line" role="alert">{line}</p>
      <button type="button" className="ww-btn big" onClick={onRetry}>{PAGE_WORDS.retry}</button>
    </div>
  );
}
