# Cross-review: QA and Test Lead (round 2, 2026-12-03)

## Agree

- Compliance: the gap list is right. All nine gaps are closed or answered below.
- Architect: no LLM in v1 (R10); `check_fixtures --check` is now a CI step in the Backend job.
- Scrum Master: spec template and `specification.md` names (R1); the AC line format matches the checker.
- 3D Tech: `perf/budgets.json` shape from rule 47. `example-scene.spec.ts` now reads `places[id].draws[tier]` from `frontend/perf/budgets.json` (tier is `phone` in the phone project, else `desktop`; a missing budget fails the test).
- Player Experience: the tap script is committed: `tools/tap-script.spec.ts` (one row per tap AC; S201-AC4, AC5, AC6 seeded). AC5 has no steps yet and skips until `/plan` fills them.
- Economy and Game Director: rules as pure functions with exact values fit L1.

## Conflicts

| What | With | Ruling | Fix |
|---|---|---|---|
| Two Definitions of Done: `07-process/workflow.md` line 136 ("draft") and `test-strategy.md` section 8 | Scrum Master | R7 | `test-strategy.md` section 8 is the only one and says so. My README no longer restates it. Scrum Master: replace workflow.md's section with a link |
| `test-strategy.md` named `spec.md` | R1 | R1 | Fixed to `specification.md` |
| `CLAUDE.md.tmpl` line 74 lists "the PR check and the frozen-file check" as CI, but `ci.yml` had neither | AI Enablement | none | Added `pr-check` job (base-branch copy of `check_pr.py`) and a frozen-file step in Specs and hygiene |
| Job names: the PR template and `check_pr.py` name no job ("required jobs", "CI jobs finished"); `CLAUDE.md.tmpl` and the constitution name checks by kind | none | none | No mismatch. The only required name is "CI passed" (R8) |
| Compliance wants dependency audit failing; I had "report only" | Compliance | open | Took Compliance's side: blocking from day one. Cost: an advisory on an old pin blocks the next PR |

## Challenges

- **Keep** Compliance's request for a hash-only `llm_prompt_log` in M2: no test impact.
- **Scrap** nothing of the Game Director's. One caution: the temperament meter, if it scores holding through a fall, needs an `economy-checker` case; I cannot test intent.
- **Keep** the bundle scan though it costs a build already done: it runs on `dist` in the Frontend job, about 2 seconds.
- **Not worth it, so left out:** a licence report per PR on transitive Python packages beyond `pip-licenses` defaults (slow install); a rate-limit test (no LLM route, R10); security header tests (Architect's nginx text is not written; open until it is).
- Visual baselines stay report-only for 20 green nights; Player Experience may want HUD screenshots to gate sooner. Open.

## Handoffs

Accepted:
- Compliance gaps 1 to 6 and 9: done (see table). Gap 5 (real-data check): the pre-commit blocks documents and pictures outside `docs/`, `e2e/` and asset folders; `check_fixtures` rejects real tickers. Gap 6: S901-AC3 and AC10 route and bundle tests are S901's; the bundle scan is wired.
- Player Experience (S201 tap script) and Architect (fixture check): done.
- 3D Tech (budgets shape): done.

Given:
- Scrum Master: replace the draft DoD in `workflow.md` with a link; add a PR-body line `Third-party register: no change, <reason>` to the PR template (`check_register.py` reads it).
- AI Enablement: hook for `.tmp.` files exists as a pre-commit rule now; add `docs/compliance/allowed-hosts.txt` and `licence-exceptions.txt` to the bootstrap (empty, with a header).
- Compliance: `banned-words.txt` is read by `check_words.py` over `places/*/words.*` and `data/words/`. Player Experience must drop "mr market" from its own list.
- Main session: `bootstrap.sh` copies `reuse/copy-list-quality.tsv`; `.gitignore` lines from the README handoff.

## Guard summary (round 2)

New in `ci.yml`: words lint, asset gate, frozen check, script and hook tests (Specs and hygiene); bundle scan (Frontend); gitleaks with `.gitleaks.toml`; job *Dependencies* (pip-audit, npm audit high, licence report, register check); job *PR check*. All feed "CI passed". Added about 2 minutes of parallel jobs; the longest path is still the E2E shards (under 12 minutes cap, 8 of tests). Not run here: `ci.yml` was only parsed as YAML, never run on GitHub; the action versions marked "not checked" and `pip-licenses==5.0.0`, `license-checker@25.0.1` pins are unverified. Pre-commit ruff `rev` is a FILL.

## Check result

`python3 handbook/06-quality/tools/check_ac_coverage.py --specs template/specs`: exit 0, 8 specs (001, 101, 201, 301, 401, 501, 601, 901), all Draft, so no errors; 0 of about 98 automated criteria have tests, as expected before any code. Script unittests: all pass (about 40 tests). `tap-script.spec.ts` and `example-scene.spec.ts` are not type-checked here (no Playwright installed in the kit).

Files changed: `handbook/06-quality/README.md`, `tools/` (7 new scripts, 5 test files, gitleaks.toml, pre-commit-config.yaml, tap-script.spec.ts, example-scene.spec.ts), `template/docs/test-strategy.md`, `template/dot-github/workflows/ci.yml`, `reuse/copy-list-quality.tsv`, `template/specs/601-test-layers/specification.md`.
Conflicts still open: blocking dependency audit; HUD visual gate timing; security headers (Architect).
Needs Faiz: turn on "CI passed" as the only required check; the 10-minute target needs measuring on the first real runs.
