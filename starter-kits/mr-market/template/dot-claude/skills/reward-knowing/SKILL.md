---
name: reward-knowing
description: Game-design method for Mr Market. Use when designing or reviewing any mechanic, reward, progress system, ritual, onboarding step or "make it more fun" idea for the 3D game, and in /specify for any spec that adds one.
---
# Design for a patient owner, never a trader

Ported from Aladdin `.claude/skills/game-design-reward-knowing/SKILL.md`, rewritten for a 3D-only game.

**The parable is the design.** Mr Market names a price every day, with a mood to match. The player learns that
the price is an offer, not a verdict, and is free to ignore it. Every mechanic must teach that, or at least
never teach the opposite.

## The loop in 3D
Walk (arrive at a place) -> look (the world draws one real fact) -> ask (open the Book or the Plain view: the
number and its source) -> write why (a short note in the player's own words) -> wait (come back on a calendar
rhythm, not on a price move). Verbs are walking, looking, comparing, writing, waiting. Never buying or selling.

## Rewards
- **Allowed:** a visible reward when the player shows they understand an idea (gets it right in the practice
  yard): a Book page unlocked, a banner on the practice stand, a short cheer. Earned once per idea. It never
  repeats, never counts up, never adds up to a score.
- **Progress is understanding.** Fog lifts when real work is done (a fact read, a why written). It can come
  back when data goes stale.
- **Banned:** points or XP of any kind, streaks, daily-login rewards, timers, countdowns, loot, leaderboards,
  badges for activity, anything that makes acting feel better than waiting, any reward tied to a price move.
- **Banned words** in every game string (Game Director's list, `core-loop.md`): buy, sell, sold, bought, trade,
  deal, offer, cheap, bargain, hold, keep it, exit, dip, rally, win, lose. The words files are tested for them.

## Mr Market himself
His mood comes from one stored fact: where today's price sits against the worth guesses. Gloomy, Glum, Cheery,
Giddy look equally attractive: no mood is a call to act. No worth guess: he is Masked. Stale price: he is
Asleep. The only question the game asks is about the business, never "what will you do?".

## The practice yard exception
Pip's Lemonade is a made-up company with made-up numbers. It is labelled practice wherever it shows, never
writes real data, and never looks like a real stock's result. Outside it, every drawn fact is real and cited.

## Spec lens (put these lines in the spec)
player verb | real fact surfaced and its source | feedback (look, sound, words) | unknown, stale and empty look |
nudge check (could this make the owner trade, check more often, or act on a price move?) | owner's-mind test
(`warren-munger`) | cheapest prototype | the playtest question that tells us it works | one thing to cut.

Prefer a one-day prototype behind a flag to a two-week build. A yes or unknown on the nudge check blocks.
