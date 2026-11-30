/**
 * The starter level's rules, version 5 (2026-11-30; #549, "Close the loop" step 2: carry the why). Pure: no three.js, no
 * React, no network. Plan: `docs/game/game3d-next-phase-contest-2026-11-28.md` (sprint 2); notes in
 * `docs/game/game3d-carry-the-why-2026-11-30.md`.
 *
 * Why a new version: `starterPlanV4.ts` is on main and has been played. Its "Play again" always gives the second storm and
 * throws the pinned why away, so run 3 is run 2 again. V4 is left as it was (CLAUDE.md rule 3); V3's walls, moat and price
 * checks are the same here, imported, not copied.
 *
 * What changes:
 * - **Three storms in a fixed order.** Run 1 gets the price-only storm, the first "Play again" the fridge (it owes more),
 *   the next the rainy summer (it made 4, not 10; walls go brick), then round again. Each storm's right answer is worked out
 *   from Pip's numbers before and after (`stormChange`), never typed in.
 * - **"Play again" keeps your why.** The why you pinned is carried into the next run (`run.carried`) and hangs on the tower
 *   door as soon as the tower stands.
 * - **Check your why.** After a replay's storm, one card reads your own "I'm wrong if" back and asks if it happened. Two
 *   choices: "Look again" or "It still stands". Look again when the storm is the very thing your "wrong if" named (owing
 *   more for "It starts owing a lot", fewer customers for "Customers stop coming"); it still stands otherwise.
 * - **The bell.** It is the reveal, after the pick: it rings by the tower when the "wrong if" came true, and the flag turns
 *   to review, the same look as a real tower whose why is due a look. It never rings before the pick, so it is no clue. Right on the first try earns the Book page "Check your why", once. Look again takes the sheet down
 *   and you pin a fresh why (two chips); it still stands keeps the sheet and ends the run.
 *
 * The saved shape is V4's under the same key (`aladdin.game3d.starter.v1`), with `run.second` read as the fridge storm and
 * two new optional fields: `run.storm` (which storm this run gets) and `run.carried` (the why from the run before). Pages
 * gain one id, "check". The banner still asks for V1's five pages only, so a player who held all five keeps it as earned.
 * Nothing about the practice ever goes to the server: the chips are kept in this browser only, never in the journal.
 */
import { MAX_MISSES } from "./starterPlanV2";
import type { MoatChoice, WallChoice } from "./starterPlanV2";
import { BEATS, FRESH_RUN, PAGES as BANNER_PAGES, STARTER_KEY, saveStarter as saveStarterV1 } from "./starterPlanV1";
import type { Beat, StarterSaved as StarterSavedV1 } from "./starterPlanV1";
import { CHECKS as CHECKS_V3, CHECK_ORDER } from "./starterPlanV3";
import type { CheckBeat, CheckOutcome, PriceChoice, StormChoice } from "./starterPlanV3";
import { WHY_CHIPS, WRONG_CHIPS } from "./starterPlanV4";
import type { WhyChip, WrongChip } from "./starterPlanV4";
import { PIP, practiceTiers } from "./practiceCompanyV2";
import type { PracticeLand, PracticeTiersV2, PracticeWall, PracticeWhen } from "./practiceCompanyV2";

export { ARRIVAL_MS, BEATS, PICKED_LINE_MS, STARTER_KEY } from "./starterPlanV1";
export { MAX_MISSES, MOAT_CHOICES, RESULT_MS, WALL_CHOICES } from "./starterPlanV2";
export { CHECK_ORDER, PRICE_CHOICES, STORM_CHOICES, STORM_COMING_MS, STORM_FALL_MS } from "./starterPlanV3";
export { CHEER_MS, CHEER_REDUCED_MS, WHY_CHIPS, WRONG_CHIPS } from "./starterPlanV4";
export type { Beat } from "./starterPlanV1";
export type { MoatChoice, WallChoice } from "./starterPlanV2";
export type { CheckBeat, CheckOutcome, PriceChoice, StormChoice } from "./starterPlanV3";
export type { WhyChip, WrongChip } from "./starterPlanV4";

