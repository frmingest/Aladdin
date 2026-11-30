# 3D starter: carry the why (2026-11-30)

Issue #549, "Close the loop" step 2. Plan: `docs/game/game3d-next-phase-contest-2026-11-28.md` (sprint 2).
Status: **written, PR open.** Not deployed.

## In plain words

"Play again" now teaches coming back. Your why stays on the tower door. Each replay brings a new storm. If the storm is
the thing you said would prove you wrong, a bell rings and the flag turns to review. You then choose "Look again" or "It
still stands". Choosing right the first time earns a sixth Book page, "Check your why".

**Visual verb + scene:** *ring the bell*, practice tower door.

## What a player sees

| Run | Storm | What changed | Right storm answer | Bell rings if your "wrong if" is |
|---|---|---|---|---|
| 1 | Price only | Every price fell 30% | Only the price | never (no why yet) |
| 2 | The fridge | Borrowed 10, owes 15, walls brick | It owes more now | "It starts owing a lot" |
| 3 | Rainy summer | Made 4, not 10, walls brick | The lemonade got worse | "Customers stop coming" |
| 4 | Price only again, then round | Every price fell 30% | Only the price | never |

"Someone copies the recipe" is never what a practice storm does, so its bell never rings.

After a replay's storm:

1. The bell rings (one swing of about 2 s; under reduced motion it does not move and a plate says it rang). The flag
   turns to review. If the bell stays quiet, nothing happens here.
2. The "Check your why" card opens. Barren reads your own "wrong if" back: "Wrong if: It starts owing a lot. Did that
   happen?" Two choices: **Look again** and **It still stands**.
3. Right on the first try earns the "Check your why" page. A miss shows Marlie's hint ("The bell rang. It did happen." or
   "No bell. It did not happen.") and leaves only the other choice; the page then stays locked for a later run.
4. "Look again" takes the sheet down; you pin a fresh why (two chips) and the flag goes back up whole. "It still stands"
   keeps the sheet and ends the run.

Taps per storm beat: 1 for the storm card and 1 for "Check your why" when right first time; 2 more to pin a fresh why
after "Look again". No step only unlocks the next one: each card opens by itself.

## The numbers (deterministic, in code)

- `practiceCompanyV2.ts` adds one number: the rainy summer's money left over, **4 coins**. Everything else is V1's.
- The walls come from V1's real rule (`wallFor`, the same thresholds as `backend/app/domain/game_mapping/v1.py`): 5 owed
  against 4 made is 1.25 years, so brick; interest cover is 8x, so no extra drop.
- **Assumption:** one rainy summer does not move the three worth guesses (low 8, middle 10, high 12). They are a guess
  about many years. The price falls 30% as in every storm, so it stays a bargain. If Faiz wants the worth to fall with the
  rain, that is a new `practiceCompanyV3.ts`.
- Each storm's right answer is worked out from the numbers before and after (`stormChange` in `starterPlanV5.ts`): owes
  changed, then "owes"; made less, then "worse"; otherwise "price". V4 also counted a change of walls as "owes"; V5 drops
  that, because the rain cracks the walls by making less, not by owing more.

## Files

| File | What |
|---|---|
| `frontend/src/game3d/practiceCompanyV2.ts` | New. The rainy summer |
| `frontend/src/game3d/starterPlanV5.ts` | New. Three storms, the carried why, the bell, "Check your why", the sixth page |
| `frontend/src/game3d/starterWordsV4.ts` | New. Words for the above, under the voice and word-cap tests |
| `usePracticeYard.ts`, `PracticeYardHud.tsx`, `PracticeYard.tsx`, `practiceYardLogic.ts`, `BookOfWisdom.tsx` | Wiring: the bell (the courtyard's own review bell from `markRig`), the card, the rainy Year 3 card, the review flag, the bell's Book drawing |
| `e2e/regression/practice.spec.ts` | The keyboard run now plays the fridge storm with a carried why, the bell, "Look again" and a fresh why |

V4 plan and V3 words are not edited (CLAUDE.md rule 3). `starterGateV1.ts` changes only its type import (V4 to V5); no rule
in it changed. The saved key is the same (`aladdin.game3d.starter.v1`); a V4 save with `second: true` reads as the fridge
storm. Nothing about the practice goes to the server.

Note on naming: the issue for step 3 (#550) names `starterWordsV4` for its "Show me" words. This step used V4 first, so
step 3 will be `starterWordsV5`.

## Not done here

- "Look again" read aloud by a person (the issue's risk). The banned-word test checks it never says sell, leave or hold,
  and that no new string says leave, exit or drop. Faiz: read the two choices aloud once.
- A real-GPU look and a phone check (headless only so far).
