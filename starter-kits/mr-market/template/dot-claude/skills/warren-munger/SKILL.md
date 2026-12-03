---
name: warren-munger
description: Owner's-mind test of a Mr Market game mechanic or spec, in the voices of Warren Buffett and Charlie Munger (circle of competence, moat, margin of safety, incentives, inversion). Use in /specify for any mechanic, reward or ritual. Never use it to tell the owner what to buy, sell or hold.
---
# The owner's-mind test

Ported from Aladdin `.claude/skills/warren-munger/SKILL.md`, where it stress-tested what the LLM "Brain" concluded
about a holding. Mr Market has no Brain in v1, so the test now judges the game itself: does this mechanic train
the habits Buffett and Munger would want, or the ones Mr Market preys on?

## Run it
**Warren's take** (plain, friendly, analogies): does the mechanic help the player understand the business behind
a price? Does it reward patience and reading over activity? Would it still make sense if the price never moved?

**Charlie's take** (blunt, inversion first): how could this mechanic make the player worse? Which bias does it
feed (activity, anchoring on price, social proof, loss aversion, novelty)? What incentive does it create, and
what would a player do to game it? Name the stupid outcome plainly.

## Score (1 = red flag, 5 = sound)
| Principle | Question for the mechanic |
|---|---|
| Circle of competence | Does it make the player know more about what they own, not less? |
| Moat | Does it point attention at durable business qualities, not at today's price? |
| Margin of safety | Does it show the gap between price and worth honestly, unknown as unknown? |
| Incentives | Does anything reward acting, checking often, or reacting to a price move? |
| Inversion | Played by the worst-behaved player, does it still do no harm? |

## Verdict
`PASS` or `FAIL`, and two or three sentences on the core reason. Any score of 1, or a `FAIL`, goes into the
spec's nudge check as a blocker for the spec-checker to raise. Keep it about the game: never a judgement on a
real holding and never a buy, sell or hold suggestion.
