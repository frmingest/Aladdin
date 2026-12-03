# 03 - 3D tech (3D Tech Lead)

Written 2026-12-02 for issue #578. All numbers below were measured in this session on `main` at `aecf98a` unless the text says "not measured" or "not checked". Paths are relative to the Aladdin repo root. `src/game3d/` means `frontend/src/game3d/`.

## 1. Answer first

1. **Keep the stack and the look, rebuild the shape.** Keep three 0.170, react-three-fiber 8.18, drei 9.122, the CC0 KayKit/Kenney packs, the ink outline, parchment label plates and the pure-plan-plus-test habit. Do not copy the folder: `src/game3d/` is 504 flat files with no sub-folders.
2. **Drop Rapier and the jump** (ruling R15, default D-T2). The world has 74 box colliders, 17 cylinder colliders and one moving capsule. Rapier's WebAssembly is 1.92 MB of base64 inside a 2.52 MB chunk (measured). A small hand-written circle-versus-box mover does the same job, is unit-testable, and removes about 0.74 MB gzip from the first load.
3. **A phone tier and a draw-call budget from day one.** Aladdin has no real-GPU number at all (#553 is open). Mr Market ships a `tier` switch (desktop or phone) in the first spec, and every place declares its budget in code and in a test.
4. **One place = one folder, loaded lazily.** `Game3DPage.tsx` is 1,912 lines with 64 `useState`/`useReducer` calls and 152 imports. Mr Market has a thin shell, a place registry, and `places/<place>/` folders that each carry plan, scene, Plain view, words and tests.
5. **Biggest change from Aladdin:** performance, the loading path and the Plain view are rules of the engine from the first commit, not a clean-up track bolted on after 120 sprint docs.

## 2. What exists today

### 2.1 Size

| Measure | Value | How measured |
|---|---|---|
| Files in `src/game3d/` | 504, all in one folder (`find . -type d` lists only `__snapshots__`) | `find`, `ls` |
| Non-test TS/TSX | 330 files, 32,708 lines (the other 174 are 173 tests and 1 snapshot) | `ls`, `wc -l` |
| Test files | 173 files, 17,122 lines | `find -name '*.test.*'` |
| Components (`.tsx`, not tests) | 114 files, 12,829 lines | `wc -l` |
| Versioned word/plan files (`*V<n>.ts`, not tests) | 87 files, 6,420 lines | `ls \| grep` |
| Per-holding dressing (`*Dressing.tsx` + `*DressingLogic.ts`) | 11 components, 2,015 lines, plus 997 lines of tests | `wc -l` |
| `src/pages/Game3DPage.tsx` | 1,912 lines (the brief says "about 2,000"; the contest doc said 2,006 on 2026-11-28) | `wc -l` |
| Places in `areas.ts` | 8 ids: courtyard, townhall, records, weather, mint, quarter, holding, practice | `src/game3d/areas.ts:71-79` |
| Imports from outside `game3d/` | 105 from `lib/types`, plus `lib/fortress`, `sectors`, `realmVerdict`, `format`, `api`, `survey`, `marketplace` and others; 6 files import `components/fortress/*` | `grep` |

The engine reaches into the app's 2D code. That is the main reuse trap: copying `Scene.tsx` pulls `lib/types` and `lib/realmVerdict`; `soundPlan.ts` pulls `lib/fortressSound.ts`; `TouchControls.tsx` pulls `components/fortress/kit/TouchControlsArt.tsx`.

### 2.2 Engine by subsystem

| Subsystem | Files (lines) | What it does | Notes |
|---|---|---|---|
| Canvas and renderer | `Scene.tsx` (572), `webgl.ts` (10), `SceneBoundary.tsx` (24) | One `<Canvas shadows dpr={[1,2]} gl={{antialias:true, powerPreference:"high-performance"}}>` (`Scene.tsx:513-517`). Outdoor sun: 2048 shadow map over a 160 m box (`:552-558`); indoor light: 1024 map over 32 m (`:532-537`). Fog colour from weather. `frameloop` is the default (always on). No tier switch. | `Scene.tsx` also holds the 24-field `SceneLook` prop for every place at once. |
| Physics and movement | `Player.tsx` (220), `movement.ts` (125), `physicsStep.ts` (46) | Rapier `<Physics gravity={[0,-25,0]} timeStep={1/60} interpolate>` (`Scene.tsx:363`). One dynamic capsule hero; walk 6, run 11, jump 8.5 m/s. Ground check by ray cast (`Player.tsx:150`). `physicsStep.ts` caps a frame at 3 steps so a slow device slows down instead of spiralling. | `movement.ts` is pure and tested. `Player.tsx` carries workarounds: hover frames after a door (`:82`), continuous collision (#480), a known teleport judder note (`:168`). |
| Collision data | 37 files use Rapier; `Courtyard`, `HoldingLand`, `SiegeField` 19 mentions each | 74 `CuboidCollider`, 17 `CylinderCollider`, 1 `CapsuleCollider`; no trimesh, no convex hull. | Counted with `grep -ho`. |
| Camera | `useOrbit.ts` (140), `cameraRoom.ts` (63), `fitToScreen.ts` (45), `focusWorld.ts` (11) | Orbit with pointer lock on desktop; one-finger look and two-finger pinch on touch. Rooms with walls clamp the camera inside. Pitch -1.4 to 1.25 rad, distance 3 to 11 m. | Tested: `cameraRoom`, `fitToScreen`, `movement`. `useOrbit` has no test. |
| Areas and loading | `areas.ts` (277), `areaMachine.ts` (71), `sceneLoad.tsx` (49), `sceneLoadStore.ts` (44), `AreaFade.tsx` (22) | Pure place map and a four-phase reducer (`fadingOut`, `loading`, `fadingIn`, `idle`; reduced motion = instant cut). The Scene itself is `React.lazy` (`Game3DPage.tsx:186`). Models load by `useGLTF` inside Suspense; `loadingLine` shows while a file is in flight. | `sceneLoad.ts` from the task list is really `sceneLoad.tsx`. Good, tested pattern. |
| Models and assets | `artManifest3d.ts` (15), `models3d.ts` (66), `glbJson.ts` (36), `NodeClone.tsx` (29), `modelFit.ts` (34), `KeepModels.tsx` (49), `PropModels.tsx` (137), `holdingPieces.ts` (76) | A registry of which GLB fills which slot and which child nodes to hide; pieces are top-level nodes in a shared pack file. `modelFiles.ts` does not exist; only `modelFiles.test.ts` does. That test enforces 1.5 MB per character file, the clip names, and "no quantization or meshopt" (Avatar fits from raw vertex bounds). | `artManifest3d.ts` is generated by `scripts/art/pack_game3d.py` and holds one picture (`backdrop.webp`). |
| Batching | `StaticBatch.tsx` (41), `staticBatchLogic.ts` (214) | At runtime, merges still meshes with the same material and shadow flags into one mesh; the originals stay in the scene, hidden. `rebuildKey` rebuilds when a fact changes. `?nobatch` turns it off. Used by 32 components. | Measured in `docs/game/game3d-s23-instancing-2026-11-03.md`. |
| Outline and labels | `outline.ts` (103), `Inked.tsx` (59), `WorldLabel.tsx` (108), `signTexture.ts` (149), `plateTexture.ts` (21), `labelPlan.ts` (68), `gameTokens.ts` (88) | Outline = a back-face copy of each mesh, pushed out along smoothed normals (0.03 m for people, 0.07 m for town buildings). Labels = parchment plates drawn to a canvas texture. `gameTokens.ts` holds label, hall, world and touch colours; `gameTokens.test.ts` checks every ink/plate pair for 4.5:1. | The outline roughly doubles meshes (`docs/game/game3d-polish-audit-2026-11-06.md:18`). |
| Avatars and NPCs | `Avatar.tsx` (329), `animClips.ts` (60), `NpcMesh.tsx` (79), `Townsfolk.tsx` (32), `Figures.tsx` | Nine KayKit character GLBs (5 Adventurers, 4 Skeletons) share one rig; extra clip files (`clips-work.glb`, `clips-duel.glb`) bind by bone name. Several NPCs reuse one file with different hidden nodes (`models3d.ts`). | `clips-work.glb` is marked "not visually reviewed yet" in `holdingPieces.ts:62`. |
| Sound | `soundPlan.ts` (74, tested), `useAmbience.ts` (68), `lib/fortressSound.ts` (230) | Sound is synthesised in code (Web Audio). Off on every load; M toggles; never remembered; no cue on a wrong answer. | The 11 Kenney `.ogg` files in `public/audio/` (170 KB) are referenced only by a test (`holdingPieces.test.ts:71-75`); `grep -rn "new Audio\|\.ogg"` finds no player. They are dead weight. |
| Motion | `motionPref.ts` (19), 16 files use it | `prefersReducedMotion()` and a subscriber. Area moves become cuts; confetti, embers and casting skip. | |
| Performance tools | `PerfProbe.tsx` (68), `PerfBreakdown.tsx` (36), `perfGroups.ts` (114) | Press P: fps, draws, triangles; second line per scene group (`userData.perfGroup`). Plus a report-only e2e count of draws per place (`frontend/e2e/regression/game3d.spec.ts:389-418`, issue #448, closed). | The headless count is valid for draws, not for fps. |
| Touch input | `touchInput.ts` (142, tested), `TouchControls.tsx` (149), `useTouchScreen.ts` (31), `useKeys.ts` (79, tested) | Floating stick (dead zone 12 %, run past 85 %), seal button, pinch zoom, hand setting. The stick writes a shared module value read each frame, not React state. | Touch exists (#485), unlike the older "desktop only" note. |

### 2.3 Assets and scripts

`frontend/public` is 27 MB on disk, but only **72 files / 15.8 MB are tracked in git**. The other 11.5 MB is `frontend/public/art/`, which `.gitignore:57` excludes (17 local picture files for the old 2D game). `src/assets/art/3D/` (220 MB of raw packs) is untracked and also not committed.

| Group | Files | Size |
|---|---|---|
| Character GLBs (Barbarian, Knight, Mage, Rogue, Rogue_Hooded, 4 Skeletons) | 9 | 4.84 MB (each 0.47 to 0.59 MB) |
| Clip-only GLBs (`clips-work`, `clips-duel`) | 2 | 0.27 MB |
| Holding packs (`holding-<theme>.glb`) | 12 | 4.72 MB (0.2 to 0.59 MB each) |
| Town packs (`town-buildings`, `-market`, `-nature`, `-street`, palette) | 5 | 1.36 MB |
| Courtyard packs (`horizon`, `scenery`, `keep`, `market`, `forest`) | 5 | 1.85 MB |
| Market quarter, siege, camp | 3 | 1.79 MB |
| All GLB | 35 | 14.82 MB |
| Sound (`.ogg`) and licence texts | 14 | 0.17 MB |
| Sprites (`fx/*.png`, 128 px) | 8 | 0.11 MB |

Licences: every model is CC0 (KayKit: Adventurers, Skeletons, Dungeon Remastered, Medieval Hexagon, Forest Nature, Resource Bits, Restaurant Bits, RPG Tools Bits, Fantasy Weapons Bits, Medieval Builder; Kenney: Castle Kit, Fantasy Town Kit; sounds: Kenney Impact and RPG Audio; sprites: Kenney Particle Pack). Records: `frontend/public/models/CREDITS.md`, `audio/CREDITS.md`, `fx/CREDITS.md`, and 12 `LICENSE-*.txt` beside the models. `scripts/import-pack.mjs` refuses a pack with no licence text or a non-CC0 one. I read the Adventurers licence header only; the other texts are "not checked".

Scripts (`scripts/`, 1,173 lines in 15 `.mjs` files): `pack-camp, -forest, -fx, -holdings (300 lines), -horizon, -keep, -market, -props, -siege, -town`, `optimize-models.mjs` (strips unused clips), `retint-skeletons.mjs`, `export-work-clips.mjs`, `import-pack.mjs`, `glb-colour-audit.mjs` (flags red/green share over 8 % per piece). They need `@gltf-transform/*` and `pngjs`, which are **not in any `package.json`** (`docs/game/game3d-kaykit-models-2026-10-31.md:49`: "the repo does not depend on them"). They read from the untracked raw-pack folders. Python: `scripts/art/pack_game3d.py` (backdrop only).

### 2.4 What was measured, and when

| Date | Doc | Result | Kind |
|---|---|---|---|
| 2026-11-02 | `game3d-discovery-sprint-plan-2026-11-02.md:31-32, 178-186` | QA stats overlay: **528 draws, 139k triangles** in the courtyard. Budgets set: courtyard 300 then 150; land 120; quarter 160; siege field 180; first load under 15 MB. | Headless software GL |
| 2026-11-03 | `game3d-s23-measure-2026-11-03.md` | Added the P overlay by group. No numbers. | Tool |
| 2026-11-03 | `game3d-s23-instancing-2026-11-03.md` | Batching: courtyard 366 to 234 draws; with 7 towers and 6 stalls 505 to 298 draws, 625 to 301 shapes in memory. Triangles unchanged (139k). Faiz's live baseline was **650 draws**; the live number after batching "not known yet". | Headless counts, valid for draws only |
| 2026-11-06 | `game3d-polish-audit-2026-11-06.md:18` | Outline on town buildings added; 300 target "not measured". | None |
| 2026-11-28 | `game3d-next-phase-contest-2026-11-28.md:54-55, 121-126` | Repeats 528 vs 300 ("no later number found"); shadows and 2x on every device; phone tier decided (#554), phone check (#553) not done. | Review, no new data |

The contest doc says no later number exists. The 298 and 650 figures above are later than 528, but 298 is headless and 650 has no date or place. **No real-GPU or real-phone number exists in the repo.** Nothing measures first-load size or frame rate in CI. The "first load under 15 MB" test promised in the discovery plan exists only for character files (1.5 MB each) and for audio/sprites (`modelFiles.test.ts`, `holdingPieces.test.ts`).

### 2.5 JS size (measured today with `vite build` into a scratch folder)

| Chunk | Raw | Gzip -9 |
|---|---|---|
| `Scene-*.js` (three, r3f, drei, Rapier, all scene code) | 2,523 KB | 904 KB |
| of which Rapier wasm as base64 text | 1,920 KB | 744 KB |
| of which everything else | 603 KB | 163 KB |
| `Game3DPage-*.js` | 954 KB | 266 KB |
| `index-*.js` (app shell) | 273 KB | 96 KB |

Gzip sizes come from my own `gzip -9`; the Railway server's real transfer size is not measured. Shared chunks the page may also pull (`ui`, `fortress`, `survey`) were not totalled.

## 3. Keep / Reuse / Rewrite / Scrap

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

## 4. Target design for Mr Market

### 4.1 Folder structure

```
src/
  engine/            no game words, no import from data/ or places/
    canvas/          GameCanvas (tier, dpr, shadows), SceneBoundary, webgl check
    tier/            tier.ts (desktop | phone), quality settings per tier, auto-downshift
    move/            movement.ts, collide.ts (circle vs box/cylinder), Mover.tsx
    camera/          orbit, cameraRoom, fitToScreen
    input/           keys, touch stick, TouchControls
    places/          placeRegistry types, areaMachine, AreaFade, sceneLoad store
    assets/          glb header reader, model registry, fit, batch (StaticBatch)
    look/            outline, Inked, tokens (colours), plate and sign textures, labelPlan
    figures/         Avatar, animClips
    perf/            PerfProbe, PerfBreakdown, perfGroups, budget.ts
    audio/           soundPlan base, useAmbience, synth
    motion/          motionPref
  world/             shared scenery used by 2 or more places (horizon, sky, weather, blob shadow)
  places/<place>/    index.tsx (lazy), plan.ts + plan.test.ts (pure facts -> numbers),
                     Scene.tsx, Plain.tsx, words.ts, budget.ts, dressing/
  hud/               DOM overlay: toolbar, Book, dialogue, loading line, Plain panels
  data/              facts adapters (API -> already-mapped values), words/, rules/
  state/             small stores (see 4.2)
  pages/GamePage.tsx thin shell: <GameCanvas>, place switch, hud (target under 300 lines)
public/models/       packs; public/models/CREDITS.md and LICENSE-*.txt
scripts/assets/      pack and audit scripts, with their own package.json
```

Boundary rules: `engine/` imports nothing from `places/`, `data/`, `hud/`. A place imports `engine/` and `world/`, never another place. `hud/` never imports three. `data/` has no React and no three. The existing `Logic.ts`/`Plan.ts` naming (`.claude/standards/game3d-standard.md` section 4) stays: pure file next to its component. A lint rule (`no-restricted-imports`) enforces this.

### 4.2 Where state lives

| Kind | Home | Example | Why |
|---|---|---|---|
| Per-frame values | module singleton or `useRef`, never React state | keys, orbit, hero position, stick | Aladdin did this right (`touchInput.ts`, `nearStore.ts`). |
| Place and fade | `areaMachine` reducer in `state/area.ts` | current place, phase | Pure, tested. |
| Cross-component UI facts | tiny stores on `useSyncExternalStore` | scene ready, near-spot, settings (sound, hand, Plain view) | Pattern exists (`sceneLoadStore.ts`, `nearStore.ts`); no new dependency. |
| Player progress | one persisted store (Economy and Architect decide where it is saved) | unlocked places, Book pages | Single owner. |
| Facts from the API | `data/` adapters feeding each place a small mapped object | stall size, wall tier, fog flag | The place never does financial maths (Aladdin rule 1). |

### 4.3 The place contract

Every place registers: `id`, `kind` (outdoor or indoor), spawn, doors, a lazy `Scene`, a lazy `Plain` view, and a `budget` (`draws`, `tris`, `bytes` for desktop and phone). A unit test checks the registry is complete; the e2e draw-count spec reads the budget and fails when the headless count is over (draw counts are valid headless). Unknown facts render as fog through the plan, with a test, as Aladdin's `holdingLand` tests do.

### 4.4 Performance budget for v1 (proposed; every number is a target, not a measurement)

| Item | Desktop | Phone tier | Measured how |
|---|---|---|---|
| Draw calls, practice yard and courtyard (v1 places, D-G1) | 150 or fewer | 100 or fewer | `info.render.calls` via the P overlay and the e2e report; headless count is valid |
| Draw calls, a holding land | 120 or fewer | 80 or fewer | same; numbers in `perf/budgets.json`, report-only below 1.5x until a real-GPU table exists |
| Triangles per place | 200k | 100k | same |
| Frame rate | 60 fps on a mid laptop | 30 fps floor, 45 target, on the reference phone | Real device only (#553). Headless runs at about 2 fps and cannot measure this |
| Render resolution | dpr up to 2 | dpr up to 1.5 | code reads `tier.ts` |
| Shadows | one 1024 sun map following the hero, blobs elsewhere | blobs only | code, plus visual check |
| Outline | characters, signature objects, baked on buildings | characters only | code |
| First load (JS, gzip) | 500 KB or fewer without Rapier (today 1,270 KB: Scene 904 + page 266 + shell 96) | same | CI `vite build` size gate (new) |
| Starter place assets | 3 MB or fewer GLB and textures | 2 MB or fewer | `du` on the files the place registry lists, in a test |
| Whole game, all places | 12 MB or fewer, lazy per place | same | same test, summed |
| Memory | geometries and textures stay flat after 10 enter/leave cycles | same | P overlay "shapes in memory" (Faiz, real browser) |

How each is measured and what headless software GL cannot do: it can count draws and triangles, check that a place loads and clicks work, and measure bytes of files. It cannot measure fps, GPU time, shadow or outline cost, memory pressure, thermal throttling, real dpr, or how a phone looks. Every PR that adds meshes states the draw delta and says "measured headless" or "not measured". The phone numbers come from one named reference phone chosen in the first spec (open decision 1).

The 150/100 starter-yard target is stricter than Aladdin's 300 for the courtyard because the starter is a small yard; it is a proposal, since no real-GPU number for any Aladdin place exists to calibrate it.

### 4.5 Asset pipeline

One pack file per place family, top-level nodes named after pieces, only CC0 packs, `import-pack.mjs` first, `glb-colour-audit.mjs` on every GLB (no red/green status colour). Strip unused animation clips (Aladdin's own measure: about 28 KB per extra clip, 3.6 to 0.5 MB per character). Fix `Avatar`'s fit to read accessor bounds so meshopt and quantization become allowed (the reason they were banned: `modelFiles.test.ts`, S5 note). `KTX2Loader`, `DRACOLoader` and the meshopt decoder ship inside three 0.170 (`node_modules/three/examples/jsm/`); not tried here. drei has `PerformanceMonitor`, `AdaptiveDpr`, `Instances` and `Preload` in 9.122 (files seen, not run).

## 5. Lessons learned

| Lesson | Evidence | Rule now |
|---|---|---|
| Performance was fixed after places shipped. 528 draws vs a 300 target, then a track P0 sprint. | `game3d-discovery-sprint-plan-2026-11-02.md:32`; contest doc `:121-126` | Each place declares a budget in its registry entry; CI fails a headless draw count over it. |
| No real-device number after a month. | #553 open; `game3d-s23-instancing...md` "live number not known yet" | A named reference phone and one measured table before the second place ships. |
| The first-load budget (15 MB) had no test, only the character files did. | `modelFiles.test.ts`, `holdingPieces.test.ts` | Per-place byte budget test and a JS size gate in CI. |
| Phone tier came late: shadows and 2x resolution on every device. | `Scene.tsx:514-515`; contest doc `:55` | `tier.ts` exists from the first spec. |
| Rapier needed three workarounds for a single capsule. | #480, #486, `Player.tsx:82,168,199` | Own mover with pure tests. |
| Engine imports app libs, so the engine cannot be lifted out. | 105 `lib/types` imports | `engine/` may not import from `data/` or app code (lint rule). |
| A 504-file flat folder and a 1,912-line page. | `find`, `wc` | Place folders and a thin shell; page budget 300 lines. |
| Runtime batching can show a stale fact. | `StaticBatch.tsx` doc comment on `rebuildKey` | Every batch of a fact-bearing piece has a key, test enforced. |
| Dead assets accumulate. | `public/audio/*` unused by code | A test fails if a file in `public/models`, `audio` or `fx` is not referenced by the registry. |
| Pack scripts could not run from a clean clone. | `@gltf-transform/*` in no `package.json` | Scripts get their own `package.json`. |
| Headless and real-GPU claims got mixed. | `game3d-standard.md` section 3 and decision 2 | Keep that rule word for word in `3d-world.md`. |

## 6. First specs

Renumbered to the S3xx range (R3). S301 has a seed specification at `template/specs/301-scene-shell/specification.md`.

- **S301: Canvas shell, tier switch and budget gate.** One empty place on screen with `tier.ts`, dpr cap, `PerformanceMonitor`, P overlay, and a CI draw/byte check. First because every later place inherits its limits.
- **S302: Hero mover without Rapier.** Capsule-versus-box movement, fixed step, jump, camera orbit, keys and touch stick, all with pure tests. First because it decides the JS size and the feel.
- **S303: Place registry, lazy load, fade and Plain view slot.** Port `areas`/`areaMachine`/`AreaFade`/`sceneLoad`. First because "one place = one folder" needs a contract to hold.
- **S304: Asset pipeline from a clean clone.** Scripts with their own `package.json`, import, colour audit, clip strip, credits file, unused-file test. First because the starter yard needs packed GLBs and licences from day one.
- **S305: Starter yard scene (Pip's Lemonade).** One outdoor place with a stall, hero, one NPC, labels, blob shadows, within the phone budget.
- **S306: Reduced motion and opt-in sound.** `motionPref`, instant fades and cuts, M toggle, synth cues. After the first scene so it can be checked on real content.

## 7. Risks

- **A hand-written mover has bugs Rapier already solved** (tunnelling at speed, corners). Mitigation: 11 m/s run x 1/60 s = 0.18 m per step against a 0.35 m radius, so no tunnelling for boxes thicker than 0.4 m; property tests for corners.
- **The 150-draw target may be too strict or too loose.** Not calibrated: no real-GPU data exists.
- **The phone reference device is not chosen.** Without one, the phone tier cannot be signed off.
- **The outline look may not survive the phone tier.** Characters-only outline changes the identity on phones; the Player Experience Lead should judge.
- **Pack scripts need raw packs (220 MB) that are not in git.** A clean clone cannot rebuild a GLB until the pack download steps are written.
- **Licence records are only partly read** (one header read; the rest "not checked"). Compliance should verify every `LICENSE-*.txt` before the first release.
- **Touch plus keyboard tablets** may pick the wrong tier; auto-downshift is the safety net, but it is untested.

## 8. Open decisions for Faiz

1. **Which phone is the reference device, and will you run the one-hour check (#553) before S305 ships?** Recommend yes: use the phone you own and the numbers become the budget.
2. **Drop Rapier for v1? (Adopted as default D-T2 by ruling R15.)** Recommend yes. It saves about 0.74 MB gzip and removes three workarounds. Cost: jump and any future slope are hand-made.
3. **How many holding themes ship in v1?** Recommend one (the lemonade stall) plus one generic; the other 11 return later as individual specs.
4. **Keep the ink outline on phones?** Recommend characters only on phones; confirm by looking at a real phone screenshot.
5. **Is jump needed? (Adopted as no, D-T2, R15.)** Aladdin has it (`JUMP_SPEED` 8.5) but I found no place that requires it (not checked everywhere). Recommend dropping it from v1; it removes vertical physics.

## 9. Handoffs

- **Game Director:** list the v1 places and, for each, one signature object and its fact, so each place can have a budget line. Say whether the world has more than one outdoor place at launch.
- **Player Experience Lead:** own the Plain view layout and the touch hand setting; judge the phone-tier look (outline, blob shadows). I supply `Plain.tsx` slot and `tier.ts`.
- **System Architect:** decide where player progress is saved and give me the shape of the "already-mapped facts" object each place receives. I need the `data/` layer to hold all financial maths (rule: none in 3D).
- **Economy Lead:** facts reach 3D only as mapped values with an explicit unknown state. Tell me the fact list for the starter yard.
- **QA and Test Lead (round 2: accepted):** I add `window.__mm` (dev and e2e builds only), `?seed=`, `perf/budgets.json`, a `/plain` page when WebGL is off, and no adaptive quality in e2e mode (3d-world rules 43 to 45). Add to CI: a `vite build` size gate (500 KB gzip target), the budget-driven draw-count assertion, and a test that every `public/` asset is referenced. Real-GPU look stays Faiz's. Reduce the 173 test files by testing plans, not versions.
- **Scrum Master:** the six specs above are in dependency order; 301 and 302 can run in parallel.
- **AI Enablement Lead:** the `3d-world.md` standard is at `template/dot-claude/standards/3d-world.md`; a reviewer agent can check its numbered rules. Skill `game-feel-and-performance` (13 lines) can be copied unchanged.
- **Compliance and Security Officer:** verify all pack licences and the credits files; the app loads no third-party runtime asset.
