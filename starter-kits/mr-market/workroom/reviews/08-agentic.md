# Cross-review: AI Enablement Lead (round 2, 2026-12-03)

## Agree

- Scrum Master: one spec PR holding specification, plan and tasks, merged by Faiz (R5). Its workflow table was right; mine was not (see Conflicts).
- Compliance: constitution rule 6 had no enforcement. A words check now runs at edit time as well as in CI.
- QA: tests start with the AC ID (R2); `check_ac_coverage.py` runs in `/ship-pr`.
- 3D Tech and Player Experience: words are edited in place (R9); `guard_frozen.py` already refuses `*WordsV2` files and freezes only listed files.
- Architect: no LLM in v1 (R10); no agent or command touches a model.

## Conflicts

| What | With | Ruling | Fix (my files) |
|---|---|---|---|
| Two PRs (spec, then plan) in constitution rule 11 and section 6, `CLAUDE.md.tmpl`, and `/clarify`, `/plan`, `/tasks` | Scrum Master, R5 | R5 | One spec PR opened by `/tasks`. `/clarify` no longer opens a PR. Two PRs only if Faiz asks. Hook message updated |
| Hook knew `Kind: spec/plan/task/bug fix/no behaviour change`; PR template says `chore` | Scrum Master | none | Hook accepts `chore` too |
| PR template lines `Spec: specs/NNN-slug (rev N)` and `Tasks: T01`; hook and workflow want `Spec: S101, rev N` and `Task: S101-T3` | Scrum Master | open | Scrum Master to change the template. The hook reads the S-number form and would refuse the template's form |
| Constitution had no "CI passed" required check or v1 provenance line | R8, R9 | R8, R9 | Added to rules 12 and 3 |
| Status words in `CLAUDE.md.tmpl` lacked "PR open" and "verified live" | R6 | R6 | Added |

R1, R2, R17: checked, no mismatch. No file asks for a claude.ai project mirror or `spec.md`. R6: the main session opens Task issues (`/tasks` says so). The kit has no "release checker" agent; `/verify` uses `truth-checker` plus `player-checker`, as `workflow.md` says. Not changed.

## Challenges

- **Compliance wants dependency audits to fail on high findings.** I agree. That is a CI line (QA), and constitution section 5 already promises audits.
- **QA asks for a pre-commit hook on `*.tmp.*`.** I would not build a hook: kit has no pre-commit config (gap 2 in compliance). I added the line to `CLAUDE.md.tmpl` and leave the block to QA's `.pre-commit-config.yaml`.
- **Scrum Master's 12-row reviewer table is scrapped** while Aladdin's tooling kept it; agree with the scrap.
- I would keep all nine agents, not merge the checkers: each reads different paths and stays cheap.

## Banned words at edit time

Which hooks should read `banned-words.txt`: one only, on edits to `src/places/*/words.ts` and `src/data/words/*`. It is cheap (about 80 lines), so I added it: `hooks/guard_words.py`, wired in `settings.json`, 6 tests. It reads quoted strings only, same file format as the CI lint. Checked against the real list: "Mr Market" passes, "buy now" is refused.
Not for `guard_bash.py`: it cannot see file text. Not for `check_pr.py`: PR bodies are not UI strings. CI stays the judge, since a shell edit bypasses the hook.

## Compliance gaps that are mine

- Gap 1 (hook): done. Gap 2: `guard_bash.py` blocks `.env`; `.pre-commit-config.yaml` and `.gitleaks.toml` are QA and Compliance files.
- Gap 9 (new vendor needs a register row in the same PR): not done. `check_pr.py` cannot see dependency diffs cheaply; `constitution-auditor` already diffs `package.json`. Handoff to Scrum Master: a PR template row "Vendor register row added".

## Hook tests

`cd template/dot-claude/hooks && python3 -m unittest -q test_hooks.py`: **30 tests, OK** (24 before, plus 6 for `guard_words.py`). Run after all edits.

## Handoffs

| From | Ask | Answer |
|---|---|---|
| QA | `playtest-qa` rewrite, `qa-testlead` skill update | Kit has `player-checker` and `test-from-spec`, not those. Not checked further this round; no Testing Library in `test-from-spec` (grep) |
| QA | pre-commit block on `*.tmp.*` | `CLAUDE.md.tmpl` rule added; block is QA's |
| QA | "never leave a throw-away spec" line | Done |
| Compliance | words hook | Done |
| Scrum Master | template and hook agree on `Spec:`/`Task:` form | Open, theirs |
