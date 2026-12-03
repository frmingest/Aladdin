# Mr Market v1 core loop (spec draft)

Game Director, 2026-12-02 (round 2 edit 2026-12-03: R11 returns record instead of moat). Status: **a design, nothing built.** It is the seed for specs S101 to S106 (`README.md`
section 6); S101 is written as `template/specs/101-mr-market-cart/specification.md`. In the new repo this moves to `specs/`. Method: `.claude/skills/game-design-reward-knowing/SKILL.md` and
`.claude/skills/game-visual-identity/SKILL.md` in Aladdin.

## In plain words

Mr Market stands at your gate with a cart and a chalk slate. Every day he shouts a price for one of your companies. His
face shows his mood: where his price sits against the app's worth guesses. You can weigh his price, or let him talk.
When his mood changes, one card asks "What changed?" and you check the business. Over months you write why you own
each company, wait, and look again when a bell, a raven or a six-month seal calls you. Practice starts it: Mr Market's
bad day is the storm in Pip's Lemonade yard.

## 1. Mr Market, the character

- **Who.** Graham's moody business partner as a comic market crier. Hand cart, chalk slate, hanging scale. An original
  design; genre convention only (a crier with a cart), no borrowed look.
- **What he does.** He chalks a price and shouts it. His mood comes from one stored fact.
- **What he never does.** Advise. Say buy, sell or deal. Cheer a price. Count your visits. Say how much the price moved today.

**The mood mapping** (pure function `mrMarketMoodV1(tower, nowMs)`, a versioned rule file with tests; thresholds are S501's):

| Stored fact | Mood | Pose and prop (shape, not colour) | Scale and words |
|---|---|---|---|
| Zone `below_bear`: price under the low worth guess | Gloomy | Slumped on the cart, rain cloud on his hat | Tips to worth; "Lots of room" |
| Zone `bear_to_base`: up to the middle guess | Glum | Head down, hands in pockets | Tips to worth; "Some room" |
| Zone `base_to_bull`: up to the high guess | Cheery | Upright, whistling | Tips to price; "No room" |
| Zone `above_bull`: over the high guess | Giddy | Standing on the cart, juggling | Tips to price; "Too dear" |
| No worth guess (fog, withheld, unavailable, or range too old) | Masked | Wears a mask; the worth pan sits in mist | "No worth guess yet" |
| Price older than the staleness rule (today 5 days, `marks.ts:20`), or `land_snapshot_stale` | Asleep | Shutters down, "Back soon" board | Old price greyed, its date in the tooltip |
| No towers | Absent | Empty cart: "No towers to price yet" | None |
| Demo mode | Any mood | A "Sample" board on the cart | Sample numbers only |

Zones come from `backend/app/services/valuation/board.py:114-122`. The game computes nothing; it maps the stored zone.

**Equal dignity.** No mood sparkles, glows gold or plays a sound. Gloomy is not "good news" and Giddy is not "bad news".
Each pose is equally silly.

**Visual verb + scene:** *weigh his shout.* Mr Market's cart by the courtyard gate (in the arrival view) and at each
land's price spot. Mapping `zone, price age, demo -> {pose, prop, scale tilt, word}` as in the table. Unknown look:
Masked (no worth) or Asleep (stale), never a mood. Words it deletes: the price post's separate gauge plate, the Realm
post's verdict line, the lit-stall line, the Storms paragraph. Identity: courtyard 2 -> 3 (his cart is the signature
object a screenshot identifies), holding land 3 -> 3.

**Plain view, "Mr Market, plain":** Price and its date. Low, middle and high worth guesses with the valuation date.
Zone. Room to be wrong (%). Mood word.

**Screen reader:** "Mr Market looks gloomy. His price is under your low worth guess."

## 2. The daily ritual (under a minute, optional)

| Part | Spec |
|---|---|
| Player verb | Arrive, look, weigh or let him talk |
| Real fact | Today's stored price and zone for one tower |
| Which tower | `mrMarketPickV1`: the tower whose zone changed since your last look (largest first); if none changed, a fixed turn through your towers by day. `nowMs` is passed in |
| Feedback | His pose, his shouted line, the scale tilt |
| Unknown or stale | Masked or Asleep. If the game state cannot be read, the cart is not there and a mist patch says "Couldn't reach the market today." Never calm |
| Rules kept | Read-only (GETs only). Deterministic. No buy or sell wording. Demo wins. No count of days, no cost for skipping a day, no notice sent |
| Cheapest prototype | A flat plate at the gate with the mood word and a pose drawing, read from game state. One day, behind a flag |
| Playtest question | After a week: "Did you feel you had to come back every day?" Pass is no |

**Taps:** 0 to see him. 1 to weigh. 1 to answer "What changed?" when it shows. Walking away is 0.

