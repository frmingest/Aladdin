# 3D Siege Field: real towers, and the skeletons attack at the largest fall (2026-12-28)

Issue #581. **Status: written on `claude/project-thread-o8uikz`, off `main` at `7ced1af`; the PR for #581 carries it. Not deployed.** Earlier: [A5 Siege Field](game3d-a5-siege-field-2026-11-04.md), [A8 tools](game3d-a8-siege-field-tools-2026-11-05.md), [on the meadow](game3d-siege-field-on-meadow-2026-11-20.md).

## What Faiz asked for (2026-12-28)

"Can we make it so when i increase the % market fall to max the skeleton warriors attack the affected holdings as they swap visuals to rubble? Also i am not seeing any towers as holdings."

## Why there were no towers

Two reasons.

1. **No price history in the new database.** A holding with no price history and no stored vendor beta is "not modelled", so the field draws it as fog with a "?". The history for every holding, OSEBX and ACWI is stored only by the PC worker (`maybe_refresh_siege_history` in `backend/app/worker/runner.py`). The worker was not running on Faiz's PC on 2026-12-28. The live database was not looked at.
2. **The field never drew towers.** A tested holding was a plain piece of wall.

## What you will see

- **Each holding is a tower**, worst hit first from west to east. Loses under 10%: whole, with its blue roof. Under 30%: the roof is gone. Under 60%: a broken shaft in rubble. 60% and over: a heap of rubble with the name on a pole, and you can walk through.
- **At the largest fall (60%) the eight skeletons charge.** They run round the engines to the towers that lose 10% or more, swing, and each tower comes down on the second swing, in a puff of dust. Then they cheer.
- **Wind the fall back** and they walk back to their ranks while the towers stand up again.
- **Towers in fog are pale tower outlines**, all alike. When a missing price history is the reason for all of them, the tag says "No price history yet".
- A short line spreads out (5.4 apart up to seven towers), so the winch hides less.

## Rules kept

- **Each tower ends at its own damage, not at rubble for all.** A holding that loses 21% keeps most of its tower. Drawing it as rubble would show a loss the numbers do not say.
- Unknown stays fog: a fogged tower is never attacked. If every tower is in fog, nobody charges.
- The charge follows the backend's answer (`market_drop`), not the winch, so no tower falls for a number not yet read.
- Until a tower is struck it shows its last fall's shape and number together, so the two always agree.
- **Changed decision:** "skeletons never react to the numbers" (A5, 2026-11-04) now has one exception, the largest fall. The camp is still eight skeletons (2026-10-31).
- Switching the yardstick while they stand at the towers shows the new answer at once; nobody runs again until the fall is wound back.
- Reduced motion: no running, shaking or dust; the end state shows at once.

## What changed

`siegeFieldLogic.ts` (tower parts, rubble, spacing), `siegeAssaultLogic.ts` (new: who runs where, when each tower falls), `useAssault.ts` (new), `SiegeField.tsx`, `siegeYard.ts` (`drop` on the view), `siegeYardWordsV4.ts` (new; version 3 untouched). No backend change, migration or new model file: the clips and tower pieces were already packed.

## Game sprint checklist (short)

- **Page:** Siege Field. **Verb and scene:** *bring the storm to its worst*, and watch the camp storm the line.
- **Fact to shape:** share lost to what is left of the tower.
- **Taps:** six presses of E at the winch from the opening 30% to 60%; one press more winds it back to 5%. Unchanged.
- **Plain view:** the field still has none of its own (identity debt, listed in the meadow doc).
- **Draw calls:** not measured (headless software GL). A tower is at most 6 pieces plus a pole; a wall section was at most 4. Seven dust puffs for 1.3 seconds per fallen tower. A fog outline is 2 pieces, it was 1.
- **Reviews:** identity 2 before and 2 after (capped by the missing Plain view). Fixed from them: the name boards sit above the skeletons' heads, and the old tower sinks before the rubble shows.

## Not checked

Real GPU look, fps and draw calls; Faiz's own holdings.
