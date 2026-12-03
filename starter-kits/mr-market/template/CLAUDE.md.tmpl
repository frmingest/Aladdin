# CLAUDE.md: how to work on Mr Market

Mr Market is Faiz's 3D game about his real holdings, built on Graham's "Mr Market" parable. It rewards
knowing what you own, never trading it. One owner, real data: treat it that way.

This file is short on purpose. **The rules live in `specs/constitution.md`; read it first.** This file only
says how to start, which commands to use and which guardrails will stop you. Never add a rule here: a new
rule is a constitution change (its section 6), and a one-off lesson goes in the PR, not in this file.

## Read first, every session

1. `specs/constitution.md`: the 13 rules and how each is checked.
2. The spec you are working on: `specs/NNN-slug/specification.md`, `plan.md`, `tasks.md`.
3. The standard for your area, only when you touch it: `.claude/standards/3d-world.md`,
   `player-experience.md`, `economy-and-truth.md`.

## Session start routine

The `session_start.py` hook prints the branch, uncommitted files, the last commits and the spec folders.
Then:

1. Run `git status` and `git log --oneline -15` before repeating any "built", "merged" or "deployed" claim.
   A doc or an earlier session's summary is not evidence.
2. Read the open issues on the board. Work in Faiz's order: Ready first, then Backlog.
3. Take one Task issue (`S101-T3`) whose spec and plan are on `main`. Set it `in-progress` with your session
   name first; two sessions never hold one task. If Faiz asks for something with no spec, open a Spec issue,
   tell him its number, then run `/specify`.
4. Work on a branch off current `main`: `spec/NNN-slug` (spec, plan and tasks together), `task/S101-T3-slug` or `fix/topic`.
5. Run `truth-checker` if anything you read claims a status you have not seen in git.

## The workflow (spec-driven development)

| Phase | Command | Writes | Drafted by | Checked by | Human gate |
|---|---|---|---|---|---|
| 0 Constitution | (Decision issue, then a `constitution` PR) | `specs/constitution.md` | main session | `constitution-auditor` | Faiz merges |
| 1 Specify | `/specify <#spec-issue>` | `specification.md` | `spec-writer` | | |
| 2 Clarify | `/clarify S101` | Clarifications log, "Questions for you" | `spec-writer` | `spec-checker` | |
| 3 Plan | `/plan S101` | `plan.md` | `architect` | `constitution-auditor`, `economy-checker` | |
| 4 Tasks | `/tasks S101` | `tasks.md`, then the one spec PR | `architect` | `spec-checker` | **Faiz merges the spec PR** (specification, plan and tasks: his approval, R5) |
| 5 Implement | `/implement S101-T3` | code and tests | `engine-builder`, `world-builder` | the builder runs the tests | |
| Review | `/review` | findings, reviewer table | | `spec-checker`, `constitution-auditor`, `truth-checker`; `player-checker`, `economy-checker` by path | |
| Ship | `/ship-pr` | the PR | main session | hook and CI | Faiz merges |
| 6 Verify | `/verify S101` | look-and-judge list, spec revision if needed | | `truth-checker`, `player-checker` | Faiz at look-and-judge |

Rules of the road:

- No code before the spec PR is merged. It holds the specification, plan and tasks. Only if Faiz asks, the spec
  goes alone first and the plan follows in a second PR.
- One task is one branch and one PR against `main`. Never stack on an unmerged branch.
- Tests come first and start with the criterion ID they prove (`S101-AC2: ...`).
- A change after merge starts by revising the spec: retire the old criterion ID, add a new one. No `-v2` copies.
- No status in spec, plan or task files. Approval is Faiz's merge; status lives on the board.
- Never leave a throw-away spec or script (`*.tmp.*`, `*.config.*.timestamp-*.mjs`) in the tree; delete it before `/review`.
- Fix rounds: findings go back to the builder, only failed checks re-run. After two rounds, stop and ask Faiz.

## Agents

