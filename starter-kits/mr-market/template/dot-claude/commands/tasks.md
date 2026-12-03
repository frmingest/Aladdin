---
description: Phase 4. Break the plan into small, ordered tasks (one PR each), check coverage, open the one spec PR
argument-hint: <spec ID, e.g. S101>
---
Break spec $ARGUMENTS into tasks.

**Input:** the clarified `specification.md` and the checked `plan.md` on the `spec/` branch. **Output:**
`specs/NNN-*/tasks.md`, the spec PR (specification, plan and tasks together), and one Task issue per task after
the merge. **Gate:** `spec-checker` passes the tasks, then **Faiz merges the spec PR**: that merge is his approval
of all three (R5). No task starts before.
**Agents:** `architect` (writes), `spec-checker`.

1. Call `architect` to write `tasks.md` from `specs/_templates/tasks.md`: rows `S101-T1`, ... with the
   criteria covered, depends on, and 1 to 4 hours; plus the AC coverage table.
2. Call `spec-checker` at the Tasks gate. Fix and re-run at most twice. More than 12 tasks: split the spec.
3. Run `/ship-pr` with `Kind: spec` (`Kind: plan` only if the spec merged alone first), `Spec: SNNN, rev N` and `Refs #<Spec issue>`. Checkers:
   `spec-checker`, `constitution-auditor`, `truth-checker`.
4. After Faiz merges: the main session opens one Task issue per row (`Part of #<Spec issue>`) and writes
   the issue numbers into the board, not into `tasks.md`. A checker never creates issues.

Next: `/implement S101-T1`.
