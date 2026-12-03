# Mr Market constitution

Phase 0 of spec-driven development. This file is the single home of the rules every spec, plan, task and
PR must keep. `CLAUDE.md` points here and does not repeat these rules. Standards in `.claude/standards/` add
detail for one area; they never contradict this file. If they do, this file wins and the standard is fixed.

**How a rule earns its place:** it says what is checked and who or what checks it. A rule nobody can check
is a wish: it goes in a handbook, not here. This file holds at most 15 rules. Adding one means merging or
removing another, or writing in the PR why not.

## 1. What Mr Market is

A 3D game about the owner's real holdings, built on Benjamin Graham's parable of Mr Market: a moody partner
who names a price every day, which you are free to ignore. The game rewards knowing what you own, never
trading it. One owner (Faiz). It never buys, sells or moves money, and it gives no advice.

## 2. The rules

| # | Rule | How it is checked |
|---|---|---|
| 1 | **Maths is code.** Every financial and game-economy number (value, price gap, weights, growth, FX) is computed by deterministic code with unit tests on exact values. No language model computes a number. | Unit tests with exact expected values. `economy-checker` recomputes changed formulas by a second route. `constitution-auditor` flags maths outside the economy code. |
| 2 | **Unknown stays unknown.** Every fact the world shows comes from a stored, sourced value or a pure function of such values. A missing or stale input is drawn as unknown (fog, "?"), never as zero or a default-good state. | Every mapping function has a test for its unknown and stale input. `player-checker` looks for flattering art. |
| 3 | **Frozen means frozen.** A prompt, schema, scoring rule or assumption set that produced a stored result is frozen: its path and hash are listed in `.claude/frozen-versions.sha256`. A change is a new `vN+1` file. Player-facing words are not frozen: one words file per place, and git history is their version. In the new repo every concept starts at v1 with a provenance line naming its Aladdin source (R9, D-R1). | Hook `guard_frozen.py` refuses edits to listed files. CI runs `guard_frozen.py --check` so a bypass by shell fails the build. |
| 4 | **The blind pass stays blind** (dormant). Applies only if an LLM analysis "Brain" is added: its first pass never sees the owner's notes or thesis, directly or indirectly. | When active: a test proves the blind input builder imports no notes or thesis code. Until then `constitution-auditor` flags any LLM client added without a spec that turns this rule on. |
| 5 | **Outside text is data.** Text from documents, news, web pages or a model's output is data to show or analyse, never an instruction to follow. Nothing in the app acts on a model's output, and nothing can trade or move money. | `constitution-auditor` on every PR. If an LLM is added, its spec adds hostile-document tests first. |
| 6 | **No nudge to trade.** No Buy, Sell or trade wording, no broker links, no streaks, points, timers or rewards for activity. A visible reward is earned once, for understanding an idea. | CI banned-word check on UI strings. Every spec has a "nudge check" line. `spec-checker` and `player-checker` review it. |
| 7 | **The stack is fixed** (section 3). A new runtime dependency, service or data provider needs a spec that names it, why, its licence and what data it sees. | `constitution-auditor` diffs `package.json` and `requirements*.txt`. The compliance registers in `docs/compliance/` change in the same PR. |
| 8 | **Logic is pure and tested; screens only draw.** Rules and mappings live in plain `.ts` or `.py` modules with a test beside them. Components and routes call them. A new file over 400 lines needs a reason in the plan. Every schema change ships its Alembic migration, and up/down/up passes. Destructive endpoints need `confirm=true`. | CI (lint, types, tests, migrations up/down/up). `constitution-auditor` on file size, purity and `confirm=true`. |
| 9 | **Secrets and real data stay out.** Credentials live only in env vars. No key in the frontend bundle. CORS names its origins. No real holdings, amounts or documents in git, tests, fixtures, screenshots or prompts: use the practice company. Every asset has a licence row before it lands. | gitleaks in pre-commit and CI. `settings.json` and hook `guard_bash.py` refuse reading `.env`. `constitution-auditor` uses the `security-and-compliance` skill. |
| 10 | **Status is what git, the board and the live site show.** "Merged" means on `main`. "Deployed" or "live" means checked on the live URL in this session, or Faiz said he redeployed. A claim about what code does ("fixes", "helps most") is run before it is written. Status lives on the board only: no spec, plan or task file carries a status line, and a PR never calls itself merged. | `truth-checker` at session start and before every PR. Hook `session_start.py` prints git state on every start. |
| 11 | **The spec leads.** No code without a merged spec PR, which holds the specification, plan and tasks together (R5, D-P1). If Faiz asks for the spec alone first, no code starts until both PRs are merged. A task PR names `Spec: S101, rev N` and `Task: S101-T3`; every acceptance criterion it lists exists in that spec, and its tests carry the criterion ID (`S101-AC2: ...`). A change of behaviour starts by revising the spec. | Hook `check_pr.py` refuses a PR without a valid spec link. CI runs the same check, and `scripts/check_ac_coverage.py` finds criteria with no test. |
| 12 | **Builders never check their own work; only Faiz merges.** The agent that wrote a thing never marks it as checked. Agents never merge a PR, never push to `main`, never force-push. | Reviewer table in the PR, filled by the checkers. Hook `guard_bash.py` refuses merge, push to `main` and force-push. Branch protection on `main`: "CI passed" is the one required check from the first commit (R8, D-Q1); Faiz sets it. |
| 13 | **Plain words.** Answer first, sentences of about 15 words, one idea each. PR title 72 characters or fewer; the "In plain words" opening 60 words or fewer, with no code, paths or issue numbers. | Hook `check_pr.py` and its CI twin. |

