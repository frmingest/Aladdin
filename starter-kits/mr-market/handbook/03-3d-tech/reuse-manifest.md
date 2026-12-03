# 3D reuse manifest (3D Tech Lead, 2026-12-02, issue #578)

Exact files to copy from Aladdin into Mr Market. Paths are from the Aladdin repo root. Every file listed was opened or listed with `ls` in this session. Target folders follow the layout in `README.md` section 4.1. Line counts are `wc -l`.

Scope: the v1 world of ruling R12 (decision D-G1): practice yard, courtyard with Mr Market's cart at the gate, one land per holding, and the Book of Wisdom (a HUD panel, not a 3D room). Everything else is in the Later list at the end. The machine-readable list of exact copies is `reuse/copy-list-3d.tsv`.

Order of work: copy group A, run its tests, then do group B changes, then write group C.

## A. Engine core, copy as-is (change only import paths)

| File (lines) | Test beside it | Goes to | Note |
|---|---|---|---|
| `frontend/src/game3d/movement.ts` (125) | `movement.test.ts` | `engine/move/` | Pure. Keys, move vector, camera offset, angles. Delete `JUMP_SPEED`, the `jump` key and `Space` binding: there is no jump in v1 (R15, D-T2). |
| `frontend/src/game3d/cameraRoom.ts` (63) | `cameraRoom.test.ts` | `engine/camera/` | Camera clamped inside a walled room. |
| `frontend/src/game3d/fitToScreen.ts` (45) | `fitToScreen.test.ts` | `engine/camera/` | |
| `frontend/src/game3d/focusWorld.ts` (11) | none | `engine/camera/` | |
| `frontend/src/game3d/motionPref.ts` (19) | none (add one) | `engine/motion/` | `prefersReducedMotion`, `subscribeReducedMotion`. |
| `frontend/src/game3d/webgl.ts` (10) | none | `engine/canvas/` | WebGL2 support check. |
| `frontend/src/game3d/SceneBoundary.tsx` (24) | none | `engine/canvas/` | Error boundary around the scene. |
| `frontend/src/game3d/glbJson.ts` (36) | used by `modelFiles.test.ts` | `engine/assets/` | Reads a GLB header and triangle count without loading three. |
| `frontend/src/game3d/modelFit.ts` (34) | `modelFit.test.ts` | `engine/assets/` | |
| `frontend/src/game3d/NodeClone.tsx` (29) | none | `engine/assets/` | |
| `frontend/src/game3d/useKeys.ts` (79) | `useKeys.test.ts` | `engine/input/` | |
| `frontend/src/game3d/touchInput.ts` (142) | `touchInput.test.ts` | `engine/input/` | Stick maths and the shared stick value. Also `touchWordsV1.ts`/`V2.ts` hold its words: words go to `data/words/` (Player Experience Lead). |
| `frontend/src/game3d/useTouchScreen.ts` (31) | none | `engine/input/` | |
| `frontend/src/game3d/perfGroups.ts` (114) | `perfGroups.test.ts` | `engine/perf/` | |
| `frontend/src/game3d/PerfBreakdown.tsx` (36) | `PerfBreakdown.test.tsx` | `engine/perf/` | |
| `frontend/src/game3d/PerfProbe.tsx` (68) | none | `engine/perf/` | Add budget read-out (group B). |
| `frontend/src/game3d/gameTokens.ts` (88) | `gameTokens.test.ts` | `engine/look/` | Keep `LABEL_TOKENS`, `LABEL_PAIRS`, `contrastRatio`. Remove `HALL_TOKENS`, `WORLD_TOKENS` entries that name Aladdin places (keep the file shape). Rule: every new text/plate pair goes into `LABEL_PAIRS`. |
| `frontend/src/game3d/signTexture.ts` (149) | `signTexture.test.ts` | `engine/look/` | |
| `frontend/src/game3d/plateTexture.ts` (21) | none | `engine/look/` | |
| `frontend/src/game3d/labelPlan.ts` (68) | `labelPlan.test.ts` | `engine/look/` | |
| `frontend/src/game3d/WorldLabel.tsx` (108) | none | `engine/look/` | |
| `frontend/src/game3d/outline.ts` (103) | `outline.test.ts` | `engine/look/` | Back-face ink shell for skinned and plain meshes. |
| `frontend/src/game3d/Inked.tsx` (59) | none | `engine/look/` | `Part` shape with outline, `PAL`, `INK`. Not opened line by line, checked by `wc` and the import in `outline.ts`. |
| `frontend/src/game3d/BlobShadow.tsx` (36) | none | `world/` | Soft round shadow plane; replaces most real shadows. |
| `frontend/src/game3d/animClips.ts` (60) | `animClips.test.ts` | `engine/figures/` | |
| `frontend/src/game3d/LoadingLine.tsx` (47) + `sceneLoadStore.ts` (44) + `sceneLoad.tsx` (49) | `loadingLine.test.tsx` | `engine/places/` | "Loading" line stays until every file is drawn. Words in `loadingWordsV1/V2.ts` move to `data/words/`. |
| `frontend/src/game3d/nearStore.ts` (45) | `nearStore.test.ts` | `engine/places/` | Tiny external store for "what is near the hero". |
| `frontend/src/game3d/AreaFade.tsx` (22) | none | `engine/places/` | |

