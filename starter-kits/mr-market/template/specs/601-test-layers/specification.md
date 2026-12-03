# S601: Test layers, AC coverage check and a fast pull-request run

Status: Draft

| | |
|---|---|
| Spec issue | #N (opened by the main session after this spec merges) |
| Area | quality |
| Roadmap sprint | Sprint 0 or 1 (with the walking skeleton, S401) |
| Written by | QA and Test Lead agent (seed spec, R3b) |

## In plain words

Every promise a spec makes is checked by a machine, or by a named person who writes down what they saw. A pull request shows green only when every promise has a test, the rules hold, and nothing secret or unlicensed slipped in. The whole check finishes in under ten minutes, so Faiz is never waiting on it.

## User stories

- **S601-US1.** As the owner, I want every acceptance criterion tied to a test, so that "done" means proven, not claimed.
- **S601-US2.** As the owner, I want the pull-request check to finish in under 10 minutes, so that review is never blocked by the machine.
- **S601-US3.** As the owner, I want one required check on `main`, so that nothing merges red.
- **S601-US4.** As the owner, I want the things only a person can judge (real GPU, real phone, a playtest) written down, so that "looks fine" has a name and a date.
- **S601-US5.** As the owner, I want the numbers that matter (draw calls, taps, slow tests) shown on every run, so that nobody has to go looking.

## Acceptance criteria

### S601-AC1 (US1): a criterion without a test fails CI

- **Given** a spec whose task is ticked and one of its automated criteria has no test naming its ID
- **When** the "Specs and hygiene" job runs the AC coverage check
- **Then** the job fails and names the spec, the criterion and the task
- Test level: unit (the checker's own tests, with made-up specs)

### S601-AC2 (US1): a test for a missing criterion fails CI

- **Given** a test whose name holds an AC ID that no spec defines
- **When** the AC coverage check runs
- **Then** it fails and names the test file and the ID
- Test level: unit

### S601-AC3 (US1): a manual criterion needs evidence before Done

- **Given** a spec with Status Done and a `[manual]` criterion with no line in its `evidence.md`
- **When** the AC coverage check runs
- **Then** it fails; with the evidence line present it passes
- Test level: unit

### S601-AC4 (US1): the coverage table is on the run page

- **Given** any pull-request run
- **When** the "Specs and hygiene" job ends
- **Then** the run summary holds a table with one row per spec: criteria, tested, manual, evidence
- Test level: CI self-check (read the summary of the first green run)

### S601-AC5 (US2): the pull-request run is under 10 minutes

- **Given** a pull request that changes backend, frontend and a spec
- **When** all required jobs run in parallel on a warm cache
- **Then** the run from push to "CI passed" takes under 10 minutes, and no browser shard takes over 8 minutes of tests
- Test level: CI measurement, recorded in `evidence.md` from the median of five runs

### S601-AC6 (US2): a slow test cannot sit in the pull-request run

- **Given** a browser test with a timeout above 120 seconds and no `@slow` tag
- **When** it starts
- **Then** the test fails at once with a message that names the tag, and `@slow` tests run only in the nightly job
- Test level: e2e

### S601-AC7 (US3): "CI passed" is the one required check

- **Given** a pull request where any job ended red, cancelled or skipped (except the PR-only job on a push to `main`)
- **When** "CI passed" runs
- **Then** it fails; when every job is green it passes
- Test level: CI self-check on a deliberately red branch

### S601-AC8 [manual] (US3): branch protection is on

- **Given** the new repository in GitHub
- **When** Faiz opens the branch settings for `main`
- **Then** "CI passed" is the only required check and a direct push to `main` is refused
- Who looks: Faiz, once, on the day of the first merge

### S601-AC9 (US2, US5): draw calls, taps and the slowest tests are in the run summary

- **Given** a green browser run
- **When** the report job ends
- **Then** the summary lists draw calls per place against their budget, the taps from a cold load per tested task, and the eight slowest tests
- Test level: CI self-check

### S601-AC10 (US1): the tap script counts from a cold load

- **Given** a journey row in the tap script with a limit of 2
- **When** the journey needs 3 clicks from a cold load
- **Then** the test fails and the failure lists each click
- Test level: e2e, on desktop and at 390 x 844 touch

### S601-AC11 (US4): people checks have a home

- **Given** a spec with a `[manual]` criterion
- **When** a person checks it
- **Then** one line in that spec's `evidence.md` holds the ID, the date, who, the device and what they saw, and the AC check accepts it
- Test level: unit (the checker reads evidence lines)

### S601-AC12 (US1): the guards run on every pull request

- **Given** a pull request that adds a banned word to a words file, or an asset with no licence row, or a new dependency with no register change
- **When** CI runs
- **Then** the matching job fails and names the file or package
- Test level: unit for each script; CI self-check on one deliberately bad branch

### S601-AC13 [manual] (US4): the first calibration is done

- **Given** the first place that has a draw-call budget
- **When** Faiz presses P on a real GPU and compares with the headless count
- **Then** both numbers are in `evidence.md`, and the budget gate is switched on only when they agree within 5 %
- Who looks: Faiz at look-and-judge

## States that are easy to forget

| State | Covered by |
|---|---|
| Empty (no specs yet) | S601-AC1: the check passes with nothing to check |
| Unknown data (a spec with no Status line) | S601-AC1: reported as an error, never skipped |
| Error or offline | not applicable: CI has no live service; the nightly job reads only the fixture world |
| First visit and return visit | not applicable |
| Phone, portrait | S601-AC10 |
| Reduced motion | not applicable here: tested by the places that own it |
| Screen reader | not applicable here |

## Constraints

- Constitution rules on tests and CI (see `specs/constitution.md`); the layers and budgets live in `docs/test-strategy.md`.
- Tests use made-up data only (S401 holds the fixture world).
- Pull-request budget: 10 minutes in all; each shard 8 minutes of tests; each browser test 90 seconds.

## Checks every spec answers

| Check | Answer |
|---|---|
| **Nudge check.** | No change: nothing in this spec reaches the player. |
| **Data check.** | No real data. The run summary holds counts and test names only. No new vendor. |
| **Truth check.** | It enforces truth: every number shown has a test, and unknown stays fog (see S501). |
| **Name check.** | No new name or art. |

## Out of scope

- Which places and journeys exist (S301, S201 and later specs own them).
- Visual baselines (a later spec; they start report-only).
- After-deploy smoke tests (written with the first deploy, read-only).
- The words list itself (S901 and the compliance folder own it).

## Clarifications log

| # | Date | Question | Answer | Answered by | Changed |
|---|---|---|---|---|---|
| 1 | | Is 10 minutes the target for the median run or for every run? | | | |
| 2 | | Who is the newcomer for playtest evidence (#492 in Aladdin)? | | | |

## Revisions

| Rev | Date | What changed | ACs retired / added | PR |
|---|---|---|---|---|
| 1 | 2026-12-03 | First version | | #N |