Nine agents in `.claude/agents/`. Three draft (`spec-writer`, `architect`), two build (`engine-builder`,
`world-builder`), five check (`spec-checker`, `constitution-auditor`, `economy-checker`, `player-checker`,
`truth-checker`). Checkers are read-only and never fix what they find. The main session orchestrates and
never fills a reviewer row for a checker that did not run.

Skills in `.claude/skills/` are methods agents load: `spec-writing`, `test-from-spec`, `reward-knowing`,
`player-experience`, `feel-and-performance`, `security-and-compliance`, `warren-munger`.

## Guardrails that will stop you

| Guardrail | What it refuses | Why |
|---|---|---|
| `hooks/guard_frozen.py` | Editing a file listed in `.claude/frozen-versions.sha256` on `main`; creating a `*WordsV2.ts` copy | Constitution rule 3 |
| `hooks/guard_bash.py` | Force-push, push to `main`, merging a PR, reading `.env`; asks before `git reset --hard` or `git clean -f` | Rules 9 and 12 |
| `hooks/check_pr.py` | Opening or editing a PR whose body is not the filled template, lacks a valid `Spec:`/`Task:` link, or skips a required checker | Rules 11 to 13 |
| `hooks/guard_words.py` | Text with a banned word (`docs/compliance/banned-words.txt`) in `places/*/words.ts` or `data/words/` | Rule 6; CI words lint is the judge |
| `hooks/session_start.py` | Nothing; it prints git state and warns when CLAUDE.md or the constitution outgrow their budget | Rule 10 |
| `settings.json` `deny` | Reading `.env` and key files, force-push, `gh pr merge` | Rules 9 and 12 |
| `settings.json` `ask` | Editing `.claude/`, `CLAUDE.md`, the constitution or CI workflows without Faiz's click | Agents never weaken their own guardrails |
| CI | Lint, types, tests, migrations, gitleaks, the PR check and the frozen-file check | The backstop when a hook is bypassed |

Never weaken, skip or work around a guardrail to get a change through. If one is wrong, say so and open an
issue. A hook is a guard against honest mistakes; CI is the backstop.

## Status honesty (constitution rule 10)

- Status words, in order: written, PR open, merged, deployed, verified live (R6). Say "written, not deployed" until you checked the live URL in this session or Faiz said he redeployed.
- Say "committed" only if `git log` shows it. A PR says "PR #N adds ...", never "merged" or "done".
- Run a claim before you write it. Say what you did not check.

## Pull requests

Use `/ship-pr`; never open a PR by hand. The body is `.github/pull_request_template.md`, filled in.
Give Faiz the link. Say which CI jobs have finished and which are pending. Never merge.
If a check cannot run here, open the PR as a draft and name the check.

## Plain words

Faiz reads every PR, comment and summary. Answer first. Sentences of about 15 words. Say what changes for
him, then the details. An end-of-session summary starts with about 100 plain words.

## This machine (Faiz's Linux box)

- Node 20 is in `~/.local/node20`, not on PATH: `export PATH=~/.local/node20/bin:$PATH`.
- No Postgres or Docker here: the Playwright demo stack runs in CI only. Say "not run here" in the PR.
- `gh` works for PRs and issues but cannot set GitHub Projects fields. Board status changes are Faiz's,
  or note them in the issue.
- Hooks run by `$CLAUDE_PROJECT_DIR`, so a `cd` does not break them. Prefer absolute paths anyway.
- Give `check_pr.py` the PR body as a literal file path (`--body-file /abs/path.md`). Write the file
  first, in its own command. A shell variable in the path is not expanded.
- Hooks run with `python3`. On a Windows machine change `python3` to `python` in `.claude/settings.json`.
- In a git worktree, hooks judge the worktree you run in (the hook's `cwd`), not the main checkout.

## Where things live

`specs/` (constitution, `decisions.md`, one folder per spec, `_templates/`), `backend/`, `frontend/` (the game),
`docs/architecture.md`, `docs/test-strategy.md`, `docs/compliance/`, `.claude/` (agents, skills, commands,
hooks, standards), `.github/` (CI, PR and issue templates).
