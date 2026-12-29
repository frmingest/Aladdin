import { Suspense, lazy, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../lib/api";
import { useGameMode } from "../../lib/gameMode";
import type { GameTower } from "../../lib/types";
import { useInWorld } from "../../lib/worldFrame";
import HoldingAdvisorsCard from "./HoldingAdvisorsCard";
import { HOLDING_WORDS, PAGE_WORDS } from "../../game3d/worldPagesWordsV1";
import { Button } from "../ui";
import TowerSurvey from "./TowerSurvey";

const HoldingWorldCard = lazy(() => import("../../game3d/windows/pages/HoldingWorldCard"));

/** Game mode only: the holding's tower survey at the top of its page, so the
 * re-skinned holding page says how the fortress sees this position. Renders
 * nothing with game mode off, while loading, on an error, or for a holding
 * that is not in the current portfolio (a watchlist name has no tower). */
export default function HoldingTowerCard({ holdingId }: { holdingId: string }) {
  const { gameMode } = useGameMode();
  const inWorld = useInWorld();
  const [tower, setTower] = useState<GameTower | null>(null);
  const [unread, setUnread] = useState(false);
  const [tries, setTries] = useState(0);

  useEffect(() => {
    if (!gameMode) {
      setTower(null);
      return;
    }
    let live = true;
    setUnread(false);
    api
      .getGameState()
      .then((s) => {
        if (live) setTower(s.towers.find((t) => t.holding_id === holdingId) ?? null);
      })
      .catch(() => {
        if (!live) return;
        setTower(null);
        setUnread(true);
      });
    return () => {
      live = false;
    };
  }, [gameMode, holdingId, tries]);

  if (gameMode && inWorld && unread)
    return (
      <p role="alert" className="mb-6 flex flex-wrap items-center gap-3 text-sm text-ink">
        {HOLDING_WORDS.unread}
        <Button variant="secondary" onClick={() => setTries((n) => n + 1)}>{PAGE_WORDS.retry}</Button>
      </p>
    );
  if (!gameMode || !tower) return null;
  if (inWorld)
    return (
      <div className="mb-6">
        <Suspense fallback={null}><HoldingWorldCard tower={tower} /></Suspense>
        <HoldingAdvisorsCard holdingId={holdingId} />
      </div>
    );
  return (
    <div className="mb-6">
      <p className="mb-2 text-xs uppercase tracking-wide text-ink-faint">
        How the fortress sees this holding ·{" "}
        <Link to="/fortress" className="normal-case text-accent hover:underline">
          back to the Fortress
        </Link>
      </p>
      <TowerSurvey tower={tower} compact />
      <div className="mt-4">
        <HoldingAdvisorsCard holdingId={holdingId} />
      </div>
    </div>
  );
}