/** The Book's pages: V1's five, then "Check your why" (earned in a replay only). */
export const PAGES = [...BANNER_PAGES, "check"] as const;
export type PageId = (typeof PAGES)[number];

/** The three storms, in the order the runs get them. */
export const STORMS = ["price", "fridge", "rainy"] as const;
export type Storm = (typeof STORMS)[number];

/** The two choices on the "Check your why" card. */
export const LOOK_CHOICES = ["again", "stands"] as const;
export type LookChoice = (typeof LOOK_CHOICES)[number];

/** What a storm leaves of Pip's business: what it owes, and what it made in the last year. */
export interface StormCase {
  owes: number;
  earnings: number;
}
const caseOf = (t: PracticeTiersV2): StormCase => ({ owes: t.owes, earnings: t.earnings });

/**
 * What a storm changed, from Pip's business before and after it: it owes more, it made less (the lemonade got worse), or
 * only the price moved. V4 also counted a change of walls as "owes more"; here the walls are left out, because the rainy
 * summer cracks them by making less, not by owing more (the wall rule reads both).
 */
export function stormChange(before: StormCase, after: StormCase): StormChoice {
  if (after.owes !== before.owes) return "owes";
  if (after.earnings !== before.earnings) return "worse";
  return "price";
}

const CALM = caseOf(practiceTiers("calm"));
/** Each storm's right answer, worked out from Pip's numbers. */
export const STORM_RIGHT: Record<Storm, StormChoice> = {
  price: stormChange(CALM, caseOf(practiceTiers("price"))),
  fridge: stormChange(CALM, caseOf(practiceTiers("fridge"))),
  rainy: stormChange(CALM, caseOf(practiceTiers("rainy"))),
};

/**
 * Which change each "I'm wrong if" names: "It starts owing a lot" is proved by owing more, "Customers stop coming" by making
 * less. "Someone copies the recipe" is never what a practice storm does, so its bell never rings: the why stands every time.
 */
export const WRONG_IF_MATCH: Record<WrongChip, StormChoice | null> = { owing: "owes", customers: "worse", copied: null };

/** The checks: V3's walls, moat and price unchanged; the storm's right answer is chosen per run by `rightOf`. */
export const CHECKS = CHECKS_V3;

type Why = [WhyChip] | [WhyChip, WrongChip];

export interface StarterRun {
  beat: Beat;
  /** What the player picked: the company, the tries at each check, the tries at "Check your why", then the why's two chips. */
  picks: {
    company?: "pip";
    walls?: WallChoice[];
    moat?: MoatChoice[];
    price?: PriceChoice[];
    storm?: StormChoice[];
    look?: LookChoice[];
    why?: Why;
  };
  /** Which storm this run gets. Absent means the price-only storm (run 1). */
  storm?: Storm;
  /** The why pinned in the run before, carried by "Play again". Absent in run 1. */
  carried?: [WhyChip, WrongChip];
}

export interface StarterSaved extends Omit<StarterSavedV1, "run" | "pages"> {
  pages: PageId[];
  run: StarterRun;
  /** The banner and cheer: "now" in the run that earned them (V1's five pages at the end), "done" ever after. */
  banner?: "now" | "done";
}

export function emptyStarter(): StarterSaved {
  return { pages: [], finished: false, skipped: false, run: { ...FRESH_RUN, picks: {} } };
}

const isBeat = (v: unknown): v is Beat => typeof v === "string" && (BEATS as readonly string[]).includes(v);
const isPage = (v: unknown): v is PageId => typeof v === "string" && (PAGES as readonly string[]).includes(v);
const isStorm = (v: unknown): v is Storm => typeof v === "string" && (STORMS as readonly string[]).includes(v);
const beatIndex = (b: Beat): number => BEATS.indexOf(b);
const isCheck = (b: Beat): b is CheckBeat => (CHECK_ORDER as readonly string[]).includes(b);

