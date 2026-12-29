import { Suspense, lazy, useCallback, useEffect, useMemo, useReducer, useRef, useState, useSyncExternalStore } from "react";
import { Link } from "react-router-dom";
import { ApiError, api } from "../lib/api";
import { describeError } from "../lib/errors";
import type { DecisionRecord, DocumentSummary, GameState, HistoryDays, HoldingAdvisors, Watchlist, Journal, JournalEntryInput, NightWatch, Ravens, Standing, StormDrillInput, StormDrills } from "../lib/types";
import { loadSeen, markSeen, saveSeen, splitRavens } from "../lib/ravens";
import { DocumentReader } from "../components/DocumentReader";
import { latestReport, markReportOpened } from "../game3d/libraryReport";
import SceneBoundary from "../game3d/SceneBoundary";
import TowerPanel from "../game3d/TowerPanel";
import QuestLog from "../game3d/QuestLog";
import DialoguePanel from "../game3d/DialoguePanel";
import DuelHud from "../game3d/DuelHud";
import { NO_DUEL } from "../game3d/duelLook";
import type { DuelLook } from "../game3d/duelLook";
import { ruleFor } from "../game3d/duelWordsV1";
import DeskPanel from "../game3d/DeskPanel";
import JournalBooksPanel from "../game3d/JournalBooksPanel";
import VaultPanel from "../game3d/VaultPanel";
import { VAULT_PROMPT } from "../game3d/vaultWordsV1";
import WatchPanel from "../game3d/WatchPanel";
import RavensPanel from "../game3d/RavensPanel";
import RealmPanel from "../game3d/RealmPanel";
import { REALM_PROMPT } from "../game3d/realmWordsV1";
import { guideChipLabel } from "../game3d/guideWordsV2";
import LoadingLine from "../game3d/LoadingLine";
import HourglassBanner from "../game3d/HourglassBanner";
import HourglassPanel from "../game3d/HourglassPanel";
import type { DayStatus, HistoryStatus } from "../game3d/HourglassPanel";
import { PLAY_STEP_MS, buildTimeline, openInThePast, playNext, stepDay, todayUtc } from "../game3d/hourglassPlan";
import { HOURGLASS_PROMPT, HOURGLASS_SHUT } from "../game3d/hourglassWordsV1";
import MagicLamp from "../components/fortress/MagicLamp";
import { summarizeRealm } from "../lib/realmVerdict";
import { PERCH_PROMPT, WATCH_PROMPT } from "../game3d/watchWordsV1";
import DrillPanel from "../game3d/DrillPanel";
import { HERE } from "../game3d/panelWordsV1";
import WhereToPanel from "../game3d/WhereToPanel";
import WorldPanel from "../game3d/WorldPanel";
import { REGISTER } from "../game3d/parity3d";
import type { Door } from "../game3d/parity3d";
import { RECORDS_ROUTE, archiveDoorPrompt, shelfPrompt } from "../game3d/recordsHallRoomLogic";
import { MACRO_ROUTE, dialsPrompt, towerDoorPrompt } from "../game3d/weatherTowerRoomLogic";
import MintPlainPanel from "../game3d/MintPlainPanel";
import { bookPrompt, doorPrompt as mintDoorPrompt } from "../game3d/mintRoomLogic";
import { leverReadout } from "../game3d/mintRoomLogic";
import { MINT_WORDS } from "../game3d/mintWordsV1";
import { useMint } from "../game3d/useMint";
import { PLAIN_VIEW, PLAIN_VIEW_TITLE, SIGN_PROMPT } from "../game3d/worldWordsV2";
import { DRILL_APPROACH, drillBlock, stormDrillQuest } from "../game3d/stormDrill";
import PullBookCard from "../game3d/PullBookCard";
import { firstPull, nextPull, todayFlag } from "../game3d/pullBook";
import { PULL_BOOK_WORDS } from "../game3d/pullBookWordsV1";
import { peek } from "../lib/queryCache";
import type { Records } from "../lib/types";
import { DRILL_PROMPT } from "../game3d/stormDrillWordsV1";
import ShelfPanel from "../game3d/ShelfPanel";
import { centreSlotFor } from "../game3d/landCentreLogic";
import { centreTowerFor, gateStoneFor, landRadius, lanternsFor, pricePostFor, workplaceCondition } from "../game3d/holdingLandLogic";
import { LANTERN_WORDS } from "../game3d/landLanternWordsV1";
import { loadOpened } from "../lib/scrolls";
import { surveyTower } from "../lib/survey";
import type { SurveyCheckId } from "../lib/survey";
import { LAND_WORDS } from "../game3d/holdingLandWordsV1";
import { shelvesFor } from "../game3d/libraryShelves";
import type { CouncilInput, ShelfId } from "../game3d/libraryShelves";
import type { RoomView, SceneLook } from "../game3d/Scene";
import { COURTYARD } from "../game3d/areas";
import { useFitToScreen } from "../game3d/fitToScreen";
import type { AreaRef } from "../game3d/areas";
import { canGoBack, escapeTarget } from "../game3d/layers";
import type { OpenLayers } from "../game3d/layers";
import { placeFromSearch, searchFor } from "../game3d/placeLink";
import AreaFade from "../game3d/AreaFade";
import { INITIAL_AREA, areaReducer, isMoving } from "../game3d/areaMachine";
import type { AreaAction, AreaState } from "../game3d/areaMachine";
import { AREA_STUCK, areaLine, areaName } from "../game3d/areaWordsV2";
import { DEFAULT_TOOLS, applySpot, spotPrompt as fieldSpotPrompt } from "../game3d/siegeFieldTools";
import type { FieldSpotId, FieldTools } from "../game3d/siegeFieldTools";
import { setYardBenchmark, yardBenchmark } from "../game3d/siegeYard";
import { buildQuarter } from "../game3d/quarterPlan";
import { QUARTER_WORDS } from "../game3d/quarterWordsV1";
import { prefersReducedMotion } from "../game3d/motionPref";
import { standingAt } from "../game3d/near";
import { NO_MARKS, archLit, holdingMarks, litStalls, noticeSheets, placeMarks, recentRavenIds, stallsRead, unseenWireIds } from "../game3d/marks";
import { MAX_DONE, buildRound, roundChipCount, loadRound, persistRound, pruneDone, ravenFactIds, stopId, wireFactIds } from "../game3d/round";
import { SAMPLE_SHEETS, sampleLit, sampleMarks, sampleRound, sampleRoundFacts } from "../game3d/sampleRound";
import type { Stop } from "../game3d/round";
import type { MarkSource } from "../game3d/marks";
import type { Standing as AtSpot } from "../game3d/near";
import { useNears } from "../game3d/nearStore";
import { deskBlock } from "../game3d/deskForm";
import PerfBreakdown from "../game3d/PerfBreakdown";
import Toolbar from "../game3d/Toolbar";
import { typingInField } from "../game3d/useKeys";
import { stallPrompt, storeDoor } from "../game3d/stallDoor";
import { BUILDINGS, buildingPrompt, doorAction } from "../game3d/townPlan";
import type { BuildingId } from "../game3d/townPlan";
import { boardById, doorsOfBoard, hallDoorPrompt, hallPrompt } from "../game3d/townHallRoomLogic";
import type { BoardId } from "../game3d/townHallRoomLogic";
import type { PlaceId } from "../game3d/parity3d";
import { boothPrompt } from "../game3d/boothPlan";
import type { BoothId } from "../game3d/boothPlan";
import { useDemoMode } from "../lib/demoMode";
import { PANEL_KEYS, autoOpenQuests, loadPanels, savePanels, togglePanel } from "../game3d/hudPanels";
import { HINT_TEXT, countVisit, hintWanted } from "../game3d/hintLine";
import {
  KEY_PAGE,
  buildingLock,
  expertHidden,
  gateAtLoad,
  hiddenPlaces,
  keepsFirstSteps,
  keyedLock,
  learning,
  opensInYard,
  realSteps,
  realStepsShown,
  shutPlaces,
  skipPractice,
} from "../game3d/starterGateV2";
import type { KeyedPlace, Lock } from "../game3d/starterGateV2";
import { BOOK_KEYS_WORDS, lockWords } from "../game3d/bookKeysWordsV1";

/** Keys from the Book (#551): the line a learned key page carries, by page. */
const BOOK_KEY_LINES = Object.fromEntries((Object.keys(KEY_PAGE) as KeyedPlace[]).map((p) => [KEY_PAGE[p], BOOK_KEYS_WORDS.key[p]]));
import { LEMON_GATE_WORDS } from "../game3d/lemonGateWordsV1";
import { GATE_WORDS } from "../game3d/guideWordsV3";
import { SOUND_KEY, ambienceLevel } from "../game3d/soundPlan";
import { useAmbience } from "../game3d/useAmbience";
import type { PanelId } from "../game3d/hudPanels";
import { celebrationDue, cheerKind, cheerVisible, loadCheered, saveCheered } from "../game3d/celebrate";
import { CHEER_STILL_MS, CHEER_WORDS } from "../game3d/cheerWordsV1";
import CheerNote from "../game3d/CheerNote";
import { sceneDrawnNow, subscribeSceneLoad } from "../game3d/sceneLoadStore";
import { sixMonthReckoning } from "../game3d/quest";
import {
  guideMarks,
  guideStatus,
  loadGuide,
  markSalVisited,
  guideLeft,
  markSkyRead,
  onGuideTalk,
  replayGuide,
  saveGuide,
} from "../game3d/guideQuests";
import type { GuideSaved, GuideStatus } from "../game3d/guideQuests";
import { unwrittenThesisV2 } from "../game3d/questV2";
import { NPCS, alsoHereNote } from "../game3d/npcs";
import type { NpcId } from "../game3d/npcs";
import ActionPrompt from "../game3d/ActionPrompt";
import HudBottomStack from "../game3d/HudBottomStack";
import TouchControls from "../game3d/TouchControls";
import { loadStickSide, saveStickSide } from "../game3d/touchInput";
import { TOUCH_WORDS } from "../game3d/touchWordsV2";
import { useTouchScreen } from "../game3d/useTouchScreen";
import { emptyStreetNote, streetOverflowLine } from "../game3d/streetPlan";
import { stateToWorld } from "../game3d/stateToWorld";
import { withGaps } from "../game3d/standingGaps";
import { wordsFor } from "../game3d/standingWordsV3";
import { withGameStandingLabels } from "../game3d/standingLabelsWordsV1";
import { webglSupported } from "../game3d/webgl";
import BookOfWisdom from "../game3d/BookOfWisdom";
import LandPlainPanel from "../game3d/LandPlainPanel";
import StarterCheckCard from "../game3d/StarterCheckCard";
import { StarterLive, StarterNote } from "../game3d/StarterHud";
import { handoverTarget } from "../game3d/handoverV1";
import { RESULT_MS } from "../game3d/starterPlanV2";
import { SHOW_OF_PAGE, cardWaits, earnsPage, loadRealRead, saveRealRead, wallStoneFor, wallsCardFor } from "../game3d/wallStoneV1";
import type { ShowSpot } from "../game3d/wallStoneV1";
import { WALL_STONE_WORDS } from "../game3d/wallStoneWordsV1";
import type { StoneTier } from "../game3d/wallStoneWordsV1";
import PracticeYardHud from "../game3d/PracticeYardHud";
import { usePracticeYard } from "../game3d/usePracticeYard";
import {
  bookOffered,
  loadStarter,
  saveStarter,
} from "../game3d/starterPlanV5";
import type { StarterSaved } from "../game3d/starterPlanV5";
import { STARTER_WORDS } from "../game3d/starterWordsV4";
import type { PerfStats } from "../game3d/PerfProbe";

// The 3D engine and the physics are heavy, so they only download on this page.
const Scene = lazy(() => import("../game3d/Scene"));
// The stall windows load when you first press E at a stand; nothing of them is needed to draw the world.
const SalWindow = lazy(() => import("../game3d/windows/SalWindow"));
const HypeWindow = lazy(() => import("../game3d/windows/HypeWindow"));

/** The frame-rate button is a developer tool: it shows with ?debug. P and F3 still toggle the readout for anyone. */
const DEBUG_STATS = typeof window !== "undefined" && new URLSearchParams(window.location.search).has("debug");

function Unavailable() {
  return (
    <div className="mx-auto max-w-md p-8 text-center">
      <h1 className="text-xl font-semibold text-ink">The 3D courtyard can't open here</h1>
      <p className="mt-2 text-sm text-ink-muted">
        This browser can't draw 3D right now. Your fortress is still there in the flat view, same facts.
      </p>
      <Link
        to="/fortress"
        className="mt-4 inline-block rounded border border-border bg-surface px-4 py-2 text-sm text-ink hover:opacity-80"
      >
        Open the fortress
      </Link>
    </div>
  );
}

