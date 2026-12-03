# Agent roster for Mr Market

Owner: AI Enablement Lead. Written 2026-12-02 for issue #578. The agent files are in
`template/dot-claude/agents/`. Why the roster is this shape: `README.md` sections 2 and 3.

## In plain words

Nine agents instead of thirteen. Two write the documents (spec, plan, tasks). Two build. Five check, and a
checker never fixes what it finds. Each phase of the spec-driven loop has one writer and one or two checkers.
A typical PR now runs 3 to 5 checkers, all of them needed, instead of a 12-row table with half the rows
"skipped".

## The nine

| Agent | Role | Model | Tools | Writes | Phase |
|---|---|---|---|---|---|
| `spec-writer` | Drafts | opus | Read, Grep, Glob, Write, Edit | `specification.md` only | 1 Specify, 2 Clarify (answers) |
| `architect` | Drafts | opus | Read, Grep, Glob, Write, Edit, Bash | `plan.md`, `tasks.md` only | 3 Plan, 4 Tasks |
| `engine-builder` | Builds | sonnet | Read, Edit, Write, Grep, Glob, Bash | backend, rule files, migrations, tests | 5 Implement |
| `world-builder` | Builds | sonnet | Read, Edit, Write, Grep, Glob, Bash | frontend, 3D, words, assets, tests | 5 Implement |
| `spec-checker` | Checks | sonnet | Read, Grep, Glob, Bash | nothing | 2 Clarify gate, 4 Tasks gate, Review |
| `constitution-auditor` | Checks | sonnet | Read, Grep, Glob, Bash | nothing | 0, 3 Plan gate, Review |
| `economy-checker` | Checks | sonnet | Read, Grep, Glob, Bash | nothing (scratch scripts outside the repo) | 3 Plan gate, Review (by path) |
| `player-checker` | Checks | sonnet | Read, Grep, Glob, Bash | nothing (screenshots outside git) | Review (by path), 6 Verify |
| `truth-checker` | Checks | haiku | Read, Grep, Glob, Bash | nothing | session start, Review, 6 Verify |

The main session orchestrates: it runs the commands, routes findings back to the builder, opens issues and PRs,
and asks Faiz. It never writes `yes` in a reviewer row for a checker that did not run.

## Who does what in each phase

| Phase | Command | Drafts or builds | Checks the gate | Human gate |
|---|---|---|---|---|
| 0 Constitution | (Decision issue, `constitution` PR) | main session | `constitution-auditor` reads for contradictions | Faiz merges |
| 1 Specify | `/specify` | `spec-writer` | none yet | |
| 2 Clarify | `/clarify` | `spec-writer` answers and edits | `spec-checker` reads the spec cold, as a builder would (the "developer check") | Faiz merges the spec PR |
| 3 Plan | `/plan` | `architect` | `constitution-auditor`; `economy-checker` if numbers | |
| 4 Tasks | `/tasks` | `architect` | `spec-checker` (coverage, size, order) | Faiz merges the plan PR |
| 5 Implement | `/implement` | `engine-builder` or `world-builder`, test first | the builder runs CI's checks; that is not a review | |
| Review | `/review` | | `spec-checker`, `constitution-auditor`, `truth-checker`; `player-checker` if `frontend/`; `economy-checker` if economy paths | |
| Ship | `/ship-pr` | main session | hook `check_pr.py`, then CI | Faiz merges |
| 6 Verify | `/verify` | | `truth-checker` (live commit, smoke), `player-checker` (read-only look) | Faiz at look-and-judge |

## Why each model

- **opus for the two drafters.** The spec and the plan decide everything downstream; a weak spec costs every
  later phase. Aladdin's `game-designer` was opus for the same reason (`.claude/agents/game-designer.md`).
- **sonnet for builders and four checkers.** Builders need solid code. The checkers read diffs and run tests,
  which needs judgment but not the top model.
- **haiku for `truth-checker`.** Its work is mechanical: compare words with `git` and `gh` output. Aladdin ran
  `docs-sync-checker` and `board-steward` on haiku.
- Aladdin's `valuation-reviewer` was opus; `economy-checker` starts on sonnet because the recompute is
  scripted. Move it back to opus if it misses a case (decision 3 in `README.md`).

## Where Aladdin's 13 went

| Aladdin agent | Runs in 74 PRs with a reviewer table | Mr Market | Reason |
|---|---|---|---|
| `game-designer` | 47 | `spec-writer` | Specs are the SDD artifact; game lens comes from `reward-knowing` |
| `backend-engineer` | (builder) | `engine-builder` | Test first from criterion IDs |
| `frontend-engineer` | (builder) | `world-builder` | 3D only; no flat pages |
| `game-feel-engineer` | 46 | merged into `world-builder` (builds) and `player-checker` (checks) | It both built the kit and reviewed in `/game-review`: a builder checking its own work |
| `rules-auditor` | 18 | `constitution-auditor` | Same job, plus security, data and nudge lanes |
| `docs-sync-checker` | 59 | `truth-checker` | The Claude project mirror is gone; claims-vs-git stays |
| `board-steward` | 57 | `truth-checker` | Read-only board checks; issue creation moves to the main session |
| `release-manager` | 6 | `truth-checker` (CI state, live check) and `constitution-auditor` (migrations) | Its checks split cleanly |
| `game-ux-designer` | 48 | `player-checker` | One browser run gives both the evidence and the judgment |
| `playtest-qa` | 46 | `player-checker` | Same |
| `valuation-reviewer` | 5 | `economy-checker` | It exists for a real failure: the Toll Gate claim of 2026-11-15 |
| `compliance-officer` | 6 | skill `security-and-compliance`, used by `constitution-auditor` | Builders update the registers; a checker checks them |
| `llm-quality-guard` | 2 | dormant | No LLM in v1. It comes back with the spec that adds one |

Counts: "yes" rows in the "Who reviewed it" table of the 74 merged PRs (#295 to #577) that have one, read with
`gh pr list --state merged --limit 120` on 2026-12-02. The `qa-testlead` / `code-auditor` row said "yes" in 0 of
them.

## Rules every agent keeps

1. One agent, one lane. A drafter writes only its files; a builder only its task; a checker writes nothing in
   the repo.
2. Builders never call their own work checked and never fill a reviewer row.
3. Checkers never fix their findings; findings go to the builder named in the finding.
4. Two fix rounds at most, then the main session stops and asks Faiz.
5. Every agent says what it did not check or could not run.
6. After the first 10 task PRs, count runs and findings per checker (the same count as above) and cut or
   merge any that found nothing.
