# 01 Game design (Game Director)

Files in this folder: `README.md` (this file), `places-catalogue.md` (every place and system, judged),
`core-loop.md` (the Mr Market v1 loop, written as a spec draft). Written 2026-12-02 for issue #578. Round 2 edits 2026-12-03
(rulings R9, R11, R13, R14 applied; the first seed spec is `template/specs/101-mr-market-cart/specification.md`).

## 1. Answer first

1. Mr Market is a moody price-crier whose cart stands at your gate. Every day he shouts a price. You learn to weigh it, and mostly to let him talk.
2. The loop is "write why, wait, look again". Pin a why and an "I'm wrong if" on each tower. Ignore the daily noise. Answer the bell and the raven. Look back at six months.
3. v1 is four places: the practice yard, the courtyard, one land per holding, and the Book of Wisdom. Everything else waits for v2 or stays behind.
4. Biggest change from Aladdin: the world stops being a menu of app pages. Today's 8 kinds of place and 15 kinds of walk-up spot in the courtyard alone shrink to one idea per object.
5. Rewards stay "knowing, not trading": a Book page once per idea. No count, streak, score or daily pull. Nothing buys, sells or says it.

## 2. What exists today

Read in code on the tree at `aecf98a` (this branch). Not played in a browser, not on a phone. Deploy not checked.

- **Places.** 8 kinds in `frontend/src/game3d/areas.ts:70-79`: courtyard, townhall, records, weather, mint, quarter, holding (one land per holding), practice.
- **Walk-up spots.** `near.ts:286-359` lists them. The courtyard alone has 15 kinds: advisors, towers, desk, drill post, quarter gate, lemon gate, signpost, booths, Town doors, vault, watch post, raven perch, Realm post, hourglass, Siege Field tools.
- **The menu.** `parity3d.ts:74-112` holds 28 "Where to?" rows. It exists because of a 2026-11-01 rule: every flat page must be reachable from 3D (lines 4-7).
- **The facts.** Walls come from debt against a year's earnings, moat from the analysis, size from weight (`backend/app/domain/game_mapping/v1.py`, as quoted in `docs/game/game3d-starter-level-spec-2026-11-22.md` section 0). Price zone comes from `backend/app/services/valuation/board.py:114-122` and becomes "land" in `backend/app/services/game/rules.py:402-424`.
- **Writes from the world.** A journal entry at the desk, a storm drill, a tripwire "seen" (`pages/Game3DPage.tsx:506-525`). The desk saves the journal action `"hold"` (`deskForm.ts:9`). Flat dialogs opened over the world also write: watchlist (`boothPlan.ts:4-7`), cash (`vaultPlan.ts:4-6`), analysis queue (`components/fortress/MagicLamp.tsx:25-28`).
- **The starter.** Practice yard with Pip's Lemonade, eight beats, three storms in turn, a "Check your why" bell, a six-page Book, keys that open doors, and a handover to your largest tower (`starterPlanV5.ts`, `starterGateV2.ts`, `handoverV1.ts`, `wallStoneV1.ts`).
- **Mr Market today** is one Book line: "Grown-ups call the moody price Mr. Market." (`starterWordsV2.ts:26`). No character. Nothing in the backend.
- **Daily systems.** Five marks (`marks.ts:28,43-49`) and a round list of up to 7 stops (`round.ts:19-25`). One mark lights a stall when the price is "in your range", read from the watchlist status `buy_zone` (`marks.ts:62-70`).
- **Standing.** Five derived levels that can drop (`backend/app/domain/game_mapping/standing_v3.py`), shown as lit torches (`standingTorchesLogic.ts`).
- **Side game.** Trial by combat with the Partner (`duelV1.ts`, `docs/game/game3d-trial-by-combat-2026-12-01.md`). It reads no data.
- **Size.** `Game3DPage.tsx` is 1,913 lines. `starterPlanV5.ts` imports from V1 to V4 (lines 28-37).
- **Verdicts so far.** Fun 3/10 and "understandable without economics" 2/10 (`docs/game/game3d-review-starter-level-2026-11-22.md`). The Town: fun inside 2/10, clarity 1/10 (`docs/game/game3d-town-review-2026-11-24.md`).

## 3. Keep / Reuse / Rewrite / Scrap

Effort: S = a day or less, M = two to five days, L = more than a week.

