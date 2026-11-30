import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { focusWorld } from "./focusWorld";
import { prefersReducedMotion } from "./motionPref";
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
  answerLook,
  arrived,
  atEnd,
  bannerUp,
  bellRings,
  checkWaiting,
  counterWaiting,
  earnedShown,
  factCardsShown,
  factPointedAt,
  flagOf,
  gaugeOf,
  goalOf,
  lookWaiting,
  moatOf,
  owesShown,
  pickCompany,
  pickWhy,
  playAgain,
  priceOf,
  saveStarter,
  scaleOf,
  sheetOf,
  stormCame,
  stormOf,
  stormOverhead,
  towerStands,
  wallsOf,
  whyWaiting,
  worthOf,
} from "./starterPlanV5";
import type { CheckBeat, CheckOutcome, LookChoice, LookOutcome, StarterSaved } from "./starterPlanV5";
import { STARTER_WORDS } from "./starterWordsV4";

/** The last check's result plate, while it is up: which check, and what the Book did. */
export type CheckResult = { beat: CheckBeat; page: Extract<CheckOutcome, { kind: "done" }>["page"] };
/** "Check your why"'s result plate, while it is up: the choice, and what the Book did. */
export type LookResult = { choice: LookChoice; page: Extract<LookOutcome, { kind: "done" }>["page"] };

