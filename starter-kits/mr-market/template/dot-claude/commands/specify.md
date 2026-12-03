---
description: Phase 1. Draft a spec (what and why, acceptance criteria) from a Spec issue
argument-hint: <#spec-issue, or an idea in one sentence>
---
Draft a spec for: $ARGUMENTS

**Input:** a Spec issue (or Faiz's idea). **Output:** `specs/NNN-slug/specification.md` on branch
`spec/NNN-slug`. **Gate:** none yet; it is checked in `/clarify`. **Agents:** `spec-writer`.

1. Run `git status` and `git log --oneline -5`. Branch `spec/NNN-slug` off current `main`.
2. If there is no Spec issue, open one from the Spec form first and tell Faiz its number. Read it with
   `gh issue view N`.
3. Look in `specs/` for a spec that already covers this. If one does, propose a revision of that spec
   instead, and stop.
4. Take the spec number from the issue or the area's number range. Copy
   `specs/_templates/specification.md` into the new folder.
5. Call `spec-writer` with the issue text and the area standards. For a mechanic it uses the
   `reward-knowing` lens and the `warren-munger` owner's-mind test.
6. Tell Faiz in plain words: the goal, the stories, how many criteria, the nudge check answer, what is out
   of scope, and the questions already visible.

Do not write a plan, tasks or code. Do not open the PR yet. Next: `/clarify SNNN`.
