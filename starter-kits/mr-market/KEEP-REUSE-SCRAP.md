# Keep, reuse, rewrite or scrap: the master table

Built by the main session from the nine roles' section-3 tables (`handbook/*/README.md`). The tables below are copied unchanged; the counts are worked out from them. To rebuild after a role changes its table, run the script in `workroom/build_krs.py`.

## In plain words

The team judged 193 parts of Aladdin. A little over two in five come along: 28 copied as they are and 53 copied with changes. 60 keep their idea but get new code. 52 stay behind. Every row says why, and every scrap answers "why do we have it?".

The exact files to copy are in `reuse/copy-list.tsv`: 320 rows, every source checked to exist on 2026-12-03.

## The scraps that change the most

| Left behind | Why | Area |
|---|---|---|
| The normal app (25 pages) and the flat Fortress game (82 components) | Faiz's starting point: only the 3D world survives | all |
| The LLM Brain in v1: Gemini, Mistral and Tavily clients, prompt log, usage ledger | The world needs no LLM; it is the largest outbound data flow. It returns in tier M2 through its own spec (26 copy-list rows are held back for it) | Architecture, Compliance |
| The PC worker and Ollama | The world must not go stale when a PC sleeps; jobs run on Railway | Architecture |
| Document upload, storage and the account number column | The most sensitive data the app holds; the game has no use for it | Compliance |
| Standing levels and torches | A level that counts up is a score in disguise; the gates show on each tower | Game design |
| Trial by combat (the duel) | Rewards reaction speed and carries no fact | Game design |
| The Town in v1 (Town Hall, Weather Tower, Royal Mint, Archive, Workshop) and 13 sector land themes | Rooms that opened flat pages, or expert toys; none serves the loop | Game design |
| Rapier physics and jump | One moving capsule against 91 static shapes; about 0.74 MB gzip | 3D tech |
| The Printer, the macro sky, regime-adjusted DCF and risk bands | They let market mood move your value or your risk | Economy |
| Price-return performance board and margin-of-safety ranking | A price scoreboard and an opportunity list: both nudge trading | Economy |
| 87 versioned word and plan files, and Rule 3 for UI words | Nothing stored depends on them; git is their history (D-04) | Player experience, Agentic |
| First Steps and the "Where to?" register of 24 flat pages | A second tutorial and a menu for pages that no longer exist | Player experience |
| The plan doc, write-up doc and review doc per feature; `PROGRESS.md`; the claude.ai mirror | The spec folder records plan, build and decisions in one place that stays true | Process |
| The 12-row reviewer table, dated "decided" notes in `CLAUDE.md`, and four of thirteen agents | Half the rows said "skipped"; rules now enter through the constitution with a check | Agentic |
| The mypy ratchet, "old version unchanged" tests and throw-away play specs | They police legacy; a new repo starts strict and clean | Quality |

## Settled between roles

- **Public filings (Architect against Compliance).** Compliance scrapped documents; the Architect needs company facts for the value range in tier M1. Both are met: a job fetches public filings, keeps the extracted facts plus the source URL and a SHA-256 hash, and never stores the file. Nothing is uploaded (ruling R26).
- **Standing torches (Economy against Game Director).** Scrapped (ruling R24).

## Counts by area

| Area | Reuse as-is | Reuse with changes | Rewrite | Scrap | Rows |
|---|---|---|---|---|---|
| [Game design](handbook/01-game-design/README.md) | 3 | 4 | 4 | 7 | 18 |
| [Player experience](handbook/02-player-experience/README.md) | 4 | 7 | 9 | 3 | 23 |
| [3D tech](handbook/03-3d-tech/README.md) | 4 | 9 | 4 | 6 | 23 |
| [Architecture](handbook/04-architecture/README.md) | 2 | 4 | 6 | 6 | 18 |
| [Economy](handbook/05-economy/README.md) | 5 | 5 | 7 | 5 | 22 |
| [Quality](handbook/06-quality/README.md) | 5 | 11 | 9 | 5 | 30 |
| [Process](handbook/07-process/README.md) | 1 | 5 | 9 | 6 | 21 |
| [Agentic setup](handbook/08-agentic/README.md) | 0 | 5 | 7 | 7 | 19 |
| [Compliance and security](handbook/09-compliance/README.md) | 4 | 3 | 5 | 7 | 19 |
| **All** | **28** | **53** | **60** | **52** | **193** |

## All rows, by area

### Game design (Game Director)

Source: `handbook/01-game-design/README.md` section 3.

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

### Player experience (Player Experience Lead)

Source: `handbook/02-player-experience/README.md` section 3.