/** The bell's ring (#549): its plate stays this long, and the bell swings once, before the "Check your why" card opens. */
export const BELL_MS = 3000;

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
  // The fridge and rainy storms (#547, #549) hold their plate for 3 s, not 1.4 s, and show it on a reload too, with no shake.
  const [stormStep, setStormStep] = useState<StormStep | null>(null);
  const [shakeKey, setShakeKey] = useState<number | null>(null);
  const stormFromPrice = useRef(false);
  // Whether this visit's storm hit here (the tower shakes) or was already in on arrival (a reload: no shake).
  const stormShakes = useRef(false);
  const stormWaits = waitingCheck === "storm";
  // A storm that changed the business (the fridge, the rain) has a plate that says what changed.
  const platedStorm = stormOf(starter.run) !== "price";
  useEffect(() => {
    if (!stormWaits) {
      setStormStep(null);
      return;
    }
    // Wait for the drawn yard, so a slow load never eats the plate.
    if (checkResult !== null || stormStep !== null || !yardDrawn) return;
    stormShakes.current = stormFromPrice.current;
    setStormStep(stormStart(stormFromPrice.current, platedStorm));
    stormFromPrice.current = false;
  }, [stormWaits, checkResult, stormStep, platedStorm, yardDrawn]);
  useEffect(() => {
    if (stormStep === "coming") {
      const t = setTimeout(() => setStormStep("falling"), STORM_COMING_MS);
      return () => clearTimeout(t);
    }
    if (stormStep === "falling") {
      if (stormShakes.current) setShakeKey(Date.now());
      const t = setTimeout(() => setStormStep("in"), fallMs(platedStorm));
      return () => clearTimeout(t);
    }
  }, [stormStep, platedStorm]);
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
  // #549, in a replay: the "Check your why" card opens once the storm's result has gone. Escape puts it away; E at the tower
  // brings it back. The bell is the answer's reveal, never a clue (game-designer review): once the card is answered, if the
  // storm was what your "wrong if" named, the bell swings and its plate shows; then the card's result plate.
  const lookNow = inYard && lookWaiting(starter.run);
  const [bellStep, setBellStep] = useState<"ringing" | null>(null);
  const [ringKey, setRingKey] = useState<number | null>(null);
  const [lookShut, setLookShut] = useState(false);
  const [lookResult, setLookResult] = useState<LookResult | null>(null);
  const afterRing = useRef<LookResult | null>(null);
  useEffect(() => {
    if (bellStep !== "ringing") return;
    const t = setTimeout(() => {
      setBellStep(null);
      // The key goes once the ring is over, so the bell never swings again if it is drawn anew (feel review).
      setRingKey(null);
      if (afterRing.current) setLookResult(afterRing.current);
      afterRing.current = null;
    }, BELL_MS);
    return () => clearTimeout(t);
  }, [bellStep]);
  const bellNoteShown = bellStep === "ringing";
  const lookOpen = lookNow && !lookShut && checkResult === null && yardDrawn && !bookOpen && !plainOpen;
  const pickLook = useCallback(
    (choice: string) => {
      const { outcome } = answerLook(starter, choice);
      if (outcome.kind === "ignored") return;
      updateStarter((s) => answerLook(s, choice).saved);
      if (outcome.kind === "done") {
        const result = { choice: outcome.choice, page: outcome.page };
        if (bellRings(starter.run)) {
          afterRing.current = result;
          setBellStep("ringing");
          setRingKey(Date.now());
        } else {
          setLookResult(result);
        }
        focusWorld();
      }
    },
    [starter, updateStarter],
  );
  const shutLook = useCallback(() => {
    setLookShut(true);
    focusWorld();
  }, []);
  useEffect(() => {
    if (lookResult === null) return;
    const t = setTimeout(() => setLookResult(null), RESULT_MS);
    return () => clearTimeout(t);
  }, [lookResult]);

  const [whyShut, setWhyShut] = useState(false);
  const [whyResult, setWhyResult] = useState<"new" | "held" | null>(null);
  const whyOpen = inYard && whyWaiting(starter.run) && !whyShut && checkResult === null && !bellNoteShown && lookResult === null && yardDrawn && !bookOpen && !plainOpen;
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
  const endShown = inYard && atEnd(starter.run) && whyResult === null && !bellNoteShown && lookResult === null && !cheering && !bookOpen && !plainOpen;
  useEffect(() => {
    if (!(whyOpen || endShown || lookOpen || bellNoteShown) || doorViewed.current) return;
    doorViewed.current = true;
    setDoorViewKey(Date.now());
  }, [whyOpen, endShown, lookOpen, bellNoteShown]);
  // "Play again" keeps the Book and your why; the next run starts at Sal's counter with the next storm.
  const againNow = useCallback(() => {
    updateStarter(playAgain);
    doorViewed.current = false;
    setCounterShut(false);
    setRiseKey(null);
    setBellStep(null);
    setRingKey(null);
    afterRing.current = null;
    setLookShut(false);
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
      setBellStep(null);
      setRingKey(null);
      afterRing.current = null;
      setLookShut(false);
      setLookResult(null);
      setCheering(false);
      cheerDue.current = false;
      doorViewed.current = false;
    }
  }, [inYard]);
  // A card you click needs the mouse free, as the other panels do.
  useEffect(() => {
    if ((counterOpen || checkOpen || lookOpen || whyOpen || endShown) && document.pointerLockElement) document.exitPointerLock();
  }, [counterOpen, checkOpen, lookOpen, whyOpen, endShown]);
  // While a starter card or the Book is open, its own keys act and the page's hotkeys (E, T, Q, G, P) stay quiet.
  const cardOpenRef = useRef(false);
  cardOpenRef.current = counterOpen || checkOpen || lookOpen || whyOpen || bookOpen;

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
      : lookNow && !lookOpen && checkResult === null
        ? STARTER_WORDS.look.prompt
        : inYard && whyWaiting(starter.run) && !whyOpen && checkResult === null && !bellNoteShown && lookResult === null
          ? STARTER_WORDS.why.prompt
          : null;
  const pressStation = useCallback(() => {
    if (waitingCheck) setCheckShut(false);
    else if (lookWaiting(starter.run)) setLookShut(false);
    else if (whyWaiting(starter.run)) setWhyShut(false);
  }, [waitingCheck, starter.run]);
  // The goal strip turned button: brings back whichever card was put away.
  const reopen =
    counterShut && starter.run.beat === "pick"
      ? { label: STARTER_WORDS.counter.reopen, onPress: () => setCounterShut(false) }
      : waitingCheck && checkShut && pickedLine === null && checkResult === null
        ? { label: STARTER_WORDS.goal[goalOf(starter.run)], onPress: () => setCheckShut(false) }
        : lookNow && lookShut && checkResult === null
          ? { label: STARTER_WORDS.goal.look, onPress: () => setLookShut(false) }
          : whyWaiting(starter.run) && whyShut && checkResult === null && !bellNoteShown && lookResult === null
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
      earned: stormShown ? earnedShown(starter.run) : earnedShown({ ...starter.run, beat: "price" }),
      worth: stormShown ? worthOf(starter.run) : "calm",
      sheet: sheetLines(sheetOf(starter.run)),
      // The flag turns to review with the bell's ring, after "Check your why" is answered (the rules say when).
      flag: flagOf(starter.run),
      // #549: the bell stands by the tower in a replay (a why was carried in), and swings once when it rings.
      bell: towerStands(starter.run) && !!starter.run.carried,
      ringKey,
      banner: bannerUp(starter) && whyResult === null,
      cheerKey,
      doorViewKey,
    }),
    [starter, whyResult, cheerKey, doorViewKey, riseKey, stormShown, shakeKey, ringKey],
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
    counterOpen ||
    plainOpen ||
    arrivalShown ||
    pickedLine !== null ||
    checkOpen ||
    bookOpen ||
    checkResult !== null ||
    stormNoteShown ||
    bellNoteShown ||
    lookOpen ||
    lookResult !== null ||
    whyOpen ||
    whyResult !== null ||
    cheering ||
    endShown;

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
    // The bell and "Check your why" (#549)
    bellNoteShown,
    lookOpen,
    lookResult,
    pickLook,
    shutLook,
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

/** The sheet's two lines on the tower door, from the two chips, or null when the door is bare. */
function sheetLines(why: readonly [keyof typeof STARTER_WORDS.why.chips, keyof typeof STARTER_WORDS.why.wrongChips] | null): readonly [string, string] | null {
  if (!why) return null;
  return [`${STARTER_WORDS.why.sheet.why} ${STARTER_WORDS.why.chips[why[0]]}`, `${STARTER_WORDS.why.sheet.wrong} ${STARTER_WORDS.why.wrongChips[why[1]]}`];
}
