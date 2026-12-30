# Aladdin docs index

Start here. Each doc keeps its original dated filename; only the folder changed (2026-10-12).
Find a doc by topic folder below, or `grep -ril <term> docs/`. Folder = topic, not date.

## Always-current (docs root)

- [PROGRESS.md](PROGRESS.md) — Pointer to the sprint board (GitHub Project **Aladdin**), where backlog and history now live.
- [architecture.md](architecture.md) — System diagram, analysis paths, deployment, background jobs, data model (ER diagram), game mode, frontend map, known gaps. Rewritten 2026-10-19.
- [buffett-munger-rebuild-sprint-plan-2026-09-21.md](buffett-munger-rebuild-sprint-plan-2026-09-21.md) — The active rebuild sprint plan and the analyst prompt ("the Brain").

## Topic folders

- **[reference/](reference/)** — Stable background: what is AI vs deterministic, tech overview, graphics rules, Ollama setup, data-source research.
- **[game/](game/)** — Game mode (Fortress): concept, sprint plans and reviews, visual identity, art passes, checklist.
- **[ingestion/](ingestion/)** — Getting data in: Newsweb/ESEF/XHTML filings, uploads, tag gaps, ETF holdings capture.
- **[valuation/](valuation/)** — Valuation and analysis numbers: DCF, ROIC/ROE, margin of safety, data gaps, fund look-through.
- **[llm-local/](llm-local/)** — Local LLM (Ollama), the worker and queue, evidence packets, LLM usage ledger.
- **[ops/](ops/)** — Running the app: hosting, auth gate, page-load, background jobs, audits, live checks.
- **[features/](features/)** — Feature and UI notes: dashboard, watchlist, thesis tracking, performance, reader, polish and noise audits.
- **[sprints/](sprints/)** — The open-work list (remaining-work).
- **[archive/](archive/)** — Finished progress history. Move completed milestones here from PROGRESS.md.

