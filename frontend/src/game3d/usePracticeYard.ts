import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { focusWorld } from "./focusWorld";
import { prefersReducedMotion } from "./motionPref";
import { PIP } from "./practiceCompanyV1";
import type { PracticeLook } from "./practiceYardLogic";
import { useSceneLoad } from "./sceneLoadStore";
import { yardCues } from "./soundPlan";
import type { CueStep } from "./soundPlan";
import { fallMs, stormStart } from "./stormBeat";
import type { StormStep } from "./stormBeat";
import {
  ARRIVAL_MS,
  CHEER_MS,
  CHEER_REDUCED_MS,
  PICKED_LINE_MS,
  RESULT_MS,
  STORM_COMING_MS,
  answerCheck,
  arrived,
  atEnd,
  bannerUp,
  checkWaiting,
  counterWaiting,
  factCardsShown,
  factPointedAt,
  flagOf,
  gaugeOf,
  goalOf,
  moatOf,
  owesShown,
  pickCompany,
  pickWhy,
  playAgain,
  priceOf,
  saveStarter,
  scaleOf,
  sheetPinned,
  stormCame,
  stormOverhead,
  towerStands,
  wallsOf,
  whyWaiting,
} from "./starterPlanV4";
import type { CheckBeat, CheckOutcome, StarterSaved } from "./starterPlanV4";
import { STARTER_WORDS } from "./starterWordsV3";

/** The last check's result plate, while it is up: which check, and what the Book did. */
export type CheckResult = { beat: CheckBeat; page: Extract<CheckOutcome, { kind: "done" }>["page"] };

/**
 * The practice yard's state, timers and actions (starter level, #477; moved out of `Game3DPage.tsx` in #548 with no change in
 * what the player sees). The page keeps the world and the E-key table; this hook keeps what the yard knows, and
 * `PracticeYardHud` draws its cards and plates.
 *
 * Made up end to end: nothing in the yard reads the fortress, and the only thing saved is the starter's own key, in this
 * browser (`storage()` is asked each time, so storage the browser refuses is seen when it happens). It is written only when
 * the starter changes, never on load, so walking the courtyard leaves no key behind.
 */
/** The yard's one-shot cues are played through the page's sound (#498); without it the yard is silent. */
const NO_CUES: (steps: CueStep[]) => void = () => {};