## B. Copy with changes

| File | Change needed |
|---|---|
| `frontend/src/game3d/areaMachine.ts` (71) + `areaMachine.test.ts` | Keep the reducer. It imports `AREAS`, `parentOf`, `sameArea` from `areas.ts`; make those come from a registry passed in or from `engine/places/registry.ts`. |
| `frontend/src/game3d/areas.ts` (277) + `areas.test.ts` | Keep the shape (`AreaRef`, doors, `kind` outdoor/indoor, `parentOf`, `pathToCourtyard`). Delete the 8 Aladdin place imports; new places register themselves. Add `budget` and lazy `Scene`/`Plain` fields. |
| `frontend/src/game3d/Scene.tsx` (572) | Keep only: `Canvas` shell, `Suspense`, light rigs, fog from weather, the P probe wiring. Remove the 24-field `SceneLook` and every Aladdin place import (60 lines of imports). Add `tier`. Replace `<Physics>` (line 363) with the new mover. Imports `lib/types` and `lib/realmVerdict`: remove. |
| `frontend/src/game3d/Player.tsx` (220) | Keep the facing, turn, camera-follow and animation parts. Replace `RigidBody`/`CapsuleCollider`/`useRapier` with `engine/move/Mover`. Drop the hover-frames and CCD workarounds (they exist only for Rapier). |
| `frontend/src/game3d/useOrbit.ts` (140) | No test exists; add one for yaw/pitch clamp and the touch pinch. Pointer lock behaviour kept. |
| `frontend/src/game3d/StaticBatch.tsx` (41) + `staticBatchLogic.ts` (214) + `staticBatchLogic.test.ts` | Keep. Add a test that a fact-bearing batch must carry `rebuildKey`. Keep `?nobatch`. |
| `frontend/src/game3d/Avatar.tsx` (329) | Remove duel and borrow-clip branches until a spec needs them. Make the fit read accessor bounds so meshopt and quantization can be allowed. Imports `duelLook`: cut. |
| `frontend/src/game3d/NpcMesh.tsx` (79), `Figures.tsx` | Keep for Mr Market's cart-keeper figure and one guide. Moods are poses from the clips already in the rig plus a cart and a chalk slate drawn as a texture (Game Director request); no new rig. `Townsfolk.tsx` goes to Later. |
| `frontend/src/game3d/models3d.ts` (66) + `modelFiles.test.ts` | Keep the registry and header test. Rename slots. Add a per-place byte budget test and an "every file in `public/models` is referenced" test. Also allow `KHR_mesh_quantization` once the fit is fixed. |
| `frontend/src/game3d/PropModels.tsx` (137), `KeepModels.tsx` (49) + `keepModelsLogic.ts` (32) + test | The "pick a named node out of a pack file" pattern. Reuse after renaming. |
| `frontend/src/game3d/soundPlan.ts` (74) + `soundPlan.test.ts`, `useAmbience.ts` (68), `frontend/src/lib/fortressSound.ts` (230) | Keep `SOUND_KEY`, `soundLabel`, `ambienceLevel`, the synth and the opt-in rule. Remove `YardEvent`/`yardCues` (Aladdin's yard). `fortressSound.ts` has its own tests? not checked. Imports `FortressSiegeLevel` from `lib/types`: replace by a plain weather type. |
| `frontend/src/game3d/TouchControls.tsx` (149) + `touchControls.test.tsx`, `frontend/src/components/fortress/kit/TouchControlsArt.tsx` (56) | Copy both; the art file lives in a 2D kit folder today, so move it to `hud/`. |
| `frontend/src/game3d/Horizon.tsx` (103) + `horizonPieces.ts` (144) + `horizonPieces.test.ts` | Instanced distant scenery (one draw per model). Reuse after trimming piece names. |
| `frontend/src/game3d/gameTokens.ts` `TOUCH_TOKENS` | Move into `hud/` tokens, keep contrast test. |

## C. Rewrite (keep the idea)

| Aladdin file | Idea kept | New |
|---|---|---|
| `frontend/src/pages/Game3DPage.tsx` (1,912) | One page owns the canvas and the HUD | Thin `GamePage.tsx` (300 lines or fewer) plus `state/` stores and `hud/` |
| Rapier in `Scene.tsx`, `Player.tsx`, `physicsStep.ts` (46) | Fixed 1/60 step, capped frame (`MAX_SUBSTEPS`), `stepsFor` | `engine/move/collide.ts`: circle-vs-box and circle-vs-cylinder in XZ, sliding along walls, gravity to a ground height. `stepsFor` and the cap logic can be copied into it. |
| The 74 `CuboidCollider` and 17 `CylinderCollider` tags in places | Walls and props block you | A `colliders` list in each place plan (pure data, tested), no component |
| `SceneLook` (24 fields) | One prop for what the world shows | One small facts object per place, built in `data/` |
| `PracticeYard.tsx` (517) + `practiceYardLogic.ts` + `usePracticeYard.ts` (501) | The starter yard, "Pip's Lemonade" | `places/practice-yard/`; layout and facts re-specified by Game Director; read for ideas only |
| `MintPlainPanel.tsx` | Plain view: same facts as labelled blocks, one key to open | `hud/Plain*.tsx`, one per place, required by the place contract |
| `useBoardHeadlines.ts`, `useMint.ts`, `useSiegeYard.ts` | A hook that maps API facts for a place | `data/` adapters (System Architect and Economy Lead define the fact shapes) |

## D. Leave behind

| What | Why |
|---|---|
| `frontend/src/game3d/*V<n>.ts` word and plan files (87 files, 6,420 lines) and their tests | Not engine; replaced by `data/words/` owned by other roles. |
| Eleven `*Dressing.tsx` + `*DressingLogic.ts` + 997 lines of tests, `HoldingLand*`, `LandCentre.tsx`, `RingWear.tsx`, `LandBlock.tsx` | Per-holding themes; v1 needs one (stall). Re-spec each later. |
| `Courtyard.tsx`, `Village.tsx`, `TownHallRoom.tsx`, `RecordsHallRoom.tsx`, `MintRoom.tsx`, `WeatherTowerRoom.tsx`, `MarketQuarter.tsx`, `SiegeField.tsx` and their Logic files | Aladdin's places and their rules. |
| `Quest*`, `guideQuests`, `duelLook.ts`, `Confetti.tsx`, `Workers.tsx`, `RavenBirds.tsx`, `Desk.tsx`, `Vault.tsx` and similar signature objects | Aladdin story objects. Game Director decides what Mr Market gets. |
| `frontend/src/game3d/artManifest3d.ts`, `scripts/art/pack_game3d.py`, `Backdrop.tsx`, `frontend/src/assets/game3d/backdrop.webp` | One picture, one Python tool chain. |
| `frontend/public/audio/*.ogg` (11 files, 170 KB) | No code plays them. Keep `CREDITS.md` and the two `LICENSE-Kenney-*.txt` only if a file is ever used. |
| `frontend/public/art/` (17 files, 11.5 MB) | Untracked old 2D art, git-ignored. |
| `frontend/e2e/_*.tmp.spec.ts`, `frontend/_measure.tmp.config.ts`, `vitest.config.ts.timestamp-*.mjs` | Throw-away local files (untracked). |
| `docs/game/game3d-*.md` (127 files) | History. Facts worth keeping are in this handbook. The four measure docs are the exception: copy them to `docs/history/` for evidence if wanted. |

## E. Asset files (all CC0, from `frontend/public/models/`)

Copy the pack set for the starter yard first; the rest only when a place needs it.

| Starter set (about 2.9 MB) | Size | Used for |
|---|---|---|
| `Rogue_Hooded.glb` | 546 KB | Hero |
| `Mage.glb` or `Barbarian.glb` (one NPC body) | 545 / 557 KB | Shopkeeper (the same file serves other NPCs with other hidden nodes) |
| `horizon.glb` | 338 KB | Trees, hills, mountains (instanced) |
| `scenery.glb` | 182 KB | Barrels, crates, torches, banners |
| `forest.glb` | 177 KB | Meadow plants |
| `holding-stall.glb` | 526 KB | The lemonade stall dressing |
| `town-palette.png` | 5 KB | Shared colour sheet |

Later, per place: `market.glb` 737 KB, `market-quarter.glb` 732 KB, `keep.glb` 456 KB, `town-*.glb` 1.36 MB, `siege.glb` 867 KB, `camp.glb` 230 KB, other `holding-*.glb` (0.2 to 0.59 MB each), `Knight.glb`, `Rogue.glb`, `Skeleton_*.glb` (0.48 to 0.58 MB each), `clips-*.glb` (not reviewed visually).

Licence files to copy with them (all in `frontend/public/models/`): `CREDITS.md` (13 KB, per-file source, author, date, "Modified" notes), and the matching `LICENSE-*.txt`: KayKit Adventurers, Skeletons, Dungeon Remastered, Medieval Hexagon, Forest Nature, Resource Bits, Restaurant Bits, RPG Tools Bits, Fantasy Weapons Bits, Medieval Builder; Kenney Castle Kit, Fantasy Town Kit. `CREDITS.md` states all are CC0 1.0 and which pieces were modified (clips stripped, pieces merged). Only the Adventurers header was read in this session; the rest are "not checked". Sprites: `frontend/public/fx/` (6 PNGs, 110 KB, Kenney Particle Pack, `CREDITS.md`, `LICENSE-Kenney-Particle-Pack.txt`) only if embers or smoke are specified.

## F. Pack scripts (`scripts/`)

| Script (lines) | Use | Change |
|---|---|---|
| `import-pack.mjs` (54) | Vet a downloaded pack; copy its CC0 licence text; stops on a non-CC0 or missing licence | Keep. First step of any new pack. |
| `glb-colour-audit.mjs` (85) | Fails when a piece is over 8 % red or green (status colours stay meaningful) | Keep. Run on every GLB. |
| `optimize-models.mjs` (41) | Strip unused clips (about 3.6 to 0.5 MB per character), resample, prune | Keep. Update the KEEP list to the clips Mr Market plays. Do not quantize until the fit is fixed. |
| `pack-props.mjs` (71), `pack-horizon.mjs` (61), `pack-forest.mjs` (47), `pack-market.mjs` (63), `pack-keep.mjs` (39) | Merge named pieces from raw packs into one GLB, no compression | Reuse as templates; edit piece names. |
| `pack-holdings.mjs` (300) | Twelve holding packs | Reuse only the stall branch for v1. |
| `pack-town.mjs` (138), `pack-siege.mjs` (95), `pack-camp.mjs` (61) | Town, siege field, drill camp | Leave behind until a place needs them. |
| `retint-skeletons.mjs` (45), `export-work-clips.mjs` (43), `pack-fx.mjs` (30) | Skeleton retint, animation-only file, sprite shrink | Later. |

Preconditions: add `@gltf-transform/core`, `@gltf-transform/extensions`, `@gltf-transform/functions` and `pngjs` to a `scripts/assets/package.json` (today in no `package.json`: `docs/game/game3d-kaykit-models-2026-10-31.md:49`). Document the raw-pack download locations (Aladdin keeps them untracked in `frontend/src/assets/art/3D/` and `frontend/3D art review/`; sources are in `CREDITS.md`).

## G. Tests and e2e to carry

- Unit: every test named beside a file above (25 test files).
- `frontend/src/game3d/modelFiles.test.ts` (model registry, header, clip, size and no-quantization checks) and `holdingPieces.test.ts` (size caps for audio and sprites: reuse the pattern).
- `frontend/e2e/regression/game3d.spec.ts:389-418` (report-only draw and triangle count per place, headless): change it into a budget-checked test.
- `frontend/e2e/regression/touch.spec.ts` (touch controls): reuse after reading; not opened in this session.
- `frontend/e2e/support/guard.ts` allow-lists: belongs to QA and Test Lead.

## H. Later list (not v1; re-spec before copying)

Moved out of the groups above under R12: `SkyDome.tsx`, `Weather.tsx`, `weatherPlan.ts` (+ test) and the siege-driven weather (the Weather Tower is later); `Embers.tsx`, `fxPlan.ts`, `MarkLayer.tsx` and the `fx/` sprites; `Townsfolk.tsx`; `Workers.tsx`; `clips-duel.glb`, `clips-work.glb`, `duelLook.ts`; `market.glb`, `market-quarter.glb`, `keep.glb`, `town-*.glb`, `siege.glb`, `camp.glb`, `Knight.glb`, `Skeleton_*.glb`, and every `holding-*.glb` except `holding-stall.glb` (decision D-G1; the Game Director also scraps the 12 land centres for v1). Places: Library (Hall of Records plus Archive), Storm field (Siege Field), Market Quarter, Hourglass, Weather Tower, Royal Mint. `pack-town.mjs`, `pack-siege.mjs`, `pack-camp.mjs`, `pack-market.mjs`, `pack-keep.mjs`, `retint-skeletons.mjs`, `export-work-clips.mjs`, `pack-fx.mjs`.
