# S000: Title in plain words

<!--
Spec template v1. Copy to specs/NNN-slug/specification.md and replace S000 with the spec number everywhere.
Rules (handbook 07-process/workflow.md):
- What and why only. No file names, components, endpoints or libraries: those go in plan.md.
- Under 1,500 words in total. A bigger feature is two specs.
- Status line: Draft, Clarified, Planned, Implementing, Done or Retired. It changes only in the PR that makes it
  true (the spec PR merges it as Planned; the first task PR sets Implementing; the sprint's evidence PR sets Done).
  The CI coverage check (scripts/check_ac_coverage.py) reads it. Deployed and verified live live on the board.
- No real holdings, amounts or names of real people. Use the practice company ("Pip's Lemonade") in examples.
Delete this comment when the spec is written.
-->

Status: Draft

| | |
|---|---|
| Spec issue | #N |
| Area | game / player experience / 3D / architecture / economy / quality / process / agentic / compliance |
| Roadmap sprint | Sprint N |
| Written by | agent or person |

## In plain words

<!-- 60 words at most. What a player (or Faiz as the owner) can do after this that they cannot today, and why it matters. -->

## User stories

- **S000-US1.** As a newcomer, I want ..., so that ...
- **S000-US2.** As the owner, I want ..., so that ...

## Acceptance criteria

<!--
Every criterion: an ID, the story it serves, Given / When / Then, and how it is checked.
- IDs are never reused. A changed criterion is retired ("retired in rev 2") and gets a new ID.
- Tests carry the ID at the start of their name: "S000-AC1: ..." (pytest: test_s000_ac1_...).
- A criterion only a person can judge (real GPU, real phone, a playtest) has [manual] right after its ID.
  It goes on the sprint's look-and-judge list, and the result is a line in this folder's evidence.md.
-->

### S000-AC1 (US1): short name

- **Given** the starting state
- **When** the player does one thing
- **Then** what they see or what is stored, exactly
- Test level: unit / API / e2e / headless 3D

### S000-AC2 [manual] (US1): short name

- **Given** ...
- **When** ...
- **Then** ...
- Who looks: Faiz at look-and-judge / the playtester

## States that are easy to forget

<!-- Each row: the AC that covers it, or "not applicable" and why. -->

| State | Covered by |
|---|---|
| Empty (nothing to show yet) | |
| Unknown data (shows as fog, never a made-up number) | |
| Error or offline | |
| First visit and return visit | |
| Phone, portrait | |
| Reduced motion | |
| Screen reader | |

## Constraints

<!-- Constitution rules this spec leans on, and any budget: words per screen, taps from a cold load, draw calls, frame time. -->

## Checks every spec answers

| Check | Answer |
|---|---|
| **Nudge check.** Does this make the owner more likely to trade, check more often, or act on a price move? Yes or unknown blocks the spec | |
| **Data check.** What real data does it show, store or send? Any new field, vendor or library? | |
| **Truth check.** Does every number shown come from tested code, never from an LLM? Does unknown stay unknown? | |
| **Name check.** Any new name, brand-like word or art? Checked against real brands before art is made | |

**Game page fields** (delete if the spec adds no place or screen):

| Field | Answer |
|---|---|
| Visual verb + scene | |
| Real fact shown visually | |
| Identity score target (0 to 3) | |
| Main task and taps from a cold load (target 2 or fewer) | |
| Plain view | |
| Key labels in game voice | |

## Out of scope

- ...

## Clarifications log

<!-- Questions from the developer check and the answers. Faiz's answers come from his spec PR review. -->

| # | Date | Question | Answer | Answered by | Changed |
|---|---|---|---|---|---|
| 1 | | | | | AC / story / none |

## Revisions

<!-- One row per approved change. The PR number is the approval: Faiz's merge of it. Nobody writes an "approved" line by hand. Git holds the full history; no -v2 copies. -->

| Rev | Date | What changed | ACs retired / added | PR |
|---|---|---|---|---|
| 1 | | First version | | #N |