export function usePracticeYard({
  inYard,
  initial,
  storage,
  playCues = NO_CUES,
}: {
  inYard: boolean;
  initial: StarterSaved;
  storage: () => Storage | null;
  /** Plays the yard's one-shot cues (#498): silent unless sound is on; a stable function, so the pick handlers do not change. */
  playCues?: (steps: CueStep[]) => void;
}) {
  const [starter, setStarter] = useState<StarterSaved>(() => initial);
  // Storage this browser refuses: the starter still plays, and the Book says it will not be kept (#494).
  const [unkept, setUnkept] = useState(() => storage() === null);
  const updateStarter = useCallback(
    (step: (s: StarterSaved) => StarterSaved) => {
      setStarter((prev) => {
        const next = step(prev);
        if (next !== prev && !saveStarter(storage(), next)) setUnkept(true);
        return next;
      });
    },
    [storage],
  );
  // Sal's card opens by itself once the arrival plate has gone; Escape puts it away and E at the counter brings it back.
  const [counterShut, setCounterShut] = useState(false);
  const counterOpen = inYard && starter.run.beat === "pick" && !counterShut;
  // The arrival plate waits for the yard to be drawn, so a slow load never eats the two lines.
  const yardDrawn = useSceneLoad().ready;
  const arrivalShown = inYard && starter.run.beat === "arrive" && yardDrawn;
  useEffect(() => {
    if (!arrivalShown) return;
    const t = setTimeout(() => updateStarter(arrived), ARRIVAL_MS);
    return () => clearTimeout(t);
  }, [arrivalShown, updateStarter]);
  // Beat 2's result: the tower rises (once, in this visit) and Sal's and Marlie's lines show for a while.
  const [riseKey, setRiseKey] = useState<number | null>(null);
  // Which of beat 2's two result lines is up (one at a time), or null.
  const [pickedLine, setPickedLine] = useState<number | null>(null);
  useEffect(() => {
    if (pickedLine === null) return;
    const t = setTimeout(() => setPickedLine((i) => (i !== null && i + 1 < STARTER_WORDS.picked.length ? i + 1 : null)), PICKED_LINE_MS);
    return () => clearTimeout(t);
  }, [pickedLine]);
  const pickPractice = useCallback(() => {
    updateStarter(pickCompany);
    setRiseKey(Date.now());
    playCues(yardCues({ kind: "rise" }));
    setPickedLine(0);
    // Focus goes back to the world when the card closes.
    focusWorld();
  }, [updateStarter, playCues]);
  const shutCounter = useCallback(() => {
    setCounterShut(true);
    focusWorld();
  }, []);
  const [plainOpen, setPlainOpen] = useState(false);
  const togglePlain = useCallback(() => setPlainOpen((v) => !v), []);
  const closePlain = useCallback(() => setPlainOpen(false), []);

  // Beats 3 and 4 (#494): a check card opens by itself once the station before it has finished talking (the yard leads).
  // Escape puts it away; E at the tower, or the goal strip turned button, brings it back.
  const [bookOpen, setBookOpen] = useState(false);
  const openBook = useCallback(() => {
    if (document.pointerLockElement) document.exitPointerLock();
    setBookOpen(true);
  }, []);
  const closeBook = useCallback(() => setBookOpen(false), []);
  const waitingCheck: CheckBeat | null = inYard ? checkWaiting(starter.run) : null;
  const [checkShut, setCheckShut] = useState(false);
  const [checkResult, setCheckResult] = useState<CheckResult | null>(null);
  // Beat 6 (#495): the storm comes on its own, not on top of beat 5. Beat 5's result plate goes, "Storm coming" shows, then
  // the clouds come and the price falls (the tower shakes, or under reduced motion a plate says so), and only then does the
  // card open, so the change is the first thing seen. Arriving at the storm any other way (a reload, walking back in) skips
  // straight to the storm being in: the price has already fallen. The steps are this visit's timing only, never saved.
  // The second storm (#547) holds its fridge plate for 3 s, not 1.4 s, and shows it on a reload too, with no shake.
  const [stormStep, setStormStep] = useState<StormStep | null>(null);
  const [shakeKey, setShakeKey] = useState<number | null>(null);
  const stormFromPrice = useRef(false);
  // Whether this visit's storm hit here (the tower shakes) or was already in on arrival (a reload: no shake).
  const stormShakes = useRef(false);
  const stormWaits = waitingCheck === "storm";
  useEffect(() => {
    if (!stormWaits) {
      setStormStep(null);
      return;
    }
    // Wait for the drawn yard, so a slow load never eats the plate.
    if (checkResult !== null || stormStep !== null || !yardDrawn) return;
    stormShakes.current = stormFromPrice.current;
    setStormStep(stormStart(stormFromPrice.current, starter.run.second === true));
    stormFromPrice.current = false;
  }, [stormWaits, checkResult, stormStep, starter.run.second, yardDrawn]);
  useEffect(() => {
    if (stormStep === "coming") {
      const t = setTimeout(() => setStormStep("falling"), STORM_COMING_MS);
      return () => clearTimeout(t);
    }
    if (stormStep === "falling") {
      if (stormShakes.current) setShakeKey(Date.now());
      const t = setTimeout(() => setStormStep("in"), fallMs(starter.run.second === true));
      return () => clearTimeout(t);
    }
  }, [stormStep, starter.run.second]);
  // Until the storm has come the yard is calm and the scale shows 7: "coming" is the plate alone.
  const stormShown = inYard && stormCame(starter.run) && !(stormWaits && (stormStep === null || stormStep === "coming"));
  const stormNoteShown = stormWaits && (stormStep === "coming" || stormStep === "falling");
  // It also waits while the yard's Plain view is open, so two panels' words are never on screen at once.
  const checkOpen =
    waitingCheck !== null && !checkShut && pickedLine === null && checkResult === null && yardDrawn && !bookOpen && !plainOpen && (!stormWaits || stormStep === "in");
  // A new check (the moat after the walls) opens by itself, even if the last one was put away.
  useEffect(() => setCheckShut(false), [waitingCheck]);
  useEffect(() => {
    if (checkResult === null) return;
    const t = setTimeout(() => setCheckResult(null), RESULT_MS);
    return () => clearTimeout(t);
  }, [checkResult]);
  const pickCheck = useCallback(
    (choice: string) => {
      if (!waitingCheck) return;
      const { outcome } = answerCheck(starter, waitingCheck, choice);
      if (outcome.kind === "ignored") return;
      updateStarter((s) => answerCheck(s, waitingCheck, choice).saved);
      if (outcome.kind === "done") {
        // The price is weighed: the storm that follows plays its own short sequence (beat 6).
        if (waitingCheck === "price") stormFromPrice.current = true;
        setCheckResult({ beat: waitingCheck, page: outcome.page });
        playCues(yardCues({ kind: "check", beat: waitingCheck, right: outcome.right, page: outcome.page }));
        focusWorld();
      }
    },
    [starter, waitingCheck, updateStarter, playCues],
  );
  const shutCheck = useCallback(() => {
    setCheckShut(true);
    focusWorld();
  }, []);

  // Beat 7 (#496): the why card opens by itself once the storm's result has gone. One row of chips at a time; the second chip
  // pins the sheet. Escape puts it away; E at the tower, or the goal strip turned button, brings it back.
  const [whyShut, setWhyShut] = useState(false);
  const [whyResult, setWhyResult] = useState<"new" | "held" | null>(null);
  const whyOpen = inYard && whyWaiting(starter.run) && !whyShut && checkResult === null && yardDrawn && !bookOpen && !plainOpen;
  // Beat 8: with all five pages, once ever, the banner unrolls and the cheer plays after the why's result plate; then Barren.
  const cheerDue = useRef(false);
  const [cheerKey, setCheerKey] = useState<number | null>(null);
  const [cheering, setCheering] = useState(false);
  const pickWhyChip = useCallback(
    (chip: string) => {
      const { outcome } = pickWhy(starter, chip);
      if (outcome.kind === "ignored") return;
      updateStarter((s) => pickWhy(s, chip).saved);
      if (outcome.kind === "pinned") {
        cheerDue.current = outcome.banner;
        setWhyResult(outcome.page);
        playCues(yardCues({ kind: "why", page: outcome.page }));
        focusWorld();
      }
    },
    [starter, updateStarter, playCues],
  );
  const shutWhy = useCallback(() => {
    setWhyShut(true);
    focusWorld();
  }, []);
  useEffect(() => {
    if (whyResult === null) return;
    const t = setTimeout(() => setWhyResult(null), RESULT_MS);
    return () => clearTimeout(t);
  }, [whyResult]);
  useEffect(() => {
    if (whyResult !== null || !cheerDue.current) return;
    cheerDue.current = false;
    setCheerKey(Date.now());
    setCheering(true);
    const t = setTimeout(() => setCheering(false), prefersReducedMotion() ? CHEER_REDUCED_MS : CHEER_MS);
    return () => clearTimeout(t);
  }, [whyResult]);
  // Once per visit, when the why card (or the end, after a reload) first shows, the hero is put where the door is in view.
  const [doorViewKey, setDoorViewKey] = useState<number | null>(null);
  const doorViewed = useRef(false);
  const endShown = inYard && atEnd(starter.run) && whyResult === null && !cheering && !bookOpen && !plainOpen;
  useEffect(() => {
    if (!(whyOpen || endShown) || doorViewed.current) return;
    doorViewed.current = true;
    setDoorViewKey(Date.now());
  }, [whyOpen, endShown]);
  // "Play again" keeps the Book; the next run starts at Sal's counter with the second storm.
  const againNow = useCallback(() => {
    updateStarter(playAgain);
    doorViewed.current = false;
    setCounterShut(false);
    setRiseKey(null);
  }, [updateStarter]);
  useEffect(() => {
    if (!inYard) {
      setPlainOpen(false);
      setPickedLine(null);
      // The yard leads: coming back while the pick still waits opens Sal's card by itself again.
      setCounterShut(false);
      setCheckShut(false);
      setCheckResult(null);
      setStormStep(null);
      stormFromPrice.current = false;
      setWhyShut(false);
      setWhyResult(null);
      setCheering(false);
      cheerDue.current = false;
      doorViewed.current = false;
    }
  }, [inYard]);
  // A card you click needs the mouse free, as the other panels do.
  useEffect(() => {
    if ((counterOpen || checkOpen || whyOpen || endShown) && document.pointerLockElement) document.exitPointerLock();
  }, [counterOpen, checkOpen, whyOpen, endShown]);
  // While a starter card or the Book is open, its own keys act and the page's hotkeys (E, T, Q, G, P) stay quiet.
  const cardOpenRef = useRef(false);
  cardOpenRef.current = counterOpen || checkOpen || whyOpen || bookOpen;

  // The E key's two yard spots. Sal's counter: E opens the card while the pick is waiting (and ends the arrival plate early).
  const counterPrompt = counterWaiting(starter.run) && !counterOpen ? STARTER_WORDS.counter.prompt : null;
  const pressCounter = useCallback(() => {
    if (!counterWaiting(starter.run)) return;
    updateStarter(arrived);
    setCounterShut(false);
  }, [starter.run, updateStarter]);
  // Round the tower (#494): E opens the check card that is waiting, or the why card, if it was put away.
  const stationPrompt =
    waitingCheck && !checkOpen && pickedLine === null && checkResult === null && !stormNoteShown && (!stormWaits || stormStep === "in")
      ? STARTER_WORDS.checks[waitingCheck].prompt
      : inYard && whyWaiting(starter.run) && !whyOpen && checkResult === null
        ? STARTER_WORDS.why.prompt
        : null;
  const pressStation = useCallback(() => {
    if (waitingCheck) setCheckShut(false);
    else if (whyWaiting(starter.run)) setWhyShut(false);
  }, [waitingCheck, starter.run]);
  // The goal strip turned button: brings back whichever card was put away.
  const reopen =
    counterShut && starter.run.beat === "pick"
      ? { label: STARTER_WORDS.counter.reopen, onPress: () => setCounterShut(false) }
      : waitingCheck && checkShut && pickedLine === null && checkResult === null
        ? { label: STARTER_WORDS.goal[goalOf(starter.run)], onPress: () => setCheckShut(false) }
        : whyWaiting(starter.run) && whyShut && checkResult === null
          ? { label: STARTER_WORDS.goal.why, onPress: () => setWhyShut(false) }
          : undefined;

  // What the yard puts in the world (the scene's `practice` look).
  const look = useMemo(
    (): PracticeLook => ({
      standing: towerStands(starter.run),
      counterWaiting: counterWaiting(starter.run),
      riseKey,
      // Until the second storm has fallen in this visit, the walls are granite (the change is the first thing seen, #496).
      wall: stormShown ? wallsOf(starter.run) : wallsOf({ ...starter.run, beat: "price" }),
      moat: moatOf(starter.run),
      factCards: factCardsShown(starter.run),
      gauge: gaugeOf(starter.run),
      scale: scaleOf(starter.run),
      price: stormShown ? priceOf(starter.run) : priceOf({ ...starter.run, beat: "price" }),
      pointAt: factPointedAt(starter.run),
      shakeKey,
      stormy: stormShown && stormOverhead(starter.run),
      owes: stormShown ? owesShown(starter.run) : owesShown({ ...starter.run, beat: "price" }),
      worth: stormShown && owesShown(starter.run) !== PIP.owes ? "second" : "calm",
      sheet:
        sheetPinned(starter.run) && starter.run.picks.why?.length === 2
          ? [
              `${STARTER_WORDS.why.sheet.why} ${STARTER_WORDS.why.chips[starter.run.picks.why[0]]}`,
              `${STARTER_WORDS.why.sheet.wrong} ${STARTER_WORDS.why.wrongChips[starter.run.picks.why[1]]}`,
            ]
          : null,
      flag: flagOf(starter.run),
      banner: bannerUp(starter) && whyResult === null,
      cheerKey,
      doorViewKey,
    }),
    [starter, whyResult, cheerKey, doorViewKey, riseKey, stormShown, shakeKey],
  );
  // Beat 6b (#498): the walls the yard shows turn granite to brick when the second storm hits. With sound on, a neutral thud.
  const shownWall = look.wall;
  const lastWall = useRef(shownWall);
  useEffect(() => {
    if (inYard && lastWall.current === "granite" && shownWall === "brick") playCues(yardCues({ kind: "brick" }));
    lastWall.current = shownWall;
  }, [inYard, shownWall, playCues]);

  // Anything of the yard's on screen over the world: the hint line steps aside for it.
  const covering =
    counterOpen || plainOpen || arrivalShown || pickedLine !== null || checkOpen || bookOpen || checkResult !== null || stormNoteShown || whyOpen || whyResult !== null || cheering || endShown;

  return {
    starter,
    updateStarter,
    unkept,
    look,
    covering,
    cardOpenRef,
    // Sal's counter
    counterOpen,
    counterPrompt,
    pressCounter,
    pickPractice,
    shutCounter,
    arrivalShown,
    pickedLine,
    // The checks and the storm
    waitingCheck,
    checkOpen,
    checkResult,
    pickCheck,
    shutCheck,
    stormWaits,
    stormStep,
    stormNoteShown,
    stationPrompt,
    pressStation,
    // The why and the end
    whyOpen,
    whyResult,
    pickWhyChip,
    shutWhy,
    cheering,
    endShown,
    againNow,
    reopen,
    // The Book and the yard's Plain view
    bookOpen,
    openBook,
    closeBook,
    plainOpen,
    togglePlain,
    closePlain,
  };
}

export type PracticeYard = ReturnType<typeof usePracticeYard>;
