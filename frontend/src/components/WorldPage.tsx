import { Suspense, lazy, useState, type ReactNode } from "react";
import { PAGE_WORDS } from "../game3d/worldPagesWordsV1";
import { useInWorld } from "../lib/worldFrame";
import { Button } from "./ui";

const HALLS = {
  purse: lazy(() => import("../game3d/windows/pages/PurseWorld")),
  scoreboard: lazy(() => import("../game3d/windows/pages/ScoreboardWorld")),
  storm: lazy(() => import("../game3d/windows/pages/StormWorld")),
  cushion: lazy(() => import("../game3d/windows/pages/CushionWorld")),
  reasons: lazy(() => import("../game3d/windows/pages/ReasonsWorld")),
  watchlist: lazy(() => import("../game3d/windows/pages/WatchlistWorld")),
  metal: lazy(() => import("../game3d/windows/pages/MetalWorld")),
  weather: lazy(() => import("../game3d/windows/pages/WeatherWorld")),
};
const SectorWorld = lazy(() => import("../game3d/windows/pages/SectorWorld"));

/**
 * A normal page that is a scene first when it opens inside the 3D world (2026-12-29, #606), and itself as the plain list. Outside
 * the world it is just the page, and none of the scenes are loaded.
 */
export function WorldPage({ hall, children }: { hall: keyof typeof HALLS; children: ReactNode }) {
  const inWorld = useInWorld();
  const [plain, setPlain] = useState(false);
  if (!inWorld) return children;
  const Scene = HALLS[hall];
  return (
    <div className="px-4 py-5 sm:px-6">
      {plain ? (
        <>
          <Button variant="secondary" onClick={() => setPlain(false)}>{PAGE_WORDS.picture}</Button>
          {children}
        </>
      ) : (
        <Suspense fallback={null}><Scene onPlain={() => setPlain(true)} /></Suspense>
      )}
    </div>
  );
}

/** A sector page: your towers in that trade above the research it already shows. */
export function WorldSector({ children }: { children: ReactNode }) {
  if (!useInWorld()) return children;
  return (
    <>
      <div className="px-4 pt-5 sm:px-6"><Suspense fallback={null}><SectorWorld /></Suspense></div>
      {children}
    </>
  );
}
