# S401: One world state, and the sample town

Status: Draft

| | |
|---|---|
| Spec issue | #N (opened by the main session after this spec merges) |
| Area | architecture |
| Roadmap sprint | Sprint 1 (after the walking skeleton) |
| Written by | System Architect agent (seed spec, R3b) |

## In plain words

The world asks the server one question and gets one answer: every tower, wall, land and the vault, already judged by tested code. Before any real data exists, that answer comes from a sample town with made-up companies. The 3D team can build the whole world on it. Real data later uses the same answer.

## User stories

- **S401-US1.** As the owner, I want the world to load from one request, so that it opens fast and never shows half a picture.
- **S401-US2.** As the owner, I want a sample town with made-up companies, so that I can try the game before my own holdings are in.
- **S401-US3.** As a 3D developer, I want one fixed shape of answer, so that I can draw it without guessing.
- **S401-US4.** As the owner, I want unknown facts shown as fog with a reason, so that nothing invented looks real.
- **S401-US5.** As a reviewer, I want proof that the page never calls the outside world, so that opening the game cannot spend quota or change data.

## Acceptance criteria

### S401-AC1 (US1): one answer

- **Given** a signed-in owner (see S901) and the sample town on
- **When** the world asks for the world state
- **Then** one response holds the rule versions used, the as-of date, the mode (`sample`), every tower, the vault, standing, today's watch and which places are open
- Test level: API.

### S401-AC2 (US3): fixed shape

- **Given** the world state response
- **When** it is checked against the published schema
- **Then** it matches, and the client types generated from that schema are current (CI fails on a stale file)
- Test level: contract.

### S401-AC3 (US2): sample town is made up

- **Given** the sample town file
- **When** the fixture check runs
- **Then** every company name is on the made-up list, no ticker matches a real listing, and no amount looks like a real holding
- Test level: unit (the check also reads the compliance data check list).

### S401-AC4 (US2): demo equals fixture

- **Given** the fixture world and demo mode
- **When** the `--check` command compares them
- **Then** the two world states are equal apart from the as-of date, and any difference fails the command
- Test level: unit, and a CI step.

### S401-AC5 (US2): the real path stays shut

- **Given** the sample town is on
- **When** the world state is built
- **Then** no query touches the owner's real tables, and a test that watches database access proves it
- Test level: integration.

### S401-AC6 (US4): fog, not defaults

- **Given** an input with a missing worth range, a stale price or a missing statement
- **When** the world state is built
- **Then** that field is `null` with a plain reason, and the tower shows the matching mood (Masked or Asleep, R13) and never a made-up number
- Test level: unit, one case per field.

### S401-AC7 (US1): judged by code only

- **Given** the same inputs and rule versions
- **When** the world state is built twice
- **Then** both results are identical, and no number or judgement in it was computed by the browser or an LLM (R10)
- Test level: unit, plus the lint that bans maths helpers in the world folder.

### S401-AC8 (US5): reads never fetch

- **Given** the world state route
- **When** it runs with every provider replaced by one that fails the test if called
- **Then** it answers, calls no provider and writes nothing
- Test level: integration.

### S401-AC9 (US1): budgets

- **Given** the sample town with 30 towers
- **When** the world state is requested
- **Then** it uses 15 queries or fewer, the body is 150 KB gzipped or less, and p95 server time is 300 ms or less
- Test level: integration (query cap, size); the time is measured on the test stack.

### S401-AC10 (US1): quick repeat

- **Given** the client already holds a world state with an ETag
- **When** it asks again and nothing changed
- **Then** the answer is 304 with no body
- Test level: API.

### S401-AC11 (US2): writes refused in the sample town

- **Given** the sample town is on
- **When** any write route is called
- **Then** it is refused with a plain message, and nothing is stored
- Test level: API.

### S401-AC12 [manual] (US2): the sample town reads as a town

- **Given** the sample town drawn in the world (S301)
- **When** the owner walks it
- **Then** it has towers of different sizes, walls in different states and at least one fogged tower, and the made-up names read as made up
- Who looks: Faiz at look-and-judge.

## States that are easy to forget

| State | Covered by |
|---|---|
| Empty (nothing to show yet) | S401-AC6 (no positions: an empty town with a plain note) |
| Unknown data | S401-AC6 |
| Error or offline | S401-AC1 (a failed request shows the last world, with its age; drawn by S301) |
| First visit and return visit | S401-AC10 |
| Phone, portrait | not applicable: data only; payload budget in S401-AC9 |
| Reduced motion | not applicable: data only |
| Screen reader | not applicable here; the same world state feeds the plain page (S201) |

## Constraints

- Constitution: arithmetic and judgement in backend code only; every fact carries source and as-of date; reads never fetch; no LLM in v1.
- Thresholds come from the one rules package and its generated contract (S501). This spec does not restate them.
- Made-up data only (S901 data check). The sample town uses the practice company and invented neighbours.

## Checks every spec answers

| Check | Answer |
|---|---|
| **Nudge check.** Does this make the owner more likely to trade, check more often, or act on a price move? | No. It shows facts already stored. No alert, no count of visits. |
| **Data check.** What real data does it show, store or send? | Sample mode: none. Real mode: stored facts only, nothing sent out. No new field, vendor or library. |
| **Truth check.** Does every number shown come from tested code? Does unknown stay unknown? | Yes, S401-AC6 and AC7. |
| **Name check.** Any new name, brand-like word or art? | Made-up company names only, checked in S401-AC3. |

## Out of scope

- Real positions, prices and statements (later specs).
- Tower detail, siege what-if, practice outcomes and records routes.
- Saved daily frames and history.
- The Brain and any moat judgement (fog in v1, R11).
- Drawing the world (S301).

## Clarifications log

| # | Date | Question | Answer | Answered by | Changed |
|---|---|---|---|---|---|
| 1 | | Is the sample town a per-session toggle or a build setting? | Draft assumes a toggle in the session. | | none |

## Revisions

| Rev | Date | What changed | ACs retired / added | PR |
|---|---|---|---|---|
| 1 | 2026-12-03 | First version | | #N |
