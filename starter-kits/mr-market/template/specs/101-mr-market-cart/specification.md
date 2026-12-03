# S101: Mr Market's cart at the gate, and the daily look

Status: Draft

| | |
|---|---|
| Spec issue | #N |
| Area | game |
| Roadmap sprint | Sprint N |
| Written by | Game Director (round 2 seed spec). Design source: `handbook/01-game-design/core-loop.md` sections 1 to 3 |

## In plain words

Mr Market stands at your gate with a cart and a chalk slate. His face shows one stored fact: where his price sits against your worth guesses. You can weigh it or walk past. When his mood changes, one card asks "What changed?". Saying "Can't tell yet" is a right answer.

## User stories

- **S101-US1.** As an owner, I want to see Mr Market's mood at the gate with no taps, so that I can ignore him and lose nothing.
- **S101-US2.** As a newcomer, I want to weigh his price against the worth guesses in one tap, so that I learn price is not worth.
- **S101-US3.** As an owner, I want one question when his mood changes, so that I check the business and not the price.
- **S101-US4.** As an owner, I want unknown and old data to look unknown, so that I never read a calm that is not real.

## Acceptance criteria

The zone cut-offs, the mood bands, the "Masked" and "Asleep" rules, and the staleness days are defined by **S501**. This spec never restates them. A test here reads the S501 rule contract; it does not copy numbers.

### S101-AC1 (US1): the cart shows the mood S501 gives

- **Given** a tower with a stored price, a price date and three worth guesses, in each S501 zone in turn
- **When** the courtyard loads
- **Then** the cart shows the pose and prop for that zone: Gloomy (slumped, rain cloud), Glum (head down, hands in pockets), Cheery (upright, whistling), Giddy (standing on the cart, juggling). No two poses share a silhouette. Colour is never the only cue
- Test level: unit (mood function over every zone) and headless 3D

### S101-AC2 (US4): no worth range means Masked

- **Given** a tower with no worth guess, or a guess withheld by S501's guard
- **When** the courtyard loads
- **Then** Mr Market wears a mask, the worth pan sits in mist, and no mood pose is drawn. No made-up number appears
- Test level: unit and headless 3D

### S101-AC3 (US4): a stale price means Asleep

- **Given** a price older than S501's price-age rule
- **When** the courtyard loads
- **Then** his shutters are down with a "Back soon" board; the old price is greyed and its date is in the tooltip. He is never drawn in a mood
- Test level: unit and headless 3D

### S101-AC4 (US1): a quiet day takes zero taps

- **Given** the mood has not changed since the owner's last stored look
- **When** the owner arrives and does nothing
- **Then** the cart shows his mood and no card opens, and nothing is stored or sent
- Test level: e2e

### S101-AC5 (US2): "Weigh it" takes one tap

- **Given** the cart is showing any mood or Masked
- **When** the owner taps "Weigh it"
- **Then** the worth post opens: price and its date, the low, middle and high worth guesses with the valuation date, and the zone word from S501
- Test level: e2e

### S101-AC6 [manual] (US1): taps from a cold load

- **Given** a cold load in a real browser, on a phone and on a laptop
- **When** the tester does "today's look" on a quiet day, then on a day his mood changed
- **Then** the count is 0 on a quiet day and 2 or fewer on a changed day. The count goes into `evidence.md`
- Who looks: the playtester at look-and-judge

### S101-AC7 [manual] (US2): the card fits a 390 px phone

- **Given** a phone, portrait, 390 by 844
- **When** the cart card and the "What changed?" card are open
- **Then** no text is cut, every button is at least 44 px, and the cart stays in view behind the card
- Who looks: Faiz at look-and-judge

### S101-AC8 (US3): the card shows only when the mood changed

- **Given** two stored nightly frames for a tower: the owner's last look and today
- **When** the mood in the two frames differs (which changes count is set by S501)
- **Then** the card opens: "He was Cheery on Monday. Now he's Gloomy. What changed?" with "Only the price", "The business", "Can't tell yet". The right answer sits in a different slot between cards, and focus lands on the speaker line
- Test level: unit (card trigger, slot rotation) and e2e

### S101-AC9 (US3): no price change on any card face