/** The storm this run gets. */
export function stormOf(run: StarterRun): Storm {
  return run.storm ?? "price";
}

/** The storm after this one: price, fridge, rainy, then round again. */
export function nextStorm(storm: Storm): Storm {
  return STORMS[(STORMS.indexOf(storm) + 1) % STORMS.length];
}

/** The right answer at a check in this run: the storm's depends on which storm it is. */
export function rightOf(run: StarterRun, beat: CheckBeat): string {
  return beat === "storm" ? STORM_RIGHT[stormOf(run)] : CHECKS[beat].right;
}

function cleanTries(raw: unknown, choices: readonly string[], right: string, max: number): string[] {
  if (!Array.isArray(raw)) return [];
  const out: string[] = [];
  for (const v of raw) {
    if (typeof v !== "string" || !choices.includes(v) || out.includes(v)) continue;
    out.push(v);
    if (v === right || out.length >= max) break;
  }
  return out;
}

function triesOf(run: StarterRun, beat: CheckBeat): readonly string[] {
  return run.picks[beat] ?? [];
}

/** Is this check over: right, or two misses? */
export function checkDone(run: StarterRun, beat: CheckBeat): boolean {
  const tries = triesOf(run, beat);
  return tries.includes(rightOf(run, beat)) || tries.length >= MAX_MISSES;
}

/** The choices not yet tried. The card keeps every slot and shows a tried one blank, so the others never move. */
export function choicesLeft(run: StarterRun, beat: CheckBeat): string[] {
  const tried = triesOf(run, beat);
  return (CHECKS[beat].choices as readonly string[]).filter((c) => !tried.includes(c));
}

/** The wrong choice tried last at this check, if the check is still open (its hint is on the card). */
export function lastMiss(run: StarterRun, beat: CheckBeat): string | null {
  if (checkDone(run, beat)) return null;
  const tries = triesOf(run, beat);
  return tries.length > 0 ? tries[tries.length - 1] : null;
}

// --- The bell and "Check your why" ----------------------------------------------------------------------------------

/** The bell rings in this run: a why was carried in, the storm is answered, and it is the change the "wrong if" named. */
export function bellRings(run: StarterRun): boolean {
  return !!run.carried && checkDone(run, "storm") && WRONG_IF_MATCH[run.carried[1]] === STORM_RIGHT[stormOf(run)];
}

/** The right choice on the "Check your why" card: look again when the bell rang, it still stands when it did not. */
export function lookRight(run: StarterRun): LookChoice {
  return bellRings(run) ? "again" : "stands";
}

/** "Check your why" is over: the right choice has been picked (with two choices, the second try always is). */
export function lookDone(run: StarterRun): boolean {
  return (run.picks.look ?? []).includes(lookRight(run));
}

/** The "Check your why" card is waiting: a carried why, the storm answered, and no choice made yet. */
export function lookWaiting(run: StarterRun): boolean {
  return run.beat === "why" && towerStands(run) && !!run.carried && !lookDone(run);
}

/** The wrong choice tried at "Check your why", while the card is still open (Marlie's hint is on it). */
export function lookMiss(run: StarterRun): LookChoice | null {
  if (lookDone(run)) return null;
  return run.picks.look?.[0] ?? null;
}

/** The choices not yet tried on the card (a tried one is a blank slot, so the other never moves). */
export function lookLeft(run: StarterRun): LookChoice[] {
  return LOOK_CHOICES.filter((c) => !(run.picks.look ?? []).includes(c));
}

/** What a "Check your why" pick did. */
export type LookOutcome = { kind: "ignored" } | { kind: "miss" } | { kind: "done"; choice: LookChoice; page: "new" | "held" | "locked" };

/**
 * One pick on "Check your why". Right on the first try earns the "Check your why" page, once; a miss shows Marlie's hint and
 * leaves only the right choice. "It still stands" keeps the carried why on the door and ends the run; "Look again" takes the
 * sheet down and the why card opens for a fresh why.
 */
