# Cross-review: Scrum Master and Product Owner (round 2, 2026-12-03)

## Agree

- Compliance: banned-word check as a CI gate and a data check on every spec fit the template's four checks.
- QA: owns the Definition of Done (R7). I link to `template/docs/test-strategy.md` section 8 and no longer restate it.
- QA: `check_ac_coverage.py` is adopted as is; templates use its `Status:` line, `[manual]` marker and `evidence.md`.
- AI Enablement: `Spec: S101, rev N` and `Task: S101-T3` are used exactly as in `check_pr.py` and `CLAUDE.md.tmpl`.
- Architect: tiers M0, M1, M2 drive the roadmap; no LLM in v1 (R10).
- 3D Tech: seed S301 matches the range table.

## Conflicts

| What | With | Ruling | Fix |
|---|---|---|---|
| Other roles' "First specs" still use 001 to 006, E1 to E5, 090 to 094 | Game Director, Economy, QA, Architect, PX | R3 | Roadmap names only the seeds S101, S201, S301, S401, S501, S601, S901 as fixed; other numbers are marked S1xx..S9xx until the owner renumbers. Each owner must renumber |
| Architect's "Spec 001: walking skeleton" collides with my S001 (bootstrap) | Architect | R3 | Walking skeleton is S401. Architect to change its first-spec list |
| Round-1 roadmap had S900, S902, S904, S905 as Compliance specs | Compliance | R3 | Kept in the S9xx range; numbers other than S901 shown as S9xx |
| Roadmap had a sixth sprint for "second place" | Game Director | R12 | Four places only; places spread over Sprints 2 to 5, Sprint 6 is phone, access, trust and retro |
| "CI passed" required from the first commit | QA | R8, D-Q1 | S001-AC5 and S003 use it. If Faiz flips D-Q1, edit those two |
| Approval line in spec templates | AI Enablement | R5, D-P1 | None remains; merge is the approval |

## Challenges

- **QA keeps three of the old Definition of Done checks in the PR template.** I would scrap any that repeat section 8; link to it.
- **Game Director's six first specs (journal, six-month look-back).** I would hold the look-back out of Sprints 0 to 6: it needs months of stored frames and has no verifiable done test in this window. Keep the data capture, drop the screen.
- **PX asks for Map "locked-door reasons" as its own spec (S205).** I would fold it into the courtyard spec (Sprint 3) to stay inside the one-week sprint.
- **Compliance wants every spec to carry full data and vendor notes.** I keep the single-row Data check; a longer note goes in `docs/compliance/`.
- **Architect's six-spec list is larger than Sprint 1 can carry.** Only S401 is Sprint 1; the rest wait for M1.

## Handoffs

- AI Enablement: `check_pr.py` handoff list in `workflow.md` now says `Spec: S101, rev N`, `Task:` ID; accepted and written.
- QA: Definition of Ready stays mine; Definition of Done is yours. Accepted. I need the `Status:` values (Draft to Done) to match your checker.
- Main session: opens Task issues after the spec PR merges, runs `/verify` live check (R6). Written into `workflow.md`.
- Compliance: S001 uses only the repo host and deploy host. Please list both as vendors.
- Architect: S001 needs a read-only "what commit runs" address (AC9); S401 should provide it. Please confirm.
