import { useMemo } from "react";
import { prefersReducedMotion } from "./motionPref";
import PracticeCounterCard from "./PracticeCounterCard";
import PracticePlainPanel from "./PracticePlainPanel";
import { PIP } from "./practiceCompanyV2";
import StarterCheckCard, { WallIcon } from "./StarterCheckCard";
import { StarterEnd, StarterGoal, StarterLive, StarterNote, StarterPlate, StarterResult } from "./StarterHud";
import {
  CHECKS,
  LOOK_CHOICES,
  MOAT_CHOICES,
  PRICE_CHOICES,
  STORM_CHOICES,
  WALL_CHOICES,
  WHY_CHIPS,
  WRONG_CHIPS,
  bookFull,
  bellRings,
  choicesLeft,
  goalOf,
  lastMiss,
  lookLeft,
  lookMiss,
  plainSeen,
  stormOf,
  whyRow,
} from "./starterPlanV5";
import type { CheckBeat } from "./starterPlanV5";
import { SPEAKERS, STARTER_WORDS } from "./starterWordsV4";
import type { Line } from "./starterWordsV4";
import type { CheckResult, LookResult, PracticeYard } from "./usePracticeYard";

/**
 * The practice yard's cards and plates over the world (starter level, #477; moved out of `Game3DPage.tsx` in #548 with no
 * change in what the player sees): the goal strip, the arrival and result plates, Sal's counter, the check and why cards,
 * the storm's notes, the end, the yard's Plain view, and the one line a screen reader hears. State lives in
 * `usePracticeYard`; focus goes back to the world through `focusWorld`.
 */
const PIP_OWES = PIP.owes;
const PIP_EARNED = PIP.leftOver[PIP.leftOver.length - 1];

