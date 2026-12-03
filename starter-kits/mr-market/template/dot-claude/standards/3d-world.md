# 3D world standard (Mr Market)

Owner: 3D Tech Lead. Applies to everything under `src/engine/`, `src/world/`, `src/places/` and `public/models/`. Each rule is numbered and has a check. A reviewer may block a PR on any rule. Status of numbers: the budgets in rule 1 are **proposed targets** until the first real-device table exists (rule 3). Change them only by editing this file in a PR that shows the new measurement.

## Budgets

1. **Per-place budget, declared in code.** Every place registers `budget` for both tiers: draw calls, triangles, bytes. Starting values for the four v1 places (decision D-G1): practice yard 150 draws desktop and 100 phone; courtyard with the cart 150 and 100; a holding land 120 and 80; the Book is a HUD panel and draws nothing. 200k triangles desktop and 100k phone. The numbers live in `perf/budgets.json`, read by the place registry and by CI. Check: a unit test fails if a place has no budget; the e2e draw-count test reads the headless count. Until a real-GPU table exists (rule 4) the count is report-only below 1.5 times the budget and blocks above it; the QA Lead may switch a place to blocking at 1.0 once Faiz's table is in.
2. **A PR that adds meshes states the draw-call delta per place and says "measured headless" or "not measured".** Never write "within budget" without a number. Check: PR template row; reviewer reads the number.
3. **Headless software WebGL cannot measure fps, GPU time, shadow or outline cost, memory pressure or the real look.** It can count draws and triangles, load places and click. Anything about frame rate or looks goes to "After deploy (Faiz)" or to the reference phone. Check: PR says "headless only" when so run.
4. **Reference phone.** One named phone is the 30 fps floor (45 target). Until it has a measured table in `docs/3d/perf-table.md`, no second place ships. Check: file exists and has a number per place.
5. **First load.** JS for the game route is 500 KB gzip or fewer; the starter place's assets are 3 MB or fewer (2 MB on phone); all places together 12 MB or fewer, each loaded only when entered. Check: CI `vite build` size gate; a test sums the files each place lists.
6. **Frame loop.** Per-frame values live in refs or module singletons, never React state. No allocation inside `useFrame` (no `new Vector3`, arrays or closures). Check: lint rule plus review.

## Quality tiers

7. **Two tiers from day one: `desktop` and `phone`** (`engine/tier/tier.ts`). Phone = coarse pointer, or auto-downshift when the average frame is over 33 ms for 3 s (drei `PerformanceMonitor`). Check: unit test on the tier function; the phone tier is covered by one e2e at a 390 px viewport.
8. **Phone tier settings:** dpr at most 1.5, no shadow map (blob shadows only), outline on characters only, no post-processing. Desktop: dpr at most 2, one 1024 sun map that follows the hero. No full-screen post-process pass on either tier unless a spec shows a measured cost. Check: settings object test.
9. **No shadow map over 1024.** No `castShadow` on scatter (plants, small props). Check: grep test on `shadow-mapSize` and review.

## Assets and licences

10. **Only CC0 or public-domain assets, self-hosted (no CDN).** Every pack goes through `scripts/assets/import-pack.mjs`, which copies the licence text into `public/models/` and refuses a non-CC0 or missing licence. Rows also go in `docs/compliance/asset-licences.md` (Compliance gate). Check: CI job runs the script's checker on `public/models/` and fails if a `.glb` has no matching `LICENSE-*.txt` and no `CREDITS.md` row.
11. **`CREDITS.md` row per file:** source, author, licence, fetch date, and a "Modified" note when clips were stripped or pieces merged. Check: the same CI job.
12. **No unused files.** Every file in `public/models`, `public/audio`, `public/fx` is referenced by a registry. Check: a test lists unreferenced files and fails.
13. **File size.** A character GLB is 0.6 MB or fewer; a pack GLB is 0.9 MB or fewer; one place's own pack is 0.8 MB or fewer. Strip every animation clip the game does not play. Check: header-reading test (`glbJson.ts`).
14. **Colour audit.** `scripts/assets/glb-colour-audit.mjs` runs on every new GLB. A piece over 8 % red or green is not used, or is on a written allow-list (trees and grass only). Banners and flags are blue, white or yellow. Check: audit result pasted in the PR.
15. **No quantization or meshopt on skinned models** until the model fit reads accessor bounds (Aladdin S5 bug: the hero vanished). After the fit is fixed, this rule is deleted by a PR with a render check. Check: header test.
16. **Raw packs are never committed.** Only packed GLBs and licence texts. Check: pre-commit blocks files over 1.5 MB under `public/`.

