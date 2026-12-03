# Test strategy: Mr Market

Owner: Faiz (test manager) with the QA and Test Lead agent. The tables are the contract: change them first, then the
tests. Every new test starts with the acceptance-criterion ID it proves (for example `S003-AC2`).

Background and the reasons behind each rule: the starter kit, `handbook/06-quality/README.md`.

## 1. What quality means here, in order

1. **Truth in the world.** Every number the world shows comes from deterministic code through a pure mapping with a
   test. Unknown stays fog and never looks good.
2. **Nothing writes or spends what it must not.** Tests run on a throw-away demo stack. The after-deploy smoke only reads.
3. **The game works for the player.** Each place loads, explains failure, reaches its main task in 2 taps or fewer, works
   on a phone, honours reduced motion, and has a Plain view.
4. **Fast feedback.** The whole pull-request run finishes in under 10 minutes.

## 2. The layers and their time budgets

| Layer | What it proves | Tool and folder | Budget | Runs |
|---|---|---|---|---|
| L0 static | types, lint, secrets, AC coverage, no throw-away files | tsc, eslint, ruff, mypy, gitleaks, `scripts/check_ac_coverage.py` | 1.5 min per job | every PR |
| L1 pure logic | number-to-world maps, game rules, economy, word lint | Vitest (node), pytest unit: a `.test.ts` beside each `.ts` | Vitest 60 s, pytest 90 s | every PR |
| L2 integration | API, database, engine together | pytest + test client | 2 min | every PR |
| L3 contract | the fixture world equals what the backend demo serves; rules as tests | pytest, Playwright `request` | 1 min | every PR |
| L4 scene | each place opens cold, no console error, draw calls under budget, WebGL-off fallback | Playwright `scene`, `no-webgl` | 3 min per shard | every PR |
| L5 journeys | one acceptance criterion per test, seeded at its start; tap counts; phone (`@phone`) | Playwright `journeys`, `phone` | 5 min per shard, 90 s per test | every PR, 3 shards |
| L6 nightly | whole runs in one go (`@slow`); screenshots against baselines | Playwright `slow`, `visual` | 40 min | nightly |
| L7 after deploy | the live site answers and the places open, read-only | Playwright `smoke` | 10 min | each deploy |
| L8 people | real-GPU look, real phone (frame rate, heat, load), a newcomer playtest | `evidence.md` in the spec | 10 to 30 min | per spec, see section 6 |

Shape: about 80 % of all tests sit in L1. A rule that can be tested without a browser is tested without one.

## 3. Rules every test follows

- **Pure first.** A size, colour, crack, fog or position that encodes a number lives in a pure `.ts` file with a test
  beside it, including the unknown case. A React Three Fiber component draws; it holds no rule.
- **Names carry the ID.** `test("S003-AC2 storm beat in two taps", ...)`, `def test_s003_ac2_storm_scores_a_page()`.
- **Seeded, not slept.** Browser tests seed the save they need (`seedSave`), wait for `window.__mm.ready`, and never use
  `waitForTimeout` after a load. Random choices take a seed (`?seed=`); time comes from `page.clock` where it matters.
- **Short.** A pre-merge browser test takes under 90 s on CI. A test may raise its timeout above 120 s only with the
  `@slow` tag, which moves it to the nightly run (`e2e/support/fixtures.ts` fails it otherwise).
- **Clean.** Every test gets the `problems` fixture: a page error, a console error or an API 5xx fails it. A new entry
  in its allow-list needs a written reason.
- **Read-only smoke.** The `smoke` project aborts every non-GET request and never calls an endpoint that spends LLM
  quota. A contract test reads the smoke files and fails if that changes.
- **Throw-away runs have a home.** Look-and-feel runs use `PLAYTEST=1 npx playwright test --project=playtest`. Output
  goes to `frontend/playtest-out/` (gitignored). Never write a `_*.tmp.spec.ts`.

## 4. Spec to test traceability

- Each acceptance criterion in `specs/NNN-slug/specification.md` starts a line with its ID and is written as Given / When / Then:

  ```
  ### S003-AC2: Storm beat in two taps
  - Given a newcomer at the storm beat of the practice yard
  - When they pick the right answer
  - Then the Storms page is earned, in 2 taps or fewer from the card opening
  ```

- `[manual]` after the ID means a person checks it (real GPU, real phone, playtest). The check is one line in
  `specs/NNN-slug/evidence.md`: ID, date, who, device, what they saw.
- A ticked task in `tasks.md` lists the IDs it delivers: `- [x] T3 Storm card (S003-AC2, S003-AC3)`.
- CI job "Specs and hygiene" runs `scripts/check_ac_coverage.py`. It fails on: a ticked task whose ACs have no test; a
  Done spec with an untested AC or a manual AC without evidence; a test naming an ID no spec defines; a duplicate ID.
  It writes a coverage table to the run summary.

### 4b. Guards that run with the specs (L0)

| Guard | Script | Fails when | CI job |
|---|---|---|---|
| AC coverage | `scripts/check_ac_coverage.py` | an AC has no test, a test names no AC | Specs and hygiene |
| Words lint | `scripts/check_words.py` | a shown string holds a word in `docs/compliance/banned-words.txt` ("Mr Market" is allowed) | Specs and hygiene |
| Asset gate | `scripts/check_asset_licences.py` | a file in `frontend/public/` or `frontend/src/assets/` has no row in `asset-licences.md` | Specs and hygiene |
| Frozen files | `.claude/hooks/guard_frozen.py --check` | a listed rule file changed | Specs and hygiene |
| Secrets | gitleaks with `.gitleaks.toml`, full history | a secret-shaped string in any commit | Secret scan |
| Bundle scan | `scripts/scan_bundle.py` | the built bundle holds a secret, a forbidden setting name or a third-party host | Frontend |
| Dependencies | pip-audit, npm audit (high), `scripts/licence_report.py` | an advisory, or a copyleft or unknown licence | Dependencies |
| Register | `scripts/check_register.py` | a new package with no `third-party-register.md` change | Dependencies |
| PR body | `check_pr.py` from the base branch | the PR body is not the filled template | PR check |

