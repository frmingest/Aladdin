# 07 Process: how the Mr Market team works

Owner: Scrum Master / Product Owner. Written 2026-12-02 for issue #578. Companion files: [workflow.md](workflow.md)
(the spec-driven loop, gates, status words, Ready and Done, WIP limits, ceremonies) and [roadmap.md](roadmap.md)
(Sprint 0 to 6). Templates: `template/specs/_templates/`, `template/dot-github/ISSUE_TEMPLATE/`,
`template/dot-github/pull_request_template.md`.

## 1. Answer first

- Every change starts as a short spec in `specs/NNN-slug/`. Its acceptance criteria have IDs, and the tests carry those IDs.
- Faiz acts at three points: he merges the spec PR (spec, plan and tasks together), merges each task PR, and plays the live build once a sprint.
- The board holds one Spec issue per spec and one Task issue per task. One PR per task. Each status fact lives in one place only.
- Biggest change from Aladdin: Faiz's review moves early, to a one-page spec. Today it comes late, on long PRs he merges in about ten minutes.
- We leave behind the docs mirror, the dated plan and write-up docs, the 12-row reviewer table and the per-PR "go and look" chores.

## 2. What exists today

All numbers measured on 2026-12-02 with `gh` and `git` against `frmingest/Aladdin`, `main` at `aecf98a`.