| Item | Decision | Why | Source path(s) in Aladdin | Effort |
|---|---|---|---|---|
| Practice yard (Pip's Lemonade, 8 beats, check cards, Book) | Reuse with changes | The one onboarding that teaches by doing. Collapse V1-V5 rules into one file. | `game3d/practiceYardLogic.ts`, `starterPlanV5.ts` (+V1-V4 it imports), `PracticeYard.tsx`, `PracticeYardHud.tsx`, `StarterCheckCard.tsx`, `PracticeCounterCard.tsx`, `usePracticeYard.ts`, `e2e/regression/practice.spec.ts` | M |
| Newcomer gate (new or veteran from older keys) | Rewrite | A new app has no veterans. Keep only: bare URL opens the yard, a link wins, Skip is 1 tap. | `starterGateV1.ts`, `starterGateV2.ts`, `gate.spec.ts` | S |
| Book pages as keys to doors | Reuse with changes | It rewards knowing, which is the game's promise. | `starterGateV2.ts`, `BookOfWisdom.tsx`, `bookKeys.spec.ts` | S |
| First Steps guide | **Scrap** | Why have it? It only survives for browsers that started it before the yard. A second tutorial that competes with the first. | `guideQuests.ts`, `guideWordsV1-V3.ts`, `dialogueV7.ts` guide talk | S |
| Quest log with 8 card types | **Rewrite** | Why a list? A newcomer needs one next thing. Becomes one goal strip ("Build your first tower" pattern) plus the Book. | `QuestLog.tsx`, `questWordsV3.ts`, `StarterHud.tsx` (goal strip) | M |
| "Where to?" menu of 24 flat pages and the parity register | **Scrap** the register and framed pages; **Rewrite** as a Map | Why have it? It existed so every flat page stayed reachable. No flat pages now. | `parity3d.ts`, `WorldPanel.tsx`, `WhereToPanel.tsx` | M |
| "← Plain view" link to `/fortress` | **Rewrite** | No flat app. Each place gets its own panel from one shell. | `MintPlainPanel.tsx`, `LandPlainPanel.tsx`, `PracticePlainPanel.tsx`, `landPlain.ts` | M |
| Sidebar fold and "☰ Menu" on `/game3d` | **Scrap** | No app shell to fold. | `components/Layout.tsx:361`, `:475` | S |
| Towers panel (T) | Rewrite | Your towers stand in the world and on the Map. A list duplicates both. | `TowerPanel.tsx`, `hudPanels.ts` | S |
| 73 versioned word files | **Rewrite** as one catalogue per place | See `words-catalogue.md`. Seed it from the newest version of each family. | `game3d/*WordsV*.ts`, `dialogueV*.ts`, `voiceV2.ts` | M |
| 19 copies of a banned-word regex | Rewrite | One voice test over the whole catalogue. | `dialogueV7.test.ts:22`, `starterWordsV4.test.ts:11` | S |
| Touch words keyed by desktop text | Rewrite | Each catalogue entry holds its touch form beside it. | `touchWordsV1.ts`, `touchWordsV2.ts` | S |
| One spot list and one action table | Reuse with changes | Keeps prompt and action in one entry. Prompts become `{verb, object}`, not parsed "Press E" text. | `near.ts`, `nearStore.ts`, `actionPromptLogic.ts`, `ActionPrompt.tsx`, `Game3DPage.tsx:1198` | S |
| Touch controls (stick, seal, look, pinch) | Reuse as-is | Built, tested, fits the 2-tap gate. | `TouchControls.tsx`, `touchInput.ts`, `useTouchScreen.ts`, `components/fortress/kit/TouchControlsArt.tsx`, `touch.spec.ts` | S |
| HUD bottom stack and toolbar | Reuse with changes | Good bones. At most 5 chips, each showing its key. | `HudBottomStack.tsx`, `Toolbar.tsx` | S |
| Reduced-motion helper | Reuse as-is | Small, correct. | `motionPref.ts` | S |
| Label tiers and fog pass-through | Reuse as-is | Unknown stays fog by construction. | `labelPlan.ts`, `labelPlan.test.ts` | S |
| Tokens and contrast test | Reuse with changes | One token file for every text pair, plate painters included. | `gameTokens.ts`, `gameTokens.test.ts`, `signTexture.ts` | S |
| Key hint for 3 visits | Reuse with changes | Hide it once the player has walked and acted, not after a visit count. | `hintLine.ts` | S |
| Skip as its own button, never on E | Reuse as-is | Stops habit-presses from dropping the practice. | `ActionPrompt.tsx` (`aside`) | S |
| Advisor dialogue panel | Reuse with changes | Keep the panel; one words file per speaker. | `DialoguePanel.tsx` | S |
| 2D identity ladder, "compare with normal mode", scene header, Stitch object art rules | **Scrap** for Mr Market | Why have them? They guarded against "the normal app in a costume". There is no normal app. | `.claude/standards/game-visual-identity.md`, `.claude/skills/game-visual-identity/SKILL.md` | S |
| Stats chip (P) | Rewrite | A developer tool. Keep F3 and `?debug` only. | `Toolbar.tsx`, `PerfBreakdown.tsx` | S |

### 3D tech (3D Tech Lead)

Source: `handbook/03-3d-tech/README.md` section 3.

| Item | Decision | Why | Source path(s) in Aladdin | Effort |
|---|---|---|---|---|
| Pure movement, orbit maths, camera room, fit | Reuse as-is | Pure numbers, tested, no app imports. | `src/game3d/movement.ts`, `cameraRoom.ts`, `fitToScreen.ts` (+ tests) | S |
| Fixed-step cap | Rewrite (keep idea) | Needed only to feed Rapier; the new mover owns its own fixed step. | `physicsStep.ts` | S |
| Rapier physics (and jump) | **Scrap** (R15, D-T2) | Challenge: why a physics engine for one capsule and 91 static shapes? It costs 0.74 MB gzip, needs CCD (#480), fixed step (#486), hover frames and teleport workarounds (`Player.tsx:82,168,199`). A circle-vs-box mover is testable without a browser. Cost of scrapping: jump and slopes must be hand-made; no stairs were found in `Player`, `Courtyard`, `PracticeYard` (other places: not checked). | `Scene.tsx:363`, `Player.tsx`, 37 files using `RigidBody`/`Collider` | M |
| Navmesh | **Scrap (do not add)** | Places are open ground with boxes; NPCs stand on spots. A navmesh would add a tool chain for no player-visible gain. NPC wandering, if wanted, is waypoint lists in the plan. | none (never existed) | none |
| Canvas shell and renderer settings | Reuse with changes | Add `tier`, cap dpr (1.5 phone, 2 desktop), `PerformanceMonitor` auto-downshift, shadows by tier. | `Scene.tsx:513-570`, `webgl.ts` | M |
| `Scene.tsx` `SceneLook` mega-prop | Rewrite | 24 fields for 8 places; every new fact touches the shared type. Each place takes its own already-mapped facts. | `Scene.tsx:90-190` | M |
| Area map, reducer, fade, boundary, load store | Reuse with changes | Good tested pattern. Add per-place budget and lazy component to the registry; drop the Aladdin place ids. | `areas.ts`, `areaMachine.ts`, `AreaFade.tsx`, `SceneBoundary.tsx`, `sceneLoad.tsx`, `sceneLoadStore.ts` | M |
| Static batching | Reuse with changes | Proven (366 to 234 draws) but it is a runtime merge with a `rebuildKey` footgun: a missing key shows a stale fact. Add a test that every fact-bearing batch has a key; prefer baked or `Instances` for repeats. | `StaticBatch.tsx`, `staticBatchLogic.ts` (+ test) | M |
| Ink outline (GLB shells) | Reuse with changes | It is the look. But it doubles meshes. Rules: characters and signature objects always; baked into batches for buildings; none on small scatter; phone tier characters only. | `outline.ts`, `Inked.tsx` (+ test) | S |
| Shadows (2048 map over 160 m) | Rewrite | About 13 px per metre: soft anyway. `BlobShadow.tsx` already exists. Blob under everything, one 1024 sun map that follows the hero on desktop only. GPU cost: not measured. | `Scene.tsx:513-560`, `BlobShadow.tsx` | S |
| Labels: plates, sign texture, tokens | Reuse as-is | Contrast-tested (4.5:1), truth-safe (fog plate never carries a number). Strip Aladdin tokens, keep the file shape. | `gameTokens.ts`, `signTexture.ts`, `plateTexture.ts`, `labelPlan.ts`, `WorldLabel.tsx` (+ tests) | S |
| Avatar, clips, NPC meshes | Reuse with changes | Rig-sharing and clip-by-bone-name saves downloads. Drop duel and work clips until a spec needs them. | `Avatar.tsx`, `animClips.ts`, `NpcMesh.tsx`, `Townsfolk.tsx`, `models3d.ts`, `modelFit.ts` | M |
| Model registry and GLB checks | Reuse with changes | Keep the header-reading test; widen it to a per-place byte budget. | `models3d.ts`, `glbJson.ts`, `modelFiles.test.ts` | S |
| `artManifest3d.ts` + `pack_game3d.py` | Scrap | One backdrop picture, a Python tool chain for it. The sky dome and horizon GLB cover the need. What `Backdrop.tsx` adds visually: not checked. | `artManifest3d.ts`, `scripts/art/pack_game3d.py`, `Backdrop.tsx` | none |
| Perf tools and the draw-call e2e | Reuse as-is | The only measuring we have; add a CI byte-size gate and a budget assert. | `PerfProbe.tsx`, `PerfBreakdown.tsx`, `perfGroups.ts`, `e2e/regression/game3d.spec.ts:389-418` | S |
| Sound planner and synth | Reuse with changes | Opt-in, never remembered, no failure sound: right rules. Cut `YardEvent` (Aladdin-specific). | `soundPlan.ts`, `useAmbience.ts`, `lib/fortressSound.ts` | S |
| Kenney `.ogg` sound files | Scrap | Nothing plays them (170 KB, test only). Keep the licence text in the credits. | `public/audio/*` | none |
| Reduced-motion helper | Reuse as-is | 19 lines, used by 16 files. | `motionPref.ts` | S |
| Touch controls | Reuse with changes | Stick maths is tested and cheap. Copy `TouchControlsArt` too. | `touchInput.ts`, `TouchControls.tsx`, `useTouchScreen.ts`, `useKeys.ts`, `components/fortress/kit/TouchControlsArt.tsx` | S |
| Twelve per-holding dressings and packs | Scrap for v1 (backlog) | 2,015 lines plus 4.72 MB of packs for 12 themes. v1 needs one or two (the lemonade stall first). Each later theme is a spec, not a copy. | `*Dressing.tsx`, `*DressingLogic.ts`, `holding-*.glb`, `pack-holdings.mjs` | none |
| 87 versioned word/plan files | Scrap here (not my area) | Words: one `places/<place>/words.ts` per place, shared in `data/words/`, edited in place (R4, R9, D-R1). Plans: pure `plan.ts` per place. | `*WordsV*.ts`, `starterPlanV*.ts`, `dialogueV*.ts` | none |
| Pack scripts and colour audit | Reuse with changes | Add `@gltf-transform/*` and `pngjs` to `devDependencies` so they run from a clean clone; read raw packs from a documented path. | `scripts/pack-*.mjs`, `optimize-models.mjs`, `import-pack.mjs`, `glb-colour-audit.mjs` | M |
| `Game3DPage.tsx` | Rewrite | 1,912 lines in one component. See section 4. | `src/pages/Game3DPage.tsx` | L |

### Architecture (System Architect)

Source: `handbook/04-architecture/README.md` section 3.

| Item | Decision | Why | Source path(s) in Aladdin | Effort |
|---|---|---|---|---|
| Pure maths: ratios, metrics, DCF, growth | Reuse as-is | No database, no provider, well tested | `services/calculations.py`, `metrics.py`, `domain/financial_metrics.py`, `services/valuation/{dcf,growth,financials,price_assumes}.py` | S |
| Game rules engine | Reuse with changes | Pure, but imports API schemas and v1 type files | `services/game/{rules,temperament,advisors,siege,standing,sensitivity,rituals}.py` | S |
| Active rule tables | Reuse with changes | Copy the live version only, renamed v1, with a provenance line | `domain/game_mapping/v2.py`, `standing_v3.py`, `siege_scenarios_v4.py`; `domain/valuation_assumptions/v5.py` | S |
| ESEF parser | Reuse with changes | Hardened, 1,626 lines; one import from the SEC provider to move | `services/documents/extraction/ixbrl.py` | S |
| World state | Rewrite | Six routes rebuilt one state; one build per request instead | `services/game/state.py`, `api/game.py` | M |
| Board and booth reads | Rewrite into world slices | The 3D borrowed normal-app endpoints | `api/holdings.py`, `valuation.py`, `thesis.py`, `watchlist.py`, `portfolio.py` | M |
| Demo mode | Rewrite | Per-endpoint checks missed one (`docs/ops/test-strategy-2026-11-12.md` F-1); real tickers shown | `services/settings/*`, `services/game/demo.py` | M |
| Auth | Rewrite | A key in the bundle is not access control | `security.py`, `frontend/src/lib/api.ts` | S |
| PC worker + Ollama | Scrap | The world must not go stale when a PC sleeps | `worker/runner.py`, `providers/ollama_provider.py` | none |
| Schedulers inside the API | Scrap | Two API copies would run them twice | `services/macro/scheduler.py`, `filings/newsweb_watch_scheduler.py` | none |
| Snapshots + keep-warm | Scrap | Existed to hide slow rebuilds | `services/snapshots.py`, `snapshot_refresh.py`, `warmup.py` | none |
| Funds, ETC and income paths | Scrap | The 3D never shows them | `services/funds/`, `services/instruments/`, `providers/xtrackers_holdings.py`, `lgim_holdings.py` | none |
| Precious metals | Scrap | Coins are not businesses | `services/precious_metals/`, `providers/gold_api_provider.py` | none |
| 44 migrations, legacy tables | Scrap | Fresh schema from 0001 | `backend/alembic/versions/`, `models/legacy_analysis.py` | none |
| Hand-typed TS mirror | Rewrite: generate from OpenAPI | 2,873 hand-kept lines drift | `frontend/src/lib/types.ts` | S |
| The Brain | Reuse with changes, M2 | Equity path only; new schema with no Buy/Sell verdict (#375) | `services/analysis/`, `prompts/analysis/blind_v2.md`, `reconciliation_v2.md` | L |
| Timing middleware, log hygiene | Reuse as-is | Cheap observability | `timing.py`, `config/log_hygiene.py` | S |
| Settings | Rewrite | 136 fields down to about 20; rule versions live in code | `config/settings.py` | S |

### Economy (Economy Lead)

Source: `handbook/05-economy/README.md` section 3.

| Item | Decision | Why | Source path(s) in Aladdin | Effort |
|---|---|---|---|---|
| Core arithmetic (ratios, owner earnings, net debt, cover, ROIC, ROE, HHI, returns) | Reuse as-is | Pure, Decimal, raises on undefined, tested | `backend/app/services/calculations.py`; tests `test_calculations.py`, `test_calculations_risk.py` | S |
| DCF, growth, cost of equity, reverse DCF, "price assumes", bank P/B | Reuse as-is | Pure and tested; Mr Market needs a value range and "what his price assumes" | `services/valuation/dcf.py`, `growth.py`, `discount_rate.py`, `price_assumes.py`, `financials.py`; tests `test_dcf.py` (20), `test_growth.py`, `test_discount_rate.py`, `test_price_assumes.py` | S |
| Price zone `_zone` | Reuse as-is | It is Mr Market's mood | `services/valuation/board.py:114`; `test_valuation_board.py` | S |
| Valuation assumptions v1 to v5 | Reuse with changes | Bring v5's numbers only, as the new repo's v1, with a provenance line. Four old files teach nothing new | `domain/valuation_assumptions/`; `test_valuation_guardrails.py` (53) | S |
| Holding valuation orchestrator | Rewrite | 903 lines mixing database, providers, FX and maths. Keep the guard; split a pure core from the reads | `services/valuation/holding_valuation.py`; `test_holding_valuation.py` (17) | L |
| Metrics from filing facts | Reuse with changes | Walls and ravens need it; its input shape depends on the new ingestion | `services/metrics.py`; `test_metrics.py` | M |
| Game rules and mapping | Reuse with changes | The best part. Merge v1, v2 and margins into one `world_rules_v1`; drop shantytown and temperament fields | `services/game/rules.py`, `domain/game_mapping/v1.py`, `v2.py`, `margins_v1.py`; `test_game_rules.py` (43), `test_game_margins.py` | M |
| Standing | Reuse with changes | Rewards knowing and can drop. Move named gaps to data; level 4 needs a written line, not a "seen" click | `services/game/standing.py`, `standing_v1.py` to `v3.py`, `registry.py`; 35 tests | M |
| Two wall ladders | Rewrite | `workplaceCondition` and `landCondition` group one fact differently | `frontend/src/game3d/holdingLandLogic.ts`, `landCondition.ts` | S |
| Practice thresholds copied by hand | Reuse with changes | Keep Pip; generate thresholds from one contract tested on both sides | `frontend/src/game3d/practiceCompanyV1.ts`, `V2.ts` | M |
| Realm verdict thresholds in the frontend | Rewrite | A rule that decides meaning belongs in the backend rules | `frontend/src/lib/realmVerdict.ts` | S |
| Book page earn rule | Rewrite | Pays luck: 2 in 3 by guessing on a check card | `starterPlanV5.ts` `answerCheck`, `wallStoneV1.ts` `earnsPage` | S |
| Temperament meter | Rewrite | Reads Buy/Sell verdicts; restores the meter for a sale after a tripwire; pays for holding through a fall whether or not you looked | `services/game/temperament.py`; `test_game_temperament.py` (27) | M |
| `buy_zone`, "buy-below" naming | Rewrite | #375. Becomes "your price" and "in your range" | `services/watchlist.py`, `marks.ts` | S |
| Game history frames | Rewrite | Kept as overwritten keyed blobs in `computed_snapshots`; the header says history cannot be backfilled | `services/game/history.py` | M |
| Siege simulator and Siege Field | Reuse as-is (later, v1.1) | Pure, honest about unmodelled share. Fix the two fallbacks in the map first | `services/game/siege.py`, `sensitivity.py`, `siege_scenarios_v4.py`; `frontend/src/game3d/siegeFieldLogic.ts` | M |
| Siege back-test | Reuse as-is, as a test tool only | A good check on the siege method; one episode is too thin for a world feature | `services/game/backtest.py`, `domain/game_mapping/backtest_v1.py`; `test_game_backtest.py` | S |
| Printer and Royal Mint | Scrap (park) | Central-bank levers teach macro, not ownership; most cells are "game judgement, Low", so almost nothing shows an amount (`docs/game/printer-p1-ledger-engine-2026-10-20.md`) | `services/game/printer.py`, `printer_sensitivity.py`, `domain/game_mapping/printer_v1.py`, `frontend/src/game3d/mintRoomLogic.ts` | 0 |
| Macro sky, regime classifier, Weather Tower | Scrap | Outside an owner's circle. Weather moves to Mr Market's cart | `services/risk/regime.py`, `frontend/src/game3d/weatherPlan.ts`, `weatherTowerRoomLogic.ts` | 0 |
| Regime-adjusted DCF and regime-aware risk bands | Scrap | They let market mood move your value or your risk; both off by default in Aladdin | `domain/regime_adjustments/v1.py`, `domain/risk_bands/v1.py`; `docs/valuation/regime-aware-risk-bands-2026-11-15.md` | 0 |
| Portfolio performance and "Total return" board | Scrap | Re-prices today's positions backwards (its own header says so); a price scoreboard | `services/performance/portfolio_performance.py`, `frontend/src/game3d/boardHeadlines.ts` | 0 |
| Margin-of-safety board ranking | Scrap | Sorting by margin of safety is an opportunity list | `services/valuation/board.py` `_sort_key` | 0 |

### Quality (QA and Test Lead)

Source: `handbook/06-quality/README.md` section 3.

| Item | Decision | Why | Source path(s) in Aladdin | Effort |
|---|---|---|---|---|
| Error watch with reasoned allow-list | Reuse with changes | Catches crashes every test would miss. Now an automatic fixture, so nobody forgets the closing assert. | `frontend/e2e/support/guard.ts` | S |
| Demo-stack setup check | Reuse with changes | One clear failure instead of forty. New endpoint names. | `frontend/e2e/regression/stack.setup.ts` | S |
| Rules as tests | Reuse with changes | Guards promises no feature test notices (demo refuses writes, smoke stays read-only). Drop the evidence-ID holding-page case unless the LLM pipeline comes. | `frontend/e2e/regression/rules.spec.ts` | M |
| Demo guard | Reuse as-is | 32 lines; every write refused in demo mode. | `backend/app/services/settings/demo_guard.py`, `backend/tests/integration/test_demo_mode_api.py` | S |
| Delete needs `confirm=true` tests | Reuse with changes | Same rule, new endpoints. | `backend/tests/integration/test_deletion_api.py` | S |
| Pure mapping tests | Reuse with their code | A module moves only with its test. Unknown-is-fog cases are the most valuable tests in the repo. | `frontend/src/game3d/*Logic.test.ts`, `*Plan.test.ts` (137 files), for example `holdingLandLogic.test.ts`, `hourglassPlan.test.ts` | with each module |
| Label contrast test | Reuse as-is | 4.5:1 per text/plate pair. | `frontend/src/game3d/gameTokens.test.ts` | S |
| Word budget helper | Reuse as-is | Counts visible words in markup. | `frontend/src/lib/wordBudget.ts` and test | S |
| Geometry lock snapshot | Reuse as-is | The right use of a snapshot: lock numbers before a refactor. | `frontend/src/game3d/exitSnapshot.test.ts` and `.snap` | S |
| Game engine unit tests | Reuse with their code | Exact expected values for rules; follow whatever engine the Economy Lead keeps. | `backend/tests/unit/test_game_*.py` (16 files) | with each module |
| Vitest config | Reuse as-is | Node environment is fast; no browser needed for logic. | `frontend/vitest.config.ts` | S |
| Playwright config | Reuse with changes | Keep comments-as-docs, setup dependency, `github` reporter, regression folder kept out of smoke. Add projects, `fullyParallel`, `forbidOnly`, blob reports. | `frontend/playwright.config.ts` → `tools/playwright.config.ts` | S |
| Postcards and PR comment | Reuse with changes | People judge pictures, not "written, tested". Now taken during the scene pass, merged across shards. | `frontend/e2e/regression/postcards.spec.ts`, `.github/workflows/ci.yml` (E2E job) | S |
| Backend, migrations, frontend, secrets jobs | Reuse with changes | Cheap and green. Add `ruff format --check`, a bundle hook check and a fixture-world contract step. | `.github/workflows/ci.yml` | S |
| Smoke after deploy | Reuse with changes | Step timeouts and `!cancelled()` are right. Run once per deploy, not once per service; new page list. | `.github/workflows/smoke.yml` | S |
| Test strategy doc | Reuse with changes | Risk table, rule-to-test table and "what automation does not cover" carry over. | `docs/ops/test-strategy-2026-11-12.md` → `template/docs/test-strategy.md` | done |
| `test.setTimeout` up to 420 s | Rewrite | Why do we have it? To keep 7-minute playthroughs in the PR gate. They belong nightly. Cap 120 s unless `@slow`, enforced in `fixtures.ts`. | `frontend/e2e/regression/practice.spec.ts:276`, `bookKeys.spec.ts:40`, `game3d.spec.ts:271` | M |
| Draw-call report | Rewrite | Why report-only? Because headless "cannot measure the budget" (`.claude/standards/game3d-standard.md:22`). It cannot time draws, but it can count them. Calibrate once on a real GPU, then gate, and print the table in the run summary. | `frontend/e2e/regression/game3d.spec.ts` "draw calls (report only)" | M |
| Single E2E job | Rewrite | Why one job? History. Three shards on a built bundle, step timeout below job timeout, cached browser. | `.github/workflows/ci.yml` job `e2e` | M |
| 3D place, panel and loading tests | Rewrite | Keep the cases (opens by link, title, B walks back, broken link opens the start place). One cold load per place, wait on `__mm.ready`, not sleeps. | `frontend/e2e/regression/game3d.spec.ts`, `frontend/e2e/game3d.spec.ts` | M |
| Practice and gate journeys | Rewrite | Keep only flows the new specs keep. One AC per test, seeded at the beat. | `practice.spec.ts`, `gate.spec.ts`, `lemonGate.spec.ts`, `touch.spec.ts` | M |
| Local-storage seeding | Rewrite | Same idea, typed against the new save schema (`seedSave`). | `frontend/e2e/support/starter.ts` | S |
| Test hook | Rewrite | One typed `window.__mm` (ready, stats, place, activeLoops) in dev and e2e builds; CI proves the production bundle lacks it. | `frontend/src/game3d/Scene.tsx:345-353` | S |
| Demo data | Rewrite | 1,145 lines of Python only the backend can serve. A fixture world JSON serves CI and laptops alike. | `backend/app/services/settings/synthetic_data.py` | M |
| 46 per-file wording checks | Rewrite | Copy-pasted lint. One table-driven words test over a manifest of word files. | for example `frontend/src/game3d/starterWordsV5.test.ts`, `dialogueV7.test.ts` | M |
| "Old version unchanged" tests | Scrap | Exist only to police Rule 3 inside tests. Git and review already show an edit to a used file. | 7 files, for example `starterWordsV5.test.ts:44` | S |
| mypy ratchet | Scrap | Why do we have it? 173 legacy findings (`docs/ops/mypy-ratchet-2026-11-17.md`). A new repo starts at zero: plain strict mypy. | `backend/scripts/mypy_ratchet.py`, `backend/mypy-baseline.txt`, `backend/tests/unit/test_mypy_ratchet.py` | S |
| Normal-app and Fortress smoke | Scrap | Pages do not exist in Mr Market. Keep only the patterns (abort non-GET; fail all data and expect words). | `frontend/e2e/smoke.spec.ts`, `game-pages.spec.ts`, `game-errors.spec.ts` | S |
| Throw-away play specs | Scrap | Replaced by the checked-in `playtest` project and `MM_FAKE_API=1`. | `frontend/e2e/_*.tmp.spec.ts` (10), `frontend/_measure.tmp.config.ts` | S |
| Stray timestamp files | Scrap | Delete; `.gitignore` gets `*.config.*.timestamp-*.mjs`; CI hygiene step refuses them. | `frontend/vitest.config.ts.timestamp-*.mjs` (47) | S |

### Process (Scrum Master / Product Owner)

Source: `handbook/07-process/README.md` section 3.

| Item | Decision | Why | Source path(s) in Aladdin | Effort |
|---|---|---|---|---|
| Board: issue per item, milestone per sprint | Reuse with changes | It works: 83 of 83 PRs since the move close one issue. Add Spec, Task and Decision issues and phase labels | `docs/ops/github-projects-workflow-2026-11-12.md` | S |
| Board Status moved by hand | Rewrite | Why do we have it? To show the flow. But agents cannot reach the Projects API ("Limits" in the same doc), so Faiz or nobody moves it. Status now comes from things that move by themselves: issue closed on merge, the spec's `Status:` line, the `in-progress` label | same | S |
| "PR has a linked issue" check | Reuse with changes | Cheap and it held every time. Also accept `Refs #N` for a spec PR, which must not close its Spec issue | `.github/workflows/pr-linked-issue.yml` | S |
| Plain-words limits | Reuse as-is | They cut the median from 774 to 350 words outside the table | `check_pr_template.py` lines 41 to 45, `CLAUDE.md` "Plain words" | S |
| PR template | Rewrite | Keep the plain opening and honest checks. Add spec and task IDs and an AC-to-test table, which replace "What changed and why" | `.github/pull_request_template.md` | S |
| 12-row reviewer table | Rewrite | Why do we have it? PR #427 went up with no review (checker docstring). But 58 % of rows say "skipped". Keep only rows the changed paths require, plus any reviewer that ran | same; `check_pr_template.py` `must_run` | S |
| Work item form | Rewrite | "Done when" becomes Given/When/Then criteria inside the spec. Split into Spec, Task and Decision forms | `.github/ISSUE_TEMPLATE/work-item.yml` | S |
| Bug form | Reuse with changes | Add "which AC is broken" and a no-real-data tick | `.github/ISSUE_TEMPLATE/bug.yml` | S |
| Plan doc + write-up doc + review doc per feature | Scrap | Why do we have them? To record what was planned, built and decided. The spec folder does that in one place that stays true. 120 3D docs in 33 days is the cost | `docs/game/game3d-*.md` | none |
| Docs mirror to the claude.ai project | Scrap | Why? So claude.ai chats see the docs. It cost a rule, a checker lane, rule contradiction 9 and 23 "pending" notes, and it never stayed in sync | `CLAUDE.md` "Documentation sync"; `.claude/agents/docs-sync-checker.md` | none |
| `docs/PROGRESS.md` | Scrap | Status lives on the board only. A pointer belongs in the README | `docs/PROGRESS.md` | none |
| Docs-only PRs to move status after a merge | Scrap | Decision 1 needed them because docs carried status. Docs carry no status now | `docs/ops/rule-contradictions-decided-2026-11-17.md` row 1 | none |
| `Sprint:` history issue per milestone | Scrap | The milestone and its closed issues already show it | workflow doc, "History" | none |
| Game sprint checklist (20 items) | Rewrite | Good content in the wrong place. Identity, taps, voice and Plain view become fields in the spec template and lines in Done, checked per spec | `docs/game/game-sprint-checklist.md` | M |
| "After deploy (Faiz): walk to ..." on every PR | Rewrite | It made Faiz the tester (audit 2026-11-01 finding 2). Batch the human looks into one look-and-judge per sprint | PR template; audit | S |
| `needs-decision` label alone | Rewrite | 12 wait, the oldest 20 days. A Decision form carries a recommended default and a decide-by date | labels on the board | S |
| Status words ("written, not yet deployed") | Reuse with changes | They stopped false "built" claims. Add the last step, "verified live" | `CLAUDE.md` "Status honesty" | S |
| Dated filenames and an index line per doc | Scrap for specs | Numbered spec folders are their own index | `CLAUDE.md` "Docs layout" | none |
| `/ship-pr` | Reuse with changes | Keeps checks and reviewers in one command. Add: fill spec and task IDs and the AC table | `.claude/commands/ship-pr.md` | S |
| `board-steward` | Rewrite | Its checks split: the Tasks gate goes to `spec-checker`, the issue and PR hygiene to `truth-checker` (AI Enablement roster) | `.claude/agents/board-steward.md` | S |
| `/game-ideas` writing a dated doc | Rewrite | An idea becomes a Spec issue in Backlog: title plus one user story | `.claude/commands/game-ideas.md` | S |

### Agentic setup (AI Enablement Lead)

Source: `handbook/08-agentic/README.md` section 3.

| Item | Decision | Why | Source path(s) in Aladdin | Effort |
|---|---|---|---|---|
| The five architecture rules | Reuse with changes | They held in both audits. They become constitution rules 1 to 5: rule 3 scoped to listed files, rule 4 dormant until an LLM returns | `CLAUDE.md:15-38`, `.claude/standards/aladdin-rules.md` | S |
| Status honesty, plain words | Reuse with changes | Earned (2026-09-26, #541). Now rules 10 and 13, with a session-start hook | `CLAUDE.md:54-73`, `CLAUDE.md:153-168` | S |
| `CLAUDE.md` as rulebook | Rewrite | Why have 219 lines every session reads? Rules move to the constitution; `CLAUDE.md` keeps routine, commands, guardrails | `CLAUDE.md` | S |
| Dated "decided" notes | Scrap | Why keep history in the instructions? It belongs in the PR and the constitution's change log | `CLAUDE.md` lines 30 to 218 | S |
| Rule 3 for words (`*V<n>.ts`) | Scrap | Why version words? Nothing stored depends on them; reading current words meant walking up to 8 files. Git is their history | `frontend/src/game3d/*V*.ts` | S |
| `block_used_prompt_edit.py` | Rewrite as `guard_frozen.py` | It froze every tracked prompt file and had no CI twin. Now a hash list decides, CI re-checks, and new `*WordsV2` files are refused | `.claude/hooks/block_used_prompt_edit.py` | S |
| PR hook and checker | Rewrite as `check_pr.py` | Keep the hook-plus-CI idea; read sections from the template; add the spec link; demand only required rows. 345 lines become 275 | `.claude/hooks/require_pr_template.py`, `.github/scripts/check_pr_template.py` | M |
| `settings.json` deny list | Reuse with changes | Keep force-push and `.env` denies; add `gh pr merge` deny and "ask" before edits to guardrail files | `.claude/settings.json` | S |
| 13 agents | Rewrite as 9 | Merge by lane; see `agent-roster.md` | `.claude/agents/` | M |
| 12-row reviewer table | Scrap | Why write 7 "skipped" rows per PR? List only the checkers the paths require | `.github/pull_request_template.md` | S |
| `game-feel-engineer` as an agent | Scrap | It built the kit and reviewed in `/game-review`: a builder checking itself. Feel becomes a skill; cost is measured by `player-checker` | `.claude/agents/game-feel-engineer.md`, `.claude/commands/game-review.md` | S |
| `llm-quality-guard`, `compliance-officer` | Scrap (dormant, folded) | 2 and 6 runs in 74 PRs. No LLM in v1; compliance becomes a checker lane plus a skill | `.claude/agents/` | S |
| `expert-developer` skill | Scrap | 1,160 words that claim to "lead" every task, named once in 120 PRs; the builder prompts say what matters here | `.claude/skills/expert-developer/SKILL.md` | S |
| `qa-testlead` skill | Rewrite as `test-from-spec` | 0 runs; its Aladdin section is good and survives | `.claude/skills/qa-testlead/SKILL.md:160-191` | S |
| `code-auditor`, `compliant-chuck` | Rewrite as `security-and-compliance` | 1,570 emoji-heavy words become one short checklist | `.claude/skills/code-auditor/`, `compliant-chuck/` | S |
| `warren-munger` | Reuse with changes | Fits the name. With no Brain, it tests mechanics for an owner's mind, never holdings | `.claude/skills/warren-munger/SKILL.md` | S |
| Game method skills (4) | Rewrite | 3D only; three UX skills become `player-experience` | `.claude/skills/game-*/SKILL.md` | S |
| `/game-review`, `/game-ideas` | Scrap | Named in 0 of 120 PRs; `/review` and `/specify` cover them | `.claude/commands/` | S |
| `/ship-pr` | Reuse with changes | Same job, plus the spec link and the frozen check | `.claude/commands/ship-pr.md` | S |

### Compliance and security (Compliance and Security Officer)

Source: `handbook/09-compliance/README.md` section 3.

| Item | Decision | Why | Source path(s) in Aladdin | Effort |
|---|---|---|---|---|
| Gemini, Mistral, Tavily clients and the AI analysis pipeline | **Scrap** | Why do we have it? It serves the Buffett analysis app. The game never calls it. Dropping it removes the largest data flow, two processors and the AI Act question | `backend/app/providers/google_ai_studio_provider.py`, `mistral_provider.py`, `tavily_research_provider.py`, `backend/app/services/analysis/` | S |
| LLM prompt log and usage ledger | **Scrap** | The log stores whole evidence packets (a copy of private data). With no LLM there is nothing to log | `backend/app/services/llm_prompt_log.py`, `llm_ledger.py`, `backend/app/models/llm_prompt_log.py` | S |
| Document upload, extraction, object storage | **Scrap** | Real financial documents are the most sensitive thing the app holds. Mr Market has no use for them | `backend/app/models/document.py`, `backend/app/providers/object_storage*.py`, `backend/app/services/documents/` | S |
| Account number column | **Scrap** | Direct identifier of a brokerage account; no game use | `backend/app/models/account.py` | S |
| Shared API key in the frontend bundle | **Rewrite** | The file itself says it is not access control. Needs real single-owner login | `backend/app/security.py`, `frontend/src/lib/api.ts:121` | M |
| Demo-mode write guard | **Reuse with changes** | Good idea; the demo stack lets anyone try the game with made-up data and no real data | `backend/app/services/settings/demo_guard.py`, `backend/app/services/game/demo.py` | S |
| Log redaction of `api_key=` | **Reuse as-is** | Cheap, proven, protects keys in URLs | `backend/app/config/log_hygiene.py` | S |
| gitleaks config, pre-commit hook blocking `.env` and uploads | **Reuse with changes** | Remove the Aladdin-only allowlist entries (thesis test string, macro series name) | `.gitleaks.toml`, `.pre-commit-config.yaml` | S |
| CI: gitleaks, pip-audit, npm audit | **Reuse with changes** | Keep. Make audits fail on high findings, and add a licence check | `.github/workflows/ci.yml:196-263` | S |
| Per-vendor RateLimiter pacer | **Scrap** | It paces LLM vendors only. Mr Market has no LLM. The new limiter is per-caller (section 4.6) | `backend/app/providers/rate_limit.py` | S |
| CORS allow-list | **Rewrite** | Keep the allow-list idea; set methods and headers to what is used; never fall back to `*` | `backend/app/main.py:92-101` | S |
| Google Fonts link | **Rewrite** | Sends visitor IPs to Google. Self-host the font files (they are open-licence fonts; confirm each) | `frontend/index.html:9-13` | S |
| Macro providers (FRED, Norges Bank, SSB), Newsweb, SEC, ESEF, fund holdings, gold | **Scrap** for v1 | Why do we have them? They feed analysis pages. The game reads stored snapshots. Every one removed is one fewer vendor. Add back one at a time with a spec | `backend/app/providers/` | S |
| yfinance price source | **Rewrite** | Keep one price source. Check Yahoo terms or pick a licensed source (open decision) | `backend/app/providers/yfinance_provider.py` | M |
| Kenney and KayKit CREDITS plus licence text files | **Reuse as-is** | This is the model of a good asset record: source, author, licence, date, modifications | `frontend/public/models/CREDITS.md`, `frontend/public/audio/CREDITS.md`, `frontend/public/fx/CREDITS.md`, `LICENSE-*.txt` | S |
| `scripts/import-pack.mjs` (stops if a pack has no CC0 text) | **Reuse as-is** | A guardrail that runs before a bad licence gets in. Named in CREDITS.md; I did not open the script ("not checked") | `scripts/import-pack.mjs` | S |
| Destructive-op rule (`confirm=true`) | **Reuse as-is** | Keeps accidental wipes out; also gives the owner a real "delete my data" | `backend/app/services/deletion.py`, `CLAUDE.md` | S |
| Rule 5 (document text is untrusted) | **Keep the idea, Scrap the rule** | Without documents and LLM the rule has nothing to guard. Keep one sentence in the constitution: if any LLM returns later, it gets Rule 5 back | `CLAUDE.md` rule 5 | S |
| `COMPLIANCE-CONCERNS.md` (enterprise) | **Scrap for this kit** | Written for Sopra Steria. Different controller, different vendors. Read for shape only | `COMPLIANCE-CONCERNS.md` | none |
