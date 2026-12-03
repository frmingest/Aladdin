---
description: Run what CI runs, fill the PR template from the review, then open the PR. The only way to open a PR.
---
Open the pull request for the current branch.

**Input:** a branch whose `/review` is done. **Output:** an open PR and its link for Faiz. **Gate:** the
hook `check_pr.py` accepts the body, then CI, then Faiz merges. **Agents:** none new; it uses the
`/review` results. If there are none, run `/review` first.

1. `git status` and `git log --oneline -15`. The branch is off current `main` and not stacked on another
   branch. Uncommitted work is either committed with a real message or named.
2. Run what CI runs and tick only what ran:
   - `backend/`: `ruff check .` and `pytest -q`.
   - `frontend/` (Node 20: `export PATH=~/.local/node20/bin:$PATH`): `npx tsc --noEmit`, `npm run lint`,
     `npm test`, `npm run build`.
   - `python3 .claude/hooks/guard_frozen.py --check --base main`, `python3 scripts/check_ac_coverage.py`,
     and `python3 -m unittest discover -s .claude/hooks` when a hook changed.
   If a check cannot run here (no Postgres, no GPU), the PR is a **draft** and names the check.
3. Write the body from `.github/pull_request_template.md` to a file at a literal absolute path in the
   system temp folder. Fill every section. Title 72 characters or fewer; "In plain words" 60 words or
   fewer, no code, paths or issue numbers. Include:
   - `Kind:` spec, plan, task, bug fix, or no behaviour change.
   - `Spec: S101, rev N` and `Task: S101-T3` (`Spec: none` only for no behaviour change).
   - The "Acceptance criteria covered" rows and the "Who reviewed it" rows from `/review`.
   - `Closes #N` (the Task or Bug issue); a spec or plan PR says `Refs #N` (the Spec issue).
   - "After merge": a real action for Faiz (an env var name, a migration to watch), or "Nothing for Faiz".
4. Check every claim in the body against the code or git in this session (constitution rule 10).
5. Commit, push the branch, then open the PR in its own command:
   `gh pr create --base main --title "<title>" --body-file /abs/path/body.md` (add `--draft` if step 2 said
   so). Do not pass the path through a shell variable: the hook reads it literally.
6. Give Faiz the link. Say which CI jobs have finished and which are pending; the PR is not ready while
   any is pending or red. Watch the checks and fix a red one on the same branch.

Never merge, never push to `main`, never weaken the hook or CI to get a PR through.