| Fact | Value | Where it comes from |
|---|---|---|
| PRs | 414: 410 merged, 4 closed unmerged | `gh pr list --state all` |
| Time from PR open to merge | median 9.7 minutes | same, `createdAt` to `mergedAt` |
| Issues | 164, 33 open | `gh issue list --state all` |
| Milestones (sprints) | 46. Numbers 1 to 37 were back-filled on 2026-11-12 from PR ranges | `gh api .../milestones`; `docs/ops/github-projects-workflow-2026-11-12.md` "History" |
| Sprints since the board (2026-11-12) | 9 created. 2 closed, each on the day it opened (41, 44). 3 open with no open issue (38, 42, 43). "Hardening" (39) open since 2026-11-13 with 62 closed and 3 open issues | milestones API |
| One issue per PR | 83 PRs since 2026-11-12 close 83 different issues | PR bodies, `Closes #N` |
| PR length | median 774 words once the reviewer table arrived; table alone about 376 | `docs/ops/pr-language-review-2026-11-27.md` |
| After the plain-words rule | 16 PRs, median 350 words outside the table | PR bodies with "In plain words" |
| Reviewer table | 74 PRs, 808 rows, 470 say "skipped" (58 %). `qa-testlead` skipped in all 74. `llm-quality-guard` ran twice | PR bodies |
| Decisions waiting on Faiz | 12 open `needs-decision` issues. Six date from 2026-11-12 (#374, #375, #384, #385, #388, #391) | `gh issue list --label needs-decision` |
| Merge gate | `main` is not protected (`protected: false`, 0 rulesets). #377 asks Faiz since 2026-11-12 | `gh api .../branches/main` |
| Docs | 284 markdown files, about 376,000 words. `docs/game/` holds 204 files; 120 are `game3d-*.md` written since 2026-10-30 | `find docs` |
| Docs mirror | "project mirror pending" in 23 PR bodies (#519 to #577). No later mirror commit in `git log`. The 2026-11-01 audit found the project copy eight PRs behind | PR bodies; `docs/ops/agentic-coding-audit-2026-11-01.md` finding 3 |
| `CLAUDE.md` | 2,886 words, changed in 24 commits (`git log --follow`) | `CLAUDE.md` |

How one 3D feature is written down today: a contest plan (`docs/game/game3d-next-phase-contest-2026-11-28.md`, 2,217
words), one write-up per step (`game3d-carry-the-why-2026-11-30.md` 1,001 words, `game3d-first-real-tower-2026-11-30.md`
1,655, `game3d-keys-from-the-book-2026-12-01.md` 1,098), a spec (`game3d-starter-level-spec-2026-11-22.md`, 14,314 words)
and a review (`game3d-review-starter-level-2026-11-22.md`, 2,303).

The starter spec is already close to spec-driven work. It has beats, Faiz's answers (section 14) and build steps of one
PR each (section 11). But section 11 turned into a build log: each step adds "What the build does that this spec did not
say". That is the opposite of a spec that stays true.

The tooling I read: `.github/ISSUE_TEMPLATE/work-item.yml` (what and why, done when, related docs), `bug.yml`, the PR
template, its checker `.github/scripts/check_pr_template.py` (title 72 characters, opening 60 words, body 400, reviewer
result 25, must-run reviewers by path), `.github/workflows/pr-linked-issue.yml`, `.claude/commands/ship-pr.md`,
`game-review.md`, `game-ideas.md`, `.claude/agents/board-steward.md`, `docs/game/game-sprint-checklist.md` (10 plan
items, 10 review items), `docs/PROGRESS.md` (a pointer to the board) and
`docs/ops/rule-contradictions-decided-2026-11-17.md`.

## 3. Keep / Reuse / Rewrite / Scrap

| Item | Decision | Why | Source path(s) in Aladdin | Effort |
|---|---|---|---|---|
| Board: issue per item, milestone per sprint | Reuse with changes | It works: 83 of 83 PRs since the move close one issue. Add Spec, Task and Decision issues and phase labels | `docs/ops/github-projects-workflow-2026-11-12.md` | S |
| Board Status moved by hand | Rewrite | Why do we have it? To show the flow. But agents cannot reach the Projects API ("Limits" in the same doc), so Faiz or nobody moves it. Status now comes from things that move by themselves: issue closed on merge, the spec's `Status:` line, the `in-progress` label | same | S |
| "PR has a linked issue" check | Reuse with changes | Cheap and it held every time. Also accept `Refs #N` for a spec PR, which must not close its Spec issue | `.github/workflows/pr-linked-issue.yml` | S |
| Plain-words limits | Reuse as-is | They cut the median from 774 to 350 words outside the table | `check_pr_template.py` lines 41 to 45, `CLAUDE.md` "Plain words" | S |
| PR template | Rewrite | Keep the plain opening and honest checks. Add spec and task IDs and an AC-to-test table, which replace "What changed and why" | `.github/pull_request_template.md` | S |
| 12-row reviewer table | Rewrite | Why do we have it? PR #427 went up with no review (checker docstring). But 58 % of rows say "skipped". Keep only rows the changed paths require, plus any reviewer that ran | same; `check_pr_template.py` `must_run` | S |
| Work item form | Rewrite | "Done when" becomes Given/When/Then criteria inside the spec. Split into Spec, Task and Decision forms | `.github/ISSUE_TEMPLATE/work-item.yml` | S |
| Bug form | Reuse with changes | Add "which AC is broken" and a no-real-data tick | `.github/ISSUE_TEMPLATE/bug.yml` | S |
| Plan doc + write-up doc + review doc per feature | Scrap | Why do we have them? To record what was planned, built and decided. The spec folder does that in one place that stays true. 120 3D docs in 33 days is the cost | `docs/game/game3d-*.md` | none |
| Docs mirror to the claude.ai project | Scrap | Why? So claude.ai chats see the docs. It cost a rule, a checker lane, rule contradiction 9 and 23 "pending" notes, and it never stayed in sync | `CLAUDE.md` "Documentation sync"; `.claude/agents/docs-sync-checker.md` | none |
| `docs/PROGRESS.md` | Scrap | Status lives on the board only. A pointer belongs in the README | `docs/PROGRESS.md` | none |
| Docs-only PRs to move status after a merge | Scrap | Decision 1 needed them because docs carried status. Docs carry no status now | `docs/ops/rule-contradictions-decided-2026-11-17.md` row 1 | none |
| `Sprint:` history issue per milestone | Scrap | The milestone and its closed issues already show it | workflow doc, "History" | none |
| Game sprint checklist (20 items) | Rewrite | Good content in the wrong place. Identity, taps, voice and Plain view become fields in the spec template and lines in Done, checked per spec | `docs/game/game-sprint-checklist.md` | M |
| "After deploy (Faiz): walk to ..." on every PR | Rewrite | It made Faiz the tester (audit 2026-11-01 finding 2). Batch the human looks into one look-and-judge per sprint | PR template; audit | S |
| `needs-decision` label alone | Rewrite | 12 wait, the oldest 20 days. A Decision form carries a recommended default and a decide-by date | labels on the board | S |
| Status words ("written, not yet deployed") | Reuse with changes | They stopped false "built" claims. Add the last step, "verified live" | `CLAUDE.md` "Status honesty" | S |
| Dated filenames and an index line per doc | Scrap for specs | Numbered spec folders are their own index | `CLAUDE.md` "Docs layout" | none |
| `/ship-pr` | Reuse with changes | Keeps checks and reviewers in one command. Add: fill spec and task IDs and the AC table | `.claude/commands/ship-pr.md` | S |
| `board-steward` | Rewrite | Its checks split: the Tasks gate goes to `spec-checker`, the issue and PR hygiene to `truth-checker` (AI Enablement roster) | `.claude/agents/board-steward.md` | S |
| `/game-ideas` writing a dated doc | Rewrite | An idea becomes a Spec issue in Backlog: title plus one user story | `.claude/commands/game-ideas.md` | S |

## 4. Target design for Mr Market

The loop is in [workflow.md](workflow.md). In short:

| Phase | Artifact | Board | Checked by, then passed by |
|---|---|---|---|
| 0 Constitution | `specs/constitution.md` | Spec issue in Sprint 0 | `constitution-auditor`; Faiz merges |
| 1 to 4 Specify, Clarify, Plan, Tasks | `specs/NNN-slug/specification.md`, `plan.md`, `tasks.md` in one spec PR | Spec issue | `spec-checker`, `constitution-auditor`, `economy-checker`; Faiz merges the spec PR |
| 5 Implement | code and tests named by AC ID | one Task issue and one PR per task | CI and the checkers by path; Faiz merges |
| 6 Verify and iterate | `evidence.md`; a spec revision for any change | Spec issue closes when verified live | smoke test, `player-checker`; Faiz at look-and-judge |

**Docs strategy.** The spec folder replaces the plan-doc-plus-write-up pattern.

| Kind of writing | Mr Market home | In Aladdin today |
|---|---|---|
| What a feature does and why | `specs/NNN-slug/specification.md` | dated plan, contest and spec docs |
| How it is built | `specs/NNN-slug/plan.md` | write-up docs |
| The work breakdown | `specs/NNN-slug/tasks.md` and Task issues | "Build steps" sections, issues |
| Status | one home per fact (workflow.md "Status words"); no status line in any doc | `PROGRESS.md`, status lines in docs, issues |
| Decisions that cross specs | `specs/decisions.md` (one table) and the constitution | `rule-contradictions` doc, `CLAUDE.md` |
| Living system docs | `docs/architecture.md`, `docs/test-strategy.md`, `docs/compliance/` | same idea |
| Research, contests, audits | `docs/research/YYYY-MM-DD-slug.md`, frozen, linked from a spec | `docs/ops/`, contest docs |
| Screenshots | the PR or the look-and-judge issue, not git | PNGs in `docs/game/` |
| Claude project | one pointer note: "read the repo" | `claude/<name>.md` mirror |

A spec stays true. When the build finds something the spec did not say, the spec gets a revision in the same PR. Nobody
writes a separate "what we actually built" doc.

## 5. Lessons learned

| What cost time | Evidence | The rule now |
|---|---|---|
| PRs merged before CI finished | 35 of 97 (audit 2026-11-01 finding 1); `main` still unprotected today | Branch protection is part of Sprint 0's done test |
| Docs mirror always behind | audit finding 3; 23 "pending" notes | No mirror |
| Status went stale in docs | audit finding 6; contradiction 1 | A status fact changes only in the PR that makes it true |
| A spec became a build log | starter spec: 14,314 words, a "did not say" list per step | Spec under 1,500 words; the build writes back revisions |
| PR text too long to review | 774-word median (`pr-language-review-2026-11-27.md`) | Keep the limits; a spec and plan get a plain opening too |
| Reviewer rows nobody ran | 470 of 808 rows skipped | Required-by-path rows only |
| Faiz became the tester | audit finding 2; "After deploy (Faiz): walk to ..." | One look-and-judge per sprint, from a list |
| Decisions waited for weeks | 12 open, oldest 20 days | Decision form with a default and a decide-by date |
| Sprints never closed | milestones 38, 42, 43 open and empty; 39 open 20 days | A sprint closes at its review, with leftovers moved |
| Dead stacked merges, duplicate sessions | audit finding 5 | One PR per task, base always `main`, one session holds a Task issue |
| Rules piled up | `CLAUDE.md` changed in 24 commits, 2,886 words | Each rule names its check (hook, CI or agent). A retro adds at most one rule and weighs removing one |
| Claims nobody checked | `CLAUDE.md` 2026-09-26 (sprint "built" but never written) and 2026-11-15 (Toll Gate) | An AC with a named test makes a claim checkable |

## 6. First specs

Spec numbers follow the handbook area: 0xx cross-cutting, 1xx game design, 2xx player experience, 3xx 3D tech, 4xx
architecture, 5xx economy, 6xx quality, 7xx process, 8xx agentic, 9xx compliance (Compliance already uses 900 to 905).

- Spec 001: Bootstrap the repo from the kit. First because nothing else can start.
- Spec 002: Board, labels and issue forms. First because every later spec needs a home.
- Spec 003: Merge gate: protect `main`, require CI, adapt the PR checker. Aladdin went three weeks without it.
- Spec 701: Spec checks in CI: adopt the QA Lead's `check_ac_coverage.py` and add the word caps. It makes the gates cheap.
- Spec 702: Look-and-judge list: collect the `[manual]` ACs of the sprint's merged specs into one issue. It replaces per-PR chores.

## 7. Risks

- **Ceremony for tiny changes.** A typo should not need a spec. Workflow.md has a small-change path.
- **Specs grow again.** The checker enforces the word cap; the plan holds the how.
- **Faiz becomes the bottleneck at the gates.** WIP limits cap what waits on him. He reads the spec and only the plan's 150-word top.
- **An agent approves its own spec.** Approval is Faiz's merge of the spec PR, which branch protection makes his alone.
- **Task issues duplicate `tasks.md`.** `tasks.md` is the source; the agent creates the issues from it.
- **The method is new to everyone.** Sprint 6's retro measures whether it paid.

## 8. Open decisions for Faiz

1. **Your gate: one spec PR (spec, plan, tasks) merged before any code, reading the spec and only the plan's plain top?** Recommended: yes. Your merge is the approval, not a chat "yes".
2. **A sprint is a roadmap step with a goal and a done test, aimed at one week, closed by two weeks at most?** Recommended: yes. Aladdin's "sprints" were one-to-two-day feature batches that often stayed open.
3. **Drop the claude.ai project mirror?** Recommended: yes. Point the project at the repo instead.
4. **Keep "a used version is never edited" for game wording?** Recommended: no, as the constitution draft's rule 3 already proposes. Freeze only what made a stored result; wording changes by spec revision and git. Aladdin has 87 versioned files in `game3d/`.
5. **One look-and-judge per sprint on your real phone, about 20 minutes, instead of per-PR checks?** Recommended: yes.
6. **Spec numbers by area range?** Recommended: yes.
7. **Who plays the starter level for real?** Aladdin's #492 is still open. Recommended: name the person before Sprint 2 starts.

## 9. Handoffs

| Role | I need | I give |
|---|---|---|
| AI Enablement Lead | Round 2 fixes so the kit agrees with itself: (1) spec file name: `CLAUDE.md.tmpl` and `spec-writer` say `spec.md` and `_templates/spec.md`; the brief, QA's tool and my template say `specification.md`. (2) AC IDs: `AC-01` in `CLAUDE.md.tmpl`, `spec-writer`, constitution section 4; `S101-AC1` in the brief, QA's tool and my templates. (3) Approval: `spec-writer` writes "Approved by Faiz" after a chat yes, and the workflow table has chat gates at Clarify and Plan; I recommend the merge as the only approval, since a written line is a claim and a merge is evidence. (4) Owners for opening Task issues after the spec PR and for the live check at Verify (I named the main session). (5) `check_pr.py` per workflow.md's last section | Gates and who passes them; the templates; the PR template's `Spec:` and `Tasks:` lines and the three always rows |
| QA and Test Lead | Definition of Ready here; Definition of Done is theirs (`template/docs/test-strategy.md` section 8, R7), linked not restated. `check_ac_coverage.py` adopted as is: my templates use its `Status:` line, `[manual]` marker, ticked task lines and `evidence.md`. The linked-issue check accepting `Refs #N` for `specs/`-only PRs | AC IDs in every spec; one evidence PR per sprint from look-and-judge |
| Game Director | Seed specs for Sprints 2 to 6 in the spec template; refine the roadmap's game lines | Roadmap slots, the spec template's game fields |
| Player Experience Lead | The game fields in the spec template (visual verb + scene, identity target, tap count, Plain view, voice) checked against your standard | Look-and-judge ceremony |
| 3D Tech Lead | The draw-call and phone-frame budget line for plans | Plan template "Frontend and 3D" section |
| System Architect | `docs/architecture.md` as the living doc; plan template sections match your contracts | Decision log format |
| Economy Lead | A truth check line wording for specs | Spec template "Truth check" |
| Compliance Officer | Done: nudge, data and name checks are in the spec, PR and Ready lines | Spec 900 to 905 slots in Sprints 0 to 5 |
| Main session | `specs/decisions.md` seeded from `_templates/decisions.md` by bootstrap; this folder's scraps in `KEEP-REUSE-SCRAP.md`; decisions 1 to 7 in `DECISIONS-FOR-FAIZ.md` | |