- **Given** the cart, the Weigh panel and the card
- **When** any of them is shown
- **Then** no daily or weekly price change, and no percentage of price move, appears on a face. If shown at all, a price-move line is in the Plain view only, and always with the worth-move line beside it, never alone
- Test level: unit (pattern test over every string) and e2e

### S101-AC10 (US3): the right answer is derived, never typed

- **Given** two frames, with the wall tier, returns-record tier, thesis flag and analysis date each equal, or each different. The returns-record tier is the proxy defined by the S505 returns-record rule (Strong, Mixed, Thin, or fog). No moat rating is read
- **When** the owner answers
- **Then** all four equal and no new report: "Only the price" is right. Any one differs, or a new report landed: "The business" is right. The result line names what changed, for example "Caught it: its walls went brick." or "Caught it: its returns record went Thin."
- Test level: unit (every combination)

### S101-AC11 (US4): "Can't tell yet" counts as right

- **Given** either frame is missing, or the tower is fog in either frame
- **When** the owner picks "Can't tell yet"
- **Then** the line reads "Caught it: too foggy to tell." and a missing frame is never filled from its neighbour. The other two answers are wrong here. A returns record that is fog in one frame and not in the other is a change in the data, not a "business" change: the right answer is "Can't tell yet"
- Test level: unit

### S101-AC12 (US1): read-only from the gate

- **Given** the courtyard loaded and the cart and card used in full
- **When** the owner walks away, weighs, or answers
- **Then** the browser sends no POST, PUT, PATCH or DELETE, and nothing is written to the journal
- Test level: e2e (network log)

### S101-AC13 (US3): no trade words, no count

- **Given** every string this spec adds
- **When** the words lint runs against the banned-words list
- **Then** it finds none, and no string counts visits, days, streaks or reads (for example "3 of 9"). No mood plays a sound, glows, or sparkles
- Test level: unit (words lint)

### S101-AC14 (US4): demo mode wins