## Tokens and text

17. **One token file** (`engine/look/gameTokens.ts`). No inline hex under `engine/`, `world/`, `places/`, except in a token file. Check: a grep test fails on `#[0-9a-fA-F]{6}` outside token files.
18. **Every label is a parchment plate with contrast 4.5:1 or more.** A new text/plate pair is added to `LABEL_PAIRS`. The fog (unknown) plate never carries a number. Check: `gameTokens.test.ts`.
19. **Text must not clip or wrap into a one-word column on a 360 px portrait phone.** Check: e2e screenshot at 360x640 and 390x844, reviewed.
20. **No red or green as a status colour.** Shape, size and a label carry meaning; colour never does alone. Check: rule 14 plus review.

## Batching and instancing

21. **Repeated pieces draw in one go.** More than 8 copies of one model use `Instances` or a baked batch (one draw per model). Check: per-group draw counts in the P overlay; reviewer.
22. **Runtime batches of fact-bearing pieces must carry a `rebuildKey`** that changes when the fact changes. A moving or see-through mesh sets `userData.noBatch`. Check: unit test that renders a fact change and asserts the merged mesh updates.
23. **Outline:** characters and signature objects always; buildings inside a batch; never on small scatter. Check: per-place draw counts; settings test.

## Loading

24. **One place at a time, lazy.** Each place's scene and Plain view are `React.lazy`; models load by `useGLTF` inside one `Suspense` per place. Nothing for another place is fetched on first load. Check: e2e records requests on cold load and fails on a model not in the starter list.
25. **A move between places has a name and a fade** (four phases: fade out, load, fade in, idle); two moves never stack. Under reduced motion the fade is an instant cut. Check: `areaMachine` tests.
26. **A failed load returns the player to the place they were in** and shows one plain line. Check: `fail` action test and an e2e that blocks a model file.
27. **A loading line stays until everything in the boundary is drawn.** Check: e2e that holds model files back.
28. **Memory is flat.** After 10 enter-and-leave cycles the geometry and texture counts in the P overlay do not grow. Check: Faiz, real browser, once per release.

## Physics and movement

29. **No physics engine and no jump in v1** (decision D-T2). Movement is a circle against boxes and cylinders in XZ, a fixed 1/60 s step, at most 3 steps per drawn frame, sliding along walls, on flat ground. Check: unit tests for corners, thin walls (0.4 m or more at 11 m/s), and a long frame.
30. **Colliders are pure data in the place's plan**, tested for no overlap with the spawn and every door. Check: plan test.

## Reduced motion, sound and input

31. **Every loop, fade and camera move has an instant path** under `prefers-reduced-motion`, read through `motionPref.ts`. No more than 3 looping animations at once. Check: e2e with `reducedMotion: "reduce"` asserts a cut, and a unit test on the loop cap.
32. **Skippable.** Esc or a tap skips any fade, intro or cheer. Check: e2e.
33. **Sound is off on every load and never remembered.** One key (M) and one button turn it on. No cue on a wrong answer, a loss, a trade or a return. Every cue marks something the screen already shows. Check: `soundPlan` tests; e2e asserts no audio context starts before a press.
34. **Keyboard, mouse and touch all work.** Anything the mouse can do has a key path; the prompt text names what the key does. Touch: stick with a 12 % dead zone, one-finger look, two-finger pinch. Check: e2e at 390 px with touch.

## Truth in 3D

