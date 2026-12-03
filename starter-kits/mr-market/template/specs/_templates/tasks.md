# S000 tasks: Title in plain words

<!--
Tasks template v1. Copy to specs/NNN-slug/tasks.md. It goes in the spec PR, with specification.md and plan.md.
Rules:
- Each task takes 1 to 4 hours and becomes exactly one PR against main.
- Tasks are listed in dependency order. A task never waits on a later one.
- Every AC in the spec is covered by at least one task (or the task says why not, such as "setup").
- More than 12 tasks: split the spec.
- A box is ticked in the same PR as the task's code, so the tick reaches main only with the merge (constitution rule 10).
  The CI coverage check fails a ticked task whose automated ACs have no test.
- After the spec PR merges, the main session opens one Task issue per line ("S000-T01: ...", "Part of #N").
Delete this comment when the tasks are written.
-->

Spec: `specs/NNN-slug/specification.md`, rev N. Plan: `specs/NNN-slug/plan.md`.

## Tasks

<!-- One line each: ID, plain-words title, the ACs in brackets, then what it waits on, hours, Task issue. -->

- [ ] T01 Plain-words title (S000-AC1) · after: none · 2 h · #N
- [ ] T02 Plain-words title (S000-AC2, S000-AC3) · after: T01 · 3 h · #N

## AC coverage

<!-- Every AC once. A [manual] AC also lands on the sprint's look-and-judge list. -->

| AC | Tasks | Test level |
|---|---|---|
| S000-AC1 | T01 | unit |
| S000-AC2 | T02 | manual |

## Found while building

<!--
Not a build log. Anything that changes what the spec promises goes back to the spec as a clarification or a revision,
in the PR that found it. Anything else that needs doing becomes a new issue; list its number here.
-->

- #N: ...