export function answerLook(s: StarterSaved, choice: string): { saved: StarterSaved; outcome: LookOutcome } {
  const tries = s.run.picks.look ?? [];
  if (!lookWaiting(s.run) || !(LOOK_CHOICES as readonly string[]).includes(choice) || tries.includes(choice as LookChoice)) {
    return { saved: s, outcome: { kind: "ignored" } };
  }
  const look = [...tries, choice as LookChoice];
  const right = lookRight(s.run);
  if (choice !== right) return { saved: { ...s, run: { ...s.run, picks: { ...s.run.picks, look } } }, outcome: { kind: "miss" } };
  const first = tries.length === 0;
  const held = s.pages.includes("check");
  const pages: PageId[] = first && !held ? [...s.pages, "check"] : s.pages;
  const page = held ? "held" : first ? "new" : "locked";
  const carried = s.run.carried!;
  const run: StarterRun =
    right === "stands"
      ? { ...s.run, beat: "end", picks: { ...s.run.picks, look, why: [carried[0], carried[1]] } }
      : { ...s.run, picks: { ...s.run.picks, look } };
  return { saved: { ...s, pages, run }, outcome: { kind: "done", choice: right, page } };
}

// --- Saving ---------------------------------------------------------------------------------------------------------

function cleanWhy(raw: unknown): Why | undefined {
  if (!Array.isArray(raw) || raw.length === 0) return undefined;
  const [a, b] = raw;
  if (!(WHY_CHIPS as readonly unknown[]).includes(a)) return undefined;
  return (WRONG_CHIPS as readonly unknown[]).includes(b) ? [a as WhyChip, b as WrongChip] : [a as WhyChip];
}

/** Reads a stored value (V4's or V5's); anything damaged is dropped, so a broken save is a fresh start, never an error. */
export function parseStarter(raw: string | null): StarterSaved {
  if (!raw) return emptyStarter();
  let v: unknown;
  try {
    v = JSON.parse(raw);
  } catch {
    return emptyStarter();
  }
  if (!v || typeof v !== "object" || Array.isArray(v)) return emptyStarter();
  const o = v as Record<string, unknown>;
  const run = (o.run && typeof o.run === "object" ? o.run : {}) as Record<string, unknown>;
  const picks = (run.picks && typeof run.picks === "object" ? run.picks : {}) as Record<string, unknown>;
  const out: StarterSaved = {
    pages: Array.isArray(o.pages) ? [...new Set(o.pages.filter(isPage))] : [],
    finished: o.finished === true,
    skipped: o.skipped === true,
    run: { beat: isBeat(run.beat) ? run.beat : "arrive", picks: {} },
  };
  if (o.status === "new" || o.status === "veteran") out.status = o.status;
  if (o.banner === "now" || o.banner === "done") out.banner = o.banner;
  // Only a finished player can be on a replay ("Play again" is offered at the end). V4's `second` is the fridge storm.
  if (out.finished) {
    if (isStorm(run.storm)) {
      if (run.storm !== "price") out.run.storm = run.storm;
    } else if (run.second === true) out.run.storm = "fridge";
    const carried = cleanWhy(run.carried);
    if (carried?.length === 2) out.run.carried = carried;
  }
  if (picks.company === "pip") out.run.picks.company = "pip";
  for (const check of CHECK_ORDER) {
    const tries = cleanTries(picks[check], CHECKS[check].choices as readonly string[], rightOf(out.run, check), MAX_MISSES);
    if (tries.length) (out.run.picks as Record<CheckBeat, string[]>)[check] = tries;
  }
  if (out.run.carried && checkDone(out.run, "storm")) {
    const look = cleanTries(picks.look, LOOK_CHOICES, lookRight(out.run), LOOK_CHOICES.length) as LookChoice[];
    if (look.length) out.run.picks.look = look;
  }
  const why = cleanWhy(picks.why);
  if (why) out.run.picks.why = why;
  return settle(out);
}

