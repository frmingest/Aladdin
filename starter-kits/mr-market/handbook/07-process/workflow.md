# Workflow: spec-driven development for Mr Market

Owner: Scrum Master / Product Owner. Method: specdriven.ai's six phases (`workroom/BRIEF.md` section 4). The layout
looks like GitHub's Spec Kit (`specs/NNN-slug/`); its details are not checked and nothing here depends on it. Agent
names follow the AI Enablement Lead's roster (`template/dot-claude/agents/`, `template/CLAUDE.md.tmpl`).

## In plain words

A feature is written as a short spec, plan and task list before any code. Faiz approves all three by merging one PR.
Each task then becomes one small PR. Once a sprint, Faiz plays the live build. A change after release starts with the spec.

## The loop at a glance

| Phase | Command | Writes | Drafted by | Checked by | Passed by |
|---|---|---|---|---|---|
| 0 Constitution | by hand | `specs/constitution.md` | main session | `constitution-auditor` | Faiz merges it |
| 1 Specify | `/specify <#issue>` | `specs/NNN-slug/specification.md` | `spec-writer` | coverage check (CI) | |
| 2 Clarify | `/clarify S101` | answers in the Clarifications log | `spec-writer` | `spec-checker` (Clarify gate) | |
| 3 Plan | `/plan S101` | `plan.md` | `architect` | `constitution-auditor`, `economy-checker` | |
| 4 Tasks | `/tasks S101` | `tasks.md` | `architect` | `spec-checker` (Tasks gate) | **Faiz merges the spec PR** (R5, D-P1) |
| 5 Implement | `/implement S101-T3` | code and tests, one PR per task | `engine-builder`, `world-builder` | `spec-checker`, `constitution-auditor`, `truth-checker`; `player-checker`, `economy-checker` by path | **Faiz merges** |
| 6 Verify | `/verify S101` | `evidence.md` lines; spec revisions | main session | `truth-checker` (live commit, smoke), `player-checker` | **Faiz at look-and-judge** |

## Spec numbers

The first digit names the area and its handbook folder (ruling R3). Numbers run up inside the range; a retired spec
keeps its number.

| Range | Area | Handbook | Seed spec in the kit |
|---|---|---|---|
| S000 to S099 | Bootstrap and constitution | 07-process, 08-agentic | S001 bootstrap |
| S100 to S199 | Game design | 01-game-design | S101 |
| S200 to S299 | Player experience | 02-player-experience | S201 |
| S300 to S399 | 3D tech | 03-3d-tech | S301 |
| S400 to S499 | Architecture | 04-architecture | S401 |
| S500 to S599 | Economy | 05-economy | S501 |
| S600 to S699 | Quality | 06-quality | S601 |
| S700 to S799 | Process | 07-process | none |
| S800 to S899 | Agentic | 08-agentic | none |
| S900 to S999 | Compliance and security | 09-compliance | S901 |

A seed spec ships with `Status: Draft` and no plan or tasks. The new repo runs `/clarify` and `/plan` on it as its first
real use of the method (R3b).

## 0. Constitution

The constitution holds the rules every spec obeys. A change goes through a Decision issue first, then a PR that
changes nothing else, with Faiz's explicit yes (constitution section 6).

## 1 and 2. Specify and Clarify

- Anyone opens a **Spec issue** from the form. It waits in Backlog with one user story.
- When a sprint picks it, `spec-writer` writes `specification.md` from `specs/_templates/` on branch `spec/NNN-slug`.
- What and why only. Every acceptance criterion has an ID (`S101-AC1`) and a Given / When / Then. A criterion only a
  person can judge carries `[manual]`.
- **Cap: 1,500 words**, about ten minutes for Faiz. A bigger feature is two specs. The starter spec in Aladdin grew to
  14,314 words (`docs/game/game3d-starter-level-spec-2026-11-22.md`); this cap is the answer.
- `spec-checker` reads it as a builder would: what would I have to guess? It asks at most 10 questions, each with a
  recommended answer.
- Questions only Faiz can answer go in the spec PR under "Questions for you". He answers in his review.
  `spec-writer` writes the answers into the log before the merge.
