# 3D: keys from the Book (2026-12-01)

Issue #551, "Close the loop" step 4. Plan: `docs/game/game3d-next-phase-contest-2026-11-28.md` (sprint 4, decision 3).
Status: **written, not yet deployed.** The PR that adds it is linked from the issue.

## In plain words

For a new player, places now open because they understood something. Each Book page is a key to one door. The drill
post moved onto the Siege Field. In the Hall of Records you can pull a book. It shows your old why next to today's flag on
that tower. Nothing changes for a player who used the 3D game before.

**Visual verb + scene:** *hang the key*, Book page and door; *pull a book*, Hall of Records shelves.

## Who sees what

A **newcomer** is a browser the newcomer gate called "new" (`starterGateV1.ts`), until they skip. Finishing the practice is
no longer enough to open everything.

| Place | Opens for a newcomer when | Before that, the door says |
|---|---|---|
| Storm Drill post | the Book holds **Storms** | "Needs a Book page" / Earn "Storms" in the practice yard. |
| Hall of Records | the Book holds **Write it down** | the same, naming "Write it down" |
| Market Quarter | the Book holds **Room to be wrong** | the same, naming "Room to be wrong" |
| Town Hall, Weather Tower, Royal Mint | the Book holds all five first pages | "Later" / Opens when your Book is full. |

- While the practice is on, every one of these doors keeps V1's "After practice" words.
- Under every shut door there is one button: "Skip practice" during the practice, "Open every door" after it. It is the
  same action (it sets `skipped`). E never does it, so nobody drops the practice by habit.
- A page missed in run 1 is earned by "Play again", so every door can be opened by playing. The extra page "Check your
  why" (#549) is not needed: the Book counts as full with the first five, the banner's own test.
- A shut place's "Where to?" rows wait with its door: the Hall of Records page row, and the two new rows below.
- On a learned key page the Book hangs a small key: "Key to the Storm Drill post". Newcomers only.
- A **veteran** (any older 3D key in the browser) sees no change. Nothing is deleted: no place, link or save.

**Decision taken here:** the plan said the Town Hall, the Weather Tower and the Mint "stay Later" without saying until
when. This step opens them when the Book is full, so a newcomer can always reach them by playing, and Skip still opens
everything at once. Faiz can change the rule in a `starterGateV3.ts`.

## Two new "Where to?" rows (2 taps)

- **Storm Drill** (under The Fortress): puts you in front of the drill post on the Siege Field, facing its board.
- **Market Quarter** (under Market Street): walks you into the Quarter.

Measured by the headless browser test `bookKeys.spec.ts`: G (or the button), then the row.

## The drill post moved

It stood in the courtyard by an old camp that appeared while the drill was open. It now stands on the Siege Field, in the
field's open south end, west of the storm stone, on a disc of the practice yard's storm ground (the grey-green of a field
under cloud). The field's engines and skeletons are the storm behind it, so the old camp (`DrillCamp.tsx`) is gone. This
is the plan's "replaces the #396 camp". The field's position helpers moved, unchanged, into `siegePlot.ts` so the drill can
use them without a circular import.

## The Hall of Records: pull a book

E at the shelves pulls one book. It slides out of its slot (no slide under reduced motion). A card shows:

- the company, and the date the decision was written;
- **Your why then** and **Wrong if**: your own words from the journal, as written;
- **Today's flag**: that holding's tower flag from the stored game state, drawn by shape (whole, half-way down, torn, or a
  "?" on a bare pole) with the tower shelf's own words ("Your why still stands", "Something changed: read your why
  again", "A wire rang"). A decision whose holding is no longer owned says "No tower now".

The first book pulled is the first that owes a look-back (it wears a ribbon), else the first on the shelves. "Next book"
goes along the shelves. "Read the whole Hall" opens the Hall of Records page, which E used to open directly; with no book
on the shelves E still does that. Nothing grades the old decision: the card shows what you wrote and what the flag says
today. Walking away or Escape puts the book back.

## Files

| File | What |
|---|---|
| `frontend/src/game3d/starterGateV2.ts` | New. The keys and the locks (V1 left as it was, rule 3) |
| `frontend/src/game3d/bookKeysWordsV1.ts`, `bookKeysRowsWordsV1.ts` | New. Words of the locks, the key lines and the two rows |
| `frontend/src/game3d/pullBook.ts`, `pullBookWordsV1.ts`, `PullBookCard.tsx` | New. Pull a book |
| `stormDrill.ts`, `DrillPost.tsx`, `siegePlot.ts`, `siegeFieldLogic.ts` | The drill post on the field |
| `Game3DPage.tsx`, `Scene.tsx`, `WhereToPanel.tsx`, `parity3d.ts`, `BookOfWisdom.tsx`, `RecordsHallRoom.tsx` | Wiring |
| `e2e/regression/bookKeys.spec.ts` | New browser test |

Project mirror pending: this repo has no `claude/` folder and the cloud session that wrote this could not reach the Claude
project.

## Not done here

- #464 (a screen-reader line for the Siege Field) and a fingerpost to the field: their own issue.
- A real-GPU look and a phone check (headless only so far).
