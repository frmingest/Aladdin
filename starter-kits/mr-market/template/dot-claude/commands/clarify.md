---
description: Phase 2. Remove guesswork from a spec and list the questions only Faiz can answer
argument-hint: <spec ID, e.g. S101>
---
Clarify spec $ARGUMENTS.

**Input:** `specs/NNN-*/specification.md` on its `spec/` branch. **Output:** a filled Clarifications log,
updated criteria, and a "Questions for you" list for the spec PR. **Gate:** `spec-checker` reports no open
blocker. The spec PR opens after `/tasks` (one PR for specification, plan and tasks, R5); only if Faiz asks
for the spec alone, open it here. **Agents:** `spec-checker` (asks),
`spec-writer` (answers and edits).

1. Call `spec-checker` at the Clarify gate. It reads the spec cold, as the builder would, and returns at
   most 10 questions, each with a recommended answer.
2. `spec-writer` answers in the Clarifications log what the spec's own sources settle, and adjusts the
   criteria. If the data check names new data, a vendor or a library, also run `constitution-auditor`.
3. Re-run `spec-checker`. At most two rounds; then list what is still open.
4. Questions only Faiz can answer go in the spec PR body under "Questions for you", recommended answer first.
   A question that blocks several specs becomes a Decision issue instead.
5. Only if Faiz asked for the spec alone first: run `/ship-pr` with `Kind: spec` and `Refs #<Spec issue>`
   (never `Closes`: the Spec issue stays open until verified live). Otherwise stay on the branch.
6. When Faiz answers in his review, `spec-writer` writes his words into the log on the same branch.

Never write an approval or status line. Next: `/plan SNNN` on the same `spec/` branch.
