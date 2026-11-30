/**
 * The starter level's words, version 4 (2026-11-30; #549, "Close the loop" step 2: carry the why). Notes:
 * `docs/game/game3d-carry-the-why-2026-11-30.md`.
 *
 * V3 (`starterWordsV3.ts`, #496) has been shown, so this step's words are a new file (CLAUDE.md rule 3). Every V3 string is
 * here unchanged, taken from V3, not copied; this file only adds: the rainy summer (the third storm), the bell, the "Check
 * your why" card, its Book page, and the Plain view rows that follow them.
 *
 * Game voice: every sentence fits in one breath (under 12 words), in words a 12-year-old knows. At most 35 words on screen
 * in any beat. No buy, sell, hold or pay wording: "Look again" means read your why again, never "leave". The helpers below
 * read V4's own words, so the voice, banned-word and word-cap tests cover every string this step adds.
 */
import { PIP, practiceTiers } from "./practiceCompanyV2";
import type { WrongChip } from "./starterPlanV5";
import {
  STARTER_WORDS as V3,
  allStarterStrings as allV3,
  plainStrings as plainV3,
  screensOfBeats as screensV3,
  SPEAKERS,
} from "./starterWordsV3";
import type { BookPage, Line } from "./starterWordsV3";

export { SPEAKERS } from "./starterWordsV3";
export type { BookPage, Line, SpeakerId } from "./starterWordsV3";

export const STARTER_WORDS_VERSION = "v4";

const RAINY = practiceTiers("rainy");
const EARNED = PIP.leftOver[PIP.leftOver.length - 1];

export const STARTER_WORDS = {
  ...V3,
  goal: { ...V3.goal, look: "Check your why" },

  /** The four fact cards after the rainy summer: the Year 3 card flips from 10 to 4. */
  factsRainy: [...V3.facts.slice(0, 2), [`Year 3: ${RAINY.earnings}`, "rain all summer"], V3.facts[3]] as readonly (readonly string[])[],

  /** The third storm, the rainy summer. The card is beat 6's own: same title, same three choices. */
  rainy: {
    /**
     * The card's "worse" choice, in the rain only: rain did not make the lemonade worse, it made Pip's make less (game-designer
     * review). Same slot and id; the other two choices are beat 6's own.
     */
    worse: "It made less this year",
    /** The plate while the price falls: what changed in the business, with its number. */
    plate: `Rain all summer. Pip's made ${RAINY.earnings} coins, not ${EARNED}.`,
    result: "Rain kept customers away. The walls cracked.",
    after: { who: "marlie", text: "Fewer customers is news." } as Line,
    hints: {
      price: { who: "marlie", text: `Made ${RAINY.earnings}, not ${EARNED}. Look again.` } as Line,
      owes: { who: "marlie", text: `Still owes ${RAINY.owes}. Look again.` } as Line,
    },
  },

  /** The bell by the practice tower: after "Check your why", it rings when the storm was what your "wrong if" named. */
  bell: {
    rang: "Ding! What proves you wrong just happened.",
  },

  /** "Check your why": after a replay's storm, before the end. Two choices; Barren reads your "wrong if" back to you. */
  look: {
    title: "Check your why",
    /** Barren's line on the card: your own "wrong if", then the question. */
    line: (wrong: WrongChip): Line => ({ who: "barren", text: `Wrong if: ${V3.why.wrongChips[wrong]}. Did that happen?` }),
    choices: { again: "Look again", stands: "It still stands" },
    /** After a miss, Marlie points at the facts, never at the bell (it has not rung yet). */
    hints: {
      /** Picked "It still stands" when the "wrong if" did happen: what happened, by storm. */
      stands: {
        fridge: { who: "marlie", text: "You wrote owing. It owes 15 now." } as Line,
        rainy: { who: "marlie", text: "You wrote customers. Rain kept them away." } as Line,
      },
      /** Picked "Look again" when it did not happen. */
      again: { who: "marlie", text: "Read your wrong if, then the cards." } as Line,
    },
    result: { again: "Sheet down. Write a fresh why.", stands: "Your why still stands." },
    after: {
      again: { who: "marlie", text: "Write it, wait, look again." } as Line,
      stands: { who: "marlie", text: "Check it after the next storm." } as Line,
    },
    prompt: "Press E to check your why",
  },

  plain: {
    ...V3.plain,
    rows: { ...V3.plain.rows, bell: "The bell" },
    /** The rainy summer's rows: the same facts as the world, exact. */
    leftOver3: `Year 1: ${PIP.leftOver[0]} coins. Year 2: ${PIP.leftOver[1]}. Year 3: ${RAINY.earnings}.`,
    walls3: `Brick. Owes ${RAINY.owes}. Made ${RAINY.earnings} last year. More than one year: brick.`,
    storm3: `Every price fell ${Math.round(PIP.stormFall * 100)}%: ${RAINY.price} coins. Rain all summer: made ${RAINY.earnings}.`,
    bellRang: "Rang: the storm was your wrong if.",
    bellQuiet: "Quiet: the storm was not your wrong if.",
  },

  book: {
    ...V3.book,
    pages: {
      ...V3.book.pages,
      check: {
        title: "Check your why",
        lines: ["When what proves you wrong happens, look again."],
        fact: "A bell by Pip's tower rings when it happens.",
        grownUp: "Grown-ups call this a thesis review.",
        real: "Real towers ring a bell when a look is due.",
      },
    } as Record<"walls" | "moat" | "room" | "storms" | "why" | "check", BookPage>,
  },
} as const;