/**
 * Makes a run drawable honestly: no beat past the pick without a company, no beat past a check that is not done, a done
 * check always moves on, "Check your why" before a fresh why, and the end only with a pinned why. A run that breaks one of
 * these goes back to the first step it can stand on, never forward. The storm and the carried why stay with the run.
 */
function settle(s: StarterSaved): StarterSaved {
  const r = s.run;
  const keep: Pick<StarterRun, "storm" | "carried"> = { ...(r.storm ? { storm: r.storm } : {}), ...(r.carried ? { carried: r.carried } : {}) };
  if (r.picks.company !== "pip") {
    return r.beat === "arrive" || r.beat === "pick" ? { ...s, run: { beat: r.beat, picks: {}, ...keep } } : { ...s, run: { ...FRESH_RUN, picks: {}, ...keep } };
  }
  const picks: StarterRun["picks"] = { ...r.picks };
  let beat: Beat = r.beat === "arrive" || r.beat === "pick" ? "walls" : r.beat;
  for (const [i, check] of CHECK_ORDER.entries()) {
    const done = checkDone({ beat, picks, ...keep }, check);
    if (!done) {
      if (beatIndex(beat) > beatIndex(check)) beat = check;
      if (beat === check) {
        for (const later of CHECK_ORDER.slice(i + 1)) delete picks[later];
        delete picks.look;
        delete picks.why;
        return { ...s, run: { beat, picks, ...keep } };
      }
    } else if (beat === check) {
      beat = CHECKS[check].next;
    }
  }
  // Past the checks. With a carried why, "Check your why" comes first: no fresh chip before it, and "It still stands" ends
  // the run with the carried why pinned.
  if (keep.carried) {
    const run: StarterRun = { beat, picks, ...keep };
    if (!lookDone(run)) {
      delete picks.why;
      return { ...s, run: { beat: "why", picks, ...keep } };
    }
    if (lookRight(run) === "stands") return { ...s, run: { beat: "end", picks: { ...picks, why: [keep.carried[0], keep.carried[1]] }, ...keep } };
  }
  // The end needs both chips; a why beat with both pinned (only a hand-edited save) is the end, so it is never stuck.
  if (beat === "end" && picks.why?.length !== 2) beat = "why";
  else if (beat === "why" && picks.why?.length === 2) beat = "end";
  return { ...s, run: { beat, picks, ...keep } };
}

export function loadStarter(storage: Pick<Storage, "getItem"> | null): StarterSaved {
  try {
    return parseStarter(storage?.getItem(STARTER_KEY) ?? null);
  } catch {
    return emptyStarter();
  }
}

/** Writes the one key (V1's writer: same key, V1's shape plus the optional fields V4 and V5 add). Blocked storage is not an error. */
export function saveStarter(storage: Pick<Storage, "setItem"> | null, saved: StarterSaved): boolean {
  return saveStarterV1(storage, saved as unknown as StarterSavedV1);
}

// --- The beats ------------------------------------------------------------------------------------------------------

/** Beat 1 is over: the arrival plate goes and Sal's card opens. */
export function arrived(s: StarterSaved): StarterSaved {
  return s.run.beat === "arrive" ? { ...s, run: { ...s.run, beat: "pick" } } : s;
}

/** Beat 2: picking Pip's Lemonade raises the tower. Picking again does nothing. */
export function pickCompany(s: StarterSaved): StarterSaved {
  if (s.run.beat !== "arrive" && s.run.beat !== "pick") return s;
  return { ...s, run: { ...s.run, beat: "walls", picks: { ...s.run.picks, company: "pip" } } };
}

export function towerStands(run: StarterRun): boolean {
  return run.picks.company === "pip";
}

export function counterWaiting(run: StarterRun): boolean {
  return run.beat === "arrive" || run.beat === "pick";
}

