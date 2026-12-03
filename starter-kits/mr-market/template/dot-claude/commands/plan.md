---
description: Phase 3. Write the technical plan for a merged spec and check it against the constitution
argument-hint: <spec ID, e.g. S101>
---
Plan spec $ARGUMENTS.

**Input:** a clarified `specification.md` on its `spec/NNN-slug` branch. **Output:** `specs/NNN-*/plan.md` on
the same branch. **Gate:** `constitution-auditor` passes the plan and `economy-checker` passes any formula
in it; Faiz's gate is the one spec PR, opened by `/tasks`. **Agents:** `architect` (writes),
`constitution-auditor`, `economy-checker` (when the plan has a formula or a shown number).

1. Check `/clarify` is done: no open blocker in the Clarifications log. If not, stop. Stay on `spec/NNN-slug`
   (only if Faiz asked for the spec alone first: it is merged, so branch `plan/NNN-slug` off `main`).
2. Call `architect` to write `plan.md` from
   `specs/_templates/plan.md`. Every reuse from Aladdin names its exact path, checked to exist.
3. Call `constitution-auditor` at the plan gate, and `economy-checker` if numbers are involved.
4. Findings go back to `architect`. Re-run only what failed, at most twice; then ask Faiz.
5. If the plan must change what the spec promises, stop: that is a spec revision first.

Next: `/tasks SNNN` on the same branch.
