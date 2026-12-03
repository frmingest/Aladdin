# Economy and truth: how real numbers may change the world

Standard for Mr Market. Owner: Economy Lead. Written 2026-12-03 for the starter kit (Aladdin issue #578).
Background and reasons: the kit's `handbook/05-economy/README.md` and `number-to-world-map.md`.

## Answer first

- A real number reaches the world only through a pure, tested, versioned rule. Unknown is fog. Nothing defaults to good.
- The game never says buy or sell, never pays for activity, trading or luck, and never lets today's price move the value
  it is compared to.
- Every rule below names how a reviewer checks it. A change that breaks a rule is a review blocker, not a note.

## Scope

This standard covers every place a number touches the player: a shape, a colour, a height, a word, a reward, a mood.
It covers real data and practice data. It sits beside the constitution's rule that all financial arithmetic is
deterministic code, never an LLM.

Words used below:
- **Mapping**: a pure function from stored values to a look or a label.
- **Rule file**: a versioned file of thresholds that decides what a number means (for example `world_rules_v1`, `mood_v1`).
- **Fog**: the look of "not known": mist, a pale ghost, a "?" mark. Never a middle grade.
- **Practice**: made-up companies and numbers in made-up coins (Pip's Lemonade).

## The rules

### ET-1. Deterministic maps, with tests beside them

Every look that carries a fact is a pure function: same inputs, same output. No clock, no random, no network, no React or
three.js inside it. The clock is passed in. Each mapping file has a test file next to it.

*Why:* a player must be able to trust that a cracked wall means the same thing every day.
*Check:* each `*Logic.ts`, `*Plan.ts` or rules module has a sibling `.test.ts` or `test_*.py`. Run
`grep -nE "Date\.now|new Date\(\)|Math\.random|fetch\(|import .*three" <mapping files>` and expect no hits.

### ET-2. One rule, one home

Every threshold that decides what a number means lives in one backend rule file. The backend exports the active
thresholds as a generated JSON contract. The frontend, the practice yard and any words file read that contract. The
frontend maps labels to shapes; it never compares a money amount or a ratio to a threshold of its own.

*Why:* Aladdin copied wall thresholds into TypeScript by hand, and its own test said it could not see a backend change.
*Check:* a backend test regenerates the contract and fails if the committed copy differs. A frontend test reads the same
file. Review: search the frontend diff for numeric literals compared with a price, ratio, weight or amount field.

### ET-3. Every output names its version and its date

Every API answer that feeds the world carries the rule version used and the as-of date of its inputs. A stored frame
keeps the version that drew it.

*Why:* a past picture must say which rules made it.
*Check:* schema test: the response model has `rules_version` and `as_of` fields, both required.

### ET-4. Unknown is fog

A missing, withheld, stale or unreadable input gives the fog look and a plain reason. It never gives a default number,
a middle grade or a guess. A valuation the guard withholds (value over 3x or under a third of the price) is fog.

*Why:* "not known" and "fine" must never look alike.
*Check:* every mapping has a test that feeds `null`, `undefined`, `NaN` and an empty list, and expects fog. Review:
`grep -nE "\?\? ?0\b|\|\| ?0\b|: ?0\b.*fallback" <mapping files>` and ask for a reason on each hit.

### ET-5. No default-good state

No fallback branch returns the best state or a calm-looking one. A partial input cannot produce a reassuring answer: a
stress test that covers part of the book cannot read calm, and a list with unmodelled items must say how much it left out.
A non-number never becomes "unhurt", "sound" or "calm". Scenery that carries no fact may use a plain default, written
down in the file.

*Why:* Aladdin's sky once read calm from a stress test that covered only part of the book, and a siege-field fallback
still turns a non-number into a whole wall.
*Check:* a test per mapping: the best state is only reached from a known input that meets its threshold. A coverage
test: below the coverage floor the answer is fog, never the best state.

### ET-6. Inputs are checked before use

An input outside its plausible range is not used. The result is fog, or a conservative fallback that the rule file names
and the screen shows beside the number ("default beta used: vendor beta not believable").

*Why:* Aladdin's negative vendor beta was hidden by a cost-of-equity floor and propped up a margin of safety.
*Check:* the rule file lists each plausible range. A test feeds a value just outside each range and expects fog or the
named, labelled fallback.

### ET-7. Stale is labelled

Every stored input has an age limit in a rule file. Past it, the look changes (moss, mist or an "old" tag) and the age is
shown. Starting values from Aladdin: a price 5 days, typed-in cash 30 days, a stored snapshot 7 days, an analysis 90 days
(ageing) and 180 days (overgrown).

*Why:* knowledge goes out of date, and the world should show it.
*Check:* edge tests on both sides of every age limit.

### ET-8. Unread is not quiet

A source that did not answer gives no mark and is reported as unread. "All quiet" is said only when every source was read
and nothing is open.

*Why:* an absent raven must never mean "nothing happened".
*Check:* a test with each source unread in turn: no "quiet" line appears.

### ET-9. No Buy, no Sell

No player-facing word, button, status name or API value says buy, sell, trade, order, target price, entry, exit, "act
now" or "opportunity". No link to a broker. Internal names that reach the client follow the same rule (Aladdin's
`buy_zone` becomes "in your range"). Nothing ranks holdings by how cheap they look.

*Why:* the app teaches owner thinking, and a game that nudges trades is a behavioural and regulatory risk (Aladdin #375).
*Check:* a word-list test over every words file, every API enum and every OpenAPI schema:
`/\b(buy|sell|trade|order|target price|entry|exit|act now|opportunit)/i`, with a short allow-list that has a reason per
entry ("trade-off" is allowed). Review: no list is sorted by margin of safety or mood.

### ET-10. Units and currency are stated

Inside the code, shares are fractions (0.25), never percents, unless the field name ends in `_pct`. Rates in percentage
points end in `_pp`. Multiples end in `_x`. Money travels as a decimal string with an ISO currency code beside it, never
as a float in the backend. Every number on screen shows its unit or currency ("NOK 84 200", "1.2x", "30%"). Practice
numbers show "coins".

*Why:* Aladdin printed a 4.3% risk-free rate as "rf 428.6%" when a percent was read as a fraction.
*Check:* a schema test: every numeric field has a unit suffix or a sibling currency field. A display test for each
formatter with a fraction, a percent and a negative value.

### ET-11. One formatter

Money, percent and multiples are printed by one shared format module. No page or mapping has its own.

*Why:* two formatters drift, and the same number then reads two ways.
*Check:* `grep -rnE "toLocaleString|toFixed\(|Intl\.NumberFormat" <frontend source>` finds hits only in the format module.
Review: a regular expression that adds thousands separators anywhere else is a finding (Aladdin's land gate stone has one).

### ET-12. Practice is practice

Made-up numbers live in one frozen practice file per version. They use made-up coins, a made-up name and no real ticker.
Every surface that shows them says "Practice". They are never written to the server, and never shown beside real data
without the label. Their tiers come from the same contract as real tiers (ET-2), so practice never teaches a meaning the
real world does not use.

*Why:* a child may play the practice yard; real holdings are for the owner only.
*Check:* a test that practice strings contain no currency code or symbol (NOK, USD, EUR, kr, $, €) and the practice file
imports no API client. A test that practice tiers equal what the contract's thresholds give for the practice numbers.

### ET-13. No real data in rules, docs, tests or fixtures

No real ticker, holding, account or amount appears in a rule file, a doc, a test or a fixture. A holding that cannot be
surveyed yet is a database row with a reason and a date, not a line in a rule file.

*Why:* Aladdin's Standing rule files carry a real ticker in their "named gaps" list.
*Check:* tests and fixtures use only names from a made-up allow-list (for example `PIP`, `DEMO-1`). Review: rule files
contain no string shaped like a listed ticker (`[A-Z]{2,6}\.[A-Z]{1,2}`).

### ET-14. Rewards pay for knowing, never for activity, trading or luck

A reward (a Book page, a door key, a torch, a banner, a cheer) is paid only for shown understanding or a written reason.

1. The chance of earning it by blind, uniform guessing is at most 1 in 9.
2. No reward counts up, repeats, streaks, or depends on how often or how fast you visit.
3. No reward depends on a price moving after the act. No code reads a later price to score an earlier choice.
4. No reward is paid for a buy, sell or any logged trade.
5. There is no spendable currency.
6. A reward for real-world upkeep (Standing) is recomputed fresh and can be lost. Only once-ever practice rewards are
   kept for good.

*Why:* in Aladdin a blind guess earns a Book page 2 times in 3, and the temperament meter rewards a sale.
*Check:* an enumeration test per reward: it tries every possible answer order and asserts the share that earns is at
most 1/9. Review: no reward function takes a price newer than the act, a trade action, a visit count or a timer.

### ET-15. Price never moves value

The owner's value range is computed without today's price. Mr Market's mood compares the two; it never feeds one into the
other. A market-mood signal (a macro regime, momentum, a price range) never adjusts the value. The plausibility guard may
read the price, but only to turn a value into fog. If the cost of equity uses a measured beta, that choice is written in
the assumptions file and approved by Faiz.

*Why:* if price feeds value, Mr Market's mood leaks into the owner's worth and the lesson is lost.
*Check:* a test computes the value range twice with two different current prices and expects identical results (unless
the guard turned it to fog).

### ET-16. Shape before colour; the world never flatters

A verdict is never carried by colour alone: each state in a look table has its own shape, mark or count, and no two
states share all of them. No red and green pair carries a verdict. Lighting, weather and animation never change with a
verdict except through a mapping table. Animation size follows the computed size and is capped. Low confidence shows a
direction only, never an amount.

*Why:* Aladdin's courtyard thesis flag told "intact" from "review" by green and amber alone.
*Check:* each look table has a `shape` (or mark) field, and a test asserts all states differ in it.

### ET-17. Claims are run, not reasoned

A doc, spec or PR sentence about what a number does ("helps most", "raises", "fixes") is checked by running the engine in
that session, and the result is quoted. Every new or changed formula is recomputed by a second route (the
`valuation-reviewer` agent), with a stated tolerance.

*Why:* an Aladdin doc said a change helped the Toll Gate most; the engine showed the opposite.
*Check:* the PR's review table has a `valuation-reviewer` row with both numbers and the difference. A financial change
without it cannot pass.

### ET-18. Rule files freeze once shown on real data

A rule file that decides what a number means is frozen once it has drawn a real result. A change is a new version file;
the active version is a setting, and rolling back is a setting change. The version registry lives apart from the version
files. Words files are not frozen by this rule; snapshot tests pin them instead.

*Why:* versioning keeps old results explainable. In Aladdin the registry sat inside v1 files, so each new version edited
a frozen file (Aladdin #449).
*Check:* a hook or CI step refuses an edit to a rule file marked frozen. A test loads every listed version.

## Edge cases every financial mapping must test

Zero, negative and missing values; a missing year; a different reporting currency; a very small denominator; a value
exactly on each threshold and just either side; rounding at display (a number that rounds onto an edge is never used in a
quiz, as Aladdin's wall card already avoids).

## Mr Market's mood: the acceptance rules

The mood is the margin-of-safety zone and nothing else: below the low value Gloomy, low to middle Glum, middle to high
Cheery, above the high value Giddy. No value range is Masked; a stale price is Asleep. It must pass ET-4, ET-9, ET-14 and ET-15, plus:

- It shows only when the player walks to the cart. No notification, badge or count.
- No timer and no "today only".
- Holdings are listed by name, never by mood.
- No celebration on a price event.
- A price change is never shown without the value change beside it.

*Check:* a test per bullet in the mood spec; the Buy/Sell word test covers the cart's words.

## The v1 moat: the returns-record proxy (R11, D-E-moat)

Until the Brain lands (M2, R10) the moat ring shows a deterministic proxy. If decision D-E-moat flips, it shows fog.

- Name: "Returns record (proxy)". The words "moat" and "durable" never label it.
- Rule: return on invested capital for the last 5 fiscal years against one versioned owner hurdle. Strong 5 of 5, Mixed 3 or 4, Thin 0 to 2.
- Fog (ET-4), never a tier: fewer than 5 years, any year undefined, a bank or insurer, a currency change in the window, latest year older than 18 months, hurdle missing.
- Every display carries the count and the hurdle, and the version and as-of date (ET-3). It must pass ET-1, ET-2, ET-4, ET-5, ET-6, ET-7, ET-9 and ET-16.
- It never feeds the mood, the value range or any reward.

*Check:* a test on each side of 2/3 and 4/5; a test per fog case; a words test that "moat" is absent from the proxy's strings.

## Review checklist

A reviewer answers each line yes, no or not applicable, and links the test:

1. Pure mapping with a test beside it (ET-1).
2. Thresholds only in the rule file; contract regenerated (ET-2).
3. Version and as-of on the output (ET-3).
4. Null, NaN and empty give fog (ET-4); no default-good branch (ET-5).
5. Plausible ranges checked (ET-6); age limits tested (ET-7); unread is not quiet (ET-8).
6. Word test passes; no ranking by cheapness (ET-9).
7. Units and currency named; one formatter (ET-10, ET-11).
8. Practice labelled, coins only, same contract (ET-12); no real data (ET-13).
9. Rewards: luck at most 1 in 9, no activity, trade or price outcome (ET-14).
10. Value range independent of price (ET-15); shape before colour (ET-16).
11. Claims run and recomputed by a second route (ET-17); frozen rule files untouched (ET-18).