/** The check card waiting for an answer now, if any. */
export function checkWaiting(run: StarterRun): CheckBeat | null {
  return isCheck(run.beat) && towerStands(run) && !checkDone(run, run.beat) ? run.beat : null;
}

/**
 * One pick at a check card. A right answer on the first or second try unlocks the beat's page, once; after two misses the
 * world still changes and the beat moves on, but the page stays locked. Any storm's right answer earns the Storms page if it
 * is not held yet.
 */
export function answerCheck(s: StarterSaved, beat: CheckBeat, choice: string): { saved: StarterSaved; outcome: CheckOutcome } {
  const check = CHECKS[beat];
  const tries = triesOf(s.run, beat);
  if (checkWaiting(s.run) !== beat || !(check.choices as readonly string[]).includes(choice) || tries.includes(choice)) {
    return { saved: s, outcome: { kind: "ignored" } };
  }
  const nextTries = [...tries, choice];
  const picks = { ...s.run.picks, [beat]: nextTries } as StarterRun["picks"];
  const right = choice === rightOf(s.run, beat);
  if (!right && nextTries.length < MAX_MISSES) return { saved: { ...s, run: { ...s.run, picks } }, outcome: { kind: "miss" } };
  const held = s.pages.includes(check.page);
  const earns = right && !held;
  const saved: StarterSaved = {
    ...s,
    pages: earns ? [...s.pages, check.page] : s.pages,
    run: { ...s.run, beat: check.next, picks },
  };
  return { saved, outcome: { kind: "done", right, page: held ? "held" : right ? "new" : "locked" } };
}

/** Beat 7's chips are waiting: at "Pin your why", the sheet not pinned, and "Check your why" over if a why was carried. */
export function whyWaiting(run: StarterRun): boolean {
  return run.beat === "why" && towerStands(run) && run.picks.why?.length !== 2 && (!run.carried || lookDone(run));
}

/** Which row of chips is on the card: "why" first, then "wrong" once a why is picked. */
export function whyRow(run: StarterRun): "why" | "wrong" {
  return run.picks.why?.length === 1 ? "wrong" : "why";
}

/** What picking a chip did: the first row's chip waits for the second; the second pins the sheet and ends the run. */
export type WhyOutcome = { kind: "ignored" } | { kind: "half" } | { kind: "pinned"; page: "new" | "held"; banner: boolean };

/** The Book holds V1's five pages: the banner's test (the "Check your why" page is a replay's extra, never needed for it). */
export function bookFull(s: StarterSaved): boolean {
  return BANNER_PAGES.every((p) => s.pages.includes(p));
}

/**
 * One chip of beat 7. The first row's chip writes half the sheet; the second row's pins it on the tower door, earns the
 * "Write it down" page (once), sets `finished` and moves the run to the end. If that leaves V1's five pages held and the
 * banner has never unrolled, it unrolls now (once ever).
 */
export function pickWhy(s: StarterSaved, chip: string): { saved: StarterSaved; outcome: WhyOutcome } {
  if (!whyWaiting(s.run)) return { saved: s, outcome: { kind: "ignored" } };
  const why = s.run.picks.why;
  if (!why) {
    if (!(WHY_CHIPS as readonly string[]).includes(chip)) return { saved: s, outcome: { kind: "ignored" } };
    return { saved: { ...s, run: { ...s.run, picks: { ...s.run.picks, why: [chip as WhyChip] } } }, outcome: { kind: "half" } };
  }
  if (!(WRONG_CHIPS as readonly string[]).includes(chip)) return { saved: s, outcome: { kind: "ignored" } };
  const held = s.pages.includes("why");
  const pages: PageId[] = held ? s.pages : [...s.pages, "why"];
  const banner = s.banner === undefined && BANNER_PAGES.every((p) => pages.includes(p));
  const saved: StarterSaved = {
    ...s,
    pages,
    finished: true,
    ...(banner ? { banner: "now" as const } : {}),
    run: { ...s.run, beat: "end", picks: { ...s.run.picks, why: [why[0], chip as WrongChip] } },
  };
  return { saved, outcome: { kind: "pinned", page: held ? "held" : "new", banner } };
}

