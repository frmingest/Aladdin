# S501: Price zone and Mr Market's mood

Status: Draft

| | |
|---|---|
| Spec issue | #N |
| Area | economy |
| Roadmap sprint | Sprint N |
| Written by | Economy Lead (seed spec) |

## In plain words

The owner writes or gets a low, middle and high worth for a company. Mr Market's price is placed against that range, and he shows one of four moods. With no range he is Masked. With an old price he is Asleep. The range never looks at today's price. Nothing pushes the owner to trade.

## User stories

- **S501-US1.** As the owner, I want Mr Market's mood to be where his price sits against my worth range, so that I learn to ignore the price until I know the worth.
- **S501-US2.** As the owner, I want unknown or old numbers to show as fog or sleep, so that I am never told something calm that nobody knows.
- **S501-US3.** As the owner, I want the cart to stay quiet, so that it never turns into a signal to trade or a habit loop.

## Acceptance criteria

All numbers below are made up. "Pip" is the practice company. Worth is per share, in one named currency.

### S501-AC1 (US1): the range does not read the price

- **Given** a company with the same filings and settings
- **When** the range is computed once with price 8 and once with price 20
- **Then** the low, middle and high worth are identical
- Test level: unit

### S501-AC2 (US1): the four moods at the edges

- **Given** a range of low 8, middle 10, high 12
- **When** the price is 7.99, 8, 9.99, 10, 11.99, 12 and 12.01
- **Then** the moods are Gloomy, Glum, Glum, Cheery, Cheery, Cheery and Giddy. Low and middle belong to the band above them; high belongs to Cheery
- Test level: unit

### S501-AC3 (US2): no range is Masked

- **Given** a company with no range, a withheld range (implausible value), a missing or unknown currency, or a range older than 180 days
- **When** the mood is asked for
- **Then** it is Masked, with the reason in words ("No worth guess yet: ..."), and no mood is calculated
- Test level: unit

### S501-AC4 (US2): an old price is Asleep

- **Given** a range exists and the price is 5 days old or less
- **When** the price becomes older than 5 days
- **Then** the mood is Asleep, the old price is greyed with its date, and no Gloomy, Glum, Cheery or Giddy shows
- Test level: unit

### S501-AC5 (US2): Masked wins over Asleep

- **Given** no range and an old price
- **When** the mood is asked for
- **Then** it is Masked
- Test level: unit

### S501-AC6 (US2): null, NaN and empty are fog

- **Given** a price or a range value that is null, NaN, zero, negative or missing
- **When** the mood is asked for
- **Then** it is Masked or Asleep, never a mood, and never a default-calm state
- Test level: unit

### S501-AC7 (US1): every output has a version and a date

- **Given** any mood answer
- **When** it is returned
- **Then** it carries the rule version, the range's as-of date, the price's date and the currency
- Test level: API

### S501-AC8 (US1): thresholds live in one place

- **Given** the mood thresholds in the backend rule file
- **When** the contract is generated and the frontend and practice yard read it
- **Then** both sides pass the same edge tests, and a changed threshold on one side fails a test
- Test level: unit (both sides)

### S501-AC9 (US3): no trading words or controls

- **Given** every string and control on the cart and weigh card
- **When** the words check runs
- **Then** none says buy, sell, order, trade, target, "buy zone", "deal" or "bargain", and there is no broker link
- Test level: unit (words check)

### S501-AC10 (US3): nothing pushes

- **Given** the owner has not walked to the cart
- **When** any time passes or a price changes
- **Then** no notification, badge, count, streak, daily reward, timer or "today only" appears anywhere
- Test level: e2e

### S501-AC11 (US3): no ranking by mood

- **Given** several holdings with different moods
- **When** the cart lists them
- **Then** they are listed by name, and no sort, filter or count is by mood or margin of safety
- Test level: unit

### S501-AC12 (US3): a price change never stands alone

- **Given** his price moved since the last stored frame
- **When** the cart shows the move
- **Then** the move appears only beside "Your worth moved Y%" for the same period, or the line is hidden
- Test level: unit