- **Given** demo mode
- **When** the courtyard loads
- **Then** the cart wears a "Sample" board, every number is made up (Pip's Lemonade coins), no history is read, and the card does not open
- Test level: e2e

### S101-AC15 (US4): the market cannot be reached

- **Given** the game state cannot be read
- **When** the courtyard loads
- **Then** the cart is not drawn and a mist patch says "Couldn't reach the market today." No mood, no calm
- Test level: e2e (offline)

### S101-AC16 (US1): reduced motion and screen reader

- **Given** reduced motion is on, or a screen reader is used
- **When** the cart is in view
- **Then** poses are still and the cart says, for example, "Mr Market looks gloomy. His price is under your low worth guess." Masked says "Mr Market is masked. No worth guess yet." Asleep says "Mr Market is asleep. His price is old."
- Test level: e2e

### S101-AC17 [manual] (US2): the playtest

- **Given** a person who has not seen the app
- **When** they play for ten minutes, then are asked "Who is Mr Market?" and "Did you feel you had to come back every day?"
- **Then** the first answer is close to "a man who shouts prices; you don't have to listen", and the second is no
- Who looks: the playtester

## States that are easy to forget

| State | Covered by |
|---|---|
| Empty (no towers) | Empty cart, "No towers to price yet": S101-AC4 with zero towers (the import screen is out of scope) |
| Unknown data | S101-AC2, AC3, AC11 |
| Error or offline | S101-AC15 |
| First visit and return visit | S101-AC8: with no earlier frame the card does not open and the cart simply shows his mood |
| Phone, portrait | S101-AC6, AC7 |
| Reduced motion | S101-AC16 |
| Screen reader | S101-AC16 |

## Constraints

- Constitution: read-only, deterministic (same stored facts and the same passed-in time give the same mood and answer), unknown stays unknown, no buy or sell wording, demo wins, truth over flattery. The game does no money arithmetic.
- Moods and thresholds: S501. Returns-record proxy: S505. Frames and history storage: the architecture spec for nightly frames.
- Budget: at most 2 taps for a changed day, 0 for a quiet day; at most 12 words per line of his; the cart takes no more than its share of the courtyard's 300 draw-call budget.
- Reward: none from the gate. The Book page "Read Mr Market" is earned once, on the first right answer on a real tower, never counted. Practice answers do not earn it (S102). The returns record never feeds a reward.

## Checks every spec answers

| Check | Answer |
|---|---|
| **Nudge check.** Does this make the owner more likely to trade, check more often, or act on a price move? | No. No notice, no count, no cost for absence, no sound, and every mood is equally silly. A quiet day says "All quiet. Let him shout." only when every source was read. "Send the surveyor" appears only at a fogged tower and asks for a survey, never for a deal |
| **Data check.** What real data does it show, store or send? | Shows stored price, price date, three worth guesses, valuation date, zone, wall tier, returns-record tier, thesis flag, analysis date, from two stored frames. Stores and sends nothing. No new field or vendor |
| **Truth check.** Does every number come from tested code, never an LLM? Does unknown stay unknown? | Yes. Numbers come from S501's rule and the returns-record rule. Masked, Asleep, mist and "Can't tell yet" are the unknown looks. The returns record is a labelled proxy (decision D-E-moat), never called a moat, and never feeds the mood |
| **Name check.** Any new name, brand-like word or art? | "Mr Market" (a parable's name) and "Pip's Lemonade": Compliance to check. The figure is an original comic crier; genre convention only. Advisor names: role names only (D-G2) |

**Game page fields:**

| Field | Answer |
|---|---|
| Visual verb + scene | *Weigh his shout.* Mr Market's cart stands on the road at the courtyard gate; a worth post beside it holds your range and his price slides along it. Fact to shape: zone -> pose, prop and scale tilt (Gloomy and Glum tip to worth; Cheery and Giddy tip to price). Unknown look: Masked (mist on the pan) or Asleep (shutters, "Back soon"). Words deleted: the price post's gauge plate, the Realm verdict line, the lit-stall line, the "Storms" paragraph. Courtyard identity 2 -> 3 |
| Real fact shown visually | Stored price against the three worth guesses (S501's zone). "What changed?" marks the changed object with a "Look here" plank (wall stone, returns ring, flag) |
| Identity score target (0 to 3) | 3 (courtyard); holding land stays 3 |
| Main task and taps from a cold load | "Do today's look": 0 on a quiet day, 2 or fewer on a changed day |
| Plain view | "Mr Market, plain": price and its date; low, middle and high worth guesses with the valuation date; zone; room to be wrong; mood word; the two move lines together, if shown |
| Key labels in game voice | Buttons: "Weigh it", "Let him talk", "Show me the tower". Lines (made-up numbers): Gloomy "Doom! Gloom! 412 a piece!"; Glum "Meh. 455 a piece."; Cheery "Lovely day! 498 a piece!"; Giddy "Whee! 560 a piece! Everyone wants one!"; Masked "A price? 455. Its worth? Who knows!"; Asleep "Zzz. Back soon." Results: "Caught it: only the price moved." / "Caught it: its walls went brick." / "Caught it: too foggy to tell." / "Missed: its walls are the same as Monday." |

## Out of scope

- The mood thresholds and the staleness days (S501), and the returns-record rule itself.
- The practice yard's four days (S102), the handover (S103), pinning a why and the bell (S104), the look-back (S106).
- The holdings import screen and the nightly frame store.
- Any sound or notice.

## Clarifications log

| # | Date | Question | Answer | Answered by | Changed |
|---|---|---|---|---|---|
| 1 | | Do all mood changes open the card, or only into Gloomy or Giddy? Game Director prefers all; Economy to say in S501 | Recommended (RULINGS R21): only a crossing into Gloomy or Giddy. Fewer interruptions; it is an anti-nudge safeguard in S501 | open | AC8 |
| 2 | | Is the price-move line shown at all, even in the Plain view? (README decision 5) | Recommended (R19, D-G5): Plain view only, always paired with the worth-move line | open | AC9 |
| 3 | | Does a chosen answer on the card write a dated journal line? Economy says yes; the Game Director's gate writes nothing | Recommended (R20): yes, one dated journal line and no reward; closing the card writes nothing | open | |
| 4 | | Whose answer choices: the Game Director's or Economy's? | Recommended (R22): the Game Director's set, where "Can't tell yet" counts as right; S501 aligns | open | |

## Revisions

| Rev | Date | What changed | ACs retired / added | PR |
|---|---|---|---|---|
| 1 | | First version | | #N |
