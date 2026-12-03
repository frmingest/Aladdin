# 06 Quality: tests, CI and the Definition of Done

Owner: QA and Test Lead, issue #578. Every Aladdin fact names the file, commit or CI run checked in this session.
Only read-only commands ran (`git`, `gh`, `grep`, `wc`, `playwright test --list`).

Files in this folder:

| File | What it is | Goes to (new repo) |
|---|---|---|
| `tools/check_ac_coverage.py` | "every acceptance criterion has a test" check | `scripts/check_ac_coverage.py` |
| `tools/test_check_ac_coverage.py` | its 10 tests (green here) | `scripts/tests/` |
| `tools/playwright.config.ts` | the projects (type-checked, listed here) | `frontend/playwright.config.ts` |
| `tools/fixtures.ts` | error watch, tap counter, seeding, fake API, timeout rule | `frontend/e2e/support/fixtures.ts` |
| `tools/example-scene.spec.ts` | patterns: AC IDs, draw-call gate, taps, reduced motion | `frontend/e2e/scene/` |
| `tools/playtest-look.spec.ts` | the home for look-and-feel runs | `frontend/e2e/playtest/look.spec.ts` |
| `tools/tap-script.spec.ts` | the committed cold-load tap script, one row per tap criterion (S201) | `frontend/e2e/journeys/taps.spec.ts` |
| `tools/check_words.py`, `check_asset_licences.py`, `licence_report.py`, `scan_bundle.py`, `check_register.py` (each with a `test_` file) | the compliance guards, round 2 | `scripts/` and `scripts/tests/` |
| `tools/gitleaks.toml`, `tools/pre-commit-config.yaml` | secret scan config and local hooks | `.gitleaks.toml`, `.pre-commit-config.yaml` |
| `../../reuse/copy-list-quality.tsv` | where each file above goes, plus the Aladdin test files worth copying | read by `bootstrap.sh` |

Template files I own: `template/docs/test-strategy.md` and `template/dot-github/workflows/ci.yml`.

## 1. Answer first

1. Mr Market tests the world's **rules** without a browser, and uses the browser only to prove each place opens, stays clean and keeps its tap count.
2. Every acceptance criterion gets an ID (`S003-AC2`). Test names start with it. A one-second CI check fails when a finished task or spec has a criterion with no test.
3. The pull-request run finishes in **under 10 minutes**: three browser shards, a built bundle instead of the dev server, and long playthroughs moved to a nightly run.
4. Numbers a person must see (draw calls, taps, slowest tests) go into the **run summary** on every run, and draw calls **gate** once calibrated.
5. Biggest change from Aladdin: from "add a test, raise the timeout" to **spec-driven tests with budgets**. Aladdin's one E2E job grew to 14 to 21 minutes and twice ran out of time in one day.

## 2. What exists today

**Counts (tracked files, `main` at `aecf98a`):**

| Layer | Files | Tests | Notes |
|---|---|---|---|
| Backend pytest | 179 `test_*.py` (132 unit, 47 integration) | 1,914 `def test_`, 61 `parametrize` | 2,159 cases per `docs/ops/mypy-ratchet-2026-11-17.md`. Game: 16 unit files (254 tests), 13 `test_game_*` integration files. |
| Vitest | 275 `*.test.ts(x)` | 2,460 `it`/`test` calls | `game3d/` 173 files and 1,581 calls; `lib/` 69; `components/` 32; `pages/` 1. |
| Snapshots | 1 | | `frontend/src/game3d/__snapshots__/exitSnapshot.test.ts.snap`, a geometry lock before a refactor. |
| Playwright `smoke` | 3 specs | 47 | `smoke.spec.ts`, `game-pages.spec.ts`, `game-errors.spec.ts`: all normal-app or flat Fortress pages. |
| Playwright `smoke-3d` | 1 spec | 4 | `frontend/e2e/game3d.spec.ts` |
| Playwright `regression` | 11 specs + `stack.setup.ts` | 88 | `game3d.spec.ts` 32, `rules.spec.ts` 22, `gate.spec.ts` 8, `postcards.spec.ts` 7, `practice.spec.ts` 6, `touch.spec.ts` 5, four others 1 to 2 each |