### S501-AC13 (US3): no celebration on a price event

- **Given** the mood crosses into Gloomy, Cheery or Giddy
- **When** the cart updates
- **Then** no cheer, confetti, sound or reward fires, and no code reads a later price to score an earlier act
- Test level: unit

### S501-AC14 (US1): no real-time chase

- **Given** the owner is at the cart
- **When** one minute passes
- **Then** the mood and price do not change on screen; they change only on a stored update or a reload
- Test level: e2e

### S501-AC15 [manual] (US1): shape before colour

- **Given** the four moods, Masked and Asleep
- **When** a player views the cart in greyscale
- **Then** each of the six can be told apart by its pose or prop
- Who looks: the playtester, at look-and-judge

### S501-AC16 (US2): practice is labelled

- **Given** Pip's practice quotes
- **When** the cart shows them
- **Then** a "Practice" board is visible, only coins are used, and the same mood rule and contract run
- Test level: e2e

## States that are easy to forget

| State | Covered by |
|---|---|
| Empty (no holdings) | Out of scope: the cart is absent |
| Unknown data (fog, never a made-up number) | S501-AC3, AC5, AC6 |
| Error or offline | S501-AC3: Masked with "Couldn't reach the market today", never calm |
| First visit and return visit | S501-AC10, AC14 |
| Phone, portrait | S501-AC15 |
| Reduced motion | not applicable: moods are poses, no required motion |
| Screen reader | S501-AC9 (words) and AC15: each mood has a spoken line with price and range, no trading words |

## Constraints

- Constitution rules on deterministic maps, unknown as fog, and no Buy or Sell (`economy-and-truth.md` ET-1, ET-2, ET-3, ET-4, ET-5, ET-7, ET-9, ET-14, ET-15, ET-16).
- Plain view shows price and date, the three worths and the valuation date.

## Checks every spec answers

| Check | Answer |
|---|---|
| **Nudge check.** Does this make the owner more likely to trade, check more often, or act on a price move? | No, by AC9 to AC14: no push, no habit loop, no ranking, no celebration. |
| **Data check.** What real data does it show, store or send? | Prices and the owner's own range, for the owner only. No new vendor or library. One stored frame per day for the mood |
| **Truth check.** Does every number come from tested code, never from an LLM? Does unknown stay unknown? | Yes: deterministic code (R10, no LLM in v1); AC3 to AC6 |
| **Name check.** Any new name or art? | Names Gloomy, Glum, Cheery, Giddy, Masked, Asleep come from the Game Director (R13). Checked against real brands before art |

**Game page fields**

| Field | Answer |
|---|---|
| Visual verb + scene | Weigh. Mr Market's cart by the gate, a worth post beside it |
| Real fact shown visually | Where the price sits against the worth range |
| Identity score target (0 to 3) | 3 |
| Main task and taps from a cold load | Weigh his offer: 1 tap |
| Plain view | Yes, see Constraints |
| Key labels in game voice | "Lots of room", "Some room", "No room", "Too dear", "No worth guess yet", "Back soon" |

## Out of scope

- How the worth range is computed (its own economy spec, with owner earnings and guards).
- The "what changed" answer card and rewards (Game Director and Economy follow-up specs).
- The returns-record ring (D-E-moat).
- A player-written range (v1.1).

## Clarifications log

| # | Date | Question | Answer | Answered by | Changed |
|---|---|---|---|---|---|
| 1 | | Exact edge: is a price equal to the middle value Glum or Cheery? | Cheery | | AC2 |
| 2 | | The practice example quote for Giddy: 12.5 or 13 against a high guess of 12? | Recommended (R23): 13. Edge values belong in the edge test (AC2), not in the example | open | |
| 3 | | When does the "What changed?" card open: any mood change, or only a crossing into Gloomy or Giddy? | Recommended (R21): only the crossing | open | |

## Revisions

| Rev | Date | What changed | ACs retired / added | PR |
|---|---|---|---|---|
| 1 | 2026-12-03 | First version | | #N |
