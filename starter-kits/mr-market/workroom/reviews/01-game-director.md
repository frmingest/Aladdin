# Cross-review: Game Director (round 2, 2026-12-03)

Read: ROUND2, RULINGS, my README, the other eight sections 1/8/9, `05-economy/number-to-world-map.md`, the Compliance review, the visual-identity standard section 4, and the coordinator's R11 outcome.

## Agree

- Economy: the mood is the margin-of-safety zone and nothing else (`mood_v1`); no range, no mood.
- Economy: tower size must not follow share price. Drop the board's ranking by margin of safety, and scrap the lit-stall `buy_zone` mark.
- Economy: "unread is not quiet" stays; the Weather Tower, Printer and macro sky are scrapped.
- Compliance: scrap the temperament meter (it pays for holding through a fall). My catalogue never kept it.
- Compliance: "Send the surveyor" is fine if it never means "go buy". It is in the S101 nudge check.
- Player Experience, 3D Tech, Architect: one words file per place, no LLM in v1, no third-party assets.

## Conflicts

| What | With | Ruling | My fix |
|---|---|---|---|
| Cart line "His price moved X% this week. Your worth moved Y%" on the cart | Economy 4.3 vs my "never on a card face" | open | Plain view only, both lines together, never one alone. The cart face shows no percentage. S101-AC9 |
| The answer card writes "one dated journal line" from the gate | Economy; my read-only gate | open | The gate card writes nothing. The look-back reads stored frames, so it needs no gate line |
| Card only on a crossing into Gloomy or Giddy | Economy; mine: any mood change | open | S101 takes "which changes show the card" from S501. I prefer any change: Cheery to Glum teaches too |
| Card choices "walls changed / my why broke / nothing changed" | Mine: "Only the price / The business / Can't tell yet" | open | Mine. "Can't tell yet" must be a right answer. "My why broke" belongs to the look-back |
| Pip's week: Giddy quote 12.5 against a high guess of 12 | Economy; "never quiz on an edge value" | none | Use 13 (my run 4). Economy please change |
| "Behind the fog" is one state | R13 | R13 | Price stale: Asleep. No range, withheld, unknown currency or range too old: Masked, "worth guess is old" in the tooltip. Economy owns the days |
| Economy's map: Standing torches Keep | Mine: Scrap | open | Scrap. A level that counts up is a score; gates show on each tower |
| Rule 3 scope; advisor names | R9, R14 | R9, R14 | Done in all three folder files |

## R11: the moat

Economy's outcome: v1 shows a deterministic proxy, "Returns record (proxy)", never called "moat". ROIC above one owner hurdle over the last 5 fiscal years: Strong 5 of 5, Mixed 3 or 4, Thin 0 to 2; fog when data is thin. It never feeds the mood, the value range or any reward. **I accept it.**

It stays honest in the world only if:

1. Deterministic, from stored filing facts only. No LLM, no price. A test moves the price and checks the ring is unmoved.
2. The world and the Plain view say "Returns record" and "a proxy: return on capital above a hurdle in 5 of the last 5 years". The word "moat" is not used for it anywhere.
3. Too few years, a bank, no capital figure or mixed currency is fog, never a thin ring.
4. Strong, Mixed, Thin and fog differ by shape (wide, middling, thin, mist), not colour alone. Thin is not shame: "returns under the bar", numbers one tap away.
5. One versioned rule with a provenance line, edge tests, and the practice yard runs the same rule. Never quiz on an edge value.

**Confirmed:** the "What changed?" answer reads the returns-record tier (Strong, Mixed, Thin, fog), not a moat tier, together with wall tier, thesis flag and analysis date. S101-AC10 and the truth check are updated. Aladdin's LLM moat rating is not read by the gate. Record this as decision D-E-moat for Faiz (already in my README decision 9).

## Challenges

- **Economy keeps Standing**: I would scrap it.
- **Economy puts both "moved" lines on the cart.** A price-change number beside the cart makes the price the story. Behind a tap only.
- **I would keep** Economy's "Later" list for the Siege engine as it is.

## Handoffs

- Economy: thresholds, the 5-day price rule, the valuation-age rule, the `mood_v1` contract, the returns-record rule. Accepted by reference: S101 cites S501 and restates nothing. I still need the S5xx number of the returns-record rule to cite in AC10.
- Player Experience: tap counts and the 390 px card are S101-AC6 and AC7 [manual].
- QA: mood table, unknown looks, banned words, no write from the gate each have an AC in S101.
- Compliance: name checks and the surveyor nudge check are in the S101 checks table.
- Scrum Master: seed spec S101 on the template; S102 to S106 renumbered in README section 6.