/**
 * The why on the tower door: the one pinned in this run; or, in a replay, the carried one from the moment the tower stands,
 * until "Look again" takes it down. Null when the door is bare.
 */
export function sheetOf(run: StarterRun): [WhyChip, WrongChip] | null {
  if (!towerStands(run)) return null;
  const why = run.picks.why;
  if (why?.length === 2) return [why[0], why[1]];
  if (run.carried && !(lookDone(run) && lookRight(run) === "again")) return run.carried;
  return null;
}

/** The sheet hangs on the tower door. */
export function sheetPinned(run: StarterRun): boolean {
  return sheetOf(run) !== null;
}

/**
 * The tower's flag. Up and whole while a why hangs on the door. Once "Check your why" is answered and the bell has rung, it
 * turns to review (the same look as a real tower whose why is due a look) until a fresh why is pinned. Not before the pick:
 * the bell is the answer's reveal, never a clue (game-designer review).
 */
export function flagOf(run: StarterRun): "none" | "intact" | "review" {
  if (bellRings(run) && lookDone(run) && run.picks.why?.length !== 2) return "review";
  return sheetPinned(run) ? "intact" : "none";
}

/** The run is over: the end's line and its two buttons show. */
export function atEnd(run: StarterRun): boolean {
  return run.beat === "end" && towerStands(run) && run.picks.why?.length === 2;
}

/** The lemon banner hangs down the tower in the run that earned it. A later run gives neither the banner nor the cheer. */
export function bannerUp(s: StarterSaved): boolean {
  return s.banner === "now" && atEnd(s.run);
}

/**
 * "Play again": a new run in the yard, at Sal's counter (the arrival plate has been read), with the next storm and the why
 * just pinned carried in. Pages, `finished` and the banner's "once" stay; the banner that was up is put away for good.
 */
export function playAgain(s: StarterSaved): StarterSaved {
  if (!atEnd(s.run)) return s;
  const why = s.run.picks.why as [WhyChip, WrongChip];
  return {
    ...s,
    ...(s.banner ? { banner: "done" as const } : {}),
    run: { beat: "pick", picks: {}, storm: nextStorm(stormOf(s.run)), carried: [why[0], why[1]] },
  };
}

// --- What the yard draws --------------------------------------------------------------------------------------------

const WHEN: Record<Storm, PracticeWhen> = { price: "price", fridge: "fridge", rainy: "rainy" };

/** Pip's numbers after this run's storm. */
export function stormTiers(run: StarterRun): PracticeTiersV2 {
  return practiceTiers(WHEN[stormOf(run)]);
}

/** Has the storm come in this run: its beat has started (the price is weighed) or is over. Before that the price is 7. */
export function stormCame(run: StarterRun): boolean {
  return towerStands(run) && checkDone(run, "price") && (run.beat === "storm" || checkDone(run, "storm"));
}

/** The storm's clouds hang over the yard while its card waits; once it is answered they clear. */
export function stormOverhead(run: StarterRun): boolean {
  return stormCame(run) && !checkDone(run, "storm");
}

/** Pip's numbers as they stand now in this run: calm until the storm has come, then the storm's. */
function nowTiers(run: StarterRun): PracticeTiersV2 {
  return stormCame(run) ? stormTiers(run) : practiceTiers("calm");
}

/**
 * The walls the tower shows: fog until the walls check is over, then what the real rule makes of Pip's numbers. In the fridge
 * and rainy storms they go from granite to brick the moment the storm hits (before the card asks), so the change is seen.
 */
export function wallsOf(run: StarterRun): PracticeWall {
  if (!towerStands(run) || !checkDone(run, "walls")) return "unsurveyed";
  return nowTiers(run).wall;
}

