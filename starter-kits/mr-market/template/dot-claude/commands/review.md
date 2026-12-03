---
description: Phase 6. One combined review of the current branch - spec, constitution, truth, and by path the player and the numbers
---
Review the current branch against its spec and the constitution.

**Input:** the branch diff against `main`, and its `Spec:` and `Task:`. **Output:** one ranked findings
list, the "Acceptance criteria covered" rows, and the "Who reviewed it" rows for the PR. **Gate:** every required checker says `PASS`, or its
open findings are listed for Faiz. **Agents:** always `spec-checker`, `constitution-auditor`,
`truth-checker`; also `player-checker` when `frontend/` changed, and `economy-checker` when economy code
changed (paths in `.claude/hooks/check_pr.py`, `ECONOMY_PATHS`).

1. List changed files: `git diff --name-only main...HEAD` plus uncommitted. Pick the checkers from them.
2. Run the checkers. They are independent: run them in parallel. `truth-checker` runs last if a PR body
   already exists.
3. Merge their findings into one list: blocker, should, nit. Drop duplicates; keep the clearest wording.
4. Send fixes to the builder that wrote the code (`engine-builder` or `world-builder`). Never let a checker
   fix its own finding, and never fix a finding in the main session without saying so.
5. Re-run only the checkers that failed. At most two rounds; then stop and show Faiz what is still open.
6. Fill the reviewer table: one row per required checker, `yes` and a result of 25 words or fewer. Rows
   for roles that did not apply are left out, not written as "skipped". Never write `yes` for a checker
   that did not run in this session. Fill the AC rows from `spec-checker`'s review: ID, test name, result.

Report in plain words first: is it ready for `/ship-pr`, and what, if anything, Faiz must decide.