/** A move is a cut, not a fade, for people who asked their system for less motion (S22). An explicit `instant` wins. */
// The place a link names, or the courtyard. A land link is held back until its tower has loaded. A newcomer's bare
// `/game3d` opens in the practice yard (#497); any explicit `?at=` still opens its place.
function startingArea(init: AreaState, starter: StarterSaved): AreaState {
  if (typeof window === "undefined") return init;
  if (opensInYard(starter, window.location.search)) return { ...init, current: { id: "practice" } };
  const ref = placeFromSearch(window.location.search);
  return ref.id === "holding" ? init : { ...init, current: ref };
}
function landLink(search: string): string | null {
  const ref = placeFromSearch(search);
  return ref.id === "holding" ? ref.holdingId : null;
}

function areaReducerWithMotion(state: AreaState, action: AreaAction): AreaState {
  if (action.type === "enter" || action.type === "leave") return areaReducer(state, { ...action, instant: action.instant ?? prefersReducedMotion() });
  return areaReducer(state, action);
}

/** How many read nights the Hourglass keeps in memory (the replay moves forward, so older ones are read again if you go back). */
const FRAME_CACHE_MAX = 30;

/** The panels that open where you stand and shut when you walk away. Each is also a kind in the list of spots (near.ts). */
const PANEL_SPOTS = ["desk", "drill", "vault", "realm", "watch", "perch", "hourglass"] as const;
type PanelSpot = (typeof PANEL_SPOTS)[number];
type SpotPanels = Record<PanelSpot, boolean>;
const NO_SPOT_PANELS: SpotPanels = { desk: false, drill: false, vault: false, realm: false, watch: false, perch: false, hourglass: false };
const NOWHERE: AtSpot = { kind: "none" };
/** What one kind of spot does: its prompt (null while silent), an optional second line, and what E does. */
interface SpotAct<S> {
  prompt: (at: S) => string | null;
  note?: (at: S) => string | null;
  press: (at: S) => void;
}
/** One entry per kind in the list of things you can walk up to. A new kind does not compile until it has one. */
type SpotActs = { [S in Exclude<AtSpot, { kind: "none" }> as S["kind"]]: SpotAct<S> };

/**
 * 3D courtyard (prototype, week 4): a walled courtyard you can walk round with
 * W A S D and the mouse. Each holding from /game/state stands on a pad as a
 * tower; the facts are in the side panel. Barren Wuffet and Marlie Chunger stand in the
 * courtyard (press E near them); the two quests are read from the decision journal. The flat Fortress stays the
 * full-fidelity view and the fallback.
 */
/** The browser's own storage, or null when it is blocked (private mode, a locked-down page). The Guide then just does not remember. */
function guideStorage(): Storage | null {
  try {
    return typeof window !== "undefined" ? window.localStorage : null;
  } catch {
    return null;
  }
}