- A question that blocks several specs becomes a **Decision issue** instead.

## 3 and 4. Plan and Tasks

- `architect` writes `plan.md`: decisions, data, API contracts, 3D budget, dependencies, test plan, rollback. Cap
  1,500 words. Its "In plain words" top, at most 150 words, is all Faiz must read.
- `architect` writes `tasks.md`: tasks of 1 to 4 hours, one PR each, in dependency order, each naming its ACs. More
  than 12 tasks means the spec is too big.
- **Gate: Faiz merges the spec PR** holding all three files (ruling R5, decision D-P1). The merge is the approval;
  nobody writes an "approved" line. Branch protection makes the merge his alone. The PR says `Refs #<Spec issue>`,
  so the Spec issue stays open.
- Exception, only when Faiz asks: the spec goes alone first ("is this the right problem?") and the plan follows in a
  second PR. No code starts until both are merged.
- After the merge, the main session opens one **Task issue** per line of `tasks.md` (`S101-T1: ...`, `Part of #N`)
  (R6).

## 5. Implement

- One session takes one Task issue. It adds `in-progress` and its session name first. Two sessions never hold the
  same task (Aladdin audit 2026-11-01, finding 5).
- A `task/` branch off `main`. The PR targets `main`, never another branch. It names `Spec: S101, rev N` and
  `Task: S101-T3`; the hook `check_pr.py` checks both against `main`.
- Tests come first and carry the AC ID in their name (`S101-AC2: ...`). The coverage check
  (`handbook/06-quality/tools/check_ac_coverage.py`) fails a ticked task whose ACs have no test.
- The task's box in `tasks.md` is ticked in the same PR as its code (constitution rule 10).
- A behaviour the spec does not describe is a review finding. Revise the spec in the same PR, or take it out.
- SDD's "commit only when AI and human both validated": CI and the checkers are the AI check. Faiz's merge is the human
  check. Agents commit freely on their branch.

## 6. Verify and iterate

- After deploy, the main session runs `/verify S101`: `truth-checker` confirms the live app reports the merge commit
  and runs the read-only smoke test (R6). Until both pass, the word is "merged", not "deployed".
- `[manual]` ACs go on the sprint's look-and-judge issue. Each result becomes a line in the spec folder's
  `evidence.md`: AC ID, date, who looked. One evidence PR per sprint also sets those specs to `Status: Done`.
- The Spec issue closes with "verified live" and the date when every AC is tested or evidenced on the live app.
- **A change after merge starts by revising the spec.** Add a Revisions row. Never change what an AC ID means: retire
  it and add a new ID. Tests change in the same PR. Then the plan and tasks, then new Task issues.
- No `specification-v2.md` copies. Git is the history; the Revisions table is the summary.

## Small changes

| Change | Path |
|---|---|
| Code breaks an AC | Bug issue naming the AC, then a fix PR. No spec change |
| The spec was wrong or silent | Spec revision with a new AC, in the fix PR; Faiz sees the spec diff |
| No behaviour change (refactor, bump) | Task issue; the PR says `Kind: no behaviour change` and `Spec: none` |
| Typo or link in docs | PR with the `no-issue` label, docs only |

## Status words

Use exactly these, in this order. Each needs its check first (constitution rule 10).

| Word | Means | Checked by |
|---|---|---|
| written | on a branch, no PR | `git status` |
| PR open | a PR exists; it names which CI jobs have finished. "CI passed" is the one required check (R8, D-Q1) | the PR |
| merged | on `main` | `git log origin/main` |
| deployed | the live app runs that commit | `truth-checker` in `/verify`, this session |
| verified live | every AC tested or evidenced on the live app | smoke test, `evidence.md` |

Where each fact lives, once: spec phase in the spec's `Status:` line; task merged in the closed Task issue and the
ticked box (both move with the merge); deployed and verified live on the Spec issue; the sprint in its milestone. No
doc carries any other status line.

## Definition of Ready