export default function PracticeYardHud({
  yard,
  plateUp,
  onSkip,
  onReal,
}: {
  yard: PracticeYard;
  /** A place's name plate is up: the goal strip steps aside for it. */
  plateUp: boolean;
  /** A newcomer's "Skip practice" (#497), or undefined once the practice is finished or skipped. */
  onSkip?: () => void;
  /** "Bring your real fortress" at the end. */
  onReal: () => void;
}) {
  const { starter, waitingCheck, checkResult, whyResult, lookResult, pickedLine, stormStep, stormWaits } = yard;
  const run = starter.run;
  const storm = stormOf(run);
  const missed = waitingCheck ? lastMiss(run, waitingCheck) : null;
  // Beat 6b (#496) and the rainy summer (#549): the storm's card is beat 6's, but Marlie's hints point at what changed this time.
  const stormHints = storm === "fridge" ? STARTER_WORDS.storm2.hints : storm === "rainy" ? STARTER_WORDS.rainy.hints : STARTER_WORDS.checks.storm.hints;
  const checkLine = waitingCheck
    ? missed
      ? ((waitingCheck === "storm" ? stormHints : STARTER_WORDS.checks[waitingCheck].hints) as Record<string, Line>)[missed]
      : STARTER_WORDS.checks[waitingCheck].taught
    : null;
  // What the storm's plate says while the price falls: what changed in the business, with its number (none for the price storm).
  const stormPlate = storm === "fridge" ? STARTER_WORDS.storm2.fridge : storm === "rainy" ? STARTER_WORDS.rainy.plate : null;
  const checkChoices = useMemo(() => {
    // Every choice keeps its slot; a tried one is a blank slot (#494 review: sliding choices let a double tap win).
    if (waitingCheck === "walls") {
      const left = choicesLeft(run, "walls");
      return WALL_CHOICES.map((id) => ({ id, label: STARTER_WORDS.checks.walls.choices[id], icon: <WallIcon wall={id} />, tried: !left.includes(id) }));
    }
    if (waitingCheck === "moat") {
      const left = choicesLeft(run, "moat");
      return MOAT_CHOICES.map((id) => ({ id, label: STARTER_WORDS.checks.moat.choices[id], tried: !left.includes(id) }));
    }
    if (waitingCheck === "price") {
      const left = choicesLeft(run, "price");
      return PRICE_CHOICES.map((id) => ({ id, label: STARTER_WORDS.checks.price.choices[id], tried: !left.includes(id) }));
    }
    if (waitingCheck === "storm") {
      const left = choicesLeft(run, "storm");
      // In the rain, "worse" reads "It made less this year": rain did not change the lemonade (#549 review).
      const label = (id: (typeof STORM_CHOICES)[number]) => (id === "worse" && stormOf(run) === "rainy" ? STARTER_WORDS.rainy.worse : STARTER_WORDS.checks.storm.choices[id]);
      return STORM_CHOICES.map((id) => ({ id, label: label(id), tried: !left.includes(id) }));
    }
    return [];
  }, [waitingCheck, run]);
  const pageTitle = (beat: CheckBeat) => STARTER_WORDS.book.pages[CHECKS[beat].page].title;
  const pageLine = (r: CheckResult) =>
    r.page === "new" ? STARTER_WORDS.book.newPage(pageTitle(r.beat)) : r.page === "held" ? STARTER_WORDS.book.held : STARTER_WORDS.book.earnLater;
  // The storm's result carries Marlie's line: the other half of the lesson (a change in the business is news). In the second
  // storm (#496) the result says what changed, and Marlie's line is now true.
  const resultSaid = (beat: CheckBeat) =>
    beat !== "storm" ? null : storm === "fridge" ? STARTER_WORDS.storm2.after : storm === "rainy" ? STARTER_WORDS.rainy.after : STARTER_WORDS.checks.storm.after;
  const resultLine = (beat: CheckBeat) =>
    beat !== "storm" ? STARTER_WORDS.checks[beat].result : storm === "fridge" ? STARTER_WORDS.storm2.result : storm === "rainy" ? STARTER_WORDS.rainy.result : STARTER_WORDS.checks.storm.result;

  // #549 "Check your why": Barren reads your own "wrong if" back; after a miss, Marlie's hint.
  const lookMissed = lookMiss(run);
  // After a miss Marlie points at the facts: what your "wrong if" said and what the storm did (never at the bell, still silent).
  const lookHint = (miss: "again" | "stands"): Line =>
    miss === "again" ? STARTER_WORDS.look.hints.again : STARTER_WORDS.look.hints.stands[storm === "rainy" ? "rainy" : "fridge"];
  const lookLine: Line | null = run.carried ? (lookMissed ? lookHint(lookMissed) : STARTER_WORDS.look.line(run.carried[1])) : null;
  const lookChoices = useMemo(() => {
    const left = lookLeft(run);
    return LOOK_CHOICES.map((id) => ({ id, label: STARTER_WORDS.look.choices[id], tried: !left.includes(id) }));
  }, [run]);
  const lookPageLine = (r: LookResult) =>
    r.page === "new" ? STARTER_WORDS.book.newPage(STARTER_WORDS.book.pages.check.title) : r.page === "held" ? STARTER_WORDS.book.held : STARTER_WORDS.book.earnLater;

  const whyChoices = useMemo(() => {
    if (whyRow(run) === "why") return WHY_CHIPS.map((id) => ({ id, label: STARTER_WORDS.why.chips[id], tried: false }));
    return WRONG_CHIPS.map((id) => ({ id, label: STARTER_WORDS.why.wrongChips[id], tried: false }));
  }, [run]);
  // Row 2's header is the half-written sheet ("Your why: Price below worth."), so the "wrong if" is picked beside its why.
  const whyHeader = useMemo((): Line => {
    const first = run.picks.why?.[0];
    if (whyRow(run) === "why" || !first) return STARTER_WORDS.why.taught;
    return { who: STARTER_WORDS.why.taught.who, text: `${STARTER_WORDS.plain.rows.why}: ${STARTER_WORDS.why.chips[first]}.` };
  }, [run]);
  const endLine = bookFull(starter) ? STARTER_WORDS.end.line : STARTER_WORDS.end.notFull;
  const whyPageLine = (page: "new" | "held") => (page === "new" ? STARTER_WORDS.book.newPage(STARTER_WORDS.book.pages.why.title) : STARTER_WORDS.book.held);
  // What a screen reader hears, once, when it changes: the arrival lines, then each result line, then the goal. With the speaker.
  const said = (l: { who: keyof typeof SPEAKERS; text: string }) => `${SPEAKERS[l.who]}: ${l.text}`;
  const liveText = yard.arrivalShown
    ? STARTER_WORDS.arrival.map(said).join(" ")
    : pickedLine !== null
      ? said(STARTER_WORDS.picked[pickedLine])
      : checkResult !== null
        ? [resultLine(checkResult.beat), resultSaid(checkResult.beat) ? said(resultSaid(checkResult.beat)!) : "", pageLine(checkResult)].filter(Boolean).join(" ")
        : lookResult !== null
          ? [STARTER_WORDS.look.result[lookResult.choice], said(STARTER_WORDS.look.after[lookResult.choice]), lookPageLine(lookResult)].join(" ")
        : yard.bellNoteShown
          ? STARTER_WORDS.bell.rang
        : yard.lookOpen && lookLine
          ? `${said(lookLine)}${lookMissed ? "" : ` ${STARTER_WORDS.look.title}`}`
        : whyResult !== null
          ? [STARTER_WORDS.why.result, said(STARTER_WORDS.why.after), whyPageLine(whyResult)].join(" ")
        : yard.cheering
          ? STARTER_WORDS.end.banner
        : yard.endShown
          ? `${said(endLine)}`
        : yard.whyOpen
          ? `${said(whyHeader)} ${STARTER_WORDS.why.rows[whyRow(run)]}`
        : stormWaits && stormStep === "falling" && stormPlate
          ? `${stormPlate} ${STARTER_WORDS.scale.priceAfter.replace("→", "to")}.`
        : stormWaits && stormStep === "coming"
          ? STARTER_WORDS.storm.coming
          : stormWaits && stormStep === "falling"
            ? // Spoken, so "to", not the sign's arrow.
              `${STARTER_WORDS.storm.fell}. ${STARTER_WORDS.scale.priceAfter.replace("→", "to")}.`
        : yard.checkOpen && waitingCheck && checkLine
          ? // The card's header, read once: the taught line when it opens, Marlie's hint after a miss; then the question.
            `${said(checkLine)}${missed ? "" : ` ${STARTER_WORDS.checks[waitingCheck].title}`}`
          : STARTER_WORDS.goal[goalOf(run)];

  const seen = plainSeen(run);
  return (
    <>
      <StarterGoal
        goal={STARTER_WORDS.goal[goalOf(run)]}
        onSkip={onSkip}
        // While a check card is open its title says the goal: the strip steps aside rather than say it twice.
        hidden={plateUp || yard.checkOpen || yard.lookOpen || yard.whyOpen}
        reopen={yard.reopen}
      />
      <StarterLive text={liveText} />
      {yard.arrivalShown && <StarterPlate lines={STARTER_WORDS.arrival} label={STARTER_WORDS.place} />}
      {pickedLine !== null && !yard.counterOpen && <StarterPlate lines={[STARTER_WORDS.picked[pickedLine]]} label={STARTER_WORDS.counter.company.name} />}
      {yard.counterOpen && <PracticeCounterCard onPick={yard.pickPractice} onClose={yard.shutCounter} />}
      {yard.checkOpen && waitingCheck && checkLine && (
        <StarterCheckCard title={STARTER_WORDS.checks[waitingCheck].title} line={checkLine} missed={missed !== null} choices={checkChoices} onPick={yard.pickCheck} onClose={yard.shutCheck} />
      )}
      {checkResult && (
        <StarterResult
          label={pageTitle(checkResult.beat)}
          result={resultLine(checkResult.beat)}
          said={resultSaid(checkResult.beat)}
          page={pageLine(checkResult)}
          isNew={checkResult.page === "new"}
        />
      )}
      {/* Beat 6's plates before its card: the storm is coming; then, under reduced motion (no shake), what it did. */}
      {stormWaits && stormStep === "coming" && <StarterNote text={STARTER_WORDS.storm.coming} />}
      {/* Beat 6b (#496) and the rain (#549): while the price falls, what changed in the business, with its number. */}
      {stormWaits && stormStep === "falling" && stormPlate && <StarterNote text={stormPlate} />}
      {stormWaits && stormStep === "falling" && !stormPlate && prefersReducedMotion() && <StarterNote text={STARTER_WORDS.storm.fell} />}
      {/* #549: the bell rang (it swings in the world; under reduced motion this plate is the only sign). */}
      {yard.bellNoteShown && <StarterNote text={STARTER_WORDS.bell.rang} />}
      {yard.lookOpen && lookLine && (
        <StarterCheckCard title={STARTER_WORDS.look.title} line={lookLine} missed={lookMissed !== null} choices={lookChoices} onPick={yard.pickLook} onClose={yard.shutLook} />
      )}
      {lookResult && (
        <StarterResult
          label={STARTER_WORDS.book.pages.check.title}
          result={STARTER_WORDS.look.result[lookResult.choice]}
          said={STARTER_WORDS.look.after[lookResult.choice]}
          page={lookPageLine(lookResult)}
          isNew={lookResult.page === "new"}
        />
      )}
      {/* Beat 7 (#496): the why card, one row of chips at a time (keyed by row, so focus starts at Barren's line again). */}
      {yard.whyOpen && (
        <StarterCheckCard
          key={whyRow(run)}
          title={STARTER_WORDS.why.rows[whyRow(run)]}
          line={whyHeader}
          missed={false}
          choices={whyChoices}
          onPick={yard.pickWhyChip}
          onClose={yard.shutWhy}
        />
      )}
      {whyResult !== null && (
        <StarterResult
          label={STARTER_WORDS.book.pages.why.title}
          result={STARTER_WORDS.why.result}
          said={STARTER_WORDS.why.after}
          page={whyPageLine(whyResult)}
          isNew={whyResult === "new"}
        />
      )}
      {/* Beat 8: Barren's line and the two ways on. Play again keeps the Book; the next storm is the second storm. */}
      {yard.endShown && (
        <StarterEnd line={endLine} realLabel={STARTER_WORDS.end.real} againLabel={STARTER_WORDS.end.again} onReal={onReal} onAgain={yard.againNow} />
      )}
      {yard.plainOpen && (
        <PracticePlainPanel
          seen={{
            company: seen.company ? STARTER_WORDS.plain.company : undefined,
            pieces: seen.pieces ? STARTER_WORDS.plain.pieces : undefined,
            leftOver: seen.leftOver ? (yard.look.earned !== PIP_EARNED ? STARTER_WORDS.plain.leftOver3 : STARTER_WORDS.plain.leftOver) : undefined,
            owes: seen.owes ? (yard.look.owes === PIP_OWES ? STARTER_WORDS.plain.owes : STARTER_WORDS.plain.owes2) : undefined,
            // The walls row follows the world: brick after the fridge (owes 15) or the rain (made 4), granite otherwise.
            walls: seen.walls
              ? yard.look.wall !== "brick"
                ? STARTER_WORDS.plain.walls
                : yard.look.owes !== PIP_OWES
                  ? STARTER_WORDS.plain.walls2
                  : STARTER_WORDS.plain.walls3
              : undefined,
            moat: seen.moat ? STARTER_WORDS.plain.moat : undefined,
            worth: seen.worth ? (yard.look.worth === "calm" ? STARTER_WORDS.plain.worth : STARTER_WORDS.plain.worth2) : undefined,
            price: seen.price ? STARTER_WORDS.plain.price : undefined,
            room: seen.room ? STARTER_WORDS.plain.room : undefined,
            storm: seen.storm ? (storm === "fridge" ? STARTER_WORDS.plain.storm2 : storm === "rainy" ? STARTER_WORDS.plain.storm3 : STARTER_WORDS.plain.storm) : undefined,
            bell: seen.bell ? (bellRings(run) ? STARTER_WORDS.plain.bellRang : STARTER_WORDS.plain.bellQuiet) : undefined,
            why: seen.why ? (yard.look.sheet ? `${yard.look.sheet[0]}. ${yard.look.sheet[1]}.` : STARTER_WORDS.plain.why) : undefined,
          }}
          onClose={yard.closePlain}
        />
      )}
    </>
  );
}