export default function Game3DPage() {
  const supported = useMemo(webglSupported, []);
  const [locked, setLocked] = useState(false);
  const [stats, setStats] = useState<PerfStats | null>(null);
  const [showPerf, setShowPerf] = useState(false);
  const [state, setState] = useState<GameState | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [journal, setJournal] = useState<Journal | null>(null);
  // The Standing is separate too: if it cannot be read, the torches stay unlit and the log says so.
  const [standing, setStanding] = useState<Standing | null>(null);
  const [standingFailed, setStandingFailed] = useState(false);
  const [journalFailed, setJournalFailed] = useState(false);
  // Where the hero stands: the scene's one watcher writes it and the page reads it (near.ts, #411).
  const nears = useNears();
  const [talking, setTalking] = useState<NpcId | null>(null);
  // Trial by combat with Marlie (#566): the duel that is on (a new key each time), what the courtyard shows of it, and
  // which of his rules he states next (a new one after each duel).
  const [duelKey, setDuelKey] = useState<number | null>(null);
  const [duelLook, setDuelLook] = useState<DuelLook>(NO_DUEL);
  const [ruleTurn, setRuleTurn] = useState(0);
  const duelCount = useRef(0);
  const dueling = duelKey !== null;
  const startDuel = useCallback(() => {
    if (document.pointerLockElement) document.exitPointerLock();
    setTalking(null);
    setDuelKey(++duelCount.current);
  }, []);
  const endDuel = useCallback(() => {
    setDuelKey(null);
    setDuelLook(NO_DUEL);
    setRuleTurn((t) => t + 1);
  }, []);
  // The panels that open where you stand (the writing desk, the drill post whose camp stands while it is open, the vault
  // chest, the Realm post, the Night Watch post, the raven perch): which of them are open.
  const [spotPanels, setSpotPanels] = useState<SpotPanels>(NO_SPOT_PANELS);
  const { desk: deskOpen, drill: drillOpen, vault: vaultOpen, realm: realmOpen, watch: watchOpen, perch: perchOpen, hourglass: hourglassOpen } = spotPanels;
  const setSpotPanel = useCallback((id: PanelSpot, open: boolean) => setSpotPanels((p) => (p[id] === open ? p : { ...p, [id]: open })), []);
  // The old books (past journal entries), opened from the desk panel; and the Magic Lamp on the writing desk (the Genie).
  const [booksOpen, setBooksOpen] = useState(false);
  const [lampOpen, setLampOpen] = useState(false);
  // The dispatch (decides the lantern) and the ravens (decide the birds). Each is read on its own: if one cannot be read the
  // lantern stays dark with a "?" and the perch stays bare, and the panel says so.
  const [nightWatch, setNightWatch] = useState<NightWatch | null>(null);
  const [ravens, setRavens] = useState<Ravens | null>(null);
  // "Seen" is the flat page's own per-browser list, so a raven marked here is marked there too.
  const [seenRavens, setSeenRavens] = useState<Set<string>>(() => loadSeen());
  // The Hourglass (#414): the stored days, and the one day you are looking back at (null is today, the live fortress).
  // A day is set only once it has been read, so the date on screen is always the day that is drawn.
  const [history, setHistory] = useState<{ status: HistoryStatus; demo: boolean; days: string[] }>({ status: "idle", demo: false, days: [] });
  const [past, setPast] = useState<{ day: string; status: DayStatus; state: GameState | null } | null>(null);
  const [turning, setTurning] = useState(false);
  const [playing, setPlaying] = useState(false);
  const frameCache = useRef(new Map<string, GameState>());
  const frameInflight = useRef(new Map<string, Promise<GameState>>());
  const turnSeq = useRef(0);
  const inPast = past !== null;
  // The signpost by the gate: whether the "Where to?" menu is open, and the flat page shown in the world panel.
  const [whereOpen, setWhereOpen] = useState(false);
  const [worldPage, setWorldPage] = useState<Door | null>(null);
  // Which flat-page dialog (Sal or the Hype Booth) is open over the world.
  const [boothOpen, setBoothOpen] = useState<BoothId | null>(null);
  const { demoMode } = useDemoMode();
  // The view fits below the header and the demo strip, however many lines the strip wraps to (#528).
  const [fitRef, fitStyle] = useFitToScreen<HTMLDivElement>(demoMode);
  // The Storm Drill: the stored drills.
  const [drills, setDrills] = useState<StormDrills | null>(null);
  const [drillsFailed, setDrillsFailed] = useState(false);
  // Market Street: the watchlist is separate too; if it cannot be read, the street simply has no stalls.
  const [watchlist, setWatchlist] = useState<Watchlist | null>(null);
  // The newcomer gate (#497) reads the older 3D keys before this page writes any of them (the visits count, First Steps,
  // the panels), so it runs first. It writes the starter's key only when this browser's answer was not stored yet. First
  // Steps is kept only where a start was made on it; everywhere else the starter has absorbed it and it is never written.
  const [boot] = useState(() => {
    const store = guideStorage();
    const gate = gateAtLoad(loadStarter(store), store);
    if (gate.write) saveStarter(store, gate.saved);
    return { starter: gate.saved, absorbed: !keepsFirstSteps(loadGuide(store)) };
  });
  const guideAbsorbed = boot.absorbed;
  // Which place you are in: one value, not four flags. A tower's land is `holding` with the holding's id.
  const [areaState, dispatchArea] = useReducer(areaReducerWithMotion, INITIAL_AREA, (init: AreaState) => startingArea(init, boot.starter));
  // A `?at=holding:<id>` link waits for the towers to load (a land needs its tower); the other places open at once.
  const linkedLand = useRef<string | null>(typeof window === "undefined" ? null : landLink(window.location.search));
  const room = areaState.current.id === "holding" ? areaState.current.holdingId : null;
  // The "Where to?" menu narrowed to one board's pages or one building's place.
  const [onlyRoutes, setOnlyRoutes] = useState<readonly string[] | null>(null);
  const [onlyPlace, setOnlyPlace] = useState<PlaceId | null>(null);
  // Inside the Siege Field: the fall and yardstick the winch, stones and banners steer.
  const [fieldTools, setFieldTools] = useState<FieldTools>(() => DEFAULT_TOOLS(yardBenchmark()));
  const onFieldPresets = useCallback(
    (p: { toStorm: number | null; toSiege: number | null; min: number; max: number }) =>
      setFieldTools((t) => (t.toStorm === p.toStorm && t.toSiege === p.toSiege && t.min === p.min && t.max === p.max ? t : { ...t, ...p })),
    [],
  );
  // A holding's land: the shelf being read, the report the reading table opened, and a short note when there is none.
  const [readShelf, setReadShelf] = useState<ShelfId | null>(null);
  const [report, setReport] = useState<DocumentSummary | null>(null);
  const [tableNote, setTableNote] = useState<string | null>(null);
  // The quest-done cheer: a new number starts it, once ever in this browser (#546), never on the sample journal.
  const [cheerKey, setCheerKey] = useState<number | null>(null);
  const cheered = useRef(loadCheered());
  // Panels start shut (or as you left them) so the scene is not covered.
  const [panels, setPanels] = useState(loadPanels);
  // The key hint teaches the controls, so it shows on the first few visits only (C2).
  const [showHint] = useState(() => hintWanted(countVisit()));
  // Touch screens get a thumb stick and an action seal (#485); a desktop with a mouse never does. The stick's side is saved.
  const touch = useTouchScreen();
  const [stickSide, setStickSide] = useState(loadStickSide);
  const swapHands = useCallback(() => setStickSide((s) => {
    const next = s === "left" ? "right" : "left";
    saveStickSide(next);
    return next;
  }), []);
  // The Quest log holds the wires, so while you look back its key does nothing (it stays as you left it for today).
  const flip = useCallback((id: PanelId) => {
    if (inPast && id === "quests") return;
    // The practice yard shows no real panel: Q and T do nothing there (#493).
    if (areaState.current.id === "practice" && (id === "quests" || id === "towers")) return;
    setPanels((p) => {
      const next = togglePanel(p, id);
      // A touch screen has room for one of the two: opening one puts the other away.
      if (touch && next[id] && id === "quests") return { ...next, towers: false };
      if (touch && next[id] && id === "towers") return { ...next, quests: false };
      return next;
    });
  }, [inPast, areaState, touch]);
  // The sample fortress opens the Quests panel once so the made-up round shows with no tap; it never stores that (demo wins).
  const autoOpened = useRef(false);
  useEffect(() => {
    if (state === null || !(state.demo === true || demoMode === true)) return;
    // The practice yard (#493) shows no round, real or made up: the Quests panel would only cover the yard.
    if (areaState.current.id === "practice") return;
    const next = autoOpenQuests(panels, true, autoOpened.current);
    autoOpened.current = true;
    if (next) setPanels(touch ? { ...next, towers: false } : next);
  }, [state, demoMode]); // eslint-disable-line react-hooks/exhaustive-deps
  // Not while in the practice yard (#493): the yard changes nothing in this browser but the starter's own key.
  const yardNow = areaState.current.id === "practice";
  useEffect(() => {
    if (state?.demo === true || demoMode === true || yardNow) return;
    savePanels(panels);
  }, [panels, state, demoMode, yardNow]);

  // Which of the round's own reads have answered (well or badly). Until they have, the round says nothing about them.
  const [settled, setSettled] = useState({ stalls: false, watch: false, ravens: false });
  const settle = useCallback((k: "stalls" | "watch" | "ravens") => setSettled((v) => (v[k] ? v : { ...v, [k]: true })), []);
  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    api
      .getGameState()
      .then(setState)
      .catch((e: unknown) => setError(describeError(e, "the fortress").message))
      .finally(() => setLoading(false));
    // The journal is separate: if it fails, the towers still stand and the quest says so.
    setJournalFailed(false);
    api
      .getJournal()
      .then(setJournal)
      .catch(() => setJournalFailed(true));
    setDrillsFailed(false);
    api
      .getStormDrills()
      .then(setDrills)
      .catch(() => setDrillsFailed(true));
    api
      .getWatchlist()
      .then(setWatchlist)
      .catch(() => setWatchlist(null))
      .finally(() => settle("stalls"));
    setStandingFailed(false);
    api
      .getStanding()
      .then(setStanding)
      .catch(() => setStandingFailed(true));
    api
      .getNightWatch()
      .then(setNightWatch)
      .catch(() => setNightWatch(null))
      .finally(() => settle("watch"));
    api
      .getRavens()
      .then(setRavens)
      .catch(() => setRavens(null))
      .finally(() => settle("ravens"));
  }, [settle]);
  // Today's round (#412 step 3): what you dealt with, kept in this browser like the Guide. A stop is ticked only when you did the
  // thing at the spot; walking past ticks nothing. The sample fortress never ticks, never saves and never shows a real round.
  const [roundSince] = useState(() => loadRound(guideStorage()).lastVisit);
  const [visitAt] = useState(() => Date.now());
  const [roundDone, setRoundDone] = useState<string[]>(() => loadRound(guideStorage()).done);
  const roundOff = state?.demo === true || demoMode === true;
  // The sample fortress has its own made-up round: ticks live in memory only, never in the real browser keys.
  const [sampleDone, setSampleDone] = useState<string[]>([]);
  /** The latest facts and stops, for the event handlers below (read when you act, never while drawing). */
  const roundRef = useRef<{
    ravens: ReadonlyMap<string, string>;
    wires: ReadonlyMap<string, string>;
    lit: ReadonlySet<string>;
    noticeDay: string | null;
    noticeSheets: number;
    stops: readonly Stop[];
  }>({ ravens: new Map(), wires: new Map(), lit: new Set(), noticeDay: null, noticeSheets: 0, stops: [] });
  /** Stops ticked this visit, kept so one whose fact has since left (a wire you looked at) still shows ticked. */
  const roundCarry = useRef<Stop[]>([]);
  const tickStops = useCallback(
    (ids: string[]) => {
      if (ids.length === 0) return;
      const shown = roundRef.current.stops.filter((s) => ids.includes(s.id));
      roundCarry.current = [...roundCarry.current.filter((c) => !ids.includes(c.id)), ...shown.map((s) => ({ ...s, done: true }))];
      (roundOff ? setSampleDone : setRoundDone)((d) => {
        const add = ids.filter((i) => !d.includes(i));
        return add.length === 0 ? d : [...d, ...add].slice(-MAX_DONE);
      });
    },
    [roundOff],
  );
  /** Sample fortress: tick everything off again so the made-up round can be replayed. */
  const startSampleAgain = useCallback(() => {
    roundCarry.current = [];
    setSampleDone([]);
  }, []);
  const onRavensSeen = useCallback((ids: string[]) => {
    const hit: string[] = [];
    roundRef.current.ravens.forEach((rid, h) => ids.includes(rid) && hit.push(stopId("raven", h, rid)));
    tickStops(hit);
    setSeenRavens((cur) => {
      const next = markSeen(cur, ids);
      saveSeen(next);
      return next;
    });
  }, [tickStops]);
  // One bird per raven the Ravens card calls "new" (landed in the last 48 hours and not marked seen). Older unseen ravens sit under
  // "Earlier" in the card and never show on the perch, so every bird you see is one you can actually mark seen.
  const unseenRavens = useMemo(() => splitRavens(ravens?.ravens ?? [], seenRavens, ravens?.as_of, "all").recent.length, [ravens, seenRavens]);

  // After a desk entry is saved, read the journal and the Standing again: the shelf and the level are
  // worked out from the facts, never from "I just saved".
  const refreshJournal = useCallback(async () => {
    const [j, st] = await Promise.allSettled([api.getJournal(), api.getStanding()]);
    if (j.status === "fulfilled") {
      setJournal(j.value);
      setJournalFailed(false);
    } else setJournalFailed(true);
    if (st.status === "fulfilled") {
      setStanding(st.value);
      setStandingFailed(false);
    }
  }, []);
  const saveAtDesk = useCallback(async (input: JournalEntryInput) => {
    await api.createJournalEntry(input);
    await refreshJournal();
  }, [refreshJournal]);

  // After a drill is written, read the drills again: the quest is worked out from what is stored.
  const saveDrill = useCallback(async (input: StormDrillInput) => {
    await api.createStormDrill(input);
    try {
      setDrills(await api.getStormDrills());
      setDrillsFailed(false);
    } catch {
      setDrillsFailed(true);
    }
  }, []);

  // Face the wire (Standing 3): mark one fired wire seen, then read the Standing again. The level is
  // worked out from the facts, never from "I just clicked".
  const lookAtWire = useCallback(
    async (id: string) => {
      const r = await api.acknowledgeTripwire(id);
      const hit: string[] = [];
      roundRef.current.wires.forEach((wid, h) => wid === id && hit.push(stopId("smoke", h, wid)));
      tickStops(hit);
      return r;
    },
    [tickStops],
  );
  const refreshStanding = useCallback(
    () => api.getStanding().then((st) => { setStanding(st); setStandingFailed(false); }),
    [],
  );

  useEffect(() => {
    if (supported) load();
  }, [supported, load]);

  // Looking back, everything drawn comes from the stored day's own state (a gap or an unreadable day has none: bare pads and fog).
  const viewState = inPast ? past.state : state;
  // The verdict on the whole fortress, by the flat page's own function. A fortress that could not be read is "unknown", never "sound".
  const realmLevel = useMemo(() => (viewState ? summarizeRealm(viewState).level : null), [viewState]);
  // The Market Quarter: the same companies, up to twelve, laid up one lane. The arch counts them all; an unread watchlist counts nothing.
  const quarter = useMemo(() => buildQuarter(watchlist?.rows), [watchlist]);
  const archCounts = useMemo(() => (watchlist ? { total: quarter.total, inRange: quarter.inRange } : null), [watchlist, quarter]);
  // Never invent towers: no state means bare pads.
  const world = useMemo(() => stateToWorld(viewState), [viewState]);
  // What is drawn and listed: the same world, with the Standing's named gaps labelled on their towers (today's gaps, so not in the past).
  const shownWorld = useMemo(() => (inPast ? world : withGaps(world, standing?.gaps ?? [])), [inPast, world, standing]);
  const standingText = useMemo(() => withGameStandingLabels(wordsFor(standing, standingFailed)), [standing, standingFailed]);
  // The quest is worked out from the journal every render; nothing about it is stored.
  const quest = useMemo(
    () =>
      unwrittenThesisV2(
        world.plain,
        state === null ? null : (journal?.entries ?? null),
        journalFailed || (state === null && error !== null),
      ),
    [world, state, error, journal, journalFailed],
  );
  // The Guide (First Steps): five small quests. Two read real facts (a stall exists, a why exists); the three "you went
  // there" steps are the only thing saved, in this browser. On the sample fortress the real facts are unknown, so those steps stay open.
  const [guideSaved, setGuideSaved] = useState<GuideSaved>(() => loadGuide(guideStorage()));
  const guideFacts = useMemo(
    () => ({
      stalls: demoMode === true || watchlist === null ? null : watchlist.rows.length,
      whys: demoMode === true || !(quest.status === "open" || quest.status === "done") ? null : quest.written,
    }),
    [demoMode, watchlist, quest],
  );
  const guide = useMemo(() => guideStatus(guideSaved, guideFacts), [guideSaved, guideFacts]);
  const questMarks = useMemo(() => (guideAbsorbed ? [] : guideMarks(guide, guideSaved)), [guide, guideSaved, guideAbsorbed]);
  useEffect(() => {
    // Absorbed by the starter (#497): First Steps is never written, so a visit to Sal or a talk cannot bring it back.
    if (guideAbsorbed) return;
    saveGuide(guideStorage(), guideSaved);
  }, [guideSaved, guideAbsorbed]);
  // What the Guide looked like when you walked up to an advisor, so the words match the step you came for.
  const [guideTalkSnap, setGuideTalkSnap] = useState<{ status: GuideStatus; met: readonly NpcId[] } | null>(null);
  const guideNow = useRef({ saved: guideSaved, facts: guideFacts });
  guideNow.current = { saved: guideSaved, facts: guideFacts };
  const startGuideTalk = useCallback((id: NpcId) => {
    if (guideAbsorbed) return setGuideTalkSnap(null);
    const { saved, facts } = guideNow.current;
    setGuideTalkSnap({ status: guideStatus(saved, facts), met: saved.met });
    setGuideSaved(onGuideTalk(saved, facts, id));
  }, [guideAbsorbed]);
  const replayGuideNow = useCallback(() => setGuideSaved(replayGuide(guideNow.current.facts)), []);
  // Quest 2 reads the same journal; it needs no holdings, so it does not wait for the towers.
  const drillQuest = useMemo(() => stormDrillQuest(drills, drillsFailed), [drills, drillsFailed]);
  const reviews = useMemo(() => sixMonthReckoning(journal?.entries ?? null, journalFailed), [journal, journalFailed]);


  // The Council's words (the seventh shelf): the advisor lines for the holding whose land you are in. Asked when you
  // walk in; the sample fortress has no advisors to ask. The shelf says "not answered yet" or "could not be reached" until then.
  const [council, setCouncil] = useState<{ holdingId: string; data: HoldingAdvisors | "failed" } | null>(null);
  const isSample = state?.demo === true;
  useEffect(() => {
    if (!room || isSample) return;
    let live = true;
    api
      .getHoldingAdvisors(room)
      .then((d) => live && setCouncil({ holdingId: room, data: d }))
      .catch(() => live && setCouncil({ holdingId: room, data: "failed" }));
    return () => {
      live = false;
    };
  }, [room, isSample]);
  const councilInput: CouncilInput = isSample ? "sample" : council && council.holdingId === room ? council.data : null;

  // The survey lanterns (fog of war): the same four checks as the flat Cartographer's table, read for the one holding
  // you walked into. Until the report list and the decision records have answered (or failed), the lanterns stay hooded.
  const [landSurvey, setLandSurvey] = useState<{ holdingId: string; docs: DocumentSummary[] | null; records: DecisionRecord[] | null } | null>(null);
  const [openedTick, setOpenedTick] = useState(0);
  useEffect(() => {
    if (!room || isSample) return;
    let live = true;
    void Promise.all([
      api.listDocuments(room).catch(() => null),
      api.getRecords().then((r) => r.records).catch(() => null),
    ]).then(([docs, records]) => live && setLandSurvey({ holdingId: room, docs, records }));
    return () => {
      live = false;
    };
  }, [room, isSample]);
  const [lanternOpen, setLanternOpen] = useState<SurveyCheckId | null>(null);

  // The land you are in: the stored row for that holding, turned into a gate stone and seven shelves. Nothing is stored here.
  const roomView = useMemo<RoomView | null>(() => {
    if (!room || !state) return null;
    const tower = state.towers.find((t) => t.holding_id === room);
    const view = shownWorld.plain.find((t) => t.holdingId === room);
    if (!tower || !view) return null;
    const surveyed = workplaceCondition(tower.wall, false) !== "unknown";
    return {
      holdingId: room,
      name: tower.name,
      ticker: tower.ticker,
      gap: view.gap ?? null,
      gate: gateStoneFor(tower, surveyed),
      radius: landRadius(tower.size_class),
      centre: centreSlotFor(tower, centreTowerFor(view)),
      price: pricePostFor(tower),
      shelves: shelvesFor(tower, councilInput),
      lanterns: lanternsFor(
        isSample
          ? surveyTower(tower, { state, records: null, documents: {}, opened: new Set() })
          : landSurvey && landSurvey.holdingId === room
            ? surveyTower(tower, { state, records: landSurvey.records, documents: { [room]: landSurvey.docs }, opened: loadOpened() })
            : null,
      ),
    };
    // `openedTick` makes the "report opened" lantern re-read the opened list after you read the report.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [room, state, shownWorld, councilInput, landSurvey, isSample, openedTick]);
  // A fresh load that drops the tower (or the state) puts you back outside rather than in an empty room.
  useEffect(() => {
    if (room && !roomView) dispatchArea({ type: "enter", ref: COURTYARD, instant: true });
  }, [room, roomView]);
  // The place the scene draws: a land whose tower is gone is not a place, so it reads as the courtyard.
  const area: AreaRef = areaState.current.id === "holding" && !roomView ? COURTYARD : areaState.current;
  // True once the scene has drawn and nothing is still loading. One boolean, so the page re-renders only when it flips.
  const sceneDrawn = useSyncExternalStore(subscribeSceneLoad, sceneDrawnNow, sceneDrawnNow);
  // The quest-done cheer, once ever (#546): it waits until you stand where it can be seen (the courtyard, today, motion on),
  // and until the fade in is over, so the one cheer is never spent under a dark screen (feel review).
  // With reduced motion the cheer is a still line instead, shown once (design review). It also waits for the scene's first full
  // draw, so a slow phone never spends it under the loading line (playtest).
  const areaSettled = !isMoving(areaState) && sceneDrawn;
  const [cheerStill, setCheerStill] = useState(false);
  useEffect(() => {
    if (!areaSettled || !celebrationDue(quest.status, world.demo, cheered.current)) return;
    if (!cheerVisible(area.id, inPast)) return;
    cheered.current = true;
    saveCheered();
    if (cheerKind(prefersReducedMotion()) === "burst") setCheerKey(Date.now());
    else setCheerStill(true);
  }, [quest.status, world.demo, area.id, inPast, areaSettled]);
  useEffect(() => {
    if (!cheerStill) return;
    const t = setTimeout(() => setCheerStill(false), CHEER_STILL_MS);
    return () => clearTimeout(t);
  }, [cheerStill]);
  // Opt-in sound: off on every load, follows the same stored siege level as the sky, quiet indoors.
  const sound = useAmbience(ambienceLevel(area.id, area.id === "practice" ? "calm" : (state?.siege?.level ?? null)));
  const inHall = area.id === "townhall";
  const inRecords = area.id === "records";
  // The Royal Mint: the lever list is read the first time you go in; the stamped answer lives here, not in the scene.
  const mint = useMint(area.id === "mint");
  const [plainOpen, setPlainOpen] = useState(false);

  // --- The practice yard (starter level, #477 build step 1, #493) ---------------------------------------------------
  // Made up end to end: nothing in the yard reads the fortress, and the only thing saved is the starter's own key, in this
  // browser. It is written only when the starter changes, never on load, so walking the courtyard leaves no key behind.
  const inYard = area.id === "practice";
  // The yard's state, timers and actions live in `usePracticeYard`; its cards and plates in `PracticeYardHud` (#548).
  // The yard's one-shot cues (#498) go through the page's sound: silent unless the player turned it on.
  const yard = usePracticeYard({ inYard, initial: boot.starter, storage: guideStorage, playCues: sound.cue });
  const { starter, updateStarter } = yard;

  // --- Your first real tower (#550, "Close the loop" step 3) -----------------------------------------------------------
  // "Bring your real fortress" and every "Show me" go to one land: your largest tower (`handoverV1`). The wall stone there
  // carves the stored walls; the "Which walls?" card asks once ever, kept in this browser only.
  const handover = useMemo(() => handoverTarget(state), [state]);
  const [realRead, setRealRead] = useState(() => loadRealRead(guideStorage()));
  // The card while open: the choices already missed (null: closed). Then the result line for a moment.
  const [wallsMissed, setWallsMissed] = useState<StoneTier[] | null>(null);
  const [wallsNote, setWallsNote] = useState<string | null>(null);
  // Stones whose walls a right pick already showed without earning the page (it came after the choices ran out): they say
  // their walls from then on, and the card waits at another tower's stone. This visit only; nothing is saved.
  const [wallsShown, setWallsShown] = useState<ReadonlySet<string>>(() => new Set());
  // The spot a Book page's "Show me" rang, on which land, until you reach it.
  const [showing, setShowing] = useState<{ holdingId: string; spot: ShowSpot } | null>(null);
  const landTower = useMemo(() => (room && state ? (state.towers.find((t) => t.holding_id === room) ?? null) : null), [room, state]);
  const wallsCard = useMemo(
    () =>
      landTower && cardWaits(landTower, { learnedWalls: starter.pages.includes("walls"), read: realRead, sample: isSample, shown: wallsShown.has(landTower.holding_id) })
        ? wallsCardFor(landTower)
        : null,
    [landTower, starter.pages, realRead, isSample, wallsShown],
  );
  const stone = useMemo(() => (landTower ? wallStoneFor(landTower, { sample: isSample, knockFirst: wallsCard !== null }) : null), [landTower, isSample, wallsCard]);
  const clearShowing = useCallback(() => setShowing(null), []);
  const sceneRoom = useMemo<RoomView | null>(
    () => (roomView ? { ...roomView, stone: stone ?? undefined, showing: showing && showing.holdingId === roomView.holdingId ? showing.spot : null, onShowReached: clearShowing } : null),
    [roomView, stone, showing, clearShowing],
  );
  // A ring left on a land you walked out of is put away; the card closes when you leave its land.
  useEffect(() => {
    if (!areaSettled) return;
    if (showing && room !== showing.holdingId) setShowing(null);
    if (!wallsCard) setWallsMissed(null);
  }, [areaSettled, room, showing, wallsCard]);
  useEffect(() => {
    if (!wallsNote) return;
    const t = window.setTimeout(() => setWallsNote(null), RESULT_MS);
    return () => window.clearTimeout(t);
  }, [wallsNote]);
  const pickWalls = useCallback(
    (id: string) => {
      if (!wallsCard) return;
      if (id === wallsCard.right) {
        setWallsMissed(null);
        if (earnsPage(wallsCard, wallsMissed ?? [])) {
          saveRealRead(guideStorage());
          setRealRead(true);
          setWallsNote(`${WALL_STONE_WORDS.card.result(wallsCard.right)} ${WALL_STONE_WORDS.card.page}`);
        } else {
          if (room) setWallsShown((s) => new Set([...s, room]));
          setWallsNote(WALL_STONE_WORDS.card.resultNoPage(wallsCard.right));
        }
        return;
      }
      setWallsMissed((m) => (m && !m.includes(id as StoneTier) ? [...m, id as StoneTier] : m));
    },
    [wallsCard, wallsMissed, room],
  );

  // While a starter card, the Book or the "Which walls?" card is open, its own keys act and the page's hotkeys (E, T, Q, G, P) stay quiet.
  const starterCardOpen = useRef(false);
  starterCardOpen.current = yard.cardOpenRef.current || wallsMissed !== null;
  // A newcomer meets only the practice until it is finished or skipped (#497): three doors say "After practice", their
  // pages leave "Where to?", and the Standing and round cards wait.
  const newcomerHidden = expertHidden(starter);
  // Keys from the Book (#551): the places a page opens, shut for a newcomer until that page is held.
  const drillLock = keyedLock(starter, "drill");
  const quarterLock = keyedLock(starter, "quarter");
  const shutKeyed = shutPlaces(starter);
  // A shut place's "Where to?" row waits with its door: the drill and Quarter rows, and the Hall of Records page.
  const doorShut = useCallback(
    (d: Door) => (d.world === "drill" || d.world === "quarter" ? shutKeyed.includes(d.world) : d.route === RECORDS_ROUTE && shutKeyed.includes("records")),
    [shutKeyed],
  );
  // The book pulled out in the Hall of Records (#551): it goes back when you walk away from the shelves or leave the room.
  const [pulledId, setPulledId] = useState<string | null>(null);
  // "Where to?" can put the hero at a spot in the courtyard's ground (the drill post, #551): one request, keyed.
  const [placeAt, setPlaceAt] = useState<{ key: number; x: number; z: number; yaw: number } | null>(null);

  // The address follows the place (replace, not push, so the browser's Back leaves the page instead of re-walking your steps).
  useEffect(() => {
    if (typeof window === "undefined" || linkedLand.current) return;
    const next = searchFor(area, window.location.search);
    if (next !== window.location.search) window.history.replaceState(null, "", `${window.location.pathname}${next}${window.location.hash}`);
  }, [area]);
  // A land link: once the towers are known, go in if that tower exists; otherwise stay in the courtyard.
  useEffect(() => {
    const id = linkedLand.current;
    if (!id || !state) return;
    linkedLand.current = null;
    if (state.towers.some((t) => t.holding_id === id)) dispatchArea({ type: "enter", ref: { id: "holding", holdingId: id }, instant: true });
  }, [state]);

  // The place's name in the tab title (S22).
  const placeName = areaName(area, roomView?.name);
  useEffect(() => {
    document.title = `${placeName} · Aladdin`;
  }, [placeName]);

  // A move between places (S22): fade out, arrive in the dark, wait for the floor, fade in. The hero stands still throughout.
  const movePhase = areaState.phase;
  useEffect(() => {
    if (movePhase === "fadingOut" || movePhase === "fadingIn") {
      const t = setTimeout(() => dispatchArea({ type: "fadeDone" }), movePhase === "fadingOut" ? 350 : 450);
      return () => clearTimeout(t);
    }
    if (movePhase === "loading") {
      // The scene moves the hero the moment the place changes; two frames later its floor exists.
      let second = 0;
      const first = requestAnimationFrame(() => {
        second = requestAnimationFrame(() => dispatchArea({ type: "ready" }));
      });
      // If it never does, go back to where you were.
      const giveUp = setTimeout(() => dispatchArea({ type: "fail" }), 3000);
      return () => {
        cancelAnimationFrame(first);
        cancelAnimationFrame(second);
        clearTimeout(giveUp);
      };
    }
  }, [movePhase]);

  // The name plate: on arrival (after the fade, or straight away with reduced motion), for a couple of seconds.
  const [plate, setPlate] = useState<string | null>(null);
  const plateFor = useRef("");
  useEffect(() => {
    if (!areaState.from || (movePhase !== "fadingIn" && movePhase !== "idle")) return;
    const key = `${areaState.current.id}:${"holdingId" in areaState.current ? areaState.current.holdingId : ""}:${areaState.failed}`;
    if (plateFor.current === key) return;
    plateFor.current = key;
    setPlate(areaState.failed ? AREA_STUCK : areaLine(areaState.current, roomView?.name));
  }, [areaState, movePhase, roomView]);
  useEffect(() => {
    if (!plate) return;
    const t = setTimeout(() => setPlate(null), 2200);
    return () => clearTimeout(t);
  }, [plate]);

  // Opening the menu frees the mouse so the buttons can be clicked; shutting it never leaves a page open.
  const toggleWhere = useCallback(() => {
    // The flat pages behind this menu can write, so the menu stays shut while you look back (#414).
    if (inPast) return;
    setWhereOpen((open) => {
      if (!open && document.pointerLockElement) document.exitPointerLock();
      return !open;
    });
    setWorldPage(null);
    setOnlyPlace(null);
    setOnlyRoutes(null);
  }, [inPast]);
  const closeWhere = useCallback(() => {
    setWhereOpen(false);
    setWorldPage(null);
    setOnlyPlace(null);
    setOnlyRoutes(null);
  }, []);
  // --- The Hourglass (#414) -------------------------------------------------------------------------------------
  const today = useMemo(() => todayUtc(new Date()), []);
  const timeline = useMemo(() => buildTimeline(history.days, today), [history.days, today]);
  const loadHistory = useCallback(() => {
    setHistory((h) => ({ ...h, status: "loading" }));
    api
      .getGameHistory()
      .then((r: HistoryDays) => setHistory({ status: "ready", demo: r.demo, days: r.days }))
      .catch(() => setHistory((h) => ({ ...h, status: "failed" })));
  }, []);
  /** One stored day as a picture: a stored frame, a gap (nothing stored, or a 404) or a day that could not be read. */
  const readDay = useCallback(
    async (day: string): Promise<{ status: DayStatus; state: GameState | null }> => {
      if (!history.days.includes(day)) return { status: "gap", state: null };
      const cached = frameCache.current.get(day);
      if (cached) return { status: "frame", state: cached };
      try {
        // One request per day, even when a read-ahead and a step ask for the same night.
        let pending = frameInflight.current.get(day);
        if (!pending) {
          pending = api.getGameFrame(day).then((f) => f.state).finally(() => frameInflight.current.delete(day));
          frameInflight.current.set(day, pending);
        }
        const state = await pending;
        // Keep the newest few nights only; the Map's order is oldest first.
        frameCache.current.set(day, state);
        while (frameCache.current.size > FRAME_CACHE_MAX) frameCache.current.delete(frameCache.current.keys().next().value as string);
        return { status: "frame", state };
      } catch (e) {
        return e instanceof ApiError && e.status === 404 ? { status: "gap", state: null } : { status: "failed", state: null };
      }
    },
    [history.days],
  );
  /** Look at a night, or go back to today (null). The day is set only after it has been read, so the date always matches what is drawn. */
  const goToDay = useCallback(
    (day: string | null) => {
      const seq = ++turnSeq.current;
      if (day === null) {
        setPast(null);
        setPlaying(false);
        setTurning(false);
        return;
      }
      setTurning(true);
      readDay(day).then((r) => {
        if (seq !== turnSeq.current) return;
        setPast({ day, ...r });
        setTurning(false);
        // Read the next night ahead of the replay so it does not stall.
        const next = playNext(timeline, day);
        if (next && history.days.includes(next) && !frameCache.current.has(next)) void readDay(next);
      });
    },
    [readDay, timeline, history.days],
  );
  const pastDay = past?.day ?? null;
  const playToggle = useCallback(() => {
    if (playing) return setPlaying(false);
    if (pastDay === null) {
      const first = timeline[0]?.day;
      if (!first) return;
      goToDay(first);
    }
    setPlaying(true);
  }, [playing, pastDay, timeline, goToDay]);
  // The replay rests on each night, then turns to the next; at the newest night it stops (never loops, never leaves the past by itself).
  useEffect(() => {
    if (!playing || turning || pastDay === null) return;
    const t = window.setTimeout(() => {
      const next = playNext(timeline, pastDay);
      if (next === null) setPlaying(false);
      else goToDay(next);
    }, PLAY_STEP_MS);
    return () => window.clearTimeout(t);
  }, [playing, turning, pastDay, timeline, goToDay]);
  // A replay does not run in a hidden tab (no reads, no rebuilds nobody sees).
  useEffect(() => {
    if (!playing) return;
    const onHide = () => { if (document.hidden) setPlaying(false); };
    document.addEventListener("visibilitychange", onHide);
    return () => document.removeEventListener("visibilitychange", onHide);
  }, [playing]);
  // H takes you home to today from anywhere while you look back.
  useEffect(() => {
    if (!inPast) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.code !== "KeyH" || e.ctrlKey || e.metaKey || e.altKey || typingInField(e.target)) return;
      e.preventDefault();
      goToDay(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [inPast, goToDay]);
  // Going back shuts whatever could write (a panel left open, the flat pages, a dialog) before the past is drawn.
  useEffect(() => {
    if (!inPast) return;
    setWhereOpen(false);
    setWorldPage(null);
    setBoothOpen(null);
    setTalking(null);
    setBooksOpen(false);
    setLampOpen(false);
    setSpotPanels((p) => (p.desk || p.drill || p.vault || p.watch || p.perch ? { ...p, desk: false, drill: false, vault: false, watch: false, perch: false } : p));
  }, [inPast]);

  // E at a stall: that company's store, in the world panel (the flat store page itself).
  const openStore = useCallback((holdingId: string) => {
    const door = storeDoor(holdingId);
    if (!door) return;
    if (document.pointerLockElement) document.exitPointerLock();
    if (roundRef.current.lit.has(holdingId)) tickStops([stopId("stall", holdingId, null)]);
    setWhereOpen(true);
    setWorldPage(door);
  }, [tickStops]);

  // The world reads the watchlist from the same facts as the flat Marketplace. A price saved in a store page, or a company added, changes
  // those facts behind the world's back, so read the watchlist again whenever a store page or the Where-to panel closes or goes back,
  // and whenever you change place. A failed read keeps what the world already shows (no stalls vanish because of one bad request).
  const refreshWatchlist = useCallback(() => {
    api
      .getWatchlist()
      .then(setWatchlist)
      .catch(() => undefined);
  }, []);
  const watchedPage = useRef<boolean>(false);
  useEffect(() => {
    const open = whereOpen && !!worldPage;
    if (watchedPage.current && !open) refreshWatchlist();
    watchedPage.current = open;
  }, [whereOpen, worldPage, refreshWatchlist]);
  const watchedPlace = useRef<string | null>(null);
  useEffect(() => {
    const key = `${areaState.current.id}:${"holdingId" in areaState.current ? areaState.current.holdingId : ""}`;
    if (watchedPlace.current !== null && watchedPlace.current !== key) refreshWatchlist();
    watchedPlace.current = key;
  }, [areaState, refreshWatchlist]);

  // E at a stand: Sal's counter or the Hype Booth, as a stall front over the world.
  const openBooth = useCallback((id: BoothId) => {
    if (document.pointerLockElement) document.exitPointerLock();
    if (id === "sal") setGuideSaved(markSalVisited);
    setBoothOpen(id);
  }, []);
  const closeBooth = useCallback(() => setBoothOpen(null), []);
  // "Step inside" from either stand: that company's store in the world panel, so you never leave the world for it.
  const enterFromBooth = useCallback((holdingId: string) => {
    setBoothOpen(null);
    openStore(holdingId);
  }, [openStore]);

  // Through a door, any door: put away what is open where you stood, then go. The scene's watcher forgets the old
  // place's spots on arrival, so there is nothing to clear by hand.
  const closeLand = useCallback(() => {
    setReadShelf(null);
    setLanternOpen(null);
    setReport(null);
    setTableNote(null);
  }, []);
  const enterArea = useCallback(
    (ref: AreaRef) => {
      setTalking(null);
      setSpotPanels(NO_SPOT_PANELS);
      setLampOpen(false);
      closeLand();
      setPlainOpen(false);
      dispatchArea({ type: "enter", ref });
    },
    [closeLand],
  );
  const leaveArea = useCallback(() => {
    closeLand();
    setPlainOpen(false);
    dispatchArea({ type: "leave" });
  }, [closeLand]);
  // "Bring your real fortress" (#550): your largest tower's land in one go. No holdings: back to the courtyard, where Sal's
  // counter opens (the Guide's first step). Before the towers load it is the courtyard, as before this step.
  const goReal = useCallback(() => {
    if (handover.kind === "land") {
      if (areaState.current.id !== "holding" || areaState.current.holdingId !== handover.holdingId) enterArea({ id: "holding", holdingId: handover.holdingId });
      return;
    }
    if (areaState.current.id !== "courtyard") leaveArea();
    if (handover.kind === "sal") openBooth("sal");
  }, [handover, areaState, enterArea, leaveArea, openBooth]);
  // "Show me" on a Book page (#550): close the Book, go to that land, and ring the spot the page points at.
  const showMe = useCallback(
    (page: keyof typeof SHOW_OF_PAGE) => {
      if (handover.kind !== "land") return;
      setShowing({ holdingId: handover.holdingId, spot: SHOW_OF_PAGE[page] });
      yard.closeBook();
      goReal();
    },
    [handover, yard, goReal],
  );
  // "Skip practice" (#497): one tap, no confirm. Everything shows; in the yard it also walks you out to the courtyard.
  const skipNow = useCallback(() => {
    updateStarter(skipPractice);
    if (areaState.current.id === "practice") leaveArea();
  }, [updateStarter, areaState, leaveArea]);
  // A world-only door (the Royal Mint) has no page: picking it walks you in and puts the menu away.
  const pickDoor = useCallback(
    (door: Door) => {
      // The drill post (#551) stands on the Siege Field, in the courtyard's own ground: out to it, in front of its board.
      if (door.world === "drill") {
        closeWhere();
        if (areaState.current.id !== "courtyard") enterArea(COURTYARD);
        setPlaceAt({ key: Date.now(), ...DRILL_APPROACH });
        return;
      }
      if (door.world) {
        closeWhere();
        enterArea({ id: door.world });
        return;
      }
      setWorldPage(door);
    },
    [closeWhere, enterArea, areaState],
  );
  // E at the winch, a marker stone or a yardstick banner: the same what-if, a different fall or yardstick.
  const workFieldSpot = useCallback((id: FieldSpotId) => {
    setFieldTools((t) => {
      const next = applySpot(id, t);
      if (next === null) return t;
      // The yardstick is shared with the flat Siege Simulator (same storage key), so both pages answer alike.
      if (next.benchmark !== t.benchmark) setYardBenchmark(next.benchmark);
      return next;
    });
  }, []);
  // E at the dials or the archive shelves: that room's flat page (the Macro page, the Hall of Records) in the world panel.
  const openPage = useCallback((route: string) => {
    const row = REGISTER.find((d) => d.route === route);
    if (!row) return;
    if (document.pointerLockElement) document.exitPointerLock();
    setWhereOpen(true);
    setOnlyPlace(null);
    setOnlyRoutes(null);
    setWorldPage(row);
  }, []);
  // E at a board: one page opens as it is; a pair opens a menu of just those two pages.
  const openBoard = useCallback((id: BoardId) => {
    const board = boardById(id);
    const rows = doorsOfBoard(board);
    if (rows.length === 0) return;
    if (document.pointerLockElement) document.exitPointerLock();
    setWhereOpen(true);
    if (rows.length === 1) {
      setOnlyPlace(null);
      setOnlyRoutes(null);
      setWorldPage(rows[0]);
    } else {
      setWorldPage(null);
      setOnlyPlace("townhall");
      setOnlyRoutes(board.routes);
    }
  }, []);
  // E at a building: a room of its own, its page in the world panel, or (the Workshop) the menu of its place.
  const openBuilding = useCallback(
    (id: BuildingId) => {
      if (id === "townhall" || id === "records" || id === "weather" || id === "mint") return enterArea({ id });
      const b = BUILDINGS.find((x) => x.id === id);
      const action = b ? doorAction(b) : null;
      if (!action) return;
      if (document.pointerLockElement) document.exitPointerLock();
      setWhereOpen(true);
      if (action.kind === "page") {
        setOnlyPlace(null);
        setWorldPage(action.door);
      } else {
        setWorldPage(null);
        setOnlyPlace(action.place);
      }
    },
    [enterArea],
  );
  const openReport = useCallback((holdingId: string) => {
    if (document.pointerLockElement) document.exitPointerLock();
    setReadShelf(null);
    setTableNote("Fetching the latest report…");
    api
      .listDocuments(holdingId)
      .then((docs) => {
        const doc = latestReport(docs);
        if (doc) {
          markReportOpened(doc);
          setOpenedTick((n) => n + 1);
          setReport(doc);
          setTableNote(null);
        } else setTableNote("No report on the table yet.");
      })
      .catch(() => setTableNote("Couldn't fetch the report. Try again."));
  }, []);

  // Walking away from a shelf closes its page.
  useEffect(() => {
    if (readShelf && nears.shelf !== readShelf) setReadShelf(null);
  }, [nears.shelf, readShelf]);

  // Walking away from a lantern puts its plate away.
  useEffect(() => {
    if (lanternOpen && nears.lantern !== lanternOpen) setLanternOpen(null);
  }, [nears.lantern, lanternOpen]);

  // Walking away from the table puts its note away.
  useEffect(() => {
    if (!nears.table) setTableNote(null);
  }, [nears.table]);

  // Walking away from the desk, the drill post, the vault, the Realm post, the watch post or the perch closes its panel;
  // so does starting a talk.
  useEffect(() => {
    setSpotPanels((p) => {
      const shut = PANEL_SPOTS.filter((id) => p[id] && (!nears[id] || talking));
      return shut.length === 0 ? p : { ...p, ...Object.fromEntries(shut.map((id) => [id, false])) };
    });
  }, [nears, talking, spotPanels]);
  // The old books belong to the desk: they close with it.
  useEffect(() => {
    if (booksOpen && !deskOpen) setBooksOpen(false);
  }, [booksOpen, deskOpen]);

  // Leaving the courtyard (the "Where to?" menu) ends a duel: it belongs to Marlie's corner.
  useEffect(() => {
    if (dueling && area.id !== "courtyard") endDuel();
  }, [dueling, area.id, endDuel]);

  // Walking away from the Hall's shelves puts the pulled book back (#551).
  useEffect(() => {
    if (pulledId && !nears.shelves) setPulledId(null);
  }, [nears.shelves, pulledId]);

  // Walking away ends the talk.
  useEffect(() => {
    if (talking && nears.npc !== talking) setTalking(null);
  }, [nears.npc, talking]);

  // One answer to "what am I standing at": the E key and the prompt below both read it. Nothing is in reach on the way out of a door.
  const atSpot = useMemo<AtSpot>(() => (areaState.phase === "fadingOut" ? NOWHERE : standingAt(area, nears)), [area, nears, areaState.phase]);

  // What E does at each thing you can walk up to, and what its prompt says (#411). One entry per kind in the list
  // (`SPOTS`, near.ts); the compiler asks for an entry when the list grows. The prompt is silent while its panel is open.
  const openSpotPanel = (id: PanelSpot) => {
    if (!spotPanels[id] && document.pointerLockElement) document.exitPointerLock();
    setSpotPanel(id, !spotPanels[id]);
  };
  const acts: SpotActs = {
    npc: {
      prompt: (at) => (talking ? null : `Press E to talk to ${NPCS.find((n) => n.id === at.id)?.name ?? "them"}`),
      // The two advisors stand side by side, so say who else is within reach (a step toward them makes them the answer).
      note: (at) => alsoHereNote(at.id),
      press: (at) => {
        if (talking) return setTalking(null);
        // Free the mouse so the Close and Try again buttons can be clicked.
        if (document.pointerLockElement) document.exitPointerLock();
        startGuideTalk(at.id);
        setTalking(at.id);
      },
    },
    tower: {
      prompt: (at) => `Press E to go into ${world.plain.find((t) => t.holdingId === at.id)?.name ?? "the tower"}`,
      press: (at) => enterArea({ id: "holding", holdingId: at.id }),
    },
    desk: { prompt: () => (deskOpen ? null : "Press E to write at the desk"), press: () => openSpotPanel("desk") },
    // Keys from the Book (#551): a newcomer's drill post and Market Quarter gate say which page opens them; E waits.
    drill: {
      prompt: () => (drillOpen ? null : drillLock ? lockWords(drillLock).plate : DRILL_PROMPT),
      note: () => (drillLock ? lockWords(drillLock).note : null),
      press: () => {
        if (!drillLock) openSpotPanel("drill");
      },
    },
    quarterGate: {
      prompt: () => (whereOpen ? null : quarterLock ? lockWords(quarterLock).plate : QUARTER_WORDS.gatePrompt),
      note: () => (quarterLock ? lockWords(quarterLock).note : null),
      press: () => {
        if (!quarterLock) enterArea({ id: "quarter" });
      },
    },
    // The lemon gate (#545): the practice yard's door in the courtyard, open to everyone, newcomer or not.
    lemonGate: { prompt: () => (whereOpen ? null : LEMON_GATE_WORDS.prompt), press: () => enterArea({ id: "practice" }) },
    sign: { prompt: () => (whereOpen ? null : SIGN_PROMPT), press: toggleWhere },
    booth: {
      prompt: (at) => (boothOpen || whereOpen ? null : boothPrompt(at.id)),
      note: (at) => emptyStreetNote(at.id, watchlist ? watchlist.rows.length : null),
      press: (at) => openBooth(at.id),
    },
    building: {
      // A newcomer's shut door (#497, #551) says why ("After practice", the Book page it waits for, or "Later") and E does
      // nothing there: the way past is its own button under the plate.
      prompt: (at) => {
        if (whereOpen) return null;
        const lock = buildingLock(starter, at.id);
        return lock ? lockWords(lock).plate : buildingPrompt(BUILDINGS.find((b) => b.id === at.id) ?? BUILDINGS[0]);
      },
      note: (at) => {
        const lock = buildingLock(starter, at.id);
        return lock ? lockWords(lock).note : null;
      },
      press: (at) => {
        if (!buildingLock(starter, at.id)) openBuilding(at.id);
      },
    },
    vault: { prompt: () => (vaultOpen ? null : VAULT_PROMPT), press: () => openSpotPanel("vault") },
    watch: {
      prompt: () => (watchOpen ? null : WATCH_PROMPT),
      press: () => {
        if (!watchOpen && roundRef.current.noticeSheets > 0) tickStops([stopId("notice", null, roundRef.current.noticeDay)]);
        openSpotPanel("watch");
      },
    },
    // Without data there is nothing to open.
    perch: { prompt: () => (perchOpen || !ravens ? null : PERCH_PROMPT), press: () => {
        if (!ravens) return;
        if (roundOff) tickStops([...roundRef.current.ravens].map(([h, rid]) => stopId("raven", h, rid)));
        openSpotPanel("perch");
      },
    },
    realm: {
      prompt: () => (realmOpen || !viewState ? null : REALM_PROMPT),
      press: () => {
        if (!viewState) return;
        // First Steps step 4 (#478): reading the pole by the keep is reading the sky. Only while step 4 is the open step, so
        // the tick never lands out of order before the advisors have sent you.
        const { saved, facts } = guideNow.current;
        if (!realmOpen && guideStatus(saved, facts).current === "weather") setGuideSaved(markSkyRead);
        openSpotPanel("realm");
      },
    },
    // The Hourglass: opening it reads the stored days (read-only); the panel then chooses the night.
    hourglass: {
      prompt: () => (hourglassOpen ? null : HOURGLASS_PROMPT),
      press: () => {
        if (!hourglassOpen && history.status !== "ready" && history.status !== "loading") loadHistory();
        openSpotPanel("hourglass");
      },
    },
    // A holding's land.
    shelf: {
      prompt: (at) => (readShelf ? null : `Press E to read ${roomView?.shelves.find((s) => s.id === at.id)?.title ?? "the shelf"}`),
      press: (at) => {
        if (readShelf !== at.id && document.pointerLockElement) document.exitPointerLock();
        setReadShelf((v) => (v === at.id ? null : at.id));
      },
    },
    table: { prompt: () => (report ? null : (tableNote ?? "Press E to open the latest report")), press: () => room && openReport(room) },
    // The wall stone (#550): E knocks, and the "Which walls?" card opens, only while that card waits here. Otherwise the stone
    // says its walls by itself and E has nothing to do.
    wallStone: {
      prompt: () => (wallsCard && wallsMissed === null ? WALL_STONE_WORDS.prompt : null),
      press: () => {
        if (!wallsCard || wallsMissed !== null) return;
        if (document.pointerLockElement) document.exitPointerLock();
        setWallsMissed([]);
      },
    },
    lantern: {
      prompt: (at) => {
        const lan = roomView?.lanterns.find((l) => l.check === at.id);
        return !lan ? null : lanternOpen === lan.check ? LANTERN_WORDS.plate(lan.label, lan.reason) : LANTERN_WORDS.prompt(lan.label);
      },
      press: (at) => setLanternOpen((v) => (v === at.id ? null : at.id)),
    },
    // The rooms and the fields.
    // The Hall of Records' one idea (#551): E pulls a book (your old why beside today's flag). With no book on the shelves
    // yet (or before they are read), E opens the Hall's page, as before.
    shelves: {
      prompt: () => (whereOpen || pulledId ? null : firstPull(peek<Records>("records")?.records ?? []) ? PULL_BOOK_WORDS.prompt : shelfPrompt),
      press: () => {
        if (pulledId) return;
        const first = firstPull(peek<Records>("records")?.records ?? []);
        if (!first) return openPage(RECORDS_ROUTE);
        if (document.pointerLockElement) document.exitPointerLock();
        // The left panels step aside, so the card never stacks with them (on a phone the Quest log covered the shelves).
        if (panels.quests) flip("quests");
        if (panels.towers) flip("towers");
        setPulledId(first.id);
      },
    },
    dials: { prompt: () => (whereOpen ? null : dialsPrompt), press: () => openPage(MACRO_ROUTE) },
    // The Royal Mint: a lever moves one notch, the span post flips 1 and 3 years, the press stamps, the lectern opens the plain list.
    mintLever: {
      prompt: (at) => {
        const lever = mint.view.levers.find((l) => l.key === at.id);
        return lever ? MINT_WORDS.leverPrompt(lever.name) : null;
      },
      note: (at) => {
        const lever = mint.view.levers.find((l) => l.key === at.id);
        return lever ? leverReadout(lever, mint.view.leverState[lever.key] ?? -1) : null;
      },
      press: (at) => mint.pull(at.id),
    },
    mintPress: {
      prompt: () => (mint.view.wall === "loading" ? MINT_WORDS.pressBusy : mint.canStamp ? MINT_WORDS.pressPrompt : MINT_WORDS.pressNeedsPull),
      note: () => (mint.view.wall === "failed" ? MINT_WORDS.pressFailed : null),
      press: () => mint.stamp(),
    },
    mintSpan: { prompt: () => MINT_WORDS.spanPrompt(mint.view.horizon), press: () => mint.toggleSpan() },
    mintBook: {
      prompt: () => (plainOpen ? null : bookPrompt),
      press: () => {
        if (document.pointerLockElement) document.exitPointerLock();
        setPlainOpen(true);
      },
    },
    board: { prompt: (at) => (whereOpen ? null : hallPrompt(boardById(at.id))), press: (at) => openBoard(at.id) },
    fieldSpot: { prompt: (at) => (whereOpen ? null : fieldSpotPrompt(at.id, fieldTools)), press: (at) => workFieldSpot(at.id) },
    stall: {
      prompt: (at) => (whereOpen ? null : stallPrompt(quarter.stalls.find((s) => s.holdingId === at.id)?.name ?? "this company")),
      note: () => (quarter.overflow.length > 0 ? streetOverflowLine(quarter.overflow.length) : null),
      press: (at) => openStore(at.id),
    },
    // The practice yard: E at Sal's counter opens the card while the pick is waiting (and ends the arrival plate early).
    counter: { prompt: () => yard.counterPrompt, press: yard.pressCounter },
    // The practice yard (#494): E round the tower opens the check card that is waiting, if it was put away.
    station: { prompt: () => yard.stationPrompt, press: yard.pressStation },
    // The Book's lectern by the yard's gate.
    lectern: { prompt: () => (yard.bookOpen ? null : STARTER_WORDS.book.prompt), press: yard.openBook },
    // The way back out, whichever place you are in.
    leave: {
      prompt: () =>
        area.id === "practice"
          ? STARTER_WORDS.leavePrompt
          : area.id === "holding"
          ? LAND_WORDS.gatePrompt
          : area.id === "quarter"
            ? QUARTER_WORDS.exitPrompt
            : whereOpen
              ? null
              : area.id === "records"
                ? archiveDoorPrompt
                : area.id === "weather"
                  ? towerDoorPrompt
                  : area.id === "mint"
                    ? mintDoorPrompt
                    : hallDoorPrompt,
      press: leaveArea,
    },
  };
  // Looking back, only places that read stay open (the hourglass, the Realm post): every other place says it is shut and does nothing (#414).
  const shutAct: SpotAct<AtSpot> = { prompt: () => HOURGLASS_SHUT, press: () => {} };
  const spotAct =
    atSpot.kind === "none" ? null : inPast && !openInThePast(atSpot.kind) ? shutAct : (acts[atSpot.kind] as SpotAct<AtSpot>);
  // E waits while something covers the world: a page over a room or a field, the report in a holding's land.
  const eBlocked = dueling || boothOpen !== null || lampOpen || yard.counterOpen || yard.checkOpen || yard.bookOpen || isMoving(areaState) || (area.id === "holding" ? !!report || !room : area.id !== "courtyard" && whereOpen);
  const pressSpot = useRef<(() => void) | null>(null);
  pressSpot.current = spotAct && !eBlocked ? () => spotAct.press(atSpot) : null;

  // The E key: does the one thing `atSpot` names (the prompt shows the same thing).
  useEffect(() => {
    const onE = (e: KeyboardEvent) => {
      if (e.code !== "KeyE" || typingInField(e.target as HTMLElement | null) || !pressSpot.current || starterCardOpen.current) return;
      e.preventDefault();
      pressSpot.current();
    };
    window.addEventListener("keydown", onE);
    return () => window.removeEventListener("keydown", onE);
  }, [starterCardOpen]);

  useEffect(() => {
    const onPanelKey = (e: KeyboardEvent) => {
      const id = PANEL_KEYS[e.code];
      if (!id || e.ctrlKey || e.metaKey || e.altKey) return;
      if (typingInField(e.target) || starterCardOpen.current) return;
      e.preventDefault();
      flip(id);
    };
    window.addEventListener("keydown", onPanelKey);
    return () => window.removeEventListener("keydown", onPanelKey);
  }, [flip, starterCardOpen]);

  useEffect(() => {
    const onSoundKey = (e: KeyboardEvent) => {
      if (e.code !== SOUND_KEY || e.ctrlKey || e.metaKey || e.altKey || e.repeat || !sound.supported) return;
      if (typingInField(e.target)) return;
      e.preventDefault();
      sound.toggle();
    };
    window.addEventListener("keydown", onSoundKey);
    return () => window.removeEventListener("keydown", onSoundKey);
  }, [sound]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // F3 is often grabbed by the browser or editor ("find"), so P works too.
      if ((e.code === "F3" || e.code === "KeyP") && !e.ctrlKey && !e.metaKey && !e.altKey && !typingInField(e.target) && !starterCardOpen.current) {
        e.preventDefault();
        setShowPerf((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [starterCardOpen]);

  // B walks back out of the place you are in: the same call each room's own door makes.
  const goBack = leaveArea;

  // G opens or shuts the "Where to?" menu from anywhere. Esc closes what is on top (the panel drawn over the others), and
  // B walks back out once nothing is open over the world.
  const layers: OpenLayers = {
    booth: !!boothOpen,
    lamp: lampOpen,
    report: !!report,
    books: deskOpen && booksOpen,
    shelf: !!readShelf,
    talking: !!talking,
    desk: deskOpen,
    drill: drillOpen,
    vault: vaultOpen,
    realm: realmOpen,
    watch: watchOpen,
    perch: perchOpen,
    hourglass: hourglassOpen,
    worldPage: whereOpen && !!worldPage,
    where: whereOpen,
  };
  const layerKey = JSON.stringify(layers);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || typingInField(e.target) || starterCardOpen.current) return;
      const open = JSON.parse(layerKey) as OpenLayers;
      if (e.code === "KeyG") {
        e.preventDefault();
        toggleWhere();
      } else if (e.code === "Escape") {
        switch (escapeTarget(open)) {
          case "books": return setBooksOpen(false);
          case "shelf": return setReadShelf(null);
          case "talking": return setTalking(null);
          case "desk": return setSpotPanel("desk", false);
          case "drill": return setSpotPanel("drill", false);
          case "vault": return setSpotPanel("vault", false);
          case "realm": return setSpotPanel("realm", false);
          case "watch": return setSpotPanel("watch", false);
          case "perch": return setSpotPanel("perch", false);
          case "hourglass": return setSpotPanel("hourglass", false);
          case "worldPage": return setWorldPage(null);
          case "where": return closeWhere();
          default: return;
        }
      } else if (e.code === "KeyB" && canGoBack(open) && !isMoving(areaState) && area.id !== "courtyard") {
        e.preventDefault();
        goBack();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [starterCardOpen, toggleWhere, closeWhere, goBack, layerKey, areaState, area.id, setSpotPanel]);

  // The marks (#412 step 2): one pure mapping from the stored facts. A source that did not report gives no mark, never calm.
  const nowMs = useMemo(() => Date.now(), [watchlist, nightWatch, state]); // eslint-disable-line react-hooks/exhaustive-deps
  // The sample fortress gets made-up marks from its own towers and stall names; no real fact reaches them.
  const sampleStalls = useMemo(() => quarter.stalls.map((s) => ({ holdingId: s.holdingId, ticker: s.ticker })), [quarter]);
  const lit = useMemo(
    () => (roundOff ? new Set(sampleLit(sampleStalls).map((s) => s.holdingId)) : litStalls(watchlist?.rows, nowMs)),
    [roundOff, sampleStalls, watchlist, nowMs],
  );
  const sheets = roundOff ? SAMPLE_SHEETS : noticeSheets(nightWatch, nowMs);
  const marks = useMemo(() => {
    if (roundOff) return sampleMarks(shownWorld.plain);
    const w = unseenWireIds(standing, standingFailed);
    return holdingMarks(shownWorld.plain, {
      recentRavenHoldingIds: recentRavenIds(ravens, seenRavens),
      unseenWireHoldingIds: w.ids,
      wiresUnmatched: w.unmatched,
      watchState: nightWatch?.watch_state ?? null,
      stallsRead: stallsRead(watchlist?.rows, nowMs),
    });
  }, [roundOff, shownWorld, ravens, seenRavens, standing, standingFailed, nightWatch, watchlist, nowMs]);
  const placedMarks = useMemo(() => placeMarks(shownWorld.towers, marks), [shownWorld, marks]);

  // Today's round: the same marks, written as a short list. The sample fortress shows a made-up one instead.
  const round = useMemo(() => {
    if (state === null) return undefined;
    if (roundOff) return sampleRound(shownWorld.plain, sampleStalls, new Set(sampleDone), nowMs, roundCarry.current);
    const names = new Map<string, string>();
    for (const r of ravens?.ravens ?? []) names.set(r.holding_id, r.name);
    for (const r of watchlist?.rows ?? []) names.set(r.holding_id, r.name);
    const standingPending = standing === null && !standingFailed;
    const pending = new Set<MarkSource>();
    if (!settled.ravens) pending.add("ravens");
    if (!settled.watch) pending.add("watch");
    if (!settled.stalls) pending.add("stalls");
    if (standingPending || !settled.watch) pending.add("wires");
    const litSet = litStalls(watchlist?.rows, nowMs);
    const tickers = new Map((watchlist?.rows ?? []).map((r) => [r.holding_id, r.ticker]));
    return buildRound(
      {
        towers: shownWorld.plain,
        marks,
        ravenFacts: ravenFactIds(ravens, seenRavens),
        wireFacts: wireFactIds(standing, standingFailed),
        lit: [...litSet].map((holdingId) => ({ holdingId, ticker: tickers.get(holdingId) ?? "" })),
        names,
        noticeSheets: noticeSheets(nightWatch, nowMs),
        noticeDay: nightWatch?.last_frame_day ?? null,
      },
      { done: new Set(roundDone), since: roundSince, nowMs, pending },
      roundCarry.current,
    );
  }, [roundOff, state, sampleStalls, sampleDone, ravens, seenRavens, watchlist, shownWorld, marks, standing, standingFailed, nightWatch, nowMs, roundDone, roundSince, settled]);
  useEffect(() => {
    if (roundOff) {
      const f = sampleRoundFacts(shownWorld.plain, sampleStalls);
      roundRef.current = {
        ravens: f.ravenFacts, wires: f.wireFacts, lit: new Set(f.lit.map((l) => l.holdingId)),
        noticeDay: f.noticeDay, noticeSheets: f.noticeSheets, stops: round?.stops ?? [],
      };
      return;
    }
    roundRef.current = {
      ravens: ravenFactIds(ravens, seenRavens),
      wires: wireFactIds(standing, standingFailed),
      lit: litStalls(watchlist?.rows, nowMs),
      noticeDay: nightWatch?.last_frame_day ?? null,
      noticeSheets: noticeSheets(nightWatch, nowMs),
      stops: round?.stops ?? [],
    };
  }, [roundOff, shownWorld, sampleStalls, ravens, seenRavens, standing, standingFailed, watchlist, nightWatch, nowMs, round]);
  // Remember the visit and what you dealt with (this browser only; nothing for the sample fortress).
  // Not while in the practice yard (#493): it is saved when you walk back out.
  useEffect(() => {
    if (state === null || inYard) return;
    persistRound(guideStorage(), roundOff, { lastVisit: visitAt, done: pruneDone(roundDone, round?.stops ?? [], marks.sources) });
  }, [roundOff, state, visitAt, roundDone, round, marks, inYard]);
  // The bell is dealt with when you open that holding's thesis shelf in its land.
  useEffect(() => {
    if (!room || readShelf !== "oath") return;
    const id = stopId("bell", room, null);
    if (roundRef.current.stops.some((x) => x.id === id)) tickStops([id]);
  }, [room, readShelf, tickStops]);
  // Sample fortress only: walking into the land of the holding with smoke is where you look at its wire.
  useEffect(() => {
    if (!room || !roundOff) return;
    const hit: string[] = [];
    roundRef.current.wires.forEach((wid, h) => h === room && hit.push(stopId("smoke", h, wid)));
    tickStops(hit);
  }, [room, roundOff, tickStops]);

  // What the world shows from the facts (the scene takes them as one thing, not one input each).
  const look = useMemo<SceneLook>(
    () => ({
      // Looking back, the world draws only what the stored day held (vault, weather, towers). Today's facts (the desk's books,
      // the watch, ravens, marks, quest marks, the Standing) stay out of it rather than sit on a past yard.
      books: inPast ? 0 : quest.written,
      vaultLevel: viewState?.vault.level ?? null,
      watchStatus: inPast ? null : (nightWatch?.status ?? null),
      unseenRavens: inPast ? 0 : unseenRavens,
      realmLevel,
      // The practice yard's sky is its own (sunny until the storm beat), never the real fortress's weather. The storm's clouds
      // are the courtyard's darkest ones; they clear once the storm card is answered (#495).
      siegeLevel: inYard ? (yard.look.stormy ? "besieged" : "calm") : (viewState?.siege?.level ?? null),
      drillOpen,
      placeAt,
      pulledBook: pulledId,
      questMarks: inPast ? [] : questMarks,
      talking,
      duel: duelLook,
      cheerKey,
      standingLevel: inPast ? null : standingText.lit,
      fieldTools,
      fieldHidden: inPast,
      quarter,
      archCounts,
      marks: inPast ? NO_MARKS : placedMarks,
      litStalls: lit,
      archLit: archLit(lit),
      noticeSheets: inPast ? 0 : sheets,
      mint: mint.view,
      practice: yard.look,
    }),
    [yard.look, inYard, inPast, viewState, mint.view, sheets, quest.written, nightWatch, unseenRavens, realmLevel, drillOpen, placeAt, pulledId, questMarks, talking, duelLook, cheerKey, standingText.lit, fieldTools, quarter, archCounts, placedMarks, lit],
  );

  if (!supported) return <Unavailable />;

  /** The prompt is also a button: a tap does what the E key does. */
  const pressE = () => document.body.dispatchEvent(new KeyboardEvent("keydown", { code: "KeyE", bubbles: true }));

  // The prompt is the E key's own answer (`atSpot`), read from the same table, so it never promises something E does not do.
  const spotPrompt = spotAct && !dueling ? spotAct.prompt(atSpot) : null;
  const spotNote = spotPrompt && spotAct?.note ? spotAct.note(atSpot) : null;
  // At an "After practice" door a newcomer gets Skip as its own button under the plate: one tap away, as Faiz asked (#490,
  // answer 6), but never on E, so a player pressing E to see what the door is cannot drop the practice by habit.
  // After the practice (#551) the same button opens every door: one tap past any lock, never on E.
  const atLock: Lock | null =
    atSpot.kind === "building" ? buildingLock(starter, atSpot.id) : atSpot.kind === "drill" ? drillLock : atSpot.kind === "quarterGate" ? quarterLock : null;
  const spotAside = spotPrompt && atLock ? { label: atLock.kind === "practice" ? GATE_WORDS.skip : BOOK_KEYS_WORDS.openAll, onPress: skipNow } : null;


  // One Back button for every room (C2): the Town Hall, the Hall of Records, the Weather Tower and a holding's tower.
  const backOutside = roomView || inHall || inRecords || area.id === "weather" || area.id === "mint" || area.id === "quarter" || inYard ? leaveArea : null;
  // Any panel or dialog on screen: the hint line steps aside for it.
  const anyPanelOpen =
    panels.quests || panels.towers || whereOpen || vaultOpen || realmOpen || watchOpen || perchOpen || hourglassOpen || deskOpen || drillOpen || lampOpen || boothOpen !== null || report !== null || pulledId !== null || yard.covering || dueling;

  return (
    // On a touch screen the 480 px floor goes: a phone held sideways is about 390 px tall, and the floor pushed the stick and
    // the seal below the fold (#485).
    <div ref={fitRef} style={{ height: fitStyle }} className={`relative ${touch ? "min-h-[160px]" : "min-h-[480px]"} w-full overflow-hidden bg-surface`}>
      <SceneBoundary fallback={<Unavailable />}>
        <Suspense fallback={null}>
          <Scene world={shownWorld} area={area} room={sceneRoom} hold={isMoving(areaState)} still={whereOpen && worldPage !== null} look={look} onFieldPresets={onFieldPresets} onLockChange={setLocked} onStats={setStats} statsDetail={showPerf} label={touch ? TOUCH_WORDS.canvas : undefined} />
        </Suspense>
        {/* Until the world (or the place just entered) is drawn, say so (#479). Inside the boundary, so a crashed scene shows
            only the "unavailable" card, never a loading line that never ends. */}
        <LoadingLine area={area} holdingName={roomView?.name} hidden={isMoving(areaState)} />
      </SceneBoundary>

      <AreaFade phase={movePhase} plate={plate} />

      <Toolbar
        open={panels}
        onToggle={flip}
        // In the practice yard the real panels and counts stay off the toolbar: the yard says nothing about the real fortress.
        practice={inYard}
        roundOpen={inYard || newcomerHidden ? 0 : roundChipCount(round)}
        guideLeft={inPast || world.demo || inYard || guideAbsorbed ? 0 : guideLeft(guide)}
        guideLabel={guideChipLabel(guideLeft(guide))}
        questsWaiting={inYard ? 0 : (quest.status === "open" ? 1 : 0) + (reviews.status === "open" ? 1 : 0)}
        towerCount={inYard ? 0 : world.plain.length}
        statsOn={showPerf}
        statsLabel={stats ? `${stats.fps} fps · ${stats.calls} draws · ${Math.round(stats.triangles / 1000)}k tris` : "Measuring..."}
        onToggleStats={() => setShowPerf((v) => !v)}
        showStats={DEBUG_STATS}
        whereOpen={whereOpen}
        onToggleWhere={toggleWhere}
        sound={sound.supported ? { on: sound.on, onToggle: sound.toggle } : undefined}
        hands={touch ? { side: stickSide, onSwap: swapHands } : undefined}
      />
      {showPerf && <PerfBreakdown stats={stats} />}
      {area.id === "mint" && plainOpen && <MintPlainPanel result={mint.view.result} stale={mint.view.wall === "stale"} onClose={() => setPlainOpen(false)} />}
      {cheerStill && area.id === "courtyard" && <CheerNote text={CHEER_WORDS.still} />}
      {whereOpen && !inPast && !worldPage && (
        <WhereToPanel onPick={pickDoor} onClose={closeWhere} only={onlyPlace} onlyRoutes={onlyRoutes} hide={hiddenPlaces(starter)} hideDoor={doorShut} here={HERE[area.id]} />
      )}
      {whereOpen && !inPast && worldPage && <WorldPanel door={worldPage} onBack={() => setWorldPage(null)} onClose={closeWhere} />}
      {panels.towers && !inYard && <TowerPanel past={inPast ? past?.status ?? "turning" : undefined} world={shownWorld} loading={loading} error={error} onRetry={load} onClose={() => flip("towers")} marks={inPast ? undefined : marks} lit={inPast ? undefined : lit} noticeSheets={inPast ? 0 : sheets} />}
      {/* "Where to?" and the Quest log share the left edge, and the log was drawn over the menu's rows. While the menu is
          open the log steps aside; it comes back as you left it when the menu shuts. It also makes room for the ravens, the watch, the hourglass, the vault, the old books and the whole fortress, and on a
          touch screen for the desk and for someone talking: both need the width. */}
      {panels.quests && !(touch && (panels.towers || talking || deskOpen || drillOpen)) && !(realmOpen || perchOpen || watchOpen || hourglassOpen || vaultOpen || (deskOpen && booksOpen)) && !inPast && !inYard && !whereOpen && <QuestLog
          // Opening the Book from Quests puts the Quests panel away, so its words do not show through the Book.
          book={bookOffered(starter) ? { onOpen: () => { flip("quests"); yard.openBook(); } } : undefined} quest={quest} reviews={reviews} demo={world.demo} standing={newcomerHidden ? undefined : standingText} wires={!newcomerHidden && standing && !standingFailed ? (standing.wires ?? []) : undefined} onLookAtWire={lookAtWire} onRefreshStanding={refreshStanding} drill={drillQuest} guide={guideAbsorbed ? undefined : { status: guide, saved: guideSaved, onReplay: replayGuideNow }} realSteps={realStepsShown(starter, guideAbsorbed) ? realSteps(guideFacts) : undefined} round={newcomerHidden ? undefined : round} onRoundAgain={roundOff ? startSampleAgain : undefined} onClose={() => flip("quests")} />}
      {vaultOpen && state && <VaultPanel state={state} onChanged={load} onClose={() => setSpotPanel("vault", false)} />}
      {realmOpen && viewState && <RealmPanel state={viewState} onClose={() => setSpotPanel("realm", false)} />}
      {inPast && past && (
        <>
          {/* A still sand-coloured edge says "this is the past" without any motion. */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-20" style={{ boxShadow: "inset 0 0 140px 24px rgba(226,194,122,0.32)" }} />
          <HourglassBanner day={past.day} status={past.status} playing={playing} onPlayToggle={playToggle} onToday={() => goToDay(null)} />
        </>
      )}
      {hourglassOpen && (
        <HourglassPanel
          status={history.status}
          demo={history.demo}
          timeline={timeline}
          day={pastDay}
          dayStatus={past?.status ?? null}
          turning={turning}
          playing={playing}
          onPick={goToDay}
          onEarlier={() => {
            const d = stepDay(timeline, pastDay, -1);
            if (d !== null) goToDay(d);
          }}
          onLater={() => goToDay(stepDay(timeline, pastDay, 1))}
          onPlayToggle={playToggle}
          onToday={() => goToDay(null)}
          onRetry={loadHistory}
          onClose={() => setSpotPanel("hourglass", false)}
        />
      )}
      {watchOpen && <WatchPanel onClose={() => setSpotPanel("watch", false)} />}
      {perchOpen && ravens && <RavensPanel ravens={ravens} seen={seenRavens} onSeen={onRavensSeen} onClose={() => setSpotPanel("perch", false)} />}
      {deskOpen && (
        // Hidden, not unmounted, while the old books are open: what you typed stays where it is.
        <div style={{ display: booksOpen ? "none" : "contents" }}>
        <DeskPanel
          holdings={world.plain}
          missing={quest.missing}
          written={quest.written}
          block={deskBlock(world.demo, quest.status)}
          onSave={saveAtDesk}
          onClose={() => setSpotPanel("desk", false)}
          entries={journal?.entries.length ?? 0}
          due={journal?.reviews_due ?? 0}
          onReadBooks={journalFailed ? undefined : () => setBooksOpen(true)}
          onRubLamp={() => {
            if (document.pointerLockElement) document.exitPointerLock();
            setLampOpen(true);
          }}
        />
        </div>
      )}
      {deskOpen && booksOpen && (
        <JournalBooksPanel
          entries={journal?.entries ?? null}
          failed={journalFailed}
          onChanged={refreshJournal}
          onBack={() => setBooksOpen(false)}
          onClose={() => {
            setBooksOpen(false);
            setSpotPanel("desk", false);
          }}
        />
      )}
      {lampOpen && <MagicLamp embedded onClose={() => setLampOpen(false)} />}
      {pulledId &&
        inRecords &&
        (() => {
          const list = peek<Records>("records")?.records ?? [];
          const record = list.find((r) => r.id === pulledId);
          if (!record) return null;
          return (
            <PullBookCard
              record={record}
              flag={todayFlag(record, state?.towers ?? null, list)}
              canNext={list.length > 1}
              onNext={() => setPulledId(nextPull(list, record.id)?.id ?? null)}
              onReadAll={() => {
                setPulledId(null);
                openPage(RECORDS_ROUTE);
              }}
              onClose={() => setPulledId(null)}
            />
          );
        })()}
      {drillOpen && (
        <DrillPanel
          count={drillQuest.count}
          block={drillBlock(drillQuest)}
          onSave={saveDrill}
          onClose={() => setSpotPanel("drill", false)}
        />
      )}
      {roomView && readShelf && (
        <ShelfPanel
          name={roomView.name}
          shelf={roomView.shelves.find((s) => s.id === readShelf) ?? roomView.shelves[0]}
          demo={world.demo}
          onClose={() => setReadShelf(null)}
        />
      )}
      {report && <DocumentReader document={report} origin="50% 50%" onClosed={() => setReport(null)} />}
      {talking && (
        <DialoguePanel
          npc={talking}
          quest={quest}
          reviews={reviews}
          drill={drillQuest}
          guide={guideTalkSnap}
          onClose={() => setTalking(null)}
          onRetry={load}
          challenge={talking === "partner" && area.id === "courtyard" ? { rule: ruleFor(ruleTurn), onChallenge: startDuel } : null}
        />
      )}
      {dueling && <DuelHud key={duelKey} rule={ruleFor(ruleTurn)} spotKey={duelKey} touch={touch} onLook={setDuelLook} onClose={endDuel} />}

      {inYard ? (
        // In the yard the Plain view is the yard's own: the flat Fortress would show real data next to a made-up shop.
        <button
          type="button"
          title={STARTER_WORDS.plain.title}
          aria-pressed={yard.plainOpen}
          onClick={yard.togglePlain}
          // Below md the toolbar can reach the top-left corner, so the Plain view sits under it there (#536).
          className="g3d-plain absolute left-3 top-[4.5rem] z-30 md:top-3 rounded border border-border bg-surface/90 px-3 py-1.5 text-sm text-ink hover:opacity-80"
        >
          {PLAIN_VIEW}
        </button>
      ) : roomView ? (
        // On a holding's land the Plain view is that land's own facts (#550), with a link on to the whole fortress.
        <button
          type="button"
          title={PLAIN_VIEW_TITLE}
          aria-pressed={plainOpen}
          onClick={() => setPlainOpen((v) => !v)}
          className="g3d-plain absolute left-3 top-[4.5rem] z-30 md:top-3 rounded border border-border bg-surface/90 px-3 py-1.5 text-sm text-ink hover:opacity-80"
        >
          {PLAIN_VIEW}
        </button>
      ) : (
        <Link
          to="/fortress"
          title={PLAIN_VIEW_TITLE}
          // Below md the toolbar can reach the top-left corner, so the Plain view sits under it there (#536).
          className="g3d-plain absolute left-3 top-[4.5rem] z-30 md:top-3 rounded border border-border bg-surface/90 px-3 py-1.5 text-sm text-ink hover:opacity-80"
        >
          {PLAIN_VIEW}
        </Link>
      )}
      {inYard && <PracticeYardHud yard={yard} plateUp={plate !== null} onSkip={newcomerHidden ? skipNow : undefined} onReal={goReal} />}
      {/* The Book of Wisdom: from the lectern in the yard, or the first Quests card outside (#494). */}
      {yard.bookOpen && (
        <BookOfWisdom
          pages={starter.pages}
          blocked={yard.unkept}
          onClose={yard.closeBook}
          realRead={realRead}
          onShow={handover.kind === "land" ? showMe : undefined}
          noTowers={handover.kind === "sal"}
          keys={learning(starter) ? BOOK_KEY_LINES : undefined}
        />
      )}
      {/* The "Which walls?" card (#550): the practice yard's check card, here reading a real tower's stored walls. */}
      {wallsCard && wallsMissed !== null && (
        <StarterCheckCard
          title={`${wallsCard.fact}. ${WALL_STONE_WORDS.card.title}`}
          line={wallsMissed.length > 0 ? WALL_STONE_WORDS.card.miss(wallsCard.fact) : WALL_STONE_WORDS.card.taught}
          missed={wallsMissed.length > 0}
          choices={wallsCard.rows.map((r) => ({ id: r.tier, label: r.line, tried: wallsMissed.includes(r.tier) }))}
          onPick={pickWalls}
          onClose={() => setWallsMissed(null)}
        />
      )}
      {wallsNote && <StarterNote text={wallsNote} />}
      {/* Read once by a screen reader: the card's question as it opens, Marlie's line after a miss, then the result (UX review). */}
      {roomView && (
        <StarterLive
          text={
            wallsNote ??
            (wallsCard && wallsMissed
              ? wallsMissed.length > 0
                ? WALL_STONE_WORDS.card.miss(wallsCard.fact).text
                : `${wallsCard.fact}. ${WALL_STONE_WORDS.card.title}`
              : "")
          }
        />
      )}
      {roomView && plainOpen && landTower && <LandPlainPanel tower={landTower} sample={isSample} onClose={() => setPlainOpen(false)} />}
      {backOutside && (
        <button
          type="button"
          onClick={backOutside}
          className={`g3d-back absolute left-3 z-20 top-[7.5rem] md:top-14 rounded border border-border bg-surface/90 px-3 py-1.5 text-sm text-ink hover:opacity-80`}
        >
          ← Back outside
        </button>
      )}
      {boothOpen && (
        <Suspense fallback={null}>
          {boothOpen === "sal" ? (
            <SalWindow demoMode={demoMode === true} rows={watchlist?.rows ?? []} onClose={closeBooth} onAdded={setWatchlist} onEnter={enterFromBooth} />
          ) : (
            <HypeWindow demoMode={demoMode === true} rows={watchlist?.rows ?? []} onClose={closeBooth} onAdded={setWatchlist} onEnter={enterFromBooth} />
          )}
        </Suspense>
      )}

      {/* Prompt above hint in one stack, so a hint that wraps on a phone never slides under the prompt (#524). */}
      {/* Touch only (#485): the stick and the seal, while nothing covers the world. The seal acts only when E would. */}
      {touch && !anyPanelOpen && !talking && <TouchControls side={stickSide} prompt={spotPrompt && !eBlocked ? spotPrompt : null} onAct={pressE} />}
      <HudBottomStack
        lift={touch}
        prompt={spotPrompt && <ActionPrompt text={spotPrompt} note={spotNote} onPress={pressE} touch={touch} aside={spotAside} />}
        hint={
          showHint &&
          !locked &&
          !talking &&
          !anyPanelOpen && (
            <p data-testid="controls-hint" className="mt-2 w-max max-w-[90%] rounded bg-black/60 px-4 py-2 text-center text-sm text-white">{touch ? TOUCH_WORDS.hint : HINT_TEXT}</p>
          )
        }
      />
    </div>
  );
}