| Item | Decision | Why | Source path(s) in Aladdin | Effort |
|---|---|---|---|---|
| Tower metaphor (size = weight, walls = debt against earnings, fog = unknown, flag = your why) | Reuse as-is. The moat ring becomes the "Returns record (proxy)" ring (R11, section 4) | The strongest idea in the game; every review keeps it | `backend/app/services/game/rules.py`, `backend/app/domain/game_mapping/v1.py`, `frontend/src/game3d/towerLook.ts`, `stateToWorld.ts` | S |
| Practice yard and Pip's Lemonade | Reuse with changes | Mr Market becomes the storm; add a "giddy" day; fold V1 to V5 into one file | `practiceCompanyV1.ts`, `practiceCompanyV2.ts`, `starterPlanV1.ts` to `starterPlanV5.ts`, `starterWordsV4.ts`, `usePracticeYard.ts`, `PracticeYardHud.tsx` | M |
| Book of Wisdom and its keys | Reuse with changes | The one reward system that fits the rules. "Storms" becomes "Mr Market's moods" | `BookOfWisdom.tsx`, `starterGateV2.ts`, `starterWordsV4.ts` | S |
| Handover and the wall stone | Reuse as-is | Already ties practice to your largest real tower | `handoverV1.ts`, `wallStoneV1.ts` | S |
| Holding land | Reuse with changes | Keep wall stone, returns ring, door. The price post becomes Mr Market's cart. Lanterns and shelves wait for v2 | `holdingLandLogic.ts`, `HoldingLand.tsx`, `PricePost.tsx` | M |
| Quests "Unwritten Thesis" and "Six-Month Reckoning" | Rewrite | Same rules, drawn on the tower (bare flagpole, cracked seal), not as a quest list | `questV2.ts`, `quest.ts` | S |
| Marks and today's round | Rewrite | Keep bell and raven. Drop the lit-stall lamp and the notice. The list becomes the Plain view | `marks.ts`, `round.ts`, `markRig.ts` | M |
| Writing desk | Rewrite | The why lives on the tower door, as in practice. One door, one idea | `deskForm.ts`, `deskLogic.ts` | S |
| Magic Lamp (Genie) | Rewrite | Keep the act (ask for the survey that lifts fog) as "Send the surveyor" at a fogged tower. The genie is Aladdin's brand, not Mr Market's | `components/fortress/MagicLamp.tsx`, `lib/genie.ts` | S |
| Standing levels and torches | Scrap | A level that counts up is a score in disguise. Each gate is already drawn on the towers | `standing_v3.py`, `standingTorchesLogic.ts` | S |
| Trial by combat | Scrap | Rewards reaction speed. Carries no fact. Adds clips and HUD to the busiest place | `duelV1.ts`, `DuelHud.tsx` | S |
| "Where to?" parity register | Scrap | Built to put every flat page in the world; it made a 28-row menu. v1 lists places only | `parity3d.ts`, `WhereToPanel.tsx` | S |
| First Steps guide | Scrap | The starter already absorbed it (#497). Its replay asks for "one more" stall and why, which counts acts | `guideQuests.ts`, `guideWordsV3.ts` | S |
| The Town (Town Hall, Weather Tower, Royal Mint, Archive, Cartographer, Workshop) | Scrap for v1 | Rooms that open flat pages, or expert toys. None serves the loop | `townPlan.ts:79-90`, `*RoomLogic.ts` | S |
| Realm post, Night Watch post, Vault | Scrap | A whole-fortress verdict, a job status and typed-in cash. None is a player act in the loop | `realmPlan.ts`, `watchPlan.ts`, `vaultPlan.ts` | S |
| Sector land centres (farm, mills, mine, armoury, apothecary and 8 more) | Scrap for v1 | Thirteen themes repeat the wall fact already on the tower; heavy on phones | `farmDressingLogic.ts`, `mineDressingLogic.ts`, `armouryDressingLogic.ts`, `lib/sectors.ts:17` | S |
| Hall of Records, Storm drill and Siege Field, Market Quarter, Hourglass | Reuse with changes, v2 | Good ideas that need the v1 loop first | `pullBook.ts`, `stormDrill.ts`, `siegeYard.ts`, `quarterPlan.ts`, `hourglassPlan.ts` | M each |
| Cheer once ever, sound cues made by code | Reuse as-is | Already follow the rules: once ever, off by default, no files | `celebrate.ts`, `confettiLogic.ts`, `soundPlan.ts`, `lib/fortressSound.ts` | S |

## 4. Target design for Mr Market

- **The star.** Mr Market, a comic price-crier with a hand cart, a chalk slate and a hanging scale. His mood comes from one stored fact: where today's price sits against the app's three worth guesses (the margin-of-safety zone). The moods are **Gloomy, Glum, Cheery, Giddy** (R13). **Masked** when there is no worth range (unknown is fog). **Asleep** when the price is stale. The Economy Lead owns the thresholds and fog rules (spec `S501`).
- **The cast.** The Oracle (the patient teacher) and the Partner (the blunt one, "what proves you wrong?") explain and hint. Sal runs the practice counter only. Until Faiz decides (D-G2, decision 2 below) the kit uses these role names only (R14).
- **The moat (R11, settled).** v1 shows a deterministic proxy named "Returns record (proxy)", never called "moat": return on capital above one hurdle over the last 5 fiscal years (Strong, Mixed, Thin; fog when data is thin; rule owned by Economy). It never feeds the mood, the value range or any reward. "What changed?" reads this tier, not a moat tier. Conditions I hold it to: `workroom/reviews/01-game-director.md`. Faiz's call is D-E-moat.
- **The loop.** Daily: under a minute, optional, often zero taps. Session: one mark at a time, 2 to 10 minutes. Long: why, wait, bell or raven, six-month look-back. Full spec: `core-loop.md`.
- **v1 world:** practice yard, courtyard (towers, gate, lemon gate), one land per holding, Book of Wisdom.
- **v2:** a Library (Hall of Records plus the Archive's words), a Storm field (Siege Field plus drill post), the Market Quarter for companies you study, the Hourglass.
- **Later or never:** Town Hall, Weather Tower, Royal Mint, Vault, Realm post, Night Watch post, Workshop, Cartographer, Standing torches, the duel, the themed land centres.
- Every place and system, with its verdict: `places-catalogue.md`.

## 5. Lessons learned

| What went wrong in Aladdin | Rule for Mr Market |
|---|---|
| Breadth beat depth: 7 places, up to 18 lands, about 30 invented names, before a newcomer could follow anything (`docs/game/game3d-review-starter-level-2026-11-22.md`) | No new place without a spec naming its one verb and one real fact, and a playtest of the place before it |
| "Every flat page in 3D" made a menu and rooms that open flat pages (`parity3d.ts:4-7`; town review) | The world is not a menu. A place exists for a verb, or it does not exist |
| The first starter draft taught walls as "profits", the real rule is debt (spec 2026-11-22, "Two findings") | Practice numbers pass through the same thresholds as real ones, pinned by a test |
| Checks could be won by pressing Enter twice or a fixed slot pattern (spec section 11, steps 2 and 3) | Right answers move between slots; focus lands on the speaker line; a test tries every slot pattern |
| Demo mode put invented numbers on real company names (spec, "Two findings") | Made-up numbers only on made-up companies |
| A rounded number on a threshold marked a right read wrong (`docs/game/game3d-first-real-tower-2026-11-30.md`, reviews) | Never quiz on an edge value |
| Rule 3 was read to cover UI words, so each wording tweak made a new file (`dialogueV1` to `V8`, `starterPlanV1` to `V5` importing each other) | Per D-R1 (ruling R9): frozen means LLM prompts, analysis schemas, rule versions whose output is stored (wall, threshold, standing) and strings saved into a record. UI words (labels, dialogue, plates) are edited in place, guarded by a plain-text snapshot and the words lint. In the new repo every concept starts at v1 with a provenance line naming its Aladdin source |
| Most 3D work was only seen headless; no young player has played yet (#492) | Each spec carries a playtest question; a person plays before the next place opens |

## 6. First specs

Numbers follow ruling R3 (S1xx is game design). Round 1 called these 001 to 006.

- S101: Mr Market's cart and the daily look, why first: the app is named after him, and every other piece hangs off his price. **Seed spec written:** `template/specs/101-mr-market-cart/specification.md`.
- S102: The practice yard with Mr Market's four days, why first: a newcomer's first ten minutes, and it reuses the most code.
- S103: The handover to your largest tower, why first: it carries what practice taught onto real data.
- S104: Pin your why, and the bell, why first: the long loop cannot start until a why is written.
- S105: "What changed?" as its own spec if S101 grows past its budget (today it sits inside S101).
- S106: The six-month look-back, why first: the payoff of the long loop, and it needs months of stored frames, so its data must start early.

## 7. Risks

- **Mr Market becomes a daily pull.** Graham's lesson is that you may ignore him. Guard: no count of days, no notice, no cost for absence, a quiet day says so. Playtest: "Did you feel you had to come back?"
- **A mood reads as advice.** "Gloomy" could read as "act now". Guard: equal-looking moods, banned words, and the only question asked is about the business.
- **His mood is only as good as the worth guesses.** A stale or withheld valuation must show Masked or Asleep, with the valuation date one tap away.
- **History gaps.** "What changed?" needs stored nightly frames. Missing frames give "Can't tell yet", which is honest but dull if common.
- **Names.** Parody names of real people and the name "Mr Market" need a check (Compliance).
- **Scope creeps back.** Eight places took Aladdin to "a castle costume, not a game". v1 is frozen at four.
- **A child on a real account sees real holdings** (contest decision 2, `docs/game/game3d-next-phase-contest-2026-11-28.md`). Practice only, or an adult beside them.

## 8. Open decisions for Faiz

1. (D-G1) Is Mr Market a character in the world, with a cart at the gate and four moods? **Recommended: yes.** He is the app's name and Graham's lesson in one figure.
2. (D-G2) Keep Aladdin's two parody advisor names, or give the Oracle and the Partner new original names? You said keep on 2026-11-22 (#476). **Recommended: new original names in the new app, same roles and lines.** A new product, named after a parable, should not borrow real people's likeness.
3. Scrap the numbered Standing level and its torches? **Recommended: yes.** Its gates show on each tower instead.
4. Keep "your price is in range" (the lit stall, watchlist `buy_zone`) in the game? **Recommended: no.** It is the closest thing to a trade prompt.
5. Show the price change since a decision on the look-back card? **Recommended: Plain view only.** Judge the why by the business, not by his price.
6. (D-R1) Start the new repo with one v1 file per concept, folding Aladdin's V1 to V5 chains, with UI words edited in place? **Recommended: yes.** Nothing in Mr Market has been shown yet.
7. Leave the duel behind? **Recommended: yes.** It rewards speed and carries no fact.
8. Is v1 only the four places? **Recommended: yes.** v2 opens after the #492-style playtest passes.
9. (D-E-moat) Accept the "Returns record (proxy)" ring in v1 in place of Aladdin's LLM-rated moat? **Recommended: yes.** It is arithmetic, labelled a proxy, and never feeds the mood or a reward.

## 9. Handoffs

- **Player Experience Lead:** tap counts for the gate ritual (target 0 to 2), the cart card on a 390 px phone, screen-reader lines for moods ("Mr Market looks gloomy: his price is under your low worth guess"), Plain view per v1 place.
- **3D Tech Lead:** a CC0 merchant figure, a cart, a chalk slate as a drawn texture, four poses plus mask and shutters. Budgets: courtyard 300 draws or fewer (528 today, contest doc), practice yard 150.
- **System Architect:** per tower in the game state: price, price date, three worth guesses, valuation date, zone, returns-record tier. The nightly frames must keep them. A holdings import screen, since the flat app is gone. The journal action field must never show hold, buy or sell.
- **Economy Lead:** owns the zone and wall thresholds, the price staleness rule (today 5 days, `marks.ts:20`), the valuation staleness rule and the returns-record rule. The game does no arithmetic on money.
- **QA and Test Lead:** tests listed in `core-loop.md` section 7: mood table, unknown and stale looks, banned words, no count in the Book, "What changed?" over frame pairs, no write from the gate.
- **Scrum Master / Product Owner:** the spec template needs the "Visual verb + scene" line, game-voice labels, identity before and after, tap count and a playtest question. Done in the round-2 template.
- **AI Enablement Lead:** carry `game-design-reward-knowing` and `game-visual-identity` into `dot-claude/`, with Mr Market's banned words and his motif added.
- **Compliance and Security Officer:** name checks for "Mr Market", the advisors and "Pip's Lemonade" (#499).

Note: the game-designer agent asks for a spec under `docs/`. The brief allows writing only in this folder, so the long spec draft is `core-loop.md` here. The seed spec for it is in `template/specs/101-mr-market-cart/`.