**Key labels in game voice:**
- Buttons: "Weigh it", "Let him talk", "Show me the tower".
- His lines (each under 12 words; made-up example numbers here, real ones from the app's own formatter): Gloomy "Doom! Gloom! 412 a piece!" Glum "Meh. 455 a piece." Cheery "Lovely day! 498 a piece!" Giddy "Whee! 560 a piece! Everyone wants one!" Masked "A price? 455. Its worth? Who knows!" Asleep "Zzz. Back soon."
- Quiet day, only when every source was read: "All quiet. Let him shout."

## 3. "What changed?" (the daily knowing read)

Shown only when the tower's zone changed since your last look, so his mood changed (which changes count: S501).

| Part | Spec |
|---|---|
| Player verb | Spot what changed |
| Real fact | Two stored nightly frames for this tower: your last look and today (`GET /game/history/{day}`, `backend/app/api/game.py:102-112`) |
| Card | "He was Cheery on Monday. Now he's Gloomy. What changed?" Choices: "Only the price", "The business", "Can't tell yet" |
| Right answer (`whatChangedV1`) | Wall tier, **returns-record tier** (Economy's proxy, R11), thesis flag and analysis date all equal: **Only the price.** Any of them differs, or a new report landed: **The business.** Either frame missing, or the tower is fog in either: **Can't tell yet**. No moat rating is read |
| Result lines | "Caught it: only the price moved." / "Caught it: its walls went brick." / "Caught it: its returns record went Thin." / "Caught it: too foggy to tell." Miss: "Missed: its walls are the same as Monday." |
| Reward | The first right read on a real tower ever earns the Book page **"Read Mr Market"**. Once. Never a count |
| Unknown or stale | "Can't tell yet" is a right answer. It teaches that unknown is an answer, not a gap to guess over |
| Rules kept | Read-only. The answer is derived, never typed. Right-answer slot moves between cards. Focus lands on the speaker line |
| Cheapest prototype | Compare today's state with one stored frame for the picked tower; card only, no art |
| Playtest question | "When his mood changed, where did you look first?" Pass: the walls or the business, not the price |

**Visual verb + scene:** *spot what changed,* at the cart. Mapping: changed field -> the matching object marks itself
with a "Look here" plank (wall stone, returns ring, flag). Unknown: the cart sits in mist and the card offers "Can't tell yet".
Deletes: the round's text line for a changed stall. Identity: as section 1.

## 4. The session loop (2 to 10 minutes)

After the gate, the world shows at most one mark per tower. Each mark has its own silhouette. You pick one, act, and walk on.

| Mark | Real fact | Act (game voice) | Write | Taps | Unknown |
|---|---|---|---|---|---|
| Bell by the door | Tripwire fired and unseen, or thesis "review" | "Check your why": your old line, then "Look again" or "It still stands" | New journal why, or tripwire acknowledged (both exist today) | 2 | No mark while the source is unread |
| Raven on the roof | New report captured, unseen | "Read the raven": the wall stone loses its moss, new numbers show | None | 1 | No raven while unread |
| Fog on the tower | No analysis or valuation stored | "Send the surveyor" | Analysis queue (exists today; demo blocks it) | 1 | Fog is the unknown look |
| Bare flagpole | No why with both lines | "Pin your why": why, then "I'm wrong if" (chips or your own words) | New journal entry | 2 | No flag drawn while the journal is unread |
| Cracked seal on the door | 6- or 12-month look-back due | "Look back" (section 5) | Journal look-back | 2 | Seal whole while unread |

The Plain view lists the same marks as labelled rows. There is no quest list on the page face.

**Visual verb + scene:** *follow the marks,* courtyard towers. Mapping: fact -> {bell, raven, fog, bare pole, cracked
seal}, one per tower, highest first in that order. Unknown: no mark, plus one mist line "The watch didn't report." Deletes:
the round's seven-line list, the Standing card, the Night Watch post. Identity: courtyard 2 -> 3 with section 1.

## 5. The long loop (weeks and months)

1. **Day 0: pin your why** on the tower door. Why I own it, and "I'm wrong if". The flag goes up whole.
2. **Every day: Mr Market shouts.** You may ignore him. Most days, ignoring him is the lesson.
3. **When news comes: the raven** (report season). Read the wall stone. Your why stands unless the business changed.
4. **When your "wrong if" comes true: the bell.** "Look again" or "It still stands". Neither is a trade.
5. **At six months: the seal cracks.** "Look back" opens at the door:
   - your old sheet, yellowed, as written;
   - today's wall stone and returns record;
   - Mr Market's mood ribbon: one chalk mark per month since you wrote it, from stored frames (gaps stay gaps).
   - Choices: "My why still stands", "My why broke", "Too soon to tell". Then a line in your own words.
   - The card face shows the business and his moods, never the price change. That number stays in the Plain view (decision 5).
   - First look-back ever earns the Book page **"Look back"**. Once.
6. **At twelve months:** the second seal. Same card.

**Visual verb + scene:** *break the seal,* tower door. Mapping: journal due flag -> seal whole, cracked or ribboned
(written); monthly zone -> chalk mood marks. Unknown month: a blank chalk gap. Deletes: the "Six-Month Reckoning"
quest text. Identity: holding land 3 -> 3.

**Playtest question:** "At six months, did you judge your why by the business or by the price?"

## 6. The starter and the handover

**Mr Market's four days in Pip's yard.** He rolls his cart in at beat 6, the storm. Pip's numbers stay
`practiceCompanyV1.ts` and `V2.ts` values (folded into one v1 file, D-R1), plus one new price.

| Run | His mood | Price of a piece | Pip's business | Right answer |
|---|---|---|---|---|
| 1 | Gloomy | 7 to 4.9 coins | Same | Only the price |
| 2 | Gloomy | 4.9 | Fridge broke: owes 15, walls brick | It owes more now |
| 3 | Gloomy | 4.9 | Rainy summer: made 4, walls brick | It made less this year |
| 4 (new) | Giddy | 7 to 13 (over the high guess of 12): "Too dear" | Same | Only the price |

Run 4 matters. Without it Mr Market is only ever gloomy, and a player learns that only falls are moods. Use 13, not 12.5:
never quiz on an edge value.

- The Storms page becomes **"Mr Market's moods"**: "The price fell. The business did not." / "A high price doesn't make better lemonade." / "If the business changes, that is news." Grown-up line kept: "Grown-ups call the moody price Mr. Market."
- His practice lines: Gloomy "Doom! 4.9 coins a piece!" Giddy "Whee! 13 coins a piece!"
- Everything else in the yard is today's design (`docs/game/game3d-starter-level-spec-2026-11-22.md`, `docs/game/game3d-carry-the-why-2026-11-30.md`).

**Handover.** "Bring your real fortress" (1 tap) opens your largest tower's land (`handoverV1.ts`). Knock on the wall
stone and answer (1 + 1). Mr Market's cart stands at the land's price spot with the real price: "Weigh it" (1). No step
is over 2 taps. No holdings: his empty cart at the gate, "No towers to price yet", and one button "Raise your towers"
(the import screen; System Architect). Demo mode: the sample land, every board says "Sample".

**Visual verb + scene:** *meet Mr Market,* practice yard then your largest land. Mapping: practice zone -> mood as in
section 1. Unknown: practice has none; the real land may show Masked or Asleep on first meeting, which teaches it.
Deletes: the clouds-only storm plate "Prices fell 30%" (his shout says it), the Book's "Press T" lines. Identity:
practice yard 3 -> 3, holding land 3 -> 3.

**Playtest question (with #492's child test):** "Who is Mr Market?" Pass: "a man who shouts prices; you don't have to listen."

## 7. Rules every piece keeps, as tests

- **Banned on every game string** (extends the starter's list): buy, sell, sold, bought, trade, deal, offer, cheap, bargain, hold, keep it, exit, dip, rally, win, lose. Tested over every words file.
- **No count anywhere a reward lives:** no "3 of 9" in the Book, no days visited, no tally of reads. Pattern test over Book strings.
- **Once ever:** each Book page and each cheer, per browser (as `celebrate.ts`).
- **Read-only gate:** the daily ritual and "What changed?" send no POST, PUT, PATCH or DELETE (browser test). The only writes in v1: pin a why, look again, it still stands, send the surveyor, look back.
- **Unknown stays unknown:** Masked, Asleep, mist, "Can't tell yet". A missing frame is never filled from its neighbours.
- **Deterministic:** the same stored facts and the same `nowMs` give the same tower, mood and answer.
- **No money arithmetic in the game:** zones, prices and guesses are the backend's, only formatted.
- **Demo wins:** sample boards, no history, writes blocked.
- **Never shown on a card face:** daily price change, return since a decision.
- **The returns record never moves with price and never feeds a mood, a value range or a reward.**

## 8. Identity, words and taps

| Place | Before | After | Signature object |
|---|---|---|---|
| Courtyard | 2 | 3 | Mr Market's cart at the gate |
| Holding land | 3 | 3 | Wall stone plus his cart at the price spot |
| Practice yard | target 3 | 3 | The tower you build, and his cart in the storm |
| Book of Wisdom (panel) | 3 | 3 | Pages with drawings, no counts |

Main task "do today's look": 0 taps on a quiet day, 2 at most otherwise, from a cold load. To be measured in a real
browser by whoever builds spec S101.

## 9. One thing to cut, and the playtest

**Cut first if it runs long:** the mood ribbon on the look-back card. The look-back works without it.

**Never cut:** Masked and Asleep looks, the "Can't tell yet" answer, the Plain view, the giddy practice day.

**The v1 playtest:** a person who has never seen the app plays practice, then a sample fortress, for 10 minutes.
Then three questions: "What is a moat?", "Who is Mr Market?", "What would make you look at a tower again?" A good third
answer names the bell, the raven or the seal, not the price.
