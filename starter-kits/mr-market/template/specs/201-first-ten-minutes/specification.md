# S201: A newcomer's first ten minutes

Status: Draft

| | |
|---|---|
| Spec issue | #N |
| Area | player experience |
| Roadmap sprint | Sprint 2 (before any second place ships) |
| Written by | Player Experience Lead |

## In plain words

A newcomer opens the app and stands in the practice yard with no tap. One line says what to do now. They try a practice company and learn one idea, kept in the Book. One tap skips it all. One tap after it leads to their first real place.

## User stories

- **S201-US1.** As a newcomer, I want to land somewhere that teaches by doing, so that I understand the world before I touch real numbers.
- **S201-US2.** As a newcomer who knows investing, I want to skip in one tap, so that practice never blocks me.
- **S201-US3.** As a newcomer, I want one line that says what to do next, so that I never wonder where to go.
- **S201-US4.** As a newcomer, I want what I learned kept in the Book, so that I can read it again later.
- **S201-US5.** As the owner, I want the practice to touch no real data, so that learning is safe.

## Acceptance criteria

Taps are counted from a cold load by the committed tap script, on desktop and at 390 x 844 touch. A hold to walk is counted apart.

### S201-AC1 (US1): the bare address opens the yard

- **Given** a browser with no saved state
- **When** the player opens the bare address
- **Then** the practice yard is drawn and named, after 0 taps
- Test level: e2e

### S201-AC2 (US1): an explicit place link wins

- **Given** a browser with no saved state
- **When** the player opens a link that names another place
- **Then** that place opens, not the yard
- Test level: e2e

### S201-AC3 (US1): the first card is quick and the intro skips

- **Given** the world has just finished drawing
- **When** 10 seconds pass with no input, or any key or tap comes earlier
- **Then** the first card is on screen within 10 seconds, and an early key or tap ends the arrival lines at once
- Test level: e2e, timer from the scene-ready mark

### S201-AC4 (US1): the first act is 1 tap

- **Given** the first card is open
- **When** the player makes one choice (the practice company, Pip's Lemonade)
- **Then** the choice acts at once, with no Save, Next or Confirm
- Test level: e2e with the tap script

### S201-AC5 (US1): the whole practice is 8 taps or fewer

- **Given** a cold load
- **When** the player completes every practice beat by the shortest route
- **Then** the tap script counts 8 taps or fewer from the cold load to the end of the practice, 
- Test level: e2e with the tap script

### S201-AC6 (US2): Skip is 1 tap, always on screen

- **Given** a newcomer anywhere in the yard, or at a door marked "After practice"
- **When** they look for Skip
- **Then** Skip is visible, and one tap opens every door and ends the practice
- Test level: e2e

### S201-AC7 (US2): E and the seal never skip

- **Given** a locked "After practice" door
- **When** the player presses E or the touch seal next to it
- **Then** nothing is skipped, and the door says what it waits for
- Test level: e2e

### S201-AC8 (US2): skip is remembered in this browser only

- **Given** the player skipped
- **When** they reload
- **Then** they land in the courtyard, not the yard and no request carries the skip
- Test level: e2e that records requests and storage

### S201-AC9 (US3): one goal strip, one mark

- **Given** any state in the first ten minutes
- **When** the screen is drawn
- **Then** exactly one goal-strip line and at most one quest mark in the world show, and no checklist or second guide exists
- Test level: unit test of `nextStep(state)` with one case per state; e2e counts strips and marks

### S201-AC10 (US3): the strip follows the state

- **Given** the player finishes a beat, skips, or has no real holding
- **When** the state changes
- **Then** the strip changes to the right next line within one drawn frame and never names a trade
- Test level: unit, plus e2e

### S201-AC11 (US4): the first Book page opens by itself

- **Given** the player answers the first practice check
- **When** the answer is in
- **Then** the first Book page opens as a card after 0 extra taps, holds one idea in lines of 12 words or fewer, with no count or reward
- Test level: e2e, voice test

### S201-AC12 (US4): the page is found again in 2 taps

- **Given** the first page is earned
- **When** the player opens the Book chip and picks the page
- **Then** the page shows, 2 taps from the world
- Test level: e2e with the tap script

### S201-AC13 (US1): the hand-over is 1 tap

- **Given** the practice has ended, with a seeded portfolio in one run and an empty one in another
- **When** the player taps the hand-over line
- **Then** they arrive at their first real land, or at the practice counter when there is none
- Test level: e2e, both runs

### S201-AC14 (US5): practice touches no real data

- **Given** the practice is running
- **When** every network request and storage write is recorded
- **Then** requests are reads of static files only, one storage key is written, and every screen shows the practice tag
- Test level: e2e

### S201-AC15 [manual] (US1): a stranger understands it

- **Given** a person who has never seen the app, on a real phone
- **When** they play from a cold load with no help
- **Then** they say, in their own words, what the yard taught and what to do next
- Who looks: one real newcomer at look-and-judge (before a second place ships)

## States that are easy to forget

| State | Covered by |
|---|---|
| Empty (no real holdings) | S201-AC13 |
| Unknown data (shows as fog, never a made-up number) | Not applicable: practice data is made up and tagged |
| Error or offline | S201-AC14; a failed load is S301 |
| First visit and return visit | S201-AC1, S201-AC8 |
| Phone, portrait | S201-AC5, S201-AC12 |
| Reduced motion | S201-AC3 (arrival is an instant cut with the same lines) |
| Screen reader | S201-AC9, S201-AC11 (strip and card lines are announced once; see S206) |

## Constraints

- Constitution rules 5, 6 and 7: made-up practice data, no nudge to trade, no points or streaks.
- `player-experience.md` rules 5 to 12, 20 and 22.
- Budget: 35 words per screen; at most 6 new nouns before the practice ends (question 1).
- Advisors use role names until D-G2. The yard is built on S301.

## Checks every spec answers

| Check | Answer |
|---|---|
| **Nudge check** | No. No timers, streaks or prices. The strip never says buy or sell |
| **Data check** | Shows made-up practice data only. Stores one browser key for progress and skip. No new field, vendor or library |
| **Truth check** | Practice numbers come from tested code and are tagged practice. No LLM |
| **Name check** | Pip's Lemonade is the kit's practice company. No new brand-like name |

**Game page fields**

| Field | Answer |
|---|---|
| Visual verb + scene | Plant and weigh, in a small yard with a lemonade stall, walls and a moat |
| Real fact shown visually | Walls and moat of the made-up company, drawn by the real mapping |
| Identity score target (0 to 3) | 3 (taught by touch), proven by AC15 |
| Main task and taps from a cold load | Finish the practice: 8 taps or fewer. Skip: 1 tap |
| Plain view | Yes (S204) |
| Key labels in game voice | "Skip practice", "Open the Book", "Bring your own" |

## Out of scope

- The Map and other places (S205), keys (S202), words (S203), the Plain view shell (S204).

## Clarifications log

| # | Date | Question | Answer | Answered by | Changed |
|---|---|---|---|---|---|
| 1 | | How many new nouns may the first ten minutes teach? Draft says 6 | | | AC / story / none |
| 2 | | Is "8 taps" right for the practice, or should it be lower? | | | |

## Revisions

| Rev | Date | What changed | ACs retired / added | PR |
|---|---|---|---|---|
| 1 | 2026-12-03 | First version | | #N |
