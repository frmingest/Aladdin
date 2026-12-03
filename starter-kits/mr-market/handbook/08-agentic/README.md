# 08 Agentic: Claude Code setup and guardrails for Mr Market

Owner: AI Enablement Lead. Written 2026-12-02 for issue #578. Every fact about Aladdin below names the file or
command I used in this session; anything else says "not checked". Files I wrote: `template/CLAUDE.md.tmpl`,
`template/specs/constitution.md`, and `template/dot-claude/` (9 agents, 8 commands, 7 skills, 5 hooks with
tests, `settings.json`, `frozen-versions.sha256`, `README.md`). The roster is in `agent-roster.md`.

## 1. Answer first

1. **One home for the rules.** `specs/constitution.md` holds 13 rules, each with how it is checked. `CLAUDE.md`
   drops from 219 lines to about 110 and only points to it.
2. **The spec leads.** Eight commands follow the spec-driven phases. A hook refuses a task PR whose spec and
   plan are not already on `main`.
3. **Nine agents, not thirteen.** Two draft, two build, five check. A typical PR runs 3 to 5 checkers, all
   required, instead of a 12-row table with about 7 rows "skipped".
4. **Machines enforce, agents judge.** Five small hooks and their CI twins carry what earned its place.
5. **Biggest change:** a rule now enters through the constitution with a check attached, never as a dated
   note in `CLAUDE.md` after an incident.

## 2. What exists today

All measured on `main` at `aecf98a`, 2026-12-02.

