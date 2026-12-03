---
description: Phase 5. Build one task from a merged plan, test first, on its own branch
argument-hint: <task ID, e.g. S101-T3>
---
Implement $ARGUMENTS.

**Input:** one task ID whose spec, plan and tasks are on `main`, and its open Task issue. **Output:**
branch `task/S101-T3-slug` with tests and code. **Gate:** the builder's local checks pass; then `/review`.
**Agents:** `engine-builder` for backend and economy work, `world-builder` for frontend and 3D work (both,
one after the other, only if the task truly spans both).

1. Check the plan is merged: `git show main:specs/NNN-<slug>/tasks.md` lists the task. If not, stop.
2. Check the Task issue is open and not held by another session; set it `in-progress` with this session's
   name. Check the tasks it depends on are merged. If not, say which comes first.
3. Branch off current `main`. One task per branch; never stack on an unmerged branch.
4. Call the builder with the specification, plan and task. It writes the tests first (names start with
   the criterion ID), sees them fail, builds, and runs the CI-equivalent checks.
5. If the builder finds the spec or plan wrong or silent, stop building. The fix is a spec revision in
   this PR that Faiz sees in the diff, or a new issue. Never change behaviour the spec does not describe.
6. Report in plain words: what the task now does, tests added, checks run and not run.

Next: `/review`.