35. **A place gets already-mapped values only.** No financial arithmetic in `engine/`, `world/` or `places/`; the data layer computes and tests it. Check: grep test for arithmetic on money fields in `places/`; review.
36. **Unknown is fog**, never a default-good state. A weak or unknown holding never looks handsome because a model is nice. Check: each place's plan test has an unknown case.
37. **Every place has a Plain view** (same facts, labelled blocks, one key or tap). A place without one cannot ship. What a Plain view must contain is owned by `player-experience.md` rule 32. Check: registry test requires `Plain`.
38. **Words are not in scene files** (decision D-R1; see `player-experience.md` rules 17 and 18). One `places/<place>/words.ts` per place; shared strings in `data/words/`. UI words are edited in place; git is their version, guarded by the plain-text snapshot and the words lint. Only LLM prompts, analysis schemas, rule versions whose output is stored, and strings saved into a record are frozen. No `*WordsV*` file. Check: the words lint; grep test for string literals over 40 characters in `places/**/*.tsx` and `hud/**/*.tsx`.

## Structure

39. **Folder boundaries.** `engine/` imports nothing from `places/`, `data/` or `hud/`. A place imports `engine/` and `world/`, never another place. `hud/` imports no three. Check: ESLint `no-restricted-imports`.
40. **The page shell is 300 lines or fewer; any new file over 400 lines needs a written reason** (constitution rule 8). Check: a line-count test with an allow-list.
41. **Pure logic sits beside its component** (`<name>Logic.ts` or `plan.ts` with a test). No two files differ only by case. Check: test for the pair.
42. **Evidence in a 3D PR:** screenshots of each touched place at desktop and phone size, what could not be rendered, the draw delta (rule 2), the colour audit (rule 14), and the reduced-motion path. Check: PR template.

## Test hooks and fallbacks

43. **`window.__mm` exists only in dev and `--mode e2e` builds.** It exposes `ready`, `stats` (draws, triangles), `place` and `activeLoops`. A production build does not contain it. Check: a test greps the production bundle for `__mm`.
44. **`?seed=<n>` seeds all scene randomness** (scatter, idle timing, cloud drift) so two e2e runs draw the same frame. Adaptive quality is off in e2e mode. `?labels=off` hides world plates (the labels-off test in `player-experience.md`). Check: unit test that one seed gives one scatter; e2e screenshot twice.
45. **No WebGL, no problem.** When `webglSupported()` is false, or a place fails to load twice, the shell shows the `/plain` page: the same facts, built from the same pure plans as the world. Check: e2e with WebGL disabled asserts the Plain page and no console error.
46. **Portrait phone framing.** The camera fit for a place is one pure function; every plate painter uses one shared fit function. Check: unit tests on both; screenshot at 390 x 844.
47. **`perf/budgets.json` is the one budget file** (QA handoff). Shape: `{ "version": 1, "refReport": "headless", "places": { "<place-id>": { "draws": {"desktop": 150, "phone": 100}, "triangles": {"desktop": 200000, "phone": 100000}, "bytes": {"desktop": 3145728, "phone": 2097152} } } }`, with the rule 1 starting values. Every place in the registry has an entry; the Book has zeros. A value changes only in a PR that shows the new measurement (rule 2). Check: a unit test compares the registry with the file; `game3d.spec.ts` reads it (report-only below 1.5 times, blocking above, per rule 1).
48. **`window.__mm` is read-only and carries no facts.** It holds counters and ids only (`ready`, `stats`, `place`, `activeLoops`, `seed`), never a holding, price or note, so a screenshot or trace cannot leak a position. A test never writes through it. Check: unit test on its keys; the same bundle grep as rule 43.
49. **The WebGL-off page is tested in CI.** One e2e launches Chromium with WebGL disabled, opens `/plain` and each place's Plain view, and asserts the same labelled facts as the world plan, one key or tap to switch, and no console error. Check: that e2e (QA owns the runner; this file owns the assertion list).
50. **`?labels=off` hides every world plate** (the labels-off screenshot in `player-experience.md` ladder step 2). It is read in `WorldLabel.tsx` and works in dev, e2e and production builds; it changes nothing else. Check: e2e loads each place with `?labels=off`, asserts zero plates, and the screenshot still names the place by shape; a unit test on the flag.
