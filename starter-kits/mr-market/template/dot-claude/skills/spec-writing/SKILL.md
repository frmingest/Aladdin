---
name: spec-writing
description: How to write and clarify a Mr Market spec (specification.md) - what and why only, user stories, acceptance criteria with IDs and Given/When/Then, the easy-to-forget states, the four checks, revisions. Use in /specify, /clarify, at the Clarify and Tasks gates, and whenever a merged spec must change.
---
# Writing a spec that a builder cannot misread

The template is `specs/_templates/specification.md`; the process is in the Scrum Master's workflow. This skill
is the craft.

## Rules
- **What and why, never how.** If a sentence names a file, a component, an endpoint or a library, it belongs in
  the plan. Under 1,500 words; a bigger feature is two specs. No status line.
- **Stories:** `S101-US1. As <who>, I want <what>, so that <why>.` Who is a newcomer, the owner, or a returning
  player. One want per story.
- **Acceptance criteria:** `### S101-AC1 (US1): short name`, then Given / When / Then, then "Checked by:" unit,
  API, e2e, headless 3D, or look. The Then is exact: a number, a word, a shape, a stored row. "Works well" or
  "looks nice" is not a Then; "look" criteria name what Faiz will judge.
- **IDs never change meaning.** A changed criterion is retired ("retired in rev 2") and gets a new ID; the tests
  move in the same PR. No `specification-v2.md`: git is the history, the Revisions table is the summary.
- **Facts:** every number the player sees names its source and its unknown, stale and empty look.
- **The four checks** (nudge, data, truth, name) are answered in the template table. Nudge yes or unknown blocks.
- **Out of scope:** at least one thing this spec will not do.
- Examples use the practice company, Pip's Lemonade. Never real holdings or amounts.

## Clarify checklist (the spec-checker's question bank)
Undefined word? Missing state (empty, unknown, stale, error, offline, first visit, return visit, phone portrait,
reduced motion, screen reader)? A Then that cannot be tested? A number with no source? Two criteria that
conflict? A criterion that conflicts with the constitution or a standard? A tap count, word budget or draw-call
budget missing where the spec adds a place? A reward that could count up or repeat? Each question comes with a
recommended answer and the criterion it would change.

## Changing a merged spec
Behaviour change starts here: add a Revisions row, retire and add criteria, then plan and task deltas. A bug
where the code breaks a criterion needs no spec change; a bug where the spec was wrong or silent does.