**How the frontend unit tests work.** `frontend/vitest.config.ts` runs in the `node` environment. There is no
Testing Library in `frontend/package.json`; 63 test files render components with `react-dom/server`. Fast, and enough
for HUD markup. The `qa-testlead` skill still says "Vitest + React Testing Library": it is out of date.

**3D pure logic.** In `frontend/src/game3d/`, 137 of 215 non-test `.ts` files have a test beside them. Most of the 78
without one are word files. A few rules do not: `motionPref.ts` (reduced motion), `webgl.ts`, and the 501-line hook
`usePracticeYard.ts`. The pattern to keep is `holdingLandLogic.test.ts`: "unknown never flatters", fog drawn as mist,
colour never the only signal. (`.claude/standards/game3d-standard.md:11` calls it `holdingLand.ts`; the file is `holdingLandLogic.ts`.)

**Browser support code.** `frontend/e2e/support/guard.ts` fails a test on a page error, console error or API 5xx, with
an allow-list where each entry says why (one entry left). `frontend/e2e/regression/stack.setup.ts` checks health and
migration head, turns demo mode on and confirms it. `frontend/e2e/support/starter.ts` seeds local storage before the
app loads. `frontend/src/game3d/Scene.tsx:345-353` exposes `window.__g3dPlace` in development builds only, so tests can
place the hero exactly.

**What is not tested.** No test covers the WebGL-off fallback (`webglSupported()`, `<Unavailable />` at
`frontend/src/pages/Game3DPage.tsx:1626`). No `toHaveScreenshot`, no `page.clock`, no CPU throttle, no `forbidOnly`.
Tap counts are counted by hand and live in test names (`lemonGate.spec.ts:64`). Reduced motion appears in 3 practice
tests. 46 test files each repeat their own "no buy or sell wording" check. Only 12 Vitest titles carry an issue number.

**CI today** (`.github/workflows/`, 4 files, 18 commits):

