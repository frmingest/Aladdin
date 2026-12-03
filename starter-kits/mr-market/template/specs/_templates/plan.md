# S000 plan: Title in plain words

<!--
Plan template v1. Copy to specs/NNN-slug/plan.md.
- The how for an approved spec. It never changes what the spec promises; if it must, revise the spec first.
- Under 1,500 words. Faiz reads only "In plain words"; agents check the rest.
- No status in this file. No secrets, no real data.
Delete this comment when the plan is written.
-->

| | |
|---|---|
| Spec | `specs/NNN-slug/specification.md`, rev N |
| Spec issue | #N |

## In plain words

<!-- 150 words at most, for Faiz: what will be built, the one or two choices he should know about, the biggest risk, and how we undo it. -->

## Decisions

| # | Decision | Options weighed | Why this one | Constitution rule it touches |
|---|---|---|---|---|
| 1 | | | | |

A decision that matters beyond this spec also gets a row in `specs/decisions.md`.

## Data

<!-- New or changed tables and fields, the migration, what is real data, how long it is kept. Write "none" if nothing changes. -->

| Table / field | Change | Real data? | Migration |
|---|---|---|---|
| | | | |

## API contracts

<!-- Write "none" if no endpoint changes. -->

| Method and path | Request | Response | Errors | Auth |
|---|---|---|---|---|
| | | | | |

## Frontend and 3D

<!-- Places, components and assets touched. For 3D: draw-call change, phone tier, frame-time budget. Each new asset has a licence row. -->

| Item | Change | Budget effect |
|---|---|---|
| | | |

## Dependencies

- Specs or tasks that must merge first:
- New libraries or services (each needs a compliance review):
- Settings or env vars Faiz must set (names only, never values):

## Test plan

<!-- Every AC in the spec appears once. Test names start with the AC ID. -->

| AC | Level (unit / API / e2e / headless 3D / manual) | Test name | Fixture or data |
|---|---|---|---|
| S000-AC1 | | "S000-AC1: ..." | |

## Reviewers this plan needs

<!-- constitution-auditor always; economy-checker for any number or mapping; player-checker for anything a player sees, including 3D budgets. A new vendor, library or stored field also updates docs/compliance/ in the same PR (constitution rule 7). -->

## Rollback

<!-- How to undo after deploy: revert which PRs, which migration down, which flag off. What happens to data written meanwhile. -->

## Risks and open questions

- ...