/** The moat: mist until the moat check is over, then Pip's narrow moat (the recipe is still secret in every storm). */
export function moatOf(run: StarterRun): typeof PIP.moat | "unsurveyed" {
  return towerStands(run) && checkDone(run, "moat") ? PIP.moat : "unsurveyed";
}

/** The four fact cards on the board over the path stand once the tower does. */
export function factCardsShown(run: StarterRun): boolean {
  return towerStands(run);
}

/** What the Owes card says: 5 coins, or 15 once the fridge storm has hit. */
export function owesShown(run: StarterRun): number {
  return nowTiers(run).owes;
}

/** What the Year 3 card says: 10 coins, or 4 once the rainy summer has hit. */
export function earnedShown(run: StarterRun): number {
  return nowTiers(run).earnings;
}

/** The price post's gauge: mist until weighed, then the real zone of the price now. Every storm leaves it a bargain. */
export function gaugeOf(run: StarterRun): PracticeLand | "fog" {
  if (!towerStands(run) || !checkDone(run, "price")) return "fog";
  return nowTiers(run).land;
}

/** The balance scale: level and fogged until the price has been weighed, then tipped toward worth. */
export function scaleOf(run: StarterRun): "fog" | "tipped" {
  return towerStands(run) && checkDone(run, "price") ? "tipped" : "fog";
}

/** The price of one piece on the scale: 7 coins, then 4.9 once any storm has come. */
export function priceOf(run: StarterRun): number {
  return nowTiers(run).price;
}

/** The worth on the scale's sign: "calm" (10, low 8), or "second" after the fridge loan (9, low 7). Rain leaves it as it was. */
export function worthOf(run: StarterRun): "calm" | "second" {
  return nowTiers(run).worth.middle === PIP.worth.middle ? "calm" : "second";
}

/**
 * Which fact card a wrong storm pick points at (a brass frame and a "Look here" tag), as an index into the four cards: a
 * pick about what it made points at Year 3, a pick about what it owes points at Owes. In the rainy summer "only the price"
 * points at Year 3 (it made 4, not 10). Null when none.
 */
export function factPointedAt(run: StarterRun): number | null {
  const miss = lastMiss(run, "storm");
  if (miss === null) return null;
  if (miss === "worse") return 2;
  if (miss === "owes") return 3;
  return stormOf(run) === "rainy" ? 2 : 3;
}

/** The goal strip's line. */
export type Goal = "build" | "walls" | "moat" | "price" | "storm" | "look" | "why" | "end";
export function goalOf(run: StarterRun): Goal {
  if (!towerStands(run)) return "build";
  for (const check of CHECK_ORDER) if (!checkDone(run, check)) return check;
  if (lookWaiting(run)) return "look";
  return atEnd(run) ? "end" : "why";
}

/** The Plain view's rows that have been looked at. Each only once its check is over (no free answer). */
export function plainSeen(run: StarterRun): {
  company: boolean;
  pieces: boolean;
  leftOver: boolean;
  owes: boolean;
  walls: boolean;
  moat: boolean;
  worth: boolean;
  price: boolean;
  room: boolean;
  storm: boolean;
  bell: boolean;
  why: boolean;
} {
  const picked = towerStands(run);
  const weighed = picked && checkDone(run, "price");
  const stormSeen = picked && checkDone(run, "storm");
  return {
    company: picked,
    pieces: picked,
    leftOver: factCardsShown(run),
    owes: factCardsShown(run),
    walls: wallsOf(run) !== "unsurveyed",
    moat: moatOf(run) !== "unsurveyed",
    worth: picked,
    price: picked,
    room: weighed,
    storm: stormSeen,
    bell: stormSeen && !!run.carried,
    why: sheetPinned(run),
  };
}

/** The Book is offered outside the yard (first Quests card) once the player has been in the yard far enough to build. */
export function bookOffered(s: StarterSaved): boolean {
  return towerStands(s.run) || s.pages.length > 0 || s.finished;
}
