# 3D courtyard: the tidy square (2026-12-29)

Issue #597. Faiz, with a screenshot of the way in: "the main area looks very cluttered, could this be organized better and look more neat?"
Status: written, PR open, not deployed.

**Visual verb + scene:** follow the paved road from the gate to your keep. It is ground, so it encodes no fact.

## What was wrong
- Nine loose pieces (tent, weapon rack, barrels, crates, sack, bucket, wheelbarrow) stood between the things you can use and did nothing.
- The quest board stood right beside the practice yard's gate, so the two read as one lump.
- Sal, the Hype Booth and the market pieces each faced their own way. The two advisors showed you their backs.
- Nothing on the ground said where to walk.

## The plan now
| Part | What stands there |
|---|---|
| Road, gate to keep | Paving only, with the fountain and the realm post on its line. The practice yard's gate stands beside it, where it was |
| Way in | Matched pairs across the road: lamps, flags, and the Night Watch post facing the signpost |
| West of the road | Standing torches in a row, the two advisors (now facing you as you arrive), the quest board, the scout |
| West side path | Ends at the Hourglass, on its own round of paving |
| East of the road | Sal and the Hype Booth in one row, both facing the road |
| East side path | Two flags, then the market square: stall at the far end, well to the north, table and canopy to the south |

Taken out: the nine pieces above, and the market's second table, stool and keg.
Every spot you can press E at is still there, with the same reach.
Moved: Sal, the Hype Booth, the signpost, the Hourglass, the quest board, the scout, the Standing torches, the flags and the market's pieces.
The advisors turned round but stand where they stood. The duel with Marlie keeps its old spot and camera, with a test that nobody stands in the way.
The holdings, the keep, the desk, the vault, the raven perch and the Market Quarter's arch did not move.

## Review
- Identity (`game-ux-designer`): courtyard 2 before, 2 after. The paving carries no fact on purpose.
- Taps: unchanged. The spots you walk to are about as far as before (Sal 14.6 to 15.5 m, Hype Booth 20.2 to 17.7 m from the start).
- Left open: the raven perch stands in front of the stall as you walk to the market. The board can hide Marlie if you come from the west.

## Where it lives
- `frontend/src/game3d/pavingPlan.ts` holds the plan and `Paving.tsx` draws it. Colours: `PAVING_TOKENS` in `gameTokens.ts`.
- `pavingPlan.test.ts` fails if something you walk round is put on the road or a side path, or if the matched pairs drift apart.
- Positions stay in their own files (`props.ts`, `sceneryPieces.ts`, `marketPieces.ts`, `boothPlan.ts`, `signpostLogic.ts`, `hourglassPlan.ts`, `standingTorchesLogic.ts`, `townsfolkLogic.ts`, `npcs.ts`).

## Not measured
Draw calls and frame rate: the headless run cannot measure the courtyard. Twelve pieces left and the paving adds three flat tones. Press P on a real GPU to compare.