Outside `docs/`: **[starter-kits/mr-market/](../starter-kits/mr-market/README.md)** — Mr Market starter kit (#578): restart the 3D game as a new app. Review of Aladdin, decisions for Faiz, a handbook per role, and a ready-made repo with spec-driven workflow, agents and CI.

### reference/

Stable background: what is AI vs deterministic, tech overview, graphics rules, Ollama setup, data-source research.

- [AI-VS-DETERMINISTIC.md](reference/AI-VS-DETERMINISTIC.md) — What is AI-generated and what is not
- [GRAPHICS_GUIDELINES.md](reference/GRAPHICS_GUIDELINES.md) — Graphics guidelines (written in the hardening sprint, 2026-10-12)
- [free-market-data-research-providers-2026-09-21.md](reference/free-market-data-research-providers-2026-09-21.md) — Free market-data & research provider sources (2026-09-21)
- [llm-and-technology-overview.md](reference/llm-and-technology-overview.md) — Aladdin: what we process, and with which technology
- [local-llm-ollama-setup.md](reference/local-llm-ollama-setup.md) — Local LLM setup — Ollama on the RTX 3060 12GB
- [primary-sources-sec-edgar-newsweb-2026-09-22.md](reference/primary-sources-sec-edgar-newsweb-2026-09-22.md) — Primary sources: SEC EDGAR + Oslo Børs Newsweb (2026-09-22)

### game/

Game mode (Fortress): concept, sprint plans and reviews, visual identity, art passes, checklist.

- [game3d-prototype-2026-10-30.md](game/game3d-prototype-2026-10-30.md) — 3D courtyard prototype (week 1): walkable walled courtyard at /game3d, WoW-style third-person controls, desktop only
- [game3d-towers-2026-10-30.md](game/game3d-towers-2026-10-30.md) — 3D courtyard (week 2): holdings stand as towers via stateToWorld(); weak looks weak, unknown stays fog; facts in a side panel
- [game3d-npcs-2026-10-30.md](game/game3d-npcs-2026-10-30.md) — 3D courtyard (week 3): the Oracle and the Partner to talk to (press E) and quest 1 "Unwritten Thesis", worked out from the journal
- [game3d-reckoning-2026-10-30.md](game/game3d-reckoning-2026-10-30.md) — 3D courtyard (week 4): quest 2 "Six-Month Reckoning", worked out from the journal's review-due flags; Oracle and Partner speak of it once every reason is written
- [game3d-billboards-2026-10-30.md](game/game3d-billboards-2026-10-30.md) — 3D courtyard (week 5 start): solid code-built models for hero, Oracle, Partner, fountain, lamps, board and perch (ink outline, Stitch palette) and a mountain backdrop
- [game3d-scenery-2026-10-31.md](game/game3d-scenery-2026-10-31.md) — 3D courtyard S6: KayKit torches, banners and camp clutter in one 187 KB GLB (written, not yet looked at in a browser)
- [game3d-horizon-2026-10-31.md](game/game3d-horizon-2026-10-31.md) — 3D courtyard S7: KayKit grove, boulders, foothills and mountains round the meadow in one 347 KB GLB, instanced; invisible edge at radius 74; deeper ground collider (written, not yet seen on a real GPU)
- [game3d-townsfolk-2026-10-31.md](game/game3d-townsfolk-2026-10-31.md) — 3D courtyard S8: guard and scout (KayKit Barbarian and Rogue, 0.5 MB each), the Oracle casts while talking, quest-1 cheer and confetti (real journal only; #546, PR open, makes it once ever per browser)
- [game3d-kaykit-sprint-plan-2026-10-31.md](game/game3d-kaykit-sprint-plan-2026-10-31.md) — 3D courtyard (week 5 plan): free CC0 KayKit characters (rigged, animated) for hero, Oracle and Partner, sprints S0 to S5; plus S6 to S9 for scenery, horizon, townsfolk and bring-your-own packs (S6 to S9 plan only)
- [game3d-kaykit-models-2026-10-31.md](game/game3d-kaykit-models-2026-10-31.md) — 3D courtyard: free CC0 KayKit character models; S0 to S3 merged, S4 compression (fixed after it broke the scene) and S5 verify in PR
- [game3d-free-3d-packs-assessment-2026-10-31.md](game/game3d-free-3d-packs-assessment-2026-10-31.md) — which other free 3D packs fit Game mode (KayKit Hexagon/Dungeon verified on GitHub, Quaternius/Kenney/itch not reachable, Synty/Mixamo rejected)
- [game3d-progression-brainstorm-2026-10-31.md](game/game3d-progression-brainstorm-2026-10-31.md) — 3D courtyard: review against the app and a level 1 to 5 brainstorm; Faiz's decisions in section 9 (derived Standing, backend rules, no pennants)
- [game3d-standing-sprint-plan-2026-10-31.md](game/game3d-standing-sprint-plan-2026-10-31.md) — 3D courtyard next sprint "Standing 1": levels 1 to 3 as torches at the gate, `GET /game/standing`, empty-fortress first step (plan only)
- [game3d-standing-2026-10-31.md](game/game3d-standing-2026-10-31.md) — 3D courtyard Standing 1: levels 1 to 3 as torches on the road ahead and a Quest log card, `GET /game/standing`, Jæren as first named gap, Oracle's first step (written, tested, not merged)
- [game3d-standing-2-sprint-plan-2026-10-31.md](game/game3d-standing-2-sprint-plan-2026-10-31.md) — 3D courtyard next sprint "Standing 2": a writing desk by the keep door (write reason and wrong-if in the world), a shelf of books for written holdings, quest 1 v2; plan only
- [game3d-standing-2-2026-10-31.md](game/game3d-standing-2-2026-10-31.md) — 3D courtyard Standing 2 write-up: the writing desk and shelf, quest 1 v2, dialogue v3; written and tested, not merged
- [game3d-standing-3-sprint-plan-2026-10-31.md](game/game3d-standing-3-sprint-plan-2026-10-31.md) — 3D courtyard next sprint plan, Standing 3: Level 4 The Watch (watch reported in, no fired wire unseen; a fourth torch); plan only
- [game3d-standing-3-2026-10-31.md](game/game3d-standing-3-2026-10-31.md) — 3D courtyard Standing 3, T1: the Level 4 rule (standing_v2) in the backend; nothing visible yet
- [game3d-standing-3-wires-2026-10-31.md](game/game3d-standing-3-wires-2026-10-31.md) — 3D courtyard Standing 3, T2: fired, unseen wires in the Quest log with "I have looked"
- [game3d-standing-3-torch-2026-10-31.md](game/game3d-standing-3-torch-2026-10-31.md) — 3D courtyard Standing 3, T3: the fourth torch, v2 words, live Standing flipped to standing_v2
- [game3d-standing-3-look-2026-10-31.md](game/game3d-standing-3-look-2026-10-31.md) — 3D courtyard Standing 3, T4: look and judge in a real browser (empty, sample, fired wire acknowledged, quiet watch), tap counts, checklist section B
- [game/game3d-keep-and-towers-2026-11-01.md](game/game3d-keep-and-towers-2026-11-01.md): 3D courtyard keep and corner towers as KayKit models, with plain-shape fallback (merged #234, deploy not checked)
- [game/game3d-tower-library-2026-11-01.md](game/game3d-tower-library-2026-11-01.md): 3D courtyard: walk into a tower and read its library, six shelves from the stored facts (not merged, not deployed)
- [game/game3d-tower-nameplates-2026-11-01.md](game/game3d-tower-nameplates-2026-11-01.md): 3D courtyard tower names on timber signboards above the doors, readable from the spawn (not merged, not deployed)
- [game/game3d-library-polish-2026-11-01.md](game/game3d-library-polish-2026-11-01.md): 3D library polish: no stuck sideways walk, real-looking books, one shelf per page, the table opens the latest report (not merged, not deployed)
- [game/game3d-marketplace-corner-2026-11-01.md](game/game3d-marketplace-corner-2026-11-01.md): 3D courtyard marketplace corner (KayKit stall, well, tables, crates, flags), decoration only, plain fallback (not merged, not deployed)
- [game/game3d-storm-drill-2026-11-01.md](game/game3d-storm-drill-2026-11-01.md): 3D courtyard Storm Drill quest (own `storm_drills` table) and drill camp at the south-west post (not merged, not deployed)
- [game/game3d-standing-4-ledger-2026-11-01.md](game/game3d-standing-4-ledger-2026-11-01.md): 3D courtyard Standing 4, "The Ledger": fifth torch for look-backs written on time (not merged, not deployed)
- [game/game3d-spread-layout-2026-11-01.md](game/game3d-spread-layout-2026-11-01.md): 3D courtyard tower pads spread out, ground reserved for marketplace and siege simulator (not merged, not deployed)
- [game/game3d-bigger-map-2026-11-01.md](game/game3d-bigger-map-2026-11-01.md): 3D courtyard spread 1.5x (walls, towers, market, horizon) and hotkeys no longer fire while typing (not merged, not deployed)
- [game3d-town-kit-import-2026-11-01.md](game/game3d-town-kit-import-2026-11-01.md) — 3D courtyard S9: Kenney town kit and KayKit Builder buildings packed in our colours (four files, 1.4 MB, one retinted palette, licence importer that refuses non-CC0), sizes measured, lineup pictures; nothing placed yet (written, not merged)
- [game3d-parity-layer-2026-11-01.md](game/game3d-parity-layer-2026-11-01.md) — 3D courtyard S13: every flat page reachable from the world (signpost, "Where to?" menu, world panel, Plain view) and a register test that fails when a route has no row (written, not merged)
- [game3d-market-street-2026-11-01.md](game/game3d-market-street-2026-11-01.md) — 3D courtyard S14 (M1, M2): one stall per watchlist company in the flat Marketplace's order, flag shape and plate from the flat page's own words (written, not merged)
- [game3d-town-2026-11-01.md](game/game3d-town-2026-11-01.md) — 3D courtyard S15 (first slice): the Town beyond the gate with four buildings, one door each to Records, Map, Glossary and the Workshop pages (merged #246)
- [game3d-vault-2026-11-01.md](game/game3d-vault-2026-11-01.md) — 3D courtyard S16 (PR 1): the Vault chest in front of the keep, coin stacks from the backend's level, E opens the flat Vault card and Temperament meter in the world (written, not merged)
- [game3d-s16-panels-2-2026-11-01.md](game/game3d-s16-panels-2-2026-11-01.md) — 3D courtyard S16 (PR 2): the Night Watch post, ravens on the perch, the Council's shelf in every tower library and the old journal books at the desk; the writing desk moved clear of a tower door — 2026-11-01
- [game3d-s16-weather-lamp-2026-11-02.md](game/game3d-s16-weather-lamp-2026-11-02.md) — 3D courtyard S16 (PR 3): the Realm post (verdict banner and weather plate), sky and clouds from the storm level, the Magic Lamp on the writing desk
- [game3d-siege-yard-2026-11-02.md](game/game3d-siege-yard-2026-11-02.md) — 3D courtyard S17: the Storm Drill panel shows what the chosen fall does to each tower (worst first, fog for towers with no usable beta), from the flat Siege Simulator's own numbers — 2026-11-02
- [game3d-records-hall-interior-2026-11-02.md](game/game3d-records-hall-interior-2026-11-02.md) — 3D courtyard S18 (PR 5): inside the Hall of Records, one same-size book per decision with seals and ribbons — 2026-11-02
- [game3d-town-hall-last-boards-2026-11-02.md](game/game3d-town-hall-last-boards-2026-11-02.md) — 3D courtyard S18 (PR 4): a headline number on the last two Town Hall boards (Macro, Thesis monitor and Precious metals) — 2026-11-02
- [game3d-people-research-2026-11-02.md](game/game3d-people-research-2026-11-02.md) — 3D courtyard S20: free CC0 character options for more people, and two extra clips in the five character files — 2026-11-02
- [game3d-workers-2026-11-02.md](game/game3d-workers-2026-11-02.md) — 3D courtyard S20: a seated scribe at the writing desk and a vault keeper at the chest, played from the new clips — 2026-11-02
- [game3d-discovery-sprint-plan-2026-11-02.md](game/game3d-discovery-sprint-plan-2026-11-02.md) — 3D discovery with the whole team: sprint plan proposal S21 to S31 (one map of places, lighter courtyard, a themed land behind every tower door, the Siege Field, the Market Quarter, free CC0 packs, decisions D1 to D16) — 2026-11-02
- [game3d-s24-sectors-2026-11-02.md](game/game3d-s24-sectors-2026-11-02.md) — 3D S24: one sector table for Map pictures, dive scenes and 3D themes; reading the report in 3D marks it opened — 2026-11-02
- [game3d-s22-s23-sprint-plan-2026-11-02.md](game/game3d-s22-s23-sprint-plan-2026-11-02.md) — 3D S22 and S23 sprint plan: a fade, name plate, Esc and B, `?at=` links and a first browser test; then a lighter courtyard (draw copies in one go, 528 → 300 calls) — 2026-11-02
- [game3d-s25-holding-land-sprint-plan-2026-11-03.md](game/game3d-s25-holding-land-sprint-plan-2026-11-03.md) — 3D S25 sprint plan: each tower door leads to its own land (gate stone, four survey lanterns = fog of war in 3D, the holding's own tower, records house, price post), in three PRs — 2026-11-03
- [game3d-s23-measure-2026-11-03.md](game/game3d-s23-measure-2026-11-03.md) — 3D S23 PR 1: the P overlay now shows memory and which part of the scene owns the draw calls (measuring only, nothing in the scene changes) — 2026-11-03
- [game3d-s23-instancing-2026-11-03.md](game/game3d-s23-instancing-2026-11-03.md) — 3D S23 PR 2: still pieces that look the same are drawn in one go (headless 505 → 298 draws with sample towers and stalls; `?nobatch` switch) — 2026-11-03
- [game3d-s22-doors-2026-11-03.md](game/game3d-s22-doors-2026-11-03.md) — 3D S22 PR 1: a short fade and a name plate on every door, hero held still mid-move, reduced motion = a cut — 2026-11-03
- [game3d-s22-links-and-keys-2026-11-03.md](game/game3d-s22-links-and-keys-2026-11-03.md) — 3D S22 PR 2: Esc closes the top panel, B walks back, `?at=` place links keep your place on reload, first `/game3d` browser test — 2026-11-03
- [game3d-s25-holding-land-2026-11-03.md](game/game3d-s25-holding-land-2026-11-03.md) — 3D S25 PR 1: a tower door leads to that holding's own land (gate stone with name, weight and value, the records house with the seven shelves and the table, hedge, gate); old `?at=library:<id>` links still work; 344 → 92 draws with batching — 2026-11-03
- [game3d-s25-centre-tower-2026-11-03.md](game/game3d-s25-centre-tower-2026-11-03.md) — 3D S25 PR 3: the holding's own tower in the middle of its land (fixed footprint, real wall and moat) and the price post (margin-of-safety gauge, thesis scroll, siege banner, mist when unknown) — 2026-11-03
- [game3d-s26-ladder-stream-2026-11-03.md](game/game3d-s26-ladder-stream-2026-11-03.md) — 3D S26 PR 1: the condition ladder (wall tier), the stream (moat tier), the land centre slot and a theme readout; ladder picture; no dressing yet — 2026-11-03
- [game3d-s26-fountain-2026-11-03.md](game/game3d-s26-fountain-2026-11-03.md) — 3D S26 PR 4: the fountain square (fountain, well, six columns) wearing the condition ladder; neutral drawn by the dressing — 2026-11-03
- [game3d-s26-mills-2026-11-03.md](game/game3d-s26-mills-2026-11-03.md) — 3D S26 PR 2: the windmill and watermill dressings wearing the condition ladder; picture; not looked at in the game — 2026-11-03
- [game3d-s25-lanterns-2026-11-03.md](game/game3d-s25-lanterns-2026-11-03.md) — 3D S25 PR 2: four survey lanterns in each holding's land (lit, hooded in mist, bare post; fog of war in 3D), E reads the check and its reason — 2026-11-03
- [game3d-s26-farm-2026-11-03.md](game/game3d-s26-farm-2026-11-03.md) — 3D S26 PR 3: the farmhouse in its yard wearing the wall-tier ladder, and salmon tanks for a fish farm (fixed counts, silver-blue) — 2026-11-03
- [game3d-s26-dressings-sprint-plan-2026-11-03.md](game/game3d-s26-dressings-sprint-plan-2026-11-03.md) — 3D S26 sprint plan: the first four dressings for the holding lands (mill, farm and fish farm, fountain square, mine and quarry); one condition ladder from the wall tier and one stream from the moat tier, in five small PRs — 2026-11-03
- [game3d-outdoor-holdings-sprint-plan-2026-11-04.md](game/game3d-outdoor-holdings-sprint-plan-2026-11-04.md) — 3D S31 sprint plan: the holdings step out of the fortress into the landscape (river, fields, hills), each as its dressed building with its door into the land; art options for defence, tech and health — 2026-11-04
- [game3d-s31-outdoor-plots-2026-11-04.md](game/game3d-s31-outdoor-plots-2026-11-04.md) — 3D courtyard S31 (PR 1): the fixed outdoor spots for the holdings, the placing rules, their tests, and the measured walk from the gate (hill foot 163 to 191)
- [game3d-s31-countryside-2026-11-04.md](game/game3d-s31-countryside-2026-11-04.md) — 3D courtyard S31 (PR 2): the river, the lanes to every spot and the fields, fixed scenery that carries no fact, and the grove thinned where they need room
- [game3d-s31-holdings-out-2026-11-04.md](game/game3d-s31-holdings-out-2026-11-04.md) — 3D courtyard S31 (PR 3): the holdings stand outside on their plots as their own buildings (plain tower where there is no art), with door posts; the yard is empty
- [game3d-holdings-inside-wall-2026-11-11.md](game/game3d-holdings-inside-wall-2026-11-11.md) — 3D: the holdings move back inside the wall, eight spots on one ring (four per side wall), evenly spaced, doors facing the yard; replaces the outdoor spots of S31
- [game3d-asset-sprint-plan-2026-11-04.md](game/game3d-asset-sprint-plan-2026-11-04.md) — 3D asset plan: the nine packs in `art/3D`, what is packed but not wired, the order A1 to A7 and the decisions made (wire first, then Forest Nature)
- [game3d-s27-ingots-2026-11-04.md](game/game3d-s27-ingots-2026-11-04.md) — 3D S27 (A1): the gold bullion vault dressing, fixed gold inside a ring of barriers that wear the wall ladder
- [game3d-a2-bank-2026-11-04.md](game/game3d-a2-bank-2026-11-04.md) — 3D asset plan A2: the bank vault dressing, a chest, coins and a writing desk inside six barred walls that wear the wall ladder
- [game3d-a3-factory-stall-2026-11-04.md](game/game3d-a3-factory-stall-2026-11-04.md) — 3D asset plan A3: the workshop (forge, anvil, cog) and the market stall (counter, awning, cloth), each inside a six-piece ring that wears the wall ladder
- [game3d-a4-meadow-plants-2026-11-04.md](game/game3d-a4-meadow-plants-2026-11-04.md) — 3D asset plan A4: 26 trees, 44 bushes, 80 grass tufts and 14 boulders from the Forest Nature pack on the open meadow, off every plot, lane, field and the river
- [game3d-a5-siege-field-2026-11-04.md](game/game3d-a5-siege-field-2026-11-04.md) — 3D asset plan A5: the Siege Field as its own place, a wall line with one section per tower (breach as shape), fog ghosts, five engines and eight skeletons, reached through a gate by the drill post
- [game3d-a6-market-quarter-2026-11-04.md](game/game3d-a6-market-quarter-2026-11-04.md) — 3D asset plan A6: the Market Quarter as its own place, one lane with a stall per watchlist company (up to twelve) in the flat street order, goods from market-quarter.glb, a quiet stretch for stalls with no price, reached through an arch east of the market corner
- [game3d-a7-armoury-apothecary-2026-11-05.md](game/game3d-a7-armoury-apothecary-2026-11-05.md) — 3D asset plan A7: defence as an armoury yard and health care as an apothecary, with the two new Map pictures
- [game3d-a8-siege-field-tools-2026-11-05.md](game/game3d-a8-siege-field-tools-2026-11-05.md) — 3D asset plan A8: the Siege Field winch, Storm-line and Siege-line stones and Oslo/World yardstick banners
- [game3d-s29-battlefield-2026-11-06.md](game/game3d-s29-battlefield-2026-11-06.md) — 3D S29: the old battlefield (scorch and chalk bars from the stored back-test) and the war table on the Siege Field; the river outside made bluer
- [game3d-siege-gate-outside-2026-11-19.md](game/game3d-siege-gate-outside-2026-11-19.md) — 3D: the Siege Field gate moves outside the fortress to the west lawn beside the Town; the old battlefield is removed from the field (issue #460). Gate superseded by #466
- [game3d-siege-gate-signpost-2026-11-19.md](game/game3d-siege-gate-signpost-2026-11-19.md) — 3D: a fingerpost on the gate road points to the Siege Field gate; the gate gets its own perf group (issue #462). Superseded by #466
- [game3d-siege-field-on-meadow-2026-11-20.md](game/game3d-siege-field-on-meadow-2026-11-20.md) — 3D: the whole (compacted) Siege Field stands on the south-west meadow as part of the main map; no gate, no separate place; wakes on approach (issue #466)
- [game3d-siege-assault-2026-12-28.md](game/game3d-siege-assault-2026-12-28.md): Siege Field towers for holdings, the skeleton charge at the largest fall, and why towers stand in fog (#581).
- [game3d-s26-mine-quarry-2026-11-03.md](game/game3d-s26-mine-quarry-2026-11-03.md) — 3D S26 PR 5: the gold mine and quarry dressings for the land centre, worn by the condition ladder; picture; no worker yet — 2026-11-03
- [game3d-new-packs-2026-11-02.md](game/game3d-new-packs-2026-11-02.md) — 3D art packs for the holding lands, Siege Field and Market Quarter (KayKit Resource/RPG Tools, Kenney Castle Kit, KayKit Skeletons, work clips, opt-in sounds, FX sprites); not wired yet — 2026-11-02
- [game3d-merchants-2026-11-02.md](game/game3d-merchants-2026-11-02.md) — 3D courtyard S14 M4 + S20: a merchant behind Sal's counter and the Hype Booth, from the two Rogue files — 2026-11-02
- [game3d-town-hall-council-chamber-2026-12-02.md](game/game3d-town-hall-council-chamber-2026-12-02.md) — 3D: the design team's Town Hall plan (each board becomes an object that shows your number from the door) and PR 1, parchment boards with the number painted on (issue #573) — 2026-12-02
- [game3d-town-hall-numbers-2026-11-02.md](game/game3d-town-hall-numbers-2026-11-02.md) — 3D courtyard S18 (PR 3): a headline number on four Town Hall boards, from functions the flat pages share — 2026-11-02
- [game3d-town-hall-interior-2026-11-02.md](game/game3d-town-hall-interior-2026-11-02.md) — 3D courtyard S18 (PR 2): inside the Town Hall, a hall with six notice boards that open the main-app pages — 2026-11-02
- [game3d-town-hall-2026-11-02.md](game/game3d-town-hall-2026-11-02.md) — 3D courtyard S18 (PR 1): a Town Hall building in the Town whose door opens the ten main-app pages — 2026-11-02
- [records-hall-polish-2026-10-17.md](game/records-hall-polish-2026-10-17.md) — Hall of Records: undistorted torches and arches, brass nameplates, tome cover that swings open into a book
- [siege-towers-backdrops-2026-10-17.md](game/siege-towers-backdrops-2026-10-17.md) — Siege Simulator: towers section moved to the top, backdrop that follows the "falls by" slider, four Stitch pictures
- [remove-circle-page-2026-10-19.md](game/remove-circle-page-2026-10-19.md) — Circle of Competence page removed from Game mode; survey drops to four facts (survey-v2)
- [game-art-dde-2026-10-16.md](game/game-art-dde-2026-10-16.md) — the 17 Stitch pictures from the design review: crests, sky badges, empty chest
- [design-master-sprint-plan-2026-10-11.md](game/design-master-sprint-plan-2026-10-11.md) — Design Master: review and sprint plan (2026-10-11)
- [fog-of-war-sprint28-2026-10-08.md](game/fog-of-war-sprint28-2026-10-08.md) — Game mode Sprint 28: fog of war (G34–G37) — 2026-10-08
- [fortress-art-pass-2026-10-09.md](game/fortress-art-pass-2026-10-09.md) — Fortress art pass — 2026-10-09
- [game-design-challenge-2026-10-09.md](game/game-design-challenge-2026-10-09.md) — Game design challenge: Records, Circle, Map, dispatch details (2026-10-09)
- [game-identity-kit-2026-10-09.md](game/game-identity-kit-2026-10-09.md) — Game identity: page-scene kit — 2026-10-09
- [game-identity-map-2026-10-09.md](game/game-identity-map-2026-10-09.md) — Game identity: Map fog patches, slate and commission seals — 2026-10-09
- [game-identity-process-changes-2026-10-09.md](game/game-identity-process-changes-2026-10-09.md) — Changes proposed (copy into the repo at these paths)
- [game-integrity-fixes-2026-10-09.md](game/game-integrity-fixes-2026-10-09.md) — Game mode integrity fixes (PR 1 of the team-review follow-ups) — 2026-10-09
- [game-mode-fortress-2026-10-01.md](game/game-mode-fortress-2026-10-01.md) — Game mode ("Fortress") — feasibility and plan — 2026-10-01
- [game-mode-next-ideas-2026-10-03.md](game/game-mode-next-ideas-2026-10-03.md) — Game mode: next ideas (proposed Sprints 23–26) — 2026-10-03
- [game-mode-noise-audit-2026-10-07.md](game/game-mode-noise-audit-2026-10-07.md) — Game-mode noise audit: end-user UX review (2026-10-07)
- [game-mode-sprint-plan-v2-2026-10-08.md](game/game-mode-sprint-plan-v2-2026-10-08.md) — Game mode: review and updated sprint plan (v2) — 2026-10-08
- [game-mode-team-review-2026-10-09.md](game/game-mode-team-review-2026-10-09.md) — Game mode: design-team review and new proposals — 2026-10-09
- [game-pages-identity-audit-2026-10-09.md](game/game-pages-identity-audit-2026-10-09.md) — Game-mode page identity audit (read-only, snapshot of origin/main)
- [game-sprint-checklist.md](game/game-sprint-checklist.md) — Game sprint checklist
- [game-visual-identity-2026-10-09.md](game/game-visual-identity-2026-10-09.md) — Game mode visual identity: why Circle and Council look plain, and the fix — 2026-10-09
- [knife-edge-a1-2026-10-09.md](game/knife-edge-a1-2026-10-09.md) — A1 Knife-edge — 2026-10-09
- [siege-backtest-c1-2026-10-13.md](game/siege-backtest-c1-2026-10-13.md) — C1 Siege back-test and the unmodelled share in the headline — 2026-10-13
- [plain-lens-d1-2026-10-13.md](game/plain-lens-d1-2026-10-13.md) — D1 Plain lens: the Fortress as labelled blocks, print form, light fallback — 2026-10-13
- [camera-d2-2026-10-14.md](game/camera-d2-2026-10-14.md) — D2 Camera: zoom, pan, fit and an 11 px label floor for the Fortress scene; survey docked beside it on wide screens — 2026-10-14
- [then-and-now-b2-2026-10-14.md](game/then-and-now-b2-2026-10-14.md) — B2 Then and Now: the analyst's blind view on the decision date beside today's, changed lines only, in the Hall of Records — 2026-10-14
- [c2-hit-rate-sprint-2026-10-14.md](game/c2-hit-rate-sprint-2026-10-14.md) — C2 hit rate: n-gated calibration ledger on the Hall of Records (your calls and the analyst's range), `forecasts` table, art slots for the four ledger pictures — 2026-10-14
- [long-memory-b1-2026-10-09.md](game/long-memory-b1-2026-10-09.md) — B1 Long Memory — 2026-10-09
- [map-design-2026-10-09.md](game/map-design-2026-10-09.md) — Map (Cartographer's table): making fog look like fog
- [map-image-prototype-2026-10-15.md](game/map-image-prototype-2026-10-15.md) — Map tab on the painted Stitch picture (default in Game mode, `?map=classic` for the old one): fixed sector regions, limits — 2026-10-15
- [map-scene-dive-2026-10-19.md](game/map-scene-dive-2026-10-19.md) — Map: press a settlement, fall into it, a round window opens on its scene (mines, forge, mill, farm, exchange) — 2026-10-19
- [map-sector-landmarks-2026-10-14.md](game/map-sector-landmarks-2026-10-14.md) — Map tab: the towers are Stitch pictures by sector (gold mine, farmhouse, vault...) — 2026-10-14
- [siege-global-benchmark-2026-10-14.md](game/siege-global-benchmark-2026-10-14.md) — Siege Simulator: a World yardstick (ACWI) next to Oslo — 2026-10-14
- [siege-instrument-sensitivity-2026-10-07.md](game/siege-instrument-sensitivity-2026-10-07.md) — Siege Simulator: a beta for every instrument (2026-10-07)
- [siege-simulator-art-2026-10-12.md](game/siege-simulator-art-2026-10-12.md) — Siege Simulator art (Design Master Sprint 14, 2026-10-12)
- [sprint23-hype-and-stress-2026-10-03.md](game/sprint23-hype-and-stress-2026-10-03.md) — Sprint 23: Hype and stress (game mode G12 + G13) — 2026-10-03
- [sprint24-time-and-filings-2026-10-04.md](game/sprint24-time-and-filings-2026-10-04.md) — Sprint 24: Time and filings (game mode G14a, G14, G15, G16)
- [sprint25-rituals-2026-10-04.md](game/sprint25-rituals-2026-10-04.md) — Sprint 25: game mode rituals (G17–G20) — 2026-10-04
- [sprint29-ravens-recent-and-feel-2026-10-08.md](game/sprint29-ravens-recent-and-feel-2026-10-08.md) — Ravens: newest first, and Sprint 29 first slice (feel) — 2026-10-08
- [stitch-design-pass-2026-10-10.md](game/stitch-design-pass-2026-10-10.md) — Stitch design pass (2026-10-10)
- [stitch-master-object-art-2026-10-11.md](game/stitch-master-object-art-2026-10-11.md) — Stitch Master object art: style, rules and prompts for what is missing
- [marketplace-landscape-2026-10-17.md](game/marketplace-landscape-2026-10-17.md) — Marketplace landscape: concept and Stitch object list (stalls placed on a street scene)
- [the-printer-sprint-plan-2026-10-20.md](game/the-printer-sprint-plan-2026-10-20.md) — The Printer (Royal Mint room, 13 central-bank levers): contest result, sprints P0 to P5, Stitch picture list, open questions
- [printer-p1-ledger-engine-2026-10-20.md](game/printer-p1-ledger-engine-2026-10-20.md) — The Printer Sprint P1: lever table with sources, deterministic engine, `/game/printer` endpoints, finding that amounts are direction-only until holding profiles are measured
- [printer-p15-measured-sensitivities-2026-11-15.md](game/printer-p15-measured-sensitivities-2026-11-15.md) — The Printer P1.5 (#426): each holding's long-rate and krone sensitivity measured from stored history, replacing the sector guess only where the fit is clear
- [market-street-redesign-2026-10-17.md](game/market-street-redesign-2026-10-17.md) — Market Street redesign: critique, lane layout spec, scale table, decisions (built on `feature/market-street`)
- [design-remaining-objects-2026-10-13.md](game/design-remaining-objects-2026-10-13.md) — Design: closing plan and last Stitch objects (closed 2026-10-13)
- [game-mode-design-review-2026-10-16.md](game/game-mode-design-review-2026-10-16.md) — Game mode: full design review and Stitch picture plan (review only, 2026-10-16)
- [market-street-strong-pick-2026-10-17.md](game/market-street-strong-pick-2026-10-17.md) — Market Street: the analyst's top mark (wax seal on the signboard), concepts and rules (built on `feature/market-street`)
- [market-street-strong-pick-motion-2026-10-17.md](game/market-street-strong-pick-motion-2026-10-17.md) — Market Street top mark: motion and performance spec from game-feel-engineer (the seal design won; its glow and loop were not used)
- [walls-on-the-rise-2026-10-18.md](game/walls-on-the-rise-2026-10-18.md) — Walls on the rise: how far each wall stands from the next rung, on the Fortress page; the Siege slider now starts at 5%
- [fortress-section-art-2026-10-29.md](game/fortress-section-art-2026-10-29.md) — More graphics for the Fortress sections (whole-fortress verdict, Walls on the rise, Night Watch, Vault, then Spread, Reports, legend): design-team brief, Stitch prompts, what shipped
- [remove-council-chronicle-2026-10-18.md](game/remove-council-chronicle-2026-10-18.md) — Council and Chronicle removed from Game mode: what went, what was kept (Stitch pictures, Night Watch, stored frames), how to restore
- [records-shelf-books-2026-10-18.md](game/records-shelf-books-2026-10-18.md) — Records: shelf books as wide as their nameplates
- [game3d-text-review-2026-11-03.md](game/game3d-text-review-2026-11-03.md) — every player-visible line in /game3d reviewed (design feel, engagement, plain words), the Sign/Line/Caption/Look-closer/Rules structure, house rules and what pass 1 changed; catalogue of all 1,341 lines: [xlsx](game/game3d-text-review-catalogue-2026-11-03.xlsx)
- [game3d-text-pass-3-2026-11-03.md](game/game3d-text-pass-3-2026-11-03.md) — text pass 3: Quest log, Siege Yard (Sway), advisor voices (dialogue v4), shelf signs, five verified bugs; what is left for pass 4
- [game3d-polish-audit-2026-11-06.md](game/game3d-polish-audit-2026-11-06.md) — 3D polish pass: what already exists (outlines, shadows, sky, doors, smoke, sound), PR 1 outlines on town buildings, next PRs
- [game3d-polish5-sound-text4e-2026-11-09.md](game/game3d-polish5-sound-text4e-2026-11-09.md) — opt-in sound in /game3d (Sound button, M, off by default, quiet indoors) and game-voice words on market stall plates
- [game3d-text-4f-and-t5-look-2026-11-09.md](game/game3d-text-4f-and-t5-look-2026-11-09.md) — Night Watch backend sentences in game voice (4f) and a first look at the live /game3d (Siege Field banners read; Weather Tower dials need a closer look)
- [game3d-t5-look-2026-11-17.md](game/game3d-t5-look-2026-11-17.md) — second half of the T5 look on the live site: Town, Town Hall, Weather Tower, Battlefield, holding land, desktop width and fps; three findings (#439 #440 #441)
- [game3d-dials-and-text-4g-2026-11-09.md](game/game3d-dials-and-text-4g-2026-11-09.md) — why the Weather Tower's spread dials had no needle (derived series had no history; fixed in the backend) and temperament sentences in game voice (4g)
- [game3d-text-4h-frame-changes-remodel-2026-11-09.md](game/game3d-text-4h-frame-changes-remodel-2026-11-09.md) — Night Watch frame-change sentences and the Temperament remodelling counts line in game voice (text pass 4h)
- [game3d-text-4i-council-standing-2026-11-09.md](game/game3d-text-4i-council-standing-2026-11-09.md) — the Library Council shelf (advisor lines, facts, footnote) and three leftover Standing labels in game voice (text pass 4i)
- [game3d-townhall-outside-2026-11-10.md](game/game3d-townhall-outside-2026-11-10.md) — the whole Town moves out onto the meadow beside the gate road (no teleport), and the holdings spread round the meadow instead of crowding the road
- [game3d-advisors-plain-words-2026-11-11.md](game/game3d-advisors-plain-words-2026-11-11.md) — Barren Wuffet and Marlie Chunger stand side by side at the gate, and their lines are rewritten in plain words (dialogue v6, share shown as "about 17%", desk directions)
- [game3d-guide-quests-2026-11-11.md](game/game3d-guide-quests-2026-11-11.md) — First Steps: a five-quest guide (meet the advisors, Sal, a stall, the sky at the pole by the keep as #478 changes it, written, not yet deployed, a first why) with quest marks, dialogue v7 and a Quest log card
- [sals-shop-oslo-shelves-2026-11-11.md](game/sals-shop-oslo-shelves-2026-11-11.md) — Sal's counter gets shelves: every Oslo company (stocked by a PC-worker job from Yahoo) sorted by sector and size, one tap to open a stall; flat Marketplace and /game3d share it
- [game3d-live-prices-courtyard-booths-2026-11-11.md](game/game3d-live-prices-courtyard-booths-2026-11-11.md) — a saved price now reaches the 3D stalls (the watchlist is re-read when a store page closes or you change place), and the courtyard no longer holds stock booths
- [game3d-text-legibility-sprint-plan-2026-11-08.md](game/game3d-text-legibility-sprint-plan-2026-11-08.md) — 3D text and labels: why labels vanish on the light sky, proposal (painted signs, parchment nameplates near you, HUD `[E]` prompt, sentences in panels), PRs T1 to T5 (plan only)
- [game3d-macro-room-design-note-2026-11-08.md](game/game3d-macro-room-design-note-2026-11-08.md) — the 3D macro room: why "Hall of Records" could not be its name, the name chosen (The Weather Tower), series it shows, relation to the Wide Weather board, visual verb, decisions
- [game3d-weather-tower-2026-11-08.md](game/game3d-weather-tower-2026-11-08.md) — The Weather Tower built: dial per macro series, curve rail, catalogue v3 (Norway curve 6M to 7Y), what changes in analysis input, what to do after deploy
- [game3d-royal-mint-room-2026-11-15.md](game/game3d-royal-mint-room-2026-11-15.md) — The Royal Mint room (issue #413): lever wall, STAMP, result plates; honest direction-only fallback where the backend gives no NOK amount
- [game3d-hourglass-2026-11-15.md](game/game3d-hourglass-2026-11-15.md) — The Hourglass (issue #414): replay the stored nights in the courtyard, gaps shown as gaps, everything that writes shut while you look back
- [game3d-weather-tower-plates-2026-11-12.md](game/game3d-weather-tower-plates-2026-11-12.md) — Weather Tower redo (issue #402): name-and-number plates with a 24-month line and low-to-high dot replace the clocks and the small tags
- [game3d-one-list-camera-walls-2026-11-14.md](game/game3d-one-list-camera-walls-2026-11-14.md) — 3D tidy-up (#411): one list of things you can walk up to (near, prompt, E), and a camera that stays inside the rooms. How to add a new object.
- [game3d-morning-round-plan-2026-11-15.md](game/game3d-morning-round-plan-2026-11-15.md) — The Morning Round (#412): the four-step plan, and step 1 as built (every holding has a place: the yard holds 18, not 8).
- [game3d-morning-round-marks-spec-2026-11-15.md](game/game3d-morning-round-marks-spec-2026-11-15.md) — The Morning Round step 2 (#412): the five marks (raven, smoke, bell, lit stall, notice), the one new backend field (`holding_id` on standing wires), unknown-stays-fog rule, tests, cut line. Spec only, not built.
- [game3d-review-starter-level-2026-11-22.md](game/game3d-review-starter-level-2026-11-22.md) — Honest review of the 3D game (#475): fun 3/10 and clarity 2/10 for a young newcomer, decisions challenged, keep/improve/freeze, and an eight-beat starter level in a practice fortress. Follow-ups #476 to #480; #476 answered 2026-11-22 (reward knowing yes, practice fortress yes, keep Barren and Marlie, freeze new places yes).
- [game3d-town-review-2026-11-24.md](game/game3d-town-review-2026-11-24.md) — Review of the 3D town outside the gate (#501): every building opened on the live site; Hall of Records books hidden inside the bookcases, Town Hall boards blank from the door, Workshop is admin in the game world; fun 2/10 inside, clarity 1/10. Follow-ups #502 (bug sweep) and #503 (one building, one idea, after the starter ships).
- [game3d-carry-the-why-2026-11-30.md](game/game3d-carry-the-why-2026-11-30.md) — "Close the loop" step 2 (#549): Play again keeps your why, three storms in a fixed order (price, fridge, rainy summer), the "Check your why" card and Book page, a bell that rings when your "wrong if" came true; written, not yet deployed
- [game3d-first-real-tower-2026-11-30.md](game/game3d-first-real-tower-2026-11-30.md) — "Close the loop" step 3 (#550): "Bring your real fortress" opens your largest tower's land, a wall stone with moss and mist, the once-ever "Which walls?" card, "Show me" in the Book, the land's own Plain view; written, in a PR, not deployed
- [game3d-trial-by-combat-2026-12-01.md](game/game3d-trial-by-combat-2026-12-01.md) — Trial by combat (#566): call Marlie Chunger's rule wrong and fight him with swords in the courtyard (strike, block, parry); a side game with no holding data; written, PR open, not deployed
- [game3d-keys-from-the-book-2026-12-01.md](game/game3d-keys-from-the-book-2026-12-01.md) — "Close the loop" step 4 (#551): Book pages open places for a newcomer (Storms the drill post, Write it down the Hall of Records, Room to be wrong the Market Quarter), the drill post moves onto the Siege Field, and the Hall of Records lets you pull a book to see your old why beside today's flag; written, not yet deployed
- [game3d-windows-redesign-2026-12-29.md](game/game3d-windows-redesign-2026-12-29.md) — Every window that opens from the 3D game, scored, and the new stall look: Sal's counter and the Hype Booth (#588), then one frame for every window plus Roll Call, the holding page and the Big Board (#589). Both merged. So are ten smaller windows (#595, #601). The last nine town hall pages are #606 (PR open). Leftovers are #592.
- [game3d-next-phase-contest-2026-11-28.md](game/game3d-next-phase-contest-2026-11-28.md) — 3D contest round 3 (#543): four teams plan the next phase; Keystone wins with "Close the loop" (open the gate, replay that checks your why, first real tower, keys from the Book), plus a phone-performance track; decisions made 2026-11-29, steps on the board as #545 to #555
- [game3d-touch-controls-plan-2026-11-22.md](game/game3d-touch-controls-plan-2026-11-22.md) — Plan for touch controls in the 3D game (#480): a thumb stick and an action seal that drive the same keys and E table as the keyboard (recommended), against tap-to-walk. PR #537 added the touch controls (#485; merged); its Build section says what. PR #539 adds the phone Plain view and touch words (#536; written, PR open, not deployed).
- [game3d-starter-level-spec-2026-11-22.md](game/game3d-starter-level-spec-2026-11-22.md) — Spec for the 3D starter level (#477): eight beats in a practice yard with one made-up company (Pip's Lemonade), a Book of Wisdom for ideas understood, the newcomer gate, the invented names, and Faiz's answers to its 14 questions (#490, 2026-11-22; the playtest question still open). Build step 1 (#493, the practice yard) merged in PR #500 (07bfc86 on main), deployed not checked; step 2 (#494, beats 3 and 4 and the Book of Wisdom) merged in PR #507; step 3 (#495, the price scale and the storm) merged in PR #529; step 4 (#496, the ending and the second storm) merged in PR #540 (4538821 on main); step 5 (#497, the newcomer gate) written, PR open; step 6 not started.

### ingestion/

Getting data in: Newsweb/ESEF/XHTML filings, uploads, tag gaps, ETF holdings capture.

- [csv-import-ticker-sector-fixes-and-db-wipe-2026-09-21.md](ingestion/csv-import-ticker-sector-fixes-and-db-wipe-2026-09-21.md) — CSV-import ticker/sector fixes, manual-edit UI, and full data wipe — 2026-09-21
- [esef-history-import-large-uploads-sprint10-2026-09-25.md](ingestion/esef-history-import-large-uploads-sprint10-2026-09-25.md) — Sprint 10: ESEF history import + large .xhtml uploads (2026-09-25)
- [etf-etc-annual-report-sources-investigation-2026-09-27.md](ingestion/etf-etc-annual-report-sources-investigation-2026-09-27.md) — Can we fetch ESEF/XHTML annual reports for ETF/ETC holdings the way we do from Newsweb? (2026-09-27)
- [etf-etc-holdings-data-capture-followup-2026-09-27.md](ingestion/etf-etc-holdings-data-capture-followup-2026-09-27.md) — Follow-up: a free, structured way to capture ETF holdings data (2026-09-27)
- [financial-statement-uploads-xhtml-csv-2026-09-23.md](ingestion/financial-statement-uploads-xhtml-csv-2026-09-23.md) — Financial-statement uploads: ESEF .xhtml + CSV/Excel (2026-09-23)
- [fy2025-uploads-external-validation-2026-09-23.md](ingestion/fy2025-uploads-external-validation-2026-09-23.md) — FY2025 upload figures vs. published reports: Vår Energi + Salmon Evolution (2026-09-23)
- [ixbrl-debt-da-extraction-2026-10-05.md](ingestion/ixbrl-debt-da-extraction-2026-10-05.md) — Total debt and D&A from ESEF filings: audit of 11 real files and the robust extractor (2026-10-05)
- [lgim-holdings-capture-2026-09-29.md](ingestion/lgim-holdings-capture-2026-09-29.md) — L&G (LGIM) holdings capture for the L&G Gold Mining UCITS ETF (F31) — 2026-09-29
- [newsweb-annual-report-fetch-sprint15-2026-09-26.md](ingestion/newsweb-annual-report-fetch-sprint15-2026-09-26.md) — Sprint 15: fetch ESEF annual reports straight from Oslo Børs Newsweb
- [newsweb-document-types-investigation-2026-09-26.md](ingestion/newsweb-document-types-investigation-2026-09-26.md) — Newsweb document types & other capturable sources — investigation (2026-09-26)
- [newsweb-interim-report-fetch-2026-09-27.md](ingestion/newsweb-interim-report-fetch-2026-09-27.md) — Newsweb interim/half-year report fetch (2026-09-27)
- [newsweb-interim-report-kongsberg-bug-2026-09-27.md](ingestion/newsweb-interim-report-kongsberg-bug-2026-09-27.md) — Newsweb interim-report fetch — Kongsberg (KOG.OL) bug report, 2026-09-27
- [pareto-gigante-and-fund-constituents-2026-10-04.md](ingestion/pareto-gigante-and-fund-constituents-2026-10-04.md) — Pareto Bank's .xhtml, Gigante Salmon, and statements for fund constituents (2026-10-04)
- [tag-gaps-aker-orkla-subsea-2026-10-04.md](ingestion/tag-gaps-aker-orkla-subsea-2026-10-04.md) — Aker BP, Orkla, Subsea 7: the real tags behind the missing line items (2026-10-04)
- [tag-review-inbox-2026-10-07.md](ingestion/tag-review-inbox-2026-10-07.md) — Tag review inbox: see missing ESEF inputs and the closest tags after a Newsweb fetch (2026-10-07)
- [upload-validation-var-energi-and-deletes-2026-09-23.md](ingestion/upload-validation-var-energi-and-deletes-2026-09-23.md) — Upload validation (Vår Energi FY2025) + document/holding deletes (2026-09-23)
- [xhtml-ingestion-validation-2026-10-05.md](ingestion/xhtml-ingestion-validation-2026-10-05.md) — ESEF ingestion validated against the printed annual reports: Aker BP, Orkla, Salmon Evolution, Subsea 7 (2026-10-05)
- [newsweb-watch-2026-10-28.md](ingestion/newsweb-watch-2026-10-28.md) — Background hourly check of Newsweb for new announcements on owned + watchlist holdings (2026-10-28)
- [newsweb-auto-report-fetch-2026-11-11.md](ingestion/newsweb-auto-report-fetch-2026-11-11.md) — New annual and quarterly reports fetched automatically after the Newsweb watch, plus a Dashboard card for unread announcements (2026-11-11)
- [newsweb-fresh-database-window-2026-12-29.md](ingestion/newsweb-fresh-database-window-2026-12-29.md) — Why reports were missing after the fresh database, and the 400-day window (2026-12-29)

### valuation/

Valuation and analysis numbers: DCF, ROIC/ROE, margin of safety, data gaps, fund look-through.

- [all-instrument-analysis-2026-10-07.md](valuation/all-instrument-analysis-2026-10-07.md) — Analysis for every instrument type (2026-10-07)
- [data-gap-fixes-2026-10-04.md](valuation/data-gap-fixes-2026-10-04.md) — Data-gap fixes, one by one (2026-10-04)
- [data-gaps-overview-2026-10-03.md](valuation/data-gaps-overview-2026-10-03.md) — Data gaps: what Aladdin cannot calculate yet, and what it needs (2026-10-03)
- [db-contents-and-look-through-2026-10-03.md](valuation/db-contents-and-look-through-2026-10-03.md) — What is in the database today, and why "Refresh look-through" seemed to do nothing (2026-10-03, late; updated 2026-10-04)
- [fund-etf-analysis-sprint8-2026-09-24.md](valuation/fund-etf-analysis-sprint8-2026-09-24.md) — Sprint 8: Buffett/Munger analysis for funds and ETFs (F9)
- [fund-look-through-valuation-2026-09-29.md](valuation/fund-look-through-valuation-2026-09-29.md) — Fund look-through valuation via the Xtrackers feed (F30) — 2026-09-29
- [gap-closing-roic-roe-multiples-2026-09-25.md](valuation/gap-closing-roic-roe-multiples-2026-09-25.md) — Closing the "Not available" gaps: ROIC, ROE and market multiples (2026-09-25)
- [loss-making-price-assumes-2026-10-14.md](valuation/loss-making-price-assumes-2026-10-14.md) — Loss-making companies: "can't be ranked yet" plus what the price assumes (2026-10-14)
- [margin-board-sprint19-2026-10-03.md](valuation/margin-board-sprint19-2026-10-03.md) — Sprint 19: make the Margin-of-safety board rank more (2026-10-03)
- [margin-of-safety-data-gaps-2026-09-27.md](valuation/margin-of-safety-data-gaps-2026-09-27.md) — Margin-of-safety board: why all 5 holdings are unrankable (2026-09-27)
- [own-year-fact-ownership-2026-10-08.md](valuation/own-year-fact-ownership-2026-10-08.md) — Own-year fact ownership (2026-10-08)
- [owner-view-metrics-and-local-worker-plan-2026-09-23.md](valuation/owner-view-metrics-and-local-worker-plan-2026-09-23.md) — Owner's-view metric definitions + plan for local LLM from Railway (2026-09-23)
- [regime-dcf-wiring-sprint14-2026-09-26.md](valuation/regime-dcf-wiring-sprint14-2026-09-26.md) — Sprint 14: regime → DCF discount-rate wiring (2026-09-26)
- [regime-aware-risk-bands-2026-11-15.md](valuation/regime-aware-risk-bands-2026-11-15.md) — ECON-007: the volatility stress shock widens in stagflation and crisis; off by default (2026-11-15)
- [roic-roe-multiples-sprint9-2026-09-25.md](valuation/roic-roe-multiples-sprint9-2026-09-25.md) — Sprint 9: ROIC, ROE, ROCE and market multiples (2026-09-25)
- [sb1no-implausible-dcf-investigation-2026-09-29.md](valuation/sb1no-implausible-dcf-investigation-2026-09-29.md) — SB1NO.OL "incorrect data" investigation — 2026-09-29
- [valuation-data-diagnosis-2026-10-06.md](valuation/valuation-data-diagnosis-2026-10-06.md) — Why 15 holdings and watchlist names cannot be valued: diagnosis from Faiz's SQL results (2026-10-06)
- [price-split-data-fixes-2026-10-14.md](valuation/price-split-data-fixes-2026-10-14.md) — Equinor price checked (not a bug), Kongsberg 5-for-1 split restated, price-jump flag, holding-currency check (2026-10-14)
- [equinor-beta-fix-2026-10-14.md](valuation/equinor-beta-fix-2026-10-14.md) — Yahoo gave Equinor a beta of -0.66; assumptions v5 rejects betas outside 0 to 3 and says so (2026-10-14)
- [kongsberg-multiples-display-2026-10-14.md](valuation/kongsberg-multiples-display-2026-10-14.md) — Kongsberg EV/EBITDA card quoted FY2019's reason; now the newest period and the real cause (no EBITDA) (2026-10-14)
- [valuation-guardrails-build-2026-09-29.md](valuation/valuation-guardrails-build-2026-09-29.md) — Valuation guardrails — build (2026-09-29)
- [valuation-v4-normalised-base-certificates-2026-10-07.md](valuation/valuation-v4-normalised-base-certificates-2026-10-07.md) — Valuation v4: normalised DCF base, equity-certificate banks, insurer ROE (2026-10-07)

### llm-local/

Local LLM (Ollama), the worker and queue, evidence packets, LLM usage ledger.

- [evidence-packet-token-budget-2026-10-02.md](llm-local/evidence-packet-token-budget-2026-10-02.md) — Evidence packet token budget — big holdings can no longer outgrow the local model
- [gpu-fit-error-messages-2026-11-11.md](llm-local/gpu-fit-error-messages-2026-11-11.md) — The "evidence too large" message was hiding a GPU-fit failure (missing qwen3:8b fallback)
- [evidence-quality-sprint6-2026-09-24.md](llm-local/evidence-quality-sprint6-2026-09-24.md) — Sprint 6 — Evidence quality: uploaded document text in the analysis
- [llm-usage-ledger-sprint15-2026-09-28.md](llm-local/llm-usage-ledger-sprint15-2026-09-28.md) — LLM usage ledger — Sprint 15 #1 (F27), 2026-09-28
- [local-llm-data-scaling-analysis-2026-09-27.md](llm-local/local-llm-data-scaling-analysis-2026-09-27.md) — Local LLM data scaling — will more holdings/documents break Ollama? (2026-09-27)
- [local-llm-fund-output-limit-fix-2026-09-27.md](llm-local/local-llm-fund-output-limit-fix-2026-09-27.md) — Fix: fund/ETF blind pass truncated by the local LLM's output limit (2026-09-27)
- [local-llm-tickers-ui-2026-09-23.md](llm-local/local-llm-tickers-ui-2026-09-23.md) — Local LLM engine, ticker convention, UI tweaks — 2026-09-23
- [local-worker-queue-sprint5b-2026-09-23.md](llm-local/local-worker-queue-sprint5b-2026-09-23.md) — Sprint 5B — Local LLM from Railway + overnight queue (F8 + F5)
- [nightly-tripwire-check-sprint15-2026-09-29.md](llm-local/nightly-tripwire-check-sprint15-2026-09-29.md) — Nightly tripwire check (Sprint 15 #5, F29) — 2026-09-29
- [ollama-adaptive-fit-2026-09-30.md](llm-local/ollama-adaptive-fit-2026-09-30.md) — Local LLM: adaptive fit — no more "only 78% on the GPU" failures
- [ollama-streaming-dark-theme-2026-09-25.md](llm-local/ollama-streaming-dark-theme-2026-09-25.md) — Ollama timeouts, dark theme, readable analysis — 2026-09-25
- [ollama-what-it-reads-2026-10-09.md](llm-local/ollama-what-it-reads-2026-10-09.md) — What the local LLM (Ollama) reads and writes
- [worker-housekeeping-idle-only-2026-10-05.md](llm-local/worker-housekeeping-idle-only-2026-10-05.md) — Worker: daily jobs only when the queue is idle (2026-10-05)
- [worker-nonblocking-background-jobs-2026-10-07.md](llm-local/worker-nonblocking-background-jobs-2026-10-07.md) — Worker: background jobs on their own thread (2026-10-07)

### ops/

Running the app: hosting, auth gate, page-load, background jobs, audits, live checks.

- [github-projects-workflow-2026-11-12.md](ops/github-projects-workflow-2026-11-12.md) — How the sprint board, milestones, issues and labels work (replaces the rolling progress log)
- [pr-guardrails-2026-11-15.md](ops/pr-guardrails-2026-11-15.md) — The PR template and review agents are enforced by a Claude Code hook and a CI check, not just written; what the checker requires (#428)
- [pr-language-review-2026-11-27.md](ops/pr-language-review-2026-11-27.md) — Review of all 398 PRs and the plain words rule: short titles, a plain opening, 400 words, enforced by the PR checker (#541)
- [team-org-chart-2026-11-17.md](ops/team-org-chart-2026-11-17.md) — Who is on the Aladdin agent team (13 agents, 9 skills), how they fit together, and the five gap roles added in #444; mirrors the wiki page "Team Org Chart"
- [rule-contradictions-decided-2026-11-17.md](ops/rule-contradictions-decided-2026-11-17.md) — The nine rule contradictions from the 2026-11-01 audit, each decided and where it is written (#378)
- [agentic-coding-audit-2026-09-27.md](ops/agentic-coding-audit-2026-09-27.md) — Agentic-coding audit — 2026-09-27
- [agentic-coding-audit-2026-11-01.md](ops/agentic-coding-audit-2026-11-01.md) — Agentic-coding audit of PRs #147 to #246: rule breaks and rule contradictions (2026-11-01)
- [backend-auth-cors-gate-2026-09-27.md](ops/backend-auth-cors-gate-2026-09-27.md) — Backend auth gate + CORS lockdown — 2026-09-27
- [background-jobs-status-2026-10-07.md](ops/background-jobs-status-2026-10-07.md) — Background jobs on System status (2026-10-07)
- [claude-setup-assessment-2026-10-09.md](ops/claude-setup-assessment-2026-10-09.md) — Claude setup assessment and proposal — 2026-10-09
- [housekeeping-2026-10-19.md](ops/housekeeping-2026-10-19.md) — Housekeeping: code and feature audit, docs and diagrams refreshed, loose ends (2026-10-19)
- [live-verification-2026-09-27.md](ops/live-verification-2026-09-27.md) — Live verification — 2026-09-27 (post API-key-gate deploy)
- [macro-data-and-guardrails-sprint7-2026-09-24.md](ops/macro-data-and-guardrails-sprint7-2026-09-24.md) — Numeric macro data (Fed / Norges Bank) + Sprint 7 guardrail tooling
- [mypy-report-only-2026-10-14.md](ops/mypy-report-only-2026-10-14.md) — Backend type check in CI: mypy, report only (2026-10-14; superseded by the ratchet)
- [mypy-ratchet-2026-11-17.md](ops/mypy-ratchet-2026-11-17.md) — Backend type check in CI: blocking ratchet; baseline emptied by #455 (2026-11-17, #389)
- [object-storage-free-tier-alternatives-2026-09-27.md](ops/object-storage-free-tier-alternatives-2026-09-27.md) — Object storage: free-tier alternatives to Supabase Storage (2026-09-27)
- [railway-setup-runbook-2026-12-28.md](ops/railway-setup-runbook-2026-12-28.md) — How Aladdin is set up on Railway: boxes, variables, the PC worker on Linux, and what to do when it breaks (#580)
- [test-strategy-2026-11-12.md](ops/test-strategy-2026-11-12.md) — Test strategy and the Playwright framework: levels, demo-stack E2E in CI, rule-to-test map, findings F-0 to F-3 (2026-11-12)
- [game3d-postcards-2026-11-12.md](game/game3d-postcards-2026-11-12.md) — Postcards: seven pictures of the 3D world attached to every PR from the demo stack (D1 of the roadmap, 2026-11-12)
- [game3d-tidy-square-2026-12-29.md](game/game3d-tidy-square-2026-12-29.md) — The tidy square (#597): a paved road from the gate to the keep, side paths to the market and the Hourglass, loose props taken out, stands and flags lined up (written, PR open, not deployed)
- [game3d-signs-blend-in-2026-12-30.md](game/game3d-signs-blend-in-2026-12-30.md) — Every sign in the 3D world is dark painted timber lit by the room instead of a white board (#612): themes weighed, colours, light limits (written, not deployed)
- [game3d-windows-dark-wood-2026-12-30.md](game/game3d-windows-dark-wood-2026-12-30.md) — Every window opened from the 3D game wears the signs' dark wood instead of a white background (#615): colours, rules (written, not deployed)
- [game3d-holding-library-2026-12-30.md](game/game3d-holding-library-2026-12-30.md) — Every holding opens into one library room instead of an outdoor land (#610): where each stone, lamp and post went (written, PR open, not deployed)
- [page-load-root-cause-2026-10-03.md](ops/page-load-root-cause-2026-10-03.md) — Page load: root cause found and options (2026-10-03)
- [page-load-snapshots-2026-09-30.md](ops/page-load-snapshots-2026-09-30.md) — Page-load fix: timing header, stored snapshots, no live price fetch in GET (2026-09-30)
- [demo-mode-watchlist-picks-2026-11-12.md](ops/demo-mode-watchlist-picks-2026-11-12.md) — Demo mode shows seven random watchlist stocks with invented numbers (#404, 2026-11-12)
- [remove-unused-manual-portfolio-endpoints-2026-10-14.md](ops/remove-unused-manual-portfolio-endpoints-2026-10-14.md) — Removed: four unused manual portfolio endpoints (2026-10-14)
- [sprint20-speed-2026-10-03.md](ops/sprint20-speed-2026-10-03.md) — Sprint 20: speed (2026-10-03)

### features/

Feature and UI notes: dashboard, watchlist, thesis tracking, performance, reader, polish and noise audits.

- [account-name-position-data-macro-speed-2026-09-22.md](features/account-name-position-data-macro-speed-2026-09-22.md) — Account name, lost position data, and Macro page slowness — 2026-09-22
- [currency-edit-and-nok-equivalent-2026-10-07.md](features/currency-edit-and-nok-equivalent-2026-10-07.md) — Holding currency: why USD shows for a NOK holding, edit after the fact, NOK equivalent
- [dashboard-status-watchlist-journal-2026-09-23.md](features/dashboard-status-watchlist-journal-2026-09-23.md) — Dashboard, System status, Watchlist, Decision journal — 2026-09-23
- [demo-mode-toggle-2026-09-26.md](features/demo-mode-toggle-2026-09-26.md) — Demo mode toggle — 2026-09-26
- [document-read-button-2026-09-30.md](features/document-read-button-2026-09-30.md) — "Read" button for stored documents — 2026-09-30
- [norway-curve-credit-and-ux-pass-sprint15-2026-09-28.md](features/norway-curve-credit-and-ux-pass-sprint15-2026-09-28.md) — Sprint 15 #4 — Norway yield curve / credit spread, plus a UX pass (2026-09-28)
- [portfolio-performance-sprint13-2026-09-27.md](features/portfolio-performance-sprint13-2026-09-27.md) — Sprint 13 — Portfolio performance over time (F13)
- [portfolio-risk-regime-sprint12-2026-09-26.md](features/portfolio-risk-regime-sprint12-2026-09-26.md) — Sprint 12: portfolio risk & regime intelligence (2026-09-26)
- [precious-metals-tracking-2026-09-26.md](features/precious-metals-tracking-2026-09-26.md) — Precious metals tracking — 2026-09-26
- [real-return-reporting-sprint15-2026-09-27.md](features/real-return-reporting-sprint15-2026-09-27.md) — Real (CPI-deflated) return reporting on Performance (Sprint 15 quarterly-review plan, item #2)
- [split-view-reader-2026-09-30.md](features/split-view-reader-2026-09-30.md) — Split-view document reader — 2026-09-30
- [llm-prompt-log-2026-10-13.md](features/llm-prompt-log-2026-10-13.md) — System status Prompt log: the exact prompts sent to Gemini and the local model (2026-10-13)
- [thesis-tracking-sprint11-2026-09-26.md](features/thesis-tracking-sprint11-2026-09-26.md) — Sprint 11: thesis tracking over time (2026-09-26)
- [ui-polish-sidebar-queue-progress-2026-09-27.md](features/ui-polish-sidebar-queue-progress-2026-09-27.md) — UI polish: sidebar, queue progress, correlation names, logo, collapsible holdings — 2026-09-27
- [ux-noise-audit-2026-10-06.md](features/ux-noise-audit-2026-10-06.md) — Frontend noise audit: end-user UX review (2026-10-06)

### sprints/

The open-work list.

- [remaining-work-2026-11-06.md](sprints/remaining-work-2026-11-06.md) — Everything still open: 3D (incl. Hall of Records idea), analysis depth, parked flat game, hardening leftovers

### archive/

Finished progress history and closed or parked plans. Move completed milestones here from PROGRESS.md.

- [PROGRESS-full-2026-09-30.md](archive/PROGRESS-full-2026-09-30.md) — Aladdin — Progress
- [progress-archive.md](archive/progress-archive.md) — Aladdin — Progress archive
- [game-design-sprint-plan-2026-10-15.md](archive/game-design-sprint-plan-2026-10-15.md) — Flat Game mode contest plan E1-E5 and bucket B1-B13. PARKED 2026-11-06
- [hardening-sprint-2026-10-12.md](archive/hardening-sprint-2026-10-12.md) — Hardening sprint. Closed (#121, #125)
- [sprint15-plan-and-quarterly-review-2026-09-26.md](archive/sprint15-plan-and-quarterly-review-2026-09-26.md) — Sprint 15 plan and economic review. Closed; items 3 and 6 carried to remaining-work

## Rules for adding docs

- New doc goes in the topic folder it belongs to, named `<topic>-<what>-<YYYY-MM-DD>.md`. Add one line for it here in the same change.
- Only `PROGRESS.md`, `architecture.md` and the active sprint plan live at the docs root.
- Reference docs by full path (`docs/game/...`) in code comments and other docs so grep finds them.
- Claude project docs under `claude/` are flat. Mirror by filename: `claude/<name>.md` is `docs/<folder>/<name>.md`. This index says which folder.
- [game3d-c2-clear-the-screen-2026-11-12.md](game/game3d-c2-clear-the-screen-2026-11-12.md) — C2 Clear the screen: key hint on first visits only, one Back button, sidebar folds away on /game3d (issue #400, 2026-11-12)
