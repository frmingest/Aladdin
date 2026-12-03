# Places catalogue: every place and system in Aladdin's 3D game, judged for Mr Market

Game Director, 2026-12-02 (round 2 edit 2026-12-03: advisors by role name, R14). Read in code on the tree at `aecf98a`. Not played in a browser. "How often" is the designer's
estimate for a real owner, not a measurement. "Identity" is today's score (0 to 3) from the doc named, where one exists.

**The test, from #503 ("one building, one idea"):** a place stays only if it has one player act, teaches one idea, and
shows one real fact by its shape. "It opens a flat page" is not an idea. "It looks nice" is not a fact.

## The catalogue

| Place or system | Player act today | What the player learns | Real fact it shows | How often | Verdict | Why |
|---|---|---|---|---|---|---|
| Courtyard and towers (`areas.ts:131`, `stateToWorld.ts`, `outdoorPlan.ts`) | Walk, look, enter a tower | Each tower is a business you own a piece of | Size = weight; walls = debt against earnings; moat tier; fog = unknown; ivy = age | Every visit | **Keep, v1** | The core metaphor. Identity 2 today; Mr Market's cart makes it 3 |
| Tower flag | Look | Your why still stands, needs a look, or broke | Thesis state: intact, review, breached, none | Every visit | **Keep, v1** | One shape per state; colour never alone |
| Holding land (`holdingLandLogic.ts:11-16`) | Walk in by the tower door | How one company reads, up close | Gate stone, survey lanterns, centre, records house, price post | Weekly | **Keep, v1, smaller** | Keep wall stone, moat, Mr Market's cart, the door. Lanterns and shelves wait for v2. Identity 3 (#550) |
| Wall stone and "Which walls?" (`wallStoneV1.ts`) | Knock, pick the walls | The number behind the walls | Net debt in years of earnings, moss = how old | Once, then a glance | **Keep, v1** | The handover's proof that practice reads real towers |
| Price post gauge (`PricePost.tsx`) | Look | Room to be wrong | Price zone against the three worth guesses | Weekly | **Merge into Mr Market's cart** | Same fact as his mood. One object should carry it |
| Survey lanterns (`lib/survey.ts`) | Look, read a check | What is still unsurveyed | Four survey checks | Rarely | **Merge into tower fog, v1** | Fog on the tower says it. Four lanterns are a second fog |
| Sector land centres: farm, windmill, watermill, mine, quarry, ingots, armoury, apothecary, bank, factory, fountain, stall (`lib/sectors.ts:17`, `*DressingLogic.ts`) | Look | Nothing new | Wall tier again, as lean and rubble; sector picks the theme | Never on purpose | **Later** | Repeats the wall fact 13 ways. Phone budget first |
| Holdings on the meadow outside the wall | Walk out | Nothing new | Same as towers | Gone | **Scrap** | Already moved back inside the wall (`docs/game/game3d-holdings-inside-wall-2026-11-11.md`) |
| Practice yard, "Pip's Lemonade" (`practiceYardLogic.ts`, `starterPlanV5.ts`) | Pick, knock, fill, weigh, spot, pin | Walls, moat, room to be wrong, storms, write it down | Made-up company, real thresholds | Once, then replays | **Keep, v1** | The best-built part. Mr Market takes over the storm |
| Lemon gate (`lemonGate.ts`) | Walk through | Where practice is | None (a door) | Rarely | **Keep, v1** | A door to a place that exists, not a place |
| Book of Wisdom (`BookOfWisdom.tsx`) | Read a page | What you understood | Which ideas you got right, once each | Weekly glance | **Keep, v1** | The only reward the rules allow. Identity 3 |
| Keys from the Book (`starterGateV2.ts`) | Earn a page, a door opens | Places open by understanding | Book pages held | Once each | **Keep, v2** | v1 has too few doors to need keys |
| The Oracle (`npcs.ts:28`) | Talk | The patient view; the starter's teacher | None (a voice) | Starter, then rarely | **Keep the role, v1** | Role name only (R14); a name is D-G2 in `README.md` |
| The Partner (`npcs.ts:29`) | Talk; hints on a miss | "What proves you wrong?" | None (a voice) | Starter, then rarely | **Keep the role, v1** | Same |
| Sal's counter in the courtyard (`boothPlan.ts:49`) | Add a company to watch | How to start studying one | None; writes the watchlist | Rarely | **Practice only in v1; v2 in the Market Quarter** | Studying new companies is the v2 loop |
| Hype Booth (`boothPlan.ts:50`) | Test a tip against eight gates | Doubt a tip | The gates' pass and fail | Rarely | **v2, Market Quarter** | A good knowing toy, after the core loop |
| Townsfolk, workers, gate guard (`townsfolkLogic.ts`, `workersLogic.ts`) | Look | Nothing | None | Never on purpose | **Later** | Life layer; costs draws |
| Quest "Unwritten Thesis" (`questV2.ts`) | Read the quest log, go write | Every tower needs a why and a wrong-if | Journal has both lines per holding | Until done | **Merge into the bare flagpole, v1** | The tower shows it; no list |
| Quest "Six-Month Reckoning" (`quest.ts:85-98`) | Read the log, go write | Look back at what you expected | Journal's 6- and 12-month due flags | Twice a year per decision | **Merge into the cracked seal, v1** | The long loop's payoff, drawn on the door |
| First Steps guide (`guideQuests.ts`) | Tick five steps | Where things are | Two real facts (a stall, a why) | Once | **Scrap** | The starter absorbed it (#497) |
| Standing, five levels, torches (`standing_v3.py`, `standingTorchesLogic.ts`) | Read the level | Owner habits, in order | Derived gates; can drop | Weekly glance | **Scrap the number; gates live on towers** | A level counting up reads as a score |
| Writing desk, why and "I'm wrong if" (`deskForm.ts`) | Write | Write why and what proves you wrong | New journal entry | Per decision | **Rewrite at the tower door, v1** | The why belongs on its tower, as in practice |
| Storm Drill post (`stormDrill.ts:1-7`) | Pick a fall, write a plan | Decide before the storm | Saved drill note | Rarely | **v2, with the Siege Field** | Practice teaches the idea first |
| Siege Field and siege yard (`siegeYard.ts`, `siegeFieldTools.ts`) | Wind a winch, read each tower's loss | What a big fall does to each holding | Backend stress result per tower; unmodelled = "?" | Rarely | **v2, merged with the drill as one Storm field** | Two places for one idea today |
| Hall of Records, pull a book (`pullBook.ts`, `recordsHallRoomLogic.ts`) | Pull a book | Your old why beside today's flag | Journal entry plus tower flag | Monthly | **v2, as the Library** | v1 puts the look-back on the tower door. Sold holdings' books need it later. Identity 2 (#551) |
| Archive, glossary and Codex (`townPlan.ts:84`) | Open the flat glossary | Words | None in the world | Rarely | **Merge into the Book** | The town review says the Codex is already the Book idea |
| Cartographer (`townPlan.ts:81`) | Open the flat map | Where fog is | Flat page only | Rarely | **Scrap** | A flat page behind a door |
| Workshop (`townPlan.ts:85`) | Open admin pages | Nothing | None; some pages write rules | Never | **Scrap** | Decided already (contest decision 4, #552) |
| Town Hall boards and council chamber (`townHallRoomLogic.ts`, `docs/game/game3d-town-hall-council-chamber-2026-12-02.md`) | Read a board, open a page | The app's dashboard pages | Painted headline numbers | Rarely | **Never as a menu; later only with its own idea** | Ten flat pages in a room. Its "Scoreboard" shows total return, a trader's score |
| Weather Tower (`weatherTowerRoomLogic.ts`) | Look at dials | Macro series | Every stored macro series as a needle | Rarely | **Later** | Expert room; identity 1 |
| Royal Mint, the Printer (`mintRoomLogic.ts`, `backend/app/domain/game_mapping/printer_v1.py`) | Pull levers, stamp | What policy moves might do | Backend what-if; some cells are "game judgement" | Rarely | **Later** | Expert toy; far from the owner's loop |
| Market Quarter and stalls (`quarterPlan.ts`) | Walk the lane, open a store | Companies you study, nearest your price first | Watchlist rows, price gap | Weekly | **v2, Mr Market's street** | Studying, not owning: after v1 |
| Lit stall mark (`marks.ts:62-70`) | Look | "The price is in your range" | Watchlist status `buy_zone`, price at most 5 days old | Daily | **Never** | The closest thing to a trade prompt (decision 4) |
| Marks and today's round (`marks.ts`, `round.ts`) | Follow marks, tick a list | What changed since your last visit | Ravens, fired wires, review flags, stalls, the watch | Daily | **Rewrite, v1** | Keep raven and bell in the world. The list becomes the Plain view |
| Ravens and the raven perch (`watchPlan.ts:9-10`) | Read the ravens | A real report arrived | New report captured, unseen | Per report season | **Keep, v1, on the tower** | Real news, against Mr Market's daily noise |
| Night Watch post (`watchPlan.ts:7-8`) | Read the dispatch | Whether the nightly check ran | Job status | Rarely | **Scrap the post; keep its honesty rule** | An unread source shows as fog, never calm |
| Bell (`markRig.ts`) | Go to the door | Your "I'm wrong if" came true | Tripwire fired, or thesis review | Rarely | **Keep, v1** | The long loop's wake-up |
| Realm post (`realmPlan.ts`) | Read the verdict | One verdict on the whole fortress | `summarizeRealm` level | Rarely | **Scrap** | A grade on everything at once; open wording issue #375 |
| Vault (`vaultPlan.ts`) | Type in cash | Cash on hand | Cash level, typed in | Rarely | **Later** | A write of personal data with no loop act |
| Magic Lamp, the Genie (`MagicLamp.tsx`) | Make a wish | Ask for analyses | Writes the analysis queue | Rarely | **Rewrite as "Send the surveyor", v1** | Keep the act at a fogged tower; leave the genie |
| Hourglass (`hourglassPlan.ts`) | Turn time back | How your fortress looked before | Stored nightly frames; gaps stay gaps | Monthly | **v2** | Good for look-backs; v1 reads the frames without the place |
| Storm in the practice yard | Spot what changed | The price fell; the business did not | Made-up | In the starter | **Keep, v1, as Mr Market's bad day** | See `core-loop.md` section 6 |
| Trial by combat (`duelV1.ts`) | Fight with sword and shield | Nothing | None (`docs/game/game3d-trial-by-combat-2026-12-01.md`) | For fun | **Scrap** | Rewards speed; carries no fact |
| "Where to?" and the signpost (`parity3d.ts`, `WhereToPanel.tsx`) | Pick a row | Where pages are | None | Often | **Rewrite, v1** | Lists places and towers only |
| Cheer, sound cues (`celebrate.ts`, `soundPlan.ts`) | None | Feedback | None | Once each | **Keep, v1** | Once ever; sound off by default |

## One building, one idea: the v1 world

| Object | Its one idea | The fact it shows |
|---|---|---|
| Tower | What you own, and how strong it is | Size, walls, moat, fog, ivy |
| Wall stone | Why the walls are what they are | The deciding number, and moss for age |
| Mr Market's cart | His price against your worth guesses | Mood and scale tilt from the stored zone; Masked with no worth range; Asleep when stale |
| Tower door sheet and flag | Your why and what proves you wrong | Journal lines; thesis state |
| Bell by the door | Your "I'm wrong if" came true | Tripwire fired or review flag |
| Raven on the roof | Real news arrived | New report, unseen |
| Seal on the door | A look-back is owed | Journal 6- or 12-month due flag |
| Fog on a tower | Nobody has looked yet | No analysis or valuation stored |
| Book lectern | What you understood | Pages held, never counted |
| Lemon gate | Practice is through here | None (a door) |

Ten objects, each with a different silhouette. Today the courtyard alone has fifteen kinds of walk-up spot.

## v1, v2, later or never

- **v1:** practice yard, courtyard, holding lands, Book of Wisdom. Systems: Mr Market, why and wrong-if, bell, raven, fog and the surveyor, look-back, "What changed?".
- **v2:** the Library (Hall of Records plus the Archive's words), the Storm field (Siege Field plus drill post), the Market Quarter with Sal and the Hype Booth, the Hourglass, keys from the Book, a second practice shop (#555).
- **Later:** Weather Tower, Royal Mint, Vault, themed land centres, townsfolk.
- **Never:** Workshop, Cartographer as a place, Realm post, Night Watch post, Standing torches, the lit-stall mark, the duel, Town Hall as a menu, a scoreboard of returns.