**A spec is Ready** when: under 1,500 words; every AC has an ID and Given / When / Then; empty, unknown, error and
first-visit states each have an AC or a reason; the nudge, data, truth and name checks are answered (a new name is
checked against real brands before any art); out of scope is listed; no open question in the log.

**A task is Ready** when: it is in a merged `tasks.md`; 4 hours or less; what it waits on is merged; its tests are
named in the plan; its Task issue exists and no other session holds it.

## Definition of Done

The QA and Test Lead owns it: `template/docs/test-strategy.md`, section 8 (ruling R7). It covers a task PR and a spec.
This file does not restate it. Two process facts sit on top of it: a task PR claims nothing past "PR open", and a spec
is Done only after the live check at Verify (section 6).

## WIP limits

Faiz's attention is the scarce resource. These limits protect it.

| What | Limit | When it is hit |
|---|---|---|
| Spec PRs waiting for Faiz | 2 | No new spec is drafted |
| Specs in Implementing | 1 (2 if different areas and no shared files) | No new spec PR |
| Task PRs waiting for Faiz | 3 | Agents fix findings or prepare the next task; no new PR |
| Decision issues waiting for Faiz | 5 | Past its decide-by date, the recommended answer is taken at planning; Faiz can reopen |
| Active board items | 7 | Kept from Aladdin's `board-steward` rule 6 |

## Ceremonies for one human

| Ceremony | When | Faiz's time | Out |
|---|---|---|---|
| Sprint planning | start | 15 min | milestone with goal and done test; open decisions answered |
| Spec review | a spec PR opens | about 10 min | merge, or comments |
| Merge | task PRs ready | 2 to 5 min each | merge |
| Look-and-judge | end of sprint | about 20 min, live app, his phone and laptop | each `[manual]` AC: pass, Bug issue, or spec revision |
| Retro | after look-and-judge | 5 min reading | keep / drop / try in 10 lines, as the last comment on the look-and-judge issue; at most one new rule, and one weighed for removal |

No daily stand-up: the session start hook prints git state and open tasks. A sprint closes at look-and-judge, done or
not. Leftovers move on, and the milestone gets a one-line outcome. Minutes are estimates; Sprint 6's retro checks them.

## Decisions log

| Kind | Where it is written |
|---|---|
| Inside one spec | its Clarifications log |
| Across specs | `specs/decisions.md`, one append-only row per decision (`D-001`), linking the Decision issue and what it changed (template: `specs/_templates/decisions.md`) |
| A rule for everyone | the constitution, through its own PR |

## Board and labels

The board holds Spec, Task, Bug and Decision issues and all PRs (the Project's auto-add). Built-in workflows move
closed issues and merged PRs to Done. Agents cannot set Project fields (Aladdin
`docs/ops/github-projects-workflow-2026-11-12.md`, "Limits"), so nothing depends on a hand-moved Status column.

| Label | Use |
|---|---|
| `spec`, `task`, `bug`, `decision` | kind of issue, set by the forms |
| `owner:faiz`, `owner:claude` | who must act |
| `in-progress` | a session holds this Task issue |
| `area:game`, `area:3d`, `area:backend`, `area:economy`, `area:ci-ops`, `area:docs`, `area:compliance` | part of the app |
| `no-issue` | docs-only typo or link fix |

Views: Sprint (open Task issues of the milestone), Needs Faiz (open spec PRs, `owner:faiz`, decisions), Backlog
(Spec issues without a milestone), History (closed milestones).

## What `check_pr.py` must check (handoff)

- Sections of `.github/pull_request_template.md` present; no `<!--` placeholder left.
- Aladdin's plain-words limits: title 72 characters; opening 60 words with no code, path or issue number; body 400
  words outside the reviewer table; each result 25 words.
- `Spec: S101, rev N` names a folder on `main` and a revision that exists (or in the diff, for a spec PR). `Task:` ID exists in its `tasks.md`. Every AC ID
  in the table exists in that spec.
- `Refs #N` is enough only when every changed file is under `specs/`; otherwise `Closes #N`.
- Reviewer rows: the always rows plus the path-required rows; no rows needed for roles that did not apply.
