## In plain words

<!-- Two or three short sentences, at most 60 words: what changes for Faiz or the player, and what he has to do. No code, file paths or issue numbers here. Say it the way you would to a friend. -->

## Spec and task

<!-- Kind: spec (spec, plan and tasks; Faiz's merge approves all three), task, bug fix, or chore (no behaviour change). -->
Kind:
Spec: S101, rev 1 <!-- the spec number and its revision; chore: "Spec: none" -->
Task: S101-T1 <!-- task PR only: the task line in tasks.md; spec PR: "Task: none (spec PR)"; chore: "Task: none" -->

<!-- Task, bug fix or chore: "Closes #N" (the Task or Bug issue). Spec PR: "Refs #N" (the Spec issue stays open until verified live). -->
Closes #

## Acceptance criteria covered

<!-- Task and bug PRs: one row per AC this PR covers. The test name starts with the AC ID. A [manual] AC says "look-and-judge". Spec PR: write "Not a code PR" and list "Questions for you" below, each with a recommended answer. -->

| AC | Test | Result |
|---|---|---|
| S000-AC1 | "S000-AC1: ..." in the test file | pass |

Spec changed in this PR? <!-- no / yes: rev N+1, shown in the diff -->

## How it was verified

Checks run (tick what ran; for anything unticked say why, and open the PR as a draft):
- [ ] Backend: ruff, pytest
- [ ] Frontend: tsc, lint, test, build
- [ ] Not run: <!-- which checks, and why -->

CI jobs finished: <!-- name any job still pending or red; the PR is not ready until all required jobs are green -->

Seen in a browser? <!-- real browser / headless only (software WebGL) / not seen -->

Nudge and data check: <!-- "no change", or what this changes in what the app nudges, shows, stores or sends -->

<!-- New dependency or outside service: add its row to docs/compliance/third-party-register.md in this PR.
     Otherwise keep the line below; the register check in CI reads it (a reason of at least three words). -->
Third-party register: no change, no new dependency here

## Who reviewed it (agents and skills)

<!-- Rows the changed paths require are mandatory; the checker names them. Add a row for any other reviewer that ran. Result: pass / findings fixed / findings open, 25 words at most, link the report. -->

| Role | Ran? | Result / link | If skipped, why |
|---|---|---|---|
| `spec-checker` (each AC met and tested, nothing beyond the tasks) | | | |
| `constitution-auditor` (the constitution's rules) | | | |
| `truth-checker` (status words, linked issue, CI state, ticked boxes) | | | |

Implemented by: <!-- agent name or main session -->

## After merge

<!-- Default: "Nothing for Faiz. Look ACs go on the sprint's look-and-judge list." Only list a real action: an env var to set (name only), a migration to watch, a setting to change. -->
