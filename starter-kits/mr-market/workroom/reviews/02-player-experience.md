# Cross-review: Player Experience Lead (round 2, 2026-12-03)

## Agree

- Constitution rule 3 and R9: UI words are edited in place; the words lint gates them.
- R4: one words file per place, shared strings in `data/words/`.
- R12: four places for v1. Map rows and the practice yard match.
- R13 and R14: mood and role names. My files name no moods; advisors are now role names.
- Economy: ET-4, ET-5, ET-11, ET-12, ET-16 are the homes for unknown, stale, formatter, practice and "never flatters".
- 3D Tech: contrast, phone fit, sound and reduced-motion loops live in `3d-world.md`.
- Compliance: the "Mr Market" ban was my error. Removed.

## Conflicts

| What | With | Ruling | Fix |
|---|---|---|---|
| "mr market" banned in the yard's word tests | Compliance, Game Director | R13 | Removed from `words-catalogue.md`, README section 7 and handoffs. Voice test no longer lists it |
| Rules duplicated across standards (unknown, art, practice, formatter, motion, contrast, colour, phone text, sound, move fade) | Economy, 3D Tech | none | Each rule now has one home. My standard keeps the number as a one-line pointer so "rule 17" links still work |
| Rule 38 and my 17/18 say the same thing | 3D Tech | R9 | 3D rule 38 already points at mine. Nothing to change |
| Aladdin advisor names Barren and Marlie in my target text | Game Director | R14 | Role names in the catalogue example and structure. Aladdin-as-is rows keep the old names, labelled as facts about Aladdin |
| "Sal's counter" at hand-over | Game Director | open (D-G2) | Now "the practice counter" |

## Changes to avoid duplication (what moved)

- Rules 1, 2: now pointers to ET-4, ET-5, ET-15, ET-16.
- Rule 4: pointer to ET-12, keeps the screen tag check.
- Rule 16: pointer to 3D rules 25 and 31, keeps the words.
- Rule 21: pointer to ET-11, keeps the regex voice check.
- Rule 23: pointer to 3D rule 31, keeps the still-line check.
- Rules 24, 29, 30: pointers to 3D rules 17 and 18, 19, 33.
- Rule 25: pointer to ET-16 and 3D rule 20, keeps the colour-blind screenshot.
- Precedence paragraph rewritten to name which file wins on which topic.
- Not changed by me (not my files): 3D rule 37 (Plain view registry) stays with 3D Tech; my rule 32 owns what a Plain view must contain.

## Challenges

- **3D Tech keeps jump out (R15).** I agree. Fewer taps and fewer controls help the first ten minutes.
- **Economy's temperament meter.** I would scrap it with Compliance if it scores holding through a fall. It pays for inaction and adds a second teacher to a HUD that allows one.
- **Game Director's quest log and nudges.** I would scrap any list that competes with the one goal strip (rule 8).
- **QA keeps "headless only" language.** I keep it, but a tap count must come from a real browser run.
- **I keep Aladdin's practice yard as the one tutorial.** Others scrapped tutorials wholesale; this one teaches by doing.

## Handoffs

Accepted:
- Compliance: remove the ban. Done.
- Game Director: the first-ten-minutes noun cap. Draft cap of 6 in S201, open question 1.
- Scrum Master: template sections used in S201, including game page fields.
- QA: needs a committed tap script that S201-AC4, AC5, AC12 name. Asked, not seen.

Raised (not mine to write):
- 3D Tech: `?labels=off` switch, and a pointer to my rule 32 from their rule 37.
- AI Enablement: `player-checker` should read the new precedence paragraph.