| Measure | Value | How I got it |
|---|---|---|
| `CLAUDE.md` size | 219 lines, 2,886 words | `wc` |
| `CLAUDE.md` growth | 715 words at the 2026-09-21 reset, 2,886 on 2026-11-28; 24 commits touch it | `git log --follow` and `git show <commit>:CLAUDE.md \| wc -w` per commit |
| Dated decisions inside `CLAUDE.md` | 8 "decided ..." or "extended in writing" markers (lines 30, 65, 82, 91, 156, 179, 196, 218), plus 2 dated incident stories (lines 70, 192); 19 dates in all; issue #378 cited 7 times | `grep` |
| Agents | 13 files, 3,820 words of prompts | `wc -w .claude/agents/*` |
| Skills | 9; the four persona skills (`expert-developer` 1,160 words, `qa-testlead` 1,197, `compliant-chuck` 937, `code-auditor` 633) are 70 % of all skill words | `wc -w` |
| Standards | 4 files, 2,961 words | `wc -w .claude/standards/*` |
| Commands | `/ship-pr`, `/game-review`, `/game-ideas` | `.claude/commands/` |
| Hooks | `block_used_prompt_edit.py` (10 lines), `require_pr_template.py` (133) calling `.github/scripts/check_pr_template.py` (212) | `wc -l` |
| Reviewer table | 12 rows on every PR (`.github/pull_request_template.md`) | read |
| Checkers per PR | last 30 merged PRs (#517 to #577): 5.3 rows "yes", 6.7 "skipped" on average | `gh pr list` and a row count |
| Who actually ran, 74 PRs with a table (#295 to #577) | `docs-sync-checker` 59, `board-steward` 57, the four game reviewers 46 to 48 each, `rules-auditor` 18, `release-manager` 6, `compliance-officer` 6, `valuation-reviewer` 5, `llm-quality-guard` 2, `qa-testlead`/`code-auditor` 0 | same |
| Persona skill use | `expert-developer` named in 1 of 120 PR bodies; `/game-review` and `/game-ideas` in 0 | `gh pr list --limit 120` and a text search |
| Versioned files from rule 3 | 87 non-test `*V<n>.ts` files in `frontend/src/game3d/`, in 56 families: 31 are older copies. Versions chain: `starterWordsV5.ts:10-12` imports V4; `dialogueV8.ts:10` imports V6 | `find` and `grep` |

What worked, with evidence:
- **Hooks that enforce.** After PR #427 was opened by hand (`docs/ops/pr-guardrails-2026-11-15.md`), the PR hook
  plus its CI twin made the template stick: all 30 recent PRs carry it.
- **Status honesty.** Born from the 2026-09-26 incident (a sprint "built" with no code, `CLAUDE.md:70`).
  `docs-sync-checker` ran in 59 of 74 PRs.
- **Read-only checkers.** The 2026-10-09 assessment chose verifiers that cannot edit, so they cannot mark their
  own homework (`docs/ops/claude-setup-assessment-2026-10-09.md` section 3).
- **Rules 1, 2, 4 and 5 held** in two audits (`docs/ops/agentic-coding-audit-2026-09-27.md`,
  `docs/ops/agentic-coding-audit-2026-11-01.md` "What held").

What bloated:
- `CLAUDE.md` quadrupled in ten weeks, one incident at a time. It contradicted itself in nine places, which
  needed their own decision doc (`docs/ops/rule-contradictions-decided-2026-11-17.md`).
- Thirteen roles and a twelve-row table. Five roles ran in fewer than 1 PR in 10.
- Long persona skills that trigger on almost any request ("build this", "fix this") and were almost never named.
- Rule 3 applied by filename pattern, so words were frozen too: 87 versioned files.

Known quirks (owner's notes, checked where I could): hooks run by `$CLAUDE_PROJECT_DIR`
(`.claude/settings.json`); the PR hook reads `--input` paths literally, so a shell variable path fails; it
judges changed files from the session's `cwd` (`require_pr_template.py` `changed_files`); Node 20 lives in
`~/.local/node20`; `gh` cannot set Projects fields (not checked by me).

One finding for other roles: the game "never calls an LLM" is true at request time
(`backend/app/services/game/state.py` docstring), but each tower's verdict is the stored output of an LLM
analysis run (`state.py:411` `verdict_rating`, read through `backend/app/services/analysis/latest.py:20-63`
from `EquityAnalysisRun`). With no LLM in v1, that verdict needs a deterministic source or must be fog.

## 3. Keep / Reuse / Rewrite / Scrap

| Item | Decision | Why | Source path(s) in Aladdin | Effort |
|---|---|---|---|---|
| The five architecture rules | Reuse with changes | They held in both audits. They become constitution rules 1 to 5: rule 3 scoped to listed files, rule 4 dormant until an LLM returns | `CLAUDE.md:15-38`, `.claude/standards/aladdin-rules.md` | S |
| Status honesty, plain words | Reuse with changes | Earned (2026-09-26, #541). Now rules 10 and 13, with a session-start hook | `CLAUDE.md:54-73`, `CLAUDE.md:153-168` | S |
| `CLAUDE.md` as rulebook | Rewrite | Why have 219 lines every session reads? Rules move to the constitution; `CLAUDE.md` keeps routine, commands, guardrails | `CLAUDE.md` | S |
| Dated "decided" notes | Scrap | Why keep history in the instructions? It belongs in the PR and the constitution's change log | `CLAUDE.md` lines 30 to 218 | S |
| Rule 3 for words (`*V<n>.ts`) | Scrap | Why version words? Nothing stored depends on them; reading current words meant walking up to 8 files. Git is their history | `frontend/src/game3d/*V*.ts` | S |
| `block_used_prompt_edit.py` | Rewrite as `guard_frozen.py` | It froze every tracked prompt file and had no CI twin. Now a hash list decides, CI re-checks, and new `*WordsV2` files are refused | `.claude/hooks/block_used_prompt_edit.py` | S |
| PR hook and checker | Rewrite as `check_pr.py` | Keep the hook-plus-CI idea; read sections from the template; add the spec link; demand only required rows. 345 lines become 275 | `.claude/hooks/require_pr_template.py`, `.github/scripts/check_pr_template.py` | M |
| `settings.json` deny list | Reuse with changes | Keep force-push and `.env` denies; add `gh pr merge` deny and "ask" before edits to guardrail files | `.claude/settings.json` | S |
| 13 agents | Rewrite as 9 | Merge by lane; see `agent-roster.md` | `.claude/agents/` | M |
| 12-row reviewer table | Scrap | Why write 7 "skipped" rows per PR? List only the checkers the paths require | `.github/pull_request_template.md` | S |
| `game-feel-engineer` as an agent | Scrap | It built the kit and reviewed in `/game-review`: a builder checking itself. Feel becomes a skill; cost is measured by `player-checker` | `.claude/agents/game-feel-engineer.md`, `.claude/commands/game-review.md` | S |
| `llm-quality-guard`, `compliance-officer` | Scrap (dormant, folded) | 2 and 6 runs in 74 PRs. No LLM in v1; compliance becomes a checker lane plus a skill | `.claude/agents/` | S |
| `expert-developer` skill | Scrap | 1,160 words that claim to "lead" every task, named once in 120 PRs; the builder prompts say what matters here | `.claude/skills/expert-developer/SKILL.md` | S |
| `qa-testlead` skill | Rewrite as `test-from-spec` | 0 runs; its Aladdin section is good and survives | `.claude/skills/qa-testlead/SKILL.md:160-191` | S |
| `code-auditor`, `compliant-chuck` | Rewrite as `security-and-compliance` | 1,570 emoji-heavy words become one short checklist | `.claude/skills/code-auditor/`, `compliant-chuck/` | S |
| `warren-munger` | Reuse with changes | Fits the name. With no Brain, it tests mechanics for an owner's mind, never holdings | `.claude/skills/warren-munger/SKILL.md` | S |
| Game method skills (4) | Rewrite | 3D only; three UX skills become `player-experience` | `.claude/skills/game-*/SKILL.md` | S |
| `/game-review`, `/game-ideas` | Scrap | Named in 0 of 120 PRs; `/review` and `/specify` cover them | `.claude/commands/` | S |
| `/ship-pr` | Reuse with changes | Same job, plus the spec link and the frozen check | `.claude/commands/ship-pr.md` | S |

## 4. Target design

**Three layers.** The constitution says what is true. Hooks and CI enforce what a machine can check. Agents
judge the rest. A rule with no check does not go in.

**Phase to command to agent.** `/specify` (`spec-writer`) -> `/clarify` (`spec-checker` asks, Faiz merges the
spec PR) -> `/plan` (`architect`; `constitution-auditor`, `economy-checker`) -> `/tasks` (`architect`;
`spec-checker`; Faiz merges the plan PR) -> `/implement` (`engine-builder` or `world-builder`, test first) ->
`/review` -> `/ship-pr` -> `/verify`. Full table: `agent-roster.md`.

**Hooks** (`template/dot-claude/hooks/`, Python standard library, each with a docstring saying what it refuses
and why; 30 tests in `test_hooks.py`, all passing in this session):

| Hook | Event | Refuses |
|---|---|---|
| `guard_frozen.py` | Edit, Write | Edits to files listed in `.claude/frozen-versions.sha256` on `main`; removing a listed line; creating `*WordsV<n>` files. `--check` mode for CI |
| `guard_bash.py` | Bash | Force-push, push to `main`, `gh pr merge`, commands naming `.env`; asks Faiz before `git reset --hard` and `git clean -f` |
| `guard_words.py` | Edit, Write | Text with a term from `docs/compliance/banned-words.txt` inside a quoted string in `places/*/words.ts` or `data/words/` (round 2; the CI words lint is the judge) |
| `check_pr.py` | Bash | A PR body missing template sections, plain-words limits, a valid `Kind:`, `Spec:`/`Task:` link (spec and plan on `main`, IDs real), `Closes #N`, or a required checker's `yes` row. CLI mode for CI |
| `session_start.py` | SessionStart | Nothing. Prints git facts and spec folders; warns if `CLAUDE.md` passes 150 lines or the constitution 15 rules |

**Anti-bloat built in.** A 15-rule cap in the constitution, a 150-line warning for `CLAUDE.md`, dates only in
the change log, only required reviewer rows, and a checker review after 10 task PRs.

## 5. Lessons learned

| What went wrong | Evidence | Rule now |
|---|---|---|
| Each incident added a dated rule to `CLAUDE.md`, until rules contradicted each other | 715 to 2,886 words; nine contradictions decided in `docs/ops/rule-contradictions-decided-2026-11-17.md` | Constitution with a cap, a check per rule, and Decision issues for changes |
| Written gates were skipped | 35 of 97 PRs merged before CI finished; no branch protection (audit 2026-11-01, finding 1) | Hooks plus CI twins; branch protection in Spec S804 |
| A PR was opened by hand with no reviewers | PR #427, `docs/ops/pr-guardrails-2026-11-15.md` | `check_pr.py`; `/ship-pr` is the only way |
| Docs said "built" with no code | 2026-09-26, `CLAUDE.md:70` | `session_start.py`; no status in spec files; `truth-checker` |
| A claim about numbers was never run | Toll Gate, 2026-11-15, `CLAUDE.md:192` | `economy-checker` runs every number claim |
| Rule 3 by filename froze words | 87 `*V<n>.ts` files | Frozen by declared list; words never versioned |
| A builder reviewed its own work | `game-feel-engineer` in `/game-review` | Builders and checkers are different agents |
| "Tune after first use" never happened | `docs/ops/team-org-chart-2026-11-17.md`, "Still open" | Scheduled tune-up: Spec S805 |
| Hook quirks cost sessions time | Relative hook paths broke after a `cd` (#508); literal `--input` path; worktree diffs | `$CLAUDE_PROJECT_DIR`, the session's own git root, clear refusal messages, hook tests in CI |
| Stacked PRs merged into dead branches | #224, #226, #240 (audit 2026-11-01, finding 5) | One task, one branch off `main`; `truth-checker` flags any other base |

## 6. First specs

Spec numbers are placeholders in the 800 range for the agentic area; the main session may renumber.

- **Spec S801: guardrails on day one**: copy hooks, settings and agents, and run `test_hooks.py` in CI. First,
  because every later PR passes through them.
- **Spec S802: CI backstops**: the PR check from the base branch, `guard_frozen.py --check`, AC coverage. Hooks
  can be bypassed; CI cannot.
- **Spec S803: dry run of the loop** on one tiny spec, from `/specify` to `/verify`. Proves the templates,
  commands and hook agree before real work.
- **Spec S804: branch protection on `main`**, with the required checks. Aladdin's top audit finding; only
  Faiz can set it.
- **Spec S805: checker tune-up after 10 task PRs**: runs and findings per checker, then cut, merge or re-model.

## 7. Risks

| Risk | Note |
|---|---|
| Built-in command names | Not checked: `/plan` or `/review` may clash with a built-in in the Claude Code version used. If so, rename to `/plan-spec` and `/review-task` |
| `ask` rules and permission paths | Not tested in a live session; check with `/permissions` on day one |
| Hooks are guards, not security | `G=git; $G push -f` gets past `guard_bash.py`; branch protection is the real lock |
| Fewer checkers miss something | Migration rollback and LLM evals lost their own agent. Watch S805's counts |
| Process overhead | Two doc PRs before code. The "three tasks or fewer: one PR" rule limits it |
| Path rules drift | `check_pr.py` path patterns must follow the Architect's layout |
| A haiku checker misses a subtle claim | Move `truth-checker` to sonnet if S805 shows misses |

## 8. Open decisions for Faiz

1. **Nine agents instead of thirteen, merged as in `agent-roster.md`?** Recommended: yes.
2. **Freeze only listed files that made a stored result; never version words?** Recommended: yes. The Process,
   Economy and Player Experience leads agree.
3. **Models: opus for the two drafters, haiku for `truth-checker`, sonnet for the rest?** Recommended: yes;
   review cost and misses in S805.
4. **Agents edit `.claude/`, `CLAUDE.md`, the constitution and CI only after your click?** Recommended: yes.
5. **Leave the four persona skills behind (your account copies stay)?** Recommended: yes.
6. **No LLM "Brain" in v1, rule 4 dormant?** Recommended: yes. Then the tower verdict needs a new source.
7. **Branch protection on `main` from the first day?** Recommended: yes.

## 9. Handoffs

| Role | I give | I need |
|---|---|---|
| Game Director | `reward-knowing` with your banned words and Mr Market's moods; `warren-munger` as an owner's-mind test | Settle "hold": your list bans it, Compliance's 4.5 allows it. Today's tower verdict is LLM output (section 2) |
| Player Experience Lead | `player-checker` and skill `player-experience` built on your standard; `guard_frozen.py` refuses any new `*WordsV<n>` file, anywhere | The tap-count and ladder rules stay numbered, so the checker can cite them |
| 3D Tech Lead | `feel-and-performance` rewritten for 3D (the 13-line version is about SVG and CSS); `player-checker` reads the draw-count report | The report's file path, for `player-checker` |
| System Architect | `FRONTEND_PATHS` and `ECONOMY_PATHS` at the top of `check_pr.py` | Your layout, so those patterns match it; a home for the tower verdict |
| Economy Lead | `economy-checker`; `guard_frozen.py` is the hook ET-18 asks for; rule files `*rules_v<n>` trigger `economy-checker` | Rule files listed in `frozen-versions.sha256` in the PR that adds them |
| QA and Test Lead | Hook tests and two CLI checks | CI jobs: `python3 -m unittest discover -s .claude/hooks -p "test_*.py"`; `guard_frozen.py --check --base origin/main`; a PR job running the base branch's `check_pr.py --body-file F --title T`. Also: `check_ac_coverage.py` expects a `Status:` line and ticked task boxes, but the templates forbid status in files. Please align with the Scrum Master |
| Scrum Master | Commands that follow your templates (`specification.md`, `S101-AC2`, `S101-T3`, `Kind:`, approval by merge) plus `/verify` | In the PR template, replace the `board-steward` row with the required checkers. Your names map: `board-steward` and `release-manager` -> `truth-checker`; `rules-auditor` -> `constitution-auditor`; `playtest-qa` -> `player-checker`; `valuation-reviewer` -> `economy-checker`; the "developer check" -> `spec-checker`. A checker never creates issues: the main session does |
| Compliance and Security Officer | Constitution rules 5, 6 and 9; skill `security-and-compliance`; `constitution-auditor` checks the registers | No standalone `compliance-officer` agent: it ran in 6 of 74 PRs. The asset gate and banned-word check are CI jobs (your Specs 903, 904). Your "no LLM call" line needs the stored-verdict caveat in section 2 |
