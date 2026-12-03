# Cross-review: 3D Tech Lead (round 2, 2026-12-03)

## Agree

- Compliance: no third-party runtime asset; keep licence text only while a file ships (rule 10 and 11).
- Player Experience: words lint replaces per-file wording checks (R4); rule 38 already says so (R9, D-R1).
- Architect: no LLM, one origin; the 3D layer takes already-mapped facts only (rule 35).
- Economy: unknown is fog (rule 36); no red or green status colour (rule 20).
- QA: headless runs count draws, never fps or looks (rule 3).

## Conflicts

| What | With | Ruling | Fix |
|---|---|---|---|
| Copy list included files that import Aladdin-only places (`near.ts`, `npcs`, `layout`, `countrysideLogic`, `duelLook`, `*WordsV2`) | R12 | R12, R16 | Added a "change" note on 7 rows (cameraRoom, LoadingLine, nearStore, Player, NpcMesh, TouchControls, Horizon) saying what to cut |
| `fortressSound.test.ts` exists but was "not checked" | none | none | Row added (checked: file exists) |
| Place files (`PracticeYard.tsx` and others) are not in the list | R12 | R12 | Deliberate: they are rewritten per spec, read for ideas only (reuse-manifest "Rewrite") |

## Challenges

- **Scrap Rapier in v1 (R15):** I keep this. A circle-versus-box mover is about 150 lines and testable. Nobody has argued for physics.
- **QA's "report-only" draw gate:** I keep report-only below 1.5 times, blocking above (rule 1). A software GL count is real for draws and triangles, but the budget numbers are proposed until a phone table exists.
- **Compliance wants an asset gate in CI:** I agree and rule 10 already names it. The checker lives in `scripts/assets/import-pack.mjs`; QA wires the CI step.
- **Player Experience scraps 2D art rules:** fine. The 3D standard has its own colour audit (rule 14) and does not depend on them.

## Handoffs (QA, section 9)

| Ask | Answer | Where |
|---|---|---|
| `window.__mm` (ready, stats, place, activeLoops) in dev and `--mode e2e` only | Accepted | Rule 43 (exists), rule 48 (read-only, no facts) |
| `?seed=` seeded randomness | Accepted | Rule 44 |
| No adaptive quality in e2e | Accepted | Rule 44 |
| First `perf/budgets.json` | Accepted, shape and values written | Rule 47. The file itself is a new-repo file; Main session creates it from rule 47 (kit has no `perf/` folder) |
| WebGL-off page with Plain view | Accepted | Rule 45 (page), rule 49 (test) |
| `?labels=off` switch (PX) | Accepted | Rule 50 (own rule; also named in 44) |
| Pointer from rule 37 to PX rule 32 (PX) | Accepted | Rule 37 now points to it |

Rule numbers 17 to 20, 25, 31 and 33 stay stable (PX points to them). Rules 43 to 46 were already in the file from round 1; I added 47 to 50 each with a check.

## Copy list check

All 104 source paths exist (`test -e` from the Aladdin root), including the new `fortressSound.test.ts` row. Not opened: `touch.spec.ts` imports `../support/guard` and `../support/starter`, which belong to QA's copy list (not checked there).

## Open

- A new `near.ts` for four places must be written (spec S301 or a follow-up); not a copy.
- Reference phone is still unnamed (Faiz).