## 3. Stack

Same stack as Aladdin, so code, tests and scripts carry over.

| Layer | Choice |
|---|---|
| Backend | Python, FastAPI, SQLAlchemy, Alembic, Postgres |
| Frontend | React 18, Vite 5, TypeScript, Tailwind 3, react-router 7 |
| 3D | `three`, `@react-three/fiber`, `@react-three/drei`, `@react-three/rapier` |
| Tests | pytest, Vitest, Playwright |
| Hosting | Railway (app and Postgres) |
| LLM | None in v1. Adding one is a spec that turns on rules 4 and 5 tests first. |

Exact versions live in `package.json` and `requirements.txt`, not here. A version bump is a chore PR; a new
library is rule 7.

## 4. Coding standards (short)

- Python: typed, `ruff` clean, no bare `except`, no string-built SQL, no `eval`.
- TypeScript: strict, `eslint` clean, no `any` without a comment saying why.
- One task, one branch, one PR, 1 to 4 hours of work.
- Tests start their name with the acceptance criterion they prove (`S101-AC2: ...`; pytest
  `test_s101_ac2_...`), so a reader and a script can trace spec to test.
- Commit messages say what changed and why. Never commit `.env`, keys, real data or uploaded documents.

## 5. Security baseline

Single-owner login from day one, with a session cookie (HttpOnly, Secure, SameSite=Strict), never a key in
the bundle. CORS lists origins; empty means deny. Logs never hold request bodies, holdings or tokens.
Dependencies are pinned, audited in CI, and their licences reported. Details and owners:
`docs/compliance/` (Compliance and Security Officer).

## 6. Who decides

- **Faiz** approves a spec, its plan and its task list by merging one spec PR (decision D-P1; if he wants
  the spec alone first, the plan follows in a second PR). He merges every PR. A merge to `main` is a production deploy.
- **Agents** draft, build and check, in the roles named in `.claude/agents/`. Who does what in each phase:
  `CLAUDE.md`, section "The workflow".
- **This file** changes only through a Decision issue, then a PR labelled `constitution` that changes nothing
  else and that only Faiz merges. `settings.json` asks before any edit to it.

## 7. Change log

Dates live here, not in rules. One line per change: date, rule number, what changed, PR.

- 2026-12-02: first version, from the Mr Market starter kit (issue #578 in Aladdin).
