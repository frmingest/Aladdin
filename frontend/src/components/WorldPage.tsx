import { Suspense, lazy, useEffect, useRef, useState, type ReactNode } from "react";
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
  return useInWorld() ? <TwoFaces key={hall} hall={hall}>{children}</TwoFaces> : children;
}

/** The scene and the plain list. Turning the page over moves focus and the scroll with it. */
function TwoFaces({ hall, children }: { hall: keyof typeof HALLS; children: ReactNode }) {
  const [plain, setPlain] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const turned = useRef(false);
  const turn = (to: boolean) => { turned.current = true; setPlain(to); };
  const land = () => {
    if (!turned.current) return;
    box.current?.focus({ preventScroll: true });
    box.current?.scrollIntoView({ block: "start" });
  };
  const Scene = HALLS[hall];
  return (
    <div ref={box} tabIndex={-1} className="px-4 py-5 outline-none sm:px-6">
      {plain ? (
        <>
          <Button variant="secondary" onClick={() => turn(false)}>{PAGE_WORDS.picture}</Button>
          <Suspense fallback={null}>{children}<Landed key="plain" land={land} /></Suspense>
        </>
      ) : (
        <Suspense fallback={null}><Scene onPlain={() => turn(true)} /><Landed key="scene" land={land} /></Suspense>
      )}
    </div>
  );
}

/** Both faces load on demand, so the landing waits until the new one is really on the page. */
function Landed({ land }: { land: () => void }) {
  const once = useRef(land);
  useEffect(() => once.current(), []);
  return null;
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