/** Every string the Book can show, grown-up lines included (for the count-pattern and voice tests). */
export function bookStrings(): string[] {
  const b = STARTER_WORDS.book;
  const pages = Object.values(b.pages).flatMap((p) => [p.title, ...(p.lines ?? []), p.fact, p.grownUp, p.real].filter((s): s is string => !!s));
  return [b.title, b.prompt, b.close, ...b.cover, b.locked, b.learned, b.blocked, b.held, b.earnLater, b.questLead, b.questOpen, ...Object.values(b.pages).map((p) => b.newPage(p.title)), ...pages];
}

const WRONGS = Object.keys(V3.why.wrongChips) as WrongChip[];
const lines = (ls: readonly Line[]) => ls.map((l) => l.text);
const said = (ls: readonly Line[]) => ls.flatMap((l) => [SPEAKERS[l.who], l.text]);

/** The strings this step adds to the card faces, plates and labels (no grown-up word is allowed in any of them). */
function addedStrings(): string[] {
  const w = STARTER_WORDS;
  return [
    w.goal.look,
    ...w.factsRainy.flat(),
    w.rainy.worse,
    w.rainy.plate,
    w.rainy.result,
    ...lines([w.rainy.after, ...Object.values(w.rainy.hints)]),
    ...Object.values(w.bell),
    w.look.title,
    ...lines(WRONGS.map(w.look.line)),
    ...Object.values(w.look.choices),
    ...lines([...Object.values(w.look.hints.stands), w.look.hints.again]),
    ...Object.values(w.look.result),
    ...lines(Object.values(w.look.after)),
    w.look.prompt,
  ];
}

/** Every sentence a player can see in the starter, for the voice tests: V3's, the new ones, and the Book outside its grown-up lines. */
export function allStarterStrings(): string[] {
  const grownUps = Object.values(STARTER_WORDS.book.pages).flatMap((p) => (p.grownUp ? [p.grownUp] : []));
  return [...allV3(), ...addedStrings(), ...bookStrings().filter((s) => !grownUps.includes(s))];
}

/** The Plain view's own lines. */
export function plainStrings(): string[] {
  const p = STARTER_WORDS.plain;
  return [...plainV3(), p.rows.bell, p.leftOver3, p.walls3, p.storm3, p.bellRang, p.bellQuiet];
}

/** What is on screen at once in each beat, for the 35-word cap: V3's beats, then the rainy summer, the bell and the card. */
export function screensOfBeats(): { beat: string; strings: string[] }[] {
  const w = STARTER_WORDS;
  const storm = w.checks.storm;
  const choices = Object.entries(storm.choices) as [string, string][];
  const rainy = [
    { beat: "rainy-plate", strings: [w.goal.storm, w.tag, w.rainy.plate] },
    { beat: "rainy-card", strings: [w.tag, ...said([storm.taught]), storm.title, ...choices.map(([k, t]) => (k === "worse" ? w.rainy.worse : t))] },
    ...(Object.entries(w.rainy.hints) as [string, Line][]).map(([id, hint]) => ({
      beat: `rainy-miss-${id}`,
      strings: [w.tag, ...said([hint]), storm.title, ...choices.filter(([k]) => k !== id).map(([k, t]) => (k === "worse" ? w.rainy.worse : t)), storm.lookHere],
    })),
    ...[w.book.newPage(w.book.pages.storms.title), w.book.held, w.book.earnLater].map((line, i) => ({
      beat: `rainy-result-${i + 1}`,
      strings: [w.goal.look, w.tag, w.rainy.result, ...said([w.rainy.after]), line],
    })),
  ];
  // The bell's plate, after the pick (the result plate follows it); the goal strip says what is next.
  const bell = [{ beat: "bell-rang", strings: [w.goal.why, w.tag, w.bell.rang] }];
  // The card: Barren's line (your own "wrong if"), its title and two choices. The goal strip steps aside, as on every card.
  const look = [
    ...WRONGS.map((wrong) => ({ beat: `look-card-${wrong}`, strings: [w.tag, ...said([w.look.line(wrong)]), w.look.title, ...Object.values(w.look.choices)] })),
    ...[...Object.values(w.look.hints.stands), w.look.hints.again].map((hint, i) => ({
      beat: `look-miss-${i + 1}`,
      strings: [w.tag, ...said([hint]), w.look.title, w.look.choices.again],
    })),
    ...(["again", "stands"] as const).flatMap((id) =>
      [w.book.newPage(w.book.pages.check.title), w.book.held, w.book.earnLater].map((line, i) => ({
        beat: `look-result-${id}-${i + 1}`,
        strings: [id === "again" ? w.goal.why : w.goal.end, w.tag, w.look.result[id], ...said([w.look.after[id]]), line],
      })),
    ),
  ];
  return [...screensV3(), ...rainy, ...bell, ...look];
}
