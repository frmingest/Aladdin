# 3D "Close the loop" step 3: your first real tower (2026-11-30)

Issue #550, milestone 42. Plan: `docs/game/game3d-next-phase-contest-2026-11-28.md` (sprint 3). Status: written, in a
PR, not merged and not deployed.

## In plain words

The starter ends by taking you to your own biggest tower, not back to the courtyard. A new stone by the gate says how
strong its walls are, from the numbers the app stored. Old numbers grow moss. Unknown walls show a "?" in mist. Once,
you knock on a real wall and pick which walls it has. The Book's "Press T" lines become a "Show me" button.

**Visual verb + scene:** *read the wall stone*, on your largest holding's land.

## What it does

1. **"Bring your real fortress" opens your largest tower's land in 1 tap.** Largest means the biggest stock by value
   (then weight, then ticker, so it never flips between loads). A fund or gold has no walls to read, so a stock wins
   over a bigger fund; with no stock at all, the biggest holding of any kind. Sample data opens the sample's largest
   land, and the stone says "Sample". No holdings: you go to the courtyard and Sal's counter opens (the Guide's step
   "Stock a stall", step 3 of 5).
2. **The wall stone** stands on the east of the path, opposite the gate stone, so you read it on arrival. It carves:
   - the wall's tier ("Granite walls"), or "?" when the wall is unknown, or "No walls to judge" for a fund or metal;
   - the one number that decided it, in the Book's words: "Owes 1.4 years of its yearly money", "Cash covers all its debt",
     "Own money: 8.0% of everything it has", "Owes money, made no money last year";
   - "Covers its interest only 2.10 times" (two decimals, so 2.96 never shows as the 3.0 threshold) when weak interest cover pulled the tier one down (the Plain view gives
     the backend's full reason);
   - a small chip of the wall itself on the stone's cap: a basalt column, a granite block, two bricks, a cracked plank
     or a broken stump (shape and colour, never colour alone);
   - moss for an old look: none when fresh, a little when ageing, thick when overgrown, read from `freshness`. The
     line under it says how old ("Looked at 140 days ago"), or "Never looked at" when no analysis exists.
   Unknown is mist and "?", never a weak-looking stone.
3. **"Which walls?" card, once ever.** Only after you learned the Walls page, never on sample data. It asks only where
   the stored numbers alone decide the tier and can be read fairly:
   - net debt to EBITDA with stored edges (`wall_margins`); not a bank, whose equity-to-assets rule the yard never taught;
   - no interest-cover pull-down;
   - the number as shown (one decimal) does not land on an edge: 1.04 is stored as brick but shows "1.0", so a right
     read would be marked wrong.
   Until you answer, that stone says "Knock to read". It is the practice yard's own check card. Its question is the
   number ("Owes 1.4 years of its yearly money. Which walls?"); its choices are a ruler from the backend's edges:
   "Granite: 1.0 years or less", "Brick: over 1.0, up to 2.5 years", "Timber or weaker: over 2.5 years". A row at the
   end of the card that is not the end of the scale says "or stronger" / "or weaker". The right answer is the stored
   tier; the app never works one out itself. A miss takes that choice off and Marlie repeats the number. A right pick
   earns the Book page **Read a real tower** only while there was still a real choice (at most one miss on three
   rows, none on two). After that the stone just shows its walls, and another tower's stone can still earn the page.
   The page is kept in this browser only (`aladdin.game3d.realTower.v1`, `{"read":true}`), never sent to the server.
   While the card waits, the land's own tower still shows its walls, and so does the Plain view. That is a hint, on
   purpose: the card is a read, not a test.
4. **"Show me".** The Walls, Moat and Storms pages' "Press T" lines become lines about the real land, and those three
   pages and Room each end in a "Show me" button. It takes you
   to the same largest land and a gold ring marks the wall stone, the moat or the price post until you reach it. With
   no holdings the button is not there and the page says "Your towers show this once you have some." The page also
   gains a last entry, "Read a real tower", locked until the card is answered. The ring carries the words "Look
   here", so it never rests on colour alone.
5. **The land's Plain view** opens a plain panel for that holding: walls with the backend's reason, the numbers,
   how old the look is, moat, price, your why and the storm, plus a link to the whole fortress, plain.

## Rules kept

- No arithmetic on money in the game: every tier, edge and number is the backend's stored value, only formatted.
- Unknown stays fog. A stone never shows a tier the backend did not store.
- New words are new files (`starterWordsV5.ts`, `wallStoneWordsV1.ts`, `handoverV1.ts`); shown files are untouched.
- No buy, sell or hold wording. The card asks what the walls are, never what to do.

## Not built

- A child on your account sees your real holdings here (decision 2: practice only, or with you beside them). Nothing in
  the app enforces that; it is a rule for whoever sits with the player.

## Also fixed

Going straight from the yard to a land showed the yard's "face the tower door" spot again on arrival. That put you
inside the land's records house, facing east. It now applies only in the yard (`Scene.tsx`).

## Checklist answers (`docs/game/game-sprint-checklist.md`)

| Item | Answer |
|---|---|
| Pages touched | Starter end, holding land, Book of Wisdom, land Plain view |
| Identity before / after | Holding land 2 to 3: a real fact you can see (wall stone, wall chip, moss, mist). Book stays 3 |
| Visual win | Old numbers grow moss; unknown walls are a "?" in mist; the wall chip shows the material |
| Tap count | Starter end to your land: 1 tap. Land to the card: 1 step and E (or the seal on touch). Card answered: 1 more. So 2 taps and a step to the card, 3 to the answer. Measured with an uncommitted local script in headless Chromium at 1280 x 800, API stubbed with a made-up fortress. The committed `frontend/e2e/regression/realTower.spec.ts` checks the arrival spot, the Plain view and Show me on the demo stack |
| Look and judge | Screenshots from the same uncommitted headless run: arrival, card, result, fog stone, Show me ring, Book. Headless only, not a real GPU |

## Not checked

- Not on a phone or a real GPU. The 390 px run covered only the no-holdings path.
- Not against the live site or real data. The browser run used a made-up fortress of three towers.
- No child playtest (#492).
