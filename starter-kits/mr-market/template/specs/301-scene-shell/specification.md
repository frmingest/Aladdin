# S301: The scene shell, the places, the phone tier and the budgets

Status: Draft

| | |
|---|---|
| Spec issue | #N |
| Area | 3D |
| Roadmap sprint | Sprint 1 |
| Written by | 3D Tech Lead |

## In plain words

The player opens the game and an empty practice yard appears, smooth on a phone and a laptop. Moving between places has a name and a fade. Every place has a size limit that CI checks. If 3D cannot start, a plain page shows the same facts.

## User stories

- **S301-US1.** As a newcomer on a phone, I want the world to draw smoothly and stay cool, so that the first minute feels good.
- **S301-US2.** As the owner, I want every place to have a size limit that a machine checks, so that the game never creeps back to 528 draws.
- **S301-US3.** As a player, I want a named, fading move between places that never stacks or strands me, so that I always know where I am.
- **S301-US4.** As a player whose device cannot run 3D, or who uses a screen reader, I want a plain page with the same facts, so that I can still use the game.
- **S301-US5.** As a tester, I want the app to expose what it drew and to behave the same each run.

## Acceptance criteria

### S301-AC1 (US1): two tiers, chosen once

- **Given** a device with a touch screen as its main pointer
- **When** the game starts
- **Then** the phone tier is on: render resolution at most 1.5, no shadow map (soft round shadows only), outlines on characters only
- **And** on a mouse device the desktop tier is on: resolution at most 2, one 1024 sun shadow map that follows the hero
- Test level: unit (tier function), headless 3D (settings read back)

### S301-AC2 (US1): slow frames downshift the tier

- **Given** the desktop tier and an average frame time over 33 ms for 3 seconds
- **When** the monitor samples
- **Then** the game drops one quality step and does not climb back until 10 seconds of good frames
- **And** in an e2e build this never happens
- Test level: unit (decision function with fake frame times)

### S301-AC3 [manual] (US1): the phone feels smooth

- **Given** the reference phone chosen by Faiz and the practice yard
- **When** Faiz walks around for one minute
- **Then** frame rate stays at or above 30 fps (target 45) and stays cool enough to hold
- Who looks: Faiz at look-and-judge; the result is a line in `evidence.md` and one row in the performance table

### S301-AC4 (US2): every place declares a budget

- **Given** the list of places
- **When** the registry test runs
- **Then** each place has draw-call, triangle and byte limits for both tiers, and a Plain view
- **And** a place with no limits fails the test
- Test level: unit

### S301-AC5 (US2): CI checks the draw count against the budget

- **Given** a built game and a place's budget
- **When** the browser test opens the place without a graphics card and reads the draw count
- **Then** it is written to the run summary
- **And** it fails the run when it is over 1.5 times the budget; once Faiz's real-device table exists, the QA Lead may switch the place to fail at 1.0 times
- Test level: headless 3D (the count is valid headless; frame rate is not)

### S301-AC6 (US2): first load and place size are checked

- **Given** a production build
- **When** CI measures it
- **Then** the game route's script size is 500 KB or less compressed, the starter place's files are 3 MB or less (2 MB on the phone tier), and all places together 12 MB or less
- **And** a file in the model, sound or sprite folders that no place lists fails the run
- Test level: unit and CI script

### S301-AC7 (US3): moving between places

- **Given** the player stands at a door
- **When** they use it
- **Then** the screen darkens, the new place loads, the screen clears and the place's name shows
- **And** a second press during the move does nothing
- **And** with reduced motion the move is an instant cut
- Test level: unit (state machine), e2e

### S301-AC8 (US3): a failed load brings the player back

- **Given** a place whose model file cannot be fetched
- **When** the player enters it
- **Then** they are back where they were, with one plain line saying the place did not load, and can try again
- Test level: e2e (blocked file)

### S301-AC9 (US3): only the first place is fetched at the start

- **Given** a cold load
- **When** the first place has drawn
- **Then** no file belonging to another place was requested
- Test level: e2e (request log)

### S301-AC10 (US4): no 3D, still a game

- **Given** a browser with graphics turned off, or a place that failed to load twice
- **When** the game opens
- **Then** the Plain page shows the same facts, built from the same plan as the world, and nothing is logged as an error
- Test level: e2e (graphics disabled)

### S301-AC11 [manual] (US4): screen reader on the Plain page

- **Given** a screen reader on the Plain page
- **When** a person reads the yard's facts
- **Then** every fact is reachable in order, and "unknown" is read as unknown
- Who looks: the playtester or Faiz

### S301-AC12 (US5): the test hook and the seed

- **Given** a development or e2e build
- **When** a test reads the hook
- **Then** it reports whether the world is ready, the draw and triangle counts, the current place and how many looping animations run
- **And** the same seed draws the same scatter twice
- **And** a production build contains no hook
- Test level: unit, e2e, bundle check

### S301-AC13 (US1): reduced motion and sound

- **Given** the system asks for reduced motion
- **When** the world draws
- **Then** no looping animation runs (the hook reports zero), fades are cuts, and sound is off until the player presses its one key
- Test level: e2e

## States that are easy to forget

| State | Covered by |
|---|---|
| Empty | S301-AC10; the first place has no facts yet |
| Unknown data | Not applicable: no facts yet (S305 carries it) |
| Error or offline | S301-AC8, S301-AC10 |
| First visit and return visit | S301-AC9; return not applicable |
| Phone, portrait | S301-AC1, S301-AC3 |
| Reduced motion | S301-AC7, S301-AC13 |
| Screen reader | S301-AC11 |

## Constraints

- Constitution rule 8 (logic pure and tested; screens only draw) and rule 7 (stack fixed). No physics engine and no jump (decision D-T2).
- Budgets are proposed targets until a real-GPU table exists. Headless runs count draws and bytes; they cannot judge frame rate, heat or the real look.
- Every asset is CC0 and self-hosted, with its licence recorded.
- The page that holds the world stays 300 lines or fewer; no new file over 400 lines without a written reason (rule 8).
- Taps from a cold load to a drawn yard: 0.

## Checks every spec answers

| Check | Answer |
|---|---|
| **Nudge check.** | No. |
| **Data check.** | None. |
| **Truth check.** | No numbers shown to the player. |
| **Name check.** | No new names or art. |

**Game page fields:**

| Field | Answer |
|---|---|
| Visual verb + scene | Arrive: an empty yard at the gate, the world drawing in |
| Real fact shown visually | None yet (S305) |
| Identity score target (0 to 3) | 1 (dressed, no fact yet) |
| Main task and taps from a cold load | Walk: 0 taps to arrive, then move |
| Plain view | The Plain page, S301-AC10 |
| Key labels in game voice | Place name plate; one "did not load" line |

## Out of scope

- The yard's look and facts (S305), the hero's movement (S302), the asset pipeline (S304).
- More than the four v1 places; the real-GPU numbers themselves; the backend.

## Clarifications log

| # | Date | Question | Answer | Answered by | Changed |
|---|---|---|---|---|---|
| 1 | | Which phone is the reference device? | | Faiz | AC3 |
| 2 | | Is the Book of Wisdom a panel (assumed) or a room? | | Game Director | AC4 |

## Revisions

| Rev | Date | What changed | ACs retired / added | PR |
|---|---|---|---|---|
| 1 | | First version | | #N |