`.pre-commit-config.yaml` runs the cheap ones before a commit and blocks `.env` files, uploads and throw-away files.
CI is the gate; the hook is a help.

## 5. The demo world

- One fixture world per scenario in `fixtures/worlds/` (for example `pips-lemonade.json`): made-up companies, no real
  data. The backend demo mode serves it in CI; `MM_FAKE_API=1` serves the same file from Playwright on a laptop without
  Postgres. The backend job runs `python -m scripts.check_fixtures --check`, which checks that both agree and that the fixture holds no real ticker.
- Demo mode refuses every write with 403. `e2e/setup/stack.setup.ts` checks the stack is healthy, migrated and in demo
  mode before any browser test runs. Never point `E2E_API_URL` at a deployed backend.

## 6. 3D: what a machine can and cannot judge

| Question | How | Gate? |
|---|---|---|
| Does the place load and throw nothing? | `scene` project, headless software WebGL | yes |
| Does it ask for too many draw calls? | `window.__mm.stats()` against `perf/budgets.json`, in the run summary | yes, once calibrated (below) |
| No WebGL at all? | `no-webgl` project: the page explains it and offers the Plain view | yes |
| Reduced motion? | `__mm.activeLoops()` is 0 with `reducedMotion: "reduce"` | yes |
| Main task in 2 taps or fewer? | `taps` fixture from a cold load; the count goes to the run summary | yes |
| Phone layout and touch? | `phone` project, 390x844, touch | yes |
| Does it still look the same? | `visual` project, Playwright container, fixed seed, clock and camera | report-only for 20 green nights, then the HUD gates |
| Frame rate, GPU time, heat, real load time | a person on a real device | no: L8 evidence |
| Does it read as the game, is it fun, does a newcomer learn? | a person; a playtest | no: L8 evidence |

**Calibration.** A draw-call count is a property of the scene, so a headless run can count it. It cannot time it.
For each new place, compare the headless count once with press-P on a real GPU. If they agree within 5 %, the
headless gate stands for that place. Write both numbers in the spec's `evidence.md`.

**People checks (L8).** Every spec with a 3D acceptance criterion gets one real-GPU look and one real-phone check
before Done. Every spec that teaches gets one newcomer playtest. Who plays is Faiz's call (open decision in the starter kit's `DECISIONS-FOR-FAIZ.md`).

## 7. Flaky tests and time

- CI retries a failed test once. A test that needs that retry twice in a month is rewritten or deleted.
- A shard over 8 minutes is split, never given more time. The run summary lists the eight slowest tests on every run.
- Fixed sleeps are a review finding. Wait for a state (`__mm.ready`, a dialog, a URL), never for a clock.

## 8. Definition of Done

This is the only Definition of Done (ruling R7). The workflow, the PR template, the checkers and `CLAUDE.md` link here and do not restate it.

**A task PR is done when:**

1. It closes an issue and ticks one task in `tasks.md`, listing the AC IDs it delivers.
2. Each of those ACs has at least one test that starts with its ID and asserts the "Then". A bug fix has a test that was
   seen failing before the fix.
3. Any new number-to-world mapping is pure, with a test for the unknown case.
4. "CI passed" is green. No `test.only`, no new allow-list entry without a reason, no timeout above 120 s without `@slow`.
5. A 3D change shows its draw calls within budget in the run summary, and the author has looked at the postcards. The PR
   says "headless only" or "real GPU" under "Seen in a browser?".
6. If behaviour differs from the spec, the spec changed first, in the same PR.

**A spec is done when:**

1. Its Status is Done and the AC check is green: every automated AC tested, every manual AC with an evidence line.
2. Real-GPU look, real-phone check and draw-call calibration are in `evidence.md` (for 3D specs); a newcomer playtest is
   there for specs that teach.
3. New places are in `perf/budgets.json` and have visual baselines.
4. No open bug is labelled with the spec. Faiz signed it off in `evidence.md`.

## 9. Risks the suite holds (fill in as specs land)

| Risk | Impact | Held by | Gap |
|---|---|---|---|
| A number drawn without a mapping test, or unknown drawn as good | High | L1 tests beside each mapping | |
| A write, or LLM spend, from a test run | High | demo mode 403s, smoke contract test | |
| The test hook ships in production | Medium | frontend job greps the bundle | |
| A place crashes or logs errors | Medium | L4 scene, `problems` fixture | |
| A place gets too heavy for a phone | Medium | draw-call gate, L8 phone check | frame rate is a person's |
| A main task needs more than 2 taps | Medium | `taps` fixture | |

## 10. Commands

```
cd backend && pytest -q                                   # L1 to L3, backend
cd frontend && npm test                                   # L1, Vitest
cd frontend && npx playwright test --project=scene --project=journeys      # needs the demo stack (section 5)
cd frontend && MM_FAKE_API=1 npx playwright test --project=scene           # laptop, no Postgres
cd frontend && PLAYTEST=1 PLACES=yard npx playwright test --project=playtest
python3 scripts/check_ac_coverage.py                      # AC coverage table
```