| Job | Checks | Time (run 46934977754, 2026-12-02) |
|---|---|---|
| Backend | ruff, pytest | 1 m 54 s (pytest 80 s) |
| Migrations | Alembic up/down/up, one head, Postgres 16 | 46 s |
| Frontend | tsc 23 s, eslint 13 s, vitest 40 s, build 15 s | 1 m 53 s |
| E2E | demo stack + Playwright `regression`, postcards comment | 16 m 35 s; cap 30 min (#570, `914314e`) |
| Secrets | gitleaks, full history | 13 s |
| Type check | mypy ratchet (baseline now empty) | 55 s |
| Dependency audit | pip-audit, npm audit, report-only | 25 s |
| `pr-template.yml`, `pr-linked-issue.yml` | PR body and `Closes #N` | small |
| `smoke.yml` | live site, read-only, two steps with own timeouts | 25 min cap |

**What is slow, flaky or low-value.**

- **E2E is the whole wait.** Six runs on 2026-12-01/02: 14.3 to 20.8 minutes of Playwright for 84 to 88 tests.
  The annotations show two files dominate: `game3d.spec.ts` 7.4 to 11.1 min, `practice.spec.ts` 6.8 to 9.5 min.
- **Why:** each test cold-loads `/game3d` on the Vite dev server with software WebGL; files run serially inside a worker
  (no `fullyParallel`); 21 fixed `waitForTimeout` sleeps; 14 tests raise their own timeout to 120 to 420 s.
  8 of the 80 commits on `frontend/e2e` fix timing (`be826c5` "240 s budget", `59b7bbc`, `577d62d`, `c6eebc4`).
- **Cancelled runs lose the report.** Runs 46665797194 and 46644065353 hit the 20-minute job cap; the annotations say
  "No files were found ... No artifacts will be uploaded". Nobody could see which test was slow.
- **Browser install is not cached:** 30 s in one run, 4.5 min in another.
- **Main runs cancel each other.** `concurrency: ci-${{ github.ref }}` with cancel-in-progress cancelled two `main`
  runs on 2026-12-01 (46677080327, 46676945400).
- **A report-only number nobody read.** The draw-call count runs on every PR since `fd3016c` (2026-11-17), written to the
  log and an attachment. On 2026-11-28 the contest doc (`docs/game/game3d-next-phase-contest-2026-11-28.md:54`) still
  quoted the courtyard's 528 from early November: "No later number found".
- **Smoke runs twice per deploy** (for example 18:42:32 and 18:42:41 on 2026-12-01; likely one run per Railway
  service, not checked).
- **No required checks.** Branch protection is still open (#377; `docs/ops/test-strategy-2026-11-12.md` F-3).
- **What earned its place:** the E2E suite found a real bug: the Quest log covered the menu's first rows (`5a17007`).
  `rules.spec.ts` reads the smoke files' source and fails if they stop aborting writes. Keep both ideas.

**The stray files and the process gap behind them.**

- 10 untracked `frontend/e2e/_*.tmp.spec.ts` plus `frontend/_measure.tmp.config.ts` (2026-11-27 to 2026-12-02). Each
  stubs every `/api` call with a 503, fakes the demo-mode answer, and writes a session scratchpad path into the code.
  `_play573` and `_playhall573` carry the same fake-API map.
- 47 untracked `frontend/vitest.config.ts.timestamp-*.mjs`. All 47 import from `file:///sessions/rcw-.../mnt/Aladdin`:
  sandbox sessions with the repo mounted, 2026-10-31 to 2026-11-09. Vite bundles the config to a temporary file and
  deletes it after loading; there the delete never happened (cause not proven: a killed run or a mount that refused it).
- **The gap:** the `playtest-qa` agent must run the UI in a browser, but there is no checked-in place to do it. The demo
  stack needs Postgres, which the local Linux machine does not have, so each session invents a stub. The agent's stated
  output folder, `docs/screenshots/<date>/`, has never existed (0 files). Nothing cleans up at session end. `.gitignore`
  line 25 covers `vite.config.ts.timestamp-*.mjs` (`f0d71b4`), not vitest's. No CI step or hook looks for leftovers.

## 3. Keep / Reuse / Rewrite / Scrap

Effort: S under 2 hours, M half a day, L more.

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

## 4. Target design for Mr Market

**The pyramid with budgets** (full table in `template/docs/test-strategy.md`, section 2). L0 static and L1 pure logic
carry about 80 % of the tests and finish in under 2 minutes. L4 scene and L5 journeys run in three Playwright shards of
under 8 minutes. L6 nightly holds `@slow` playthroughs and screenshots. L8 is people: real GPU, real phone, playtest.

**What a 3D game needs that a page app does not:**

| Need | Design |
|---|---|
| Every number-to-world map tested | A pure `.ts` with a `.test.ts` beside it, including unknown = fog. Components hold no rules. |
| Scene smoke | One cold load per place: `__mm.ready`, title, no console error, a postcard. |
| WebGL fallback | `no-webgl` project starts Chromium with `--disable-webgl --disable-3d-apis`; the page explains and offers the Plain view. |
| Deterministic runs | Fixture worlds, a seeded random (`?seed=`; Aladdin already seeds `confettiLogic.ts`, `horizonPieces.ts`, `duelV1.ts`), `page.clock`, fixed camera stands. |
| Draw calls in CI | `__mm.stats()` against `perf/budgets.json`, gated, in the run summary. |
| What headless cannot measure | Frame rate, GPU time, shader and fill cost at 2x resolution, texture upload stalls, heat, phone load time. These are L8 evidence lines. |
| Visual regression (#393) | Nightly in the Playwright container, baselines made only there; report-only for 20 green nights, then HUD screenshots gate; the canvas keeps a 2 % tolerance. |
| Cold-load tap count | `taps` fixture: `coldLoad`, counted clicks, taps and keys, `expectAtMost(2)`, the count in the summary. |
| Phone profile | `phone` project (390x844, touch) runs every `@phone` journey. Real frame rate on a real phone stays a person's (#553). |
| Reduced motion | Pure test of the motion setting; browser test that `__mm.activeLoops()` is 0 under `reduce`. |

**Spec-driven traceability, concretely.** A criterion is a line that starts with its ID, then Given / When / Then.
`[manual]` marks the ones a person checks; their proof is a line in `evidence.md`. Ticked tasks list their IDs.
`tools/check_ac_coverage.py` reads specs, tasks, evidence and test files in about a second and fails on: a ticked task
with an untested AC; a Done spec with a gap; a test naming an ID no spec defines; a duplicate ID. A comment does not
count as a test. pytest names use underscores (`test_s003_ac2_...`) and still match.

**Definition of Done**, for a task PR and for a spec: only in `template/docs/test-strategy.md`, section 8 (R7). Not restated here.

**CI** (`template/dot-github/workflows/ci.yml`), job names as the Actions page shows them: *Specs and hygiene* (AC check,
words lint, asset gate, frozen files, hook tests), *Backend*, *Migrations*, *Frontend* (also the test-hook grep and the
bundle scan), three *E2E shard* jobs, *E2E report*, *Secret scan*, *Dependencies* (audit, licences, register), *PR check*
(PR runs only), one required check **CI passed**, and a *Nightly* job. Round 2 closed the compliance gaps; see
`workroom/reviews/06-quality.md`.

**Playtests have a home.** `PLAYTEST=1 PLACES=yard npx playwright test --project=playtest` writes four variants per
place (desktop, desktop reduced motion, phone, phone landscape) to `frontend/playtest-out/<date>/`, gitignored.

## 5. Lessons learned

| What went wrong in Aladdin | Rule now |
|---|---|
| A report-only draw-call number ran on every PR for 11 days and nobody read it (`fd3016c`; contest doc line 54). | A number goes to the run summary or it gates. Report-only has an end date. |
| The E2E job outgrew its cap; the fix was more minutes (#570, `914314e`) and per-test budgets up to 420 s (`be826c5`, `59b7bbc`). | Shards with a fixed budget; tests over 120 s are `@slow` and nightly. |
| Cancelled runs uploaded no report (runs 46665797194, 46644065353). | The test step's timeout is below the job's. `smoke.yml` learned this on 2026-11-13; `ci.yml` never did. |
| The smoke project ran regression specs by a bare file name (`docs/ops/test-strategy-2026-11-12.md` F-4). | One folder per project; `testMatch` by folder. |
| Three smoke tests were wrong for days after a place was removed (same doc, F-0). | Tests carry AC IDs; removing a criterion makes its tests fail the orphan check. |
| 20 of 37 game PRs merged with nobody seeing the page (same doc, section 9). | Manual criteria need an evidence line before a spec is Done. |
| Throw-away specs and temp files piled up (section 2). | `playtest` project, fake API, `.gitignore`, hygiene CI step. |
| No required check after 81 days (#377). | Day one: "CI passed" is the one required check. |
| Ref-based concurrency cancelled `main` runs. | Group by PR number or commit; cancel only on PRs. |

## 6. First specs

The Scrum Master assigns the final numbers.

- Spec 090: Test harness and demo world (fixture world, demo mode, `window.__mm`, projects, CI). First, because every other criterion needs it to be testable.
- Spec 091: Scene smoke and draw-call budget per place, with one real-GPU calibration. First, because Aladdin's 3D grew to 528 draws before anyone gated it.
- Spec 092: WebGL-off fallback and Plain view reachable in one tap. Cheap, and untested in Aladdin.
- Spec 093: Phone and reduced-motion profile (sizes, touch, zero loops). The 3D game has no phone tier yet (#554).
- Spec 094: Playtest protocol: who plays, what is written in `evidence.md`, how often. Needs Faiz's call on #492.
- Spec 095: Visual baselines, nightly. Last of the six: it needs places to stand still first.

## 7. Risks

- **Headless and real counts differ** (shadow passes, resolution-based detail). Calibrate per place; re-check when the renderer changes.
- **Visual baselines are noisy** in software WebGL. Report-only first; strict only for HUD screenshots.
- **The fake API drifts** from the backend. The backend job's contract step fails when they disagree.
- **AC IDs get gamed** with trivial tests. Reviewers check that each test asserts the "Then"; QA samples one per PR.
- **Too many criteria** slow everyone. Aim for 3 to 7 per spec.
- **Nobody plays it.** Manual criteria block Done until a person writes the evidence line (#492 is still open).
- **The test hook leaks** into production. The frontend job greps the bundle.
- **Not checked:** `actions/cache` and `actions/download-artifact` versions, `vite preview` proxying `/api` in the new config, how much faster a built bundle loads than the dev server. Measure in week 1.

## 8. Open decisions for Faiz

1. Make **CI passed** the one required check on `main` from the first commit? **Recommended: yes.**
2. Let the headless draw-call count **block** a PR once each place is calibrated on a real GPU? This replaces the wording in `.claude/standards/game3d-standard.md:22`. **Recommended: yes.**
3. Move whole playthroughs (`@slow`) to a **nightly** run, out of the pull-request gate? **Recommended: yes.**
4. Who writes the **real-phone and newcomer-playtest** evidence lines? **Recommended:** Faiz does the 10-minute phone check per 3D spec; a newcomer named by Faiz plays each teaching spec (#492).
5. Make **visual comparison** blocking for HUD screenshots after 20 green nights? **Recommended: yes; the 3D canvas stays report-only.**
6. Replace the 46 per-file wording checks with **one words lint**? **Recommended: yes**, whatever the Rule 3 decision is.

## 9. Handoffs

| To | What |
|---|---|
| 3D Tech Lead | `window.__mm` (ready, stats, place, activeLoops) in dev and `--mode e2e` builds only; seeded random via `?seed=`; first `perf/budgets.json`; WebGL-off page with Plain view; no adaptive quality in e2e mode. |
| System Architect | Fixture world format and a backend `--check` command that compares it with demo mode; `/health` and a status endpoint with migration head; repo paths for the `FILL` lines; `vite preview` proxy. |
| Scrum Master / Product Owner | Spec template with the AC line format, `Status:` line, `tasks.md` lines listing AC IDs, an `evidence.md` template; PR template asks for AC IDs and "headless only / real GPU". |
| AI Enablement Lead | Rewrite `playtest-qa` to use `--project=playtest` and `playtest-out/`; update the `qa-testlead` skill (AC names, no Testing Library); a pre-commit hook refusing `*.tmp.*` and `.timestamp-*.mjs`; `CLAUDE.md.tmpl` line "never leave a throw-away spec". |
| Game Director | First specs with 3 to 7 criteria each in Given / When / Then, tap targets per main task, and which Aladdin journeys survive. |
| Player Experience Lead | Phone sizes, the reduced-motion definition (zero loops), tap targets, screen-reader checks to automate. |
| Economy Lead | Engine rules as pure functions with exact expected values, plus invariants ("unknown never flatters"). |
| Compliance and Security Officer | Fixture worlds hold made-up data only; smoke stays read-only; gitleaks config. |
| Main session | Copy `tools/` files to the destinations in the table at the top; `.gitignore` lines `*.config.*.timestamp-*.mjs`, `frontend/playtest-out/`, `frontend/postcards/`, `frontend/blob-report/`, `frontend/test-results/`, `frontend/playwright-report/`; a `smoke.yml` from Aladdin's with the changes in section 3. |
