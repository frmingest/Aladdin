# 3D: signs that belong to the room (2026-12-30)

Issue #612. Faiz, with a screenshot of a holding's library: "all the signs I see have this white background making them pop out ... find a theme that blends better in".
Status: written, not deployed. Claude project mirror pending.

**Visual verb + scene:** read the painted board. A dark timber board hangs on the thing it names, in every 3D place. A solid edge means known. A dashed edge, grey iron and "?" mean unknown.

## Why they pop today
1. The boards are cream, the brightest large shape in a brown room.
2. They ignore the light. A lamp or a shadow never touches them, so they glow like screens.

Changing only one of these is not enough. A lit cream board is still a pale patch, and an unlit dark board still looks pasted on.

## Themes considered
| Theme | For | Against |
|---|---|---|
| **A. Dark painted timber, warm cream letters** | Same wood as the shelves, towers and stalls | Can vanish on dark wood, so it needs a lighter edge |
| B. Aged brown parchment | Smallest change | Still a pale patch on every shelf |
| C. Carved stone or brass plaques | Fine on towers | Cold indoors; gold is needed for "you are here" |

**Pick: A.** Two weak points are handled below: the edge is a lighter wood, and the board keeps a little light of its own.

## What each sign becomes
| Sign | Becomes |
|---|---|
| Name planks (shelves, village, gates, stalls, booths, quarter, vault, watch and realm posts) | Dark timber board, light timber edge, cream letters |
| Tower name boards | Same. "In fog" uses the unknown board, with its note |
| Holding name plate | Same board. Name in cream; ticker, share and value in sand |
| Siege banners with a chalk board | Timber on top, existing dark chalk board below, a light timber line between. Stripe, arrow and number stay |
| Stones in the practice yard | Stay stone, in the mid grey of the tower walls, dark cut letters |
| Floating name tags | Same timber colours, drawn flat. They cannot take room light |
| Weather Tower, Royal Mint, Town Hall boards | Same timber. Numbers and trend lines in cream, small print in sand |
| Practice fact cards and the pinned sheet | Same timber. They carry words, so they are signs |

**Nothing with words stays parchment in the world.** He said all the signs, and one cream board among dark ones would pop more than before. Real paper with no words stays cream: book pages, scrolls, blank notices. Pop-up windows stayed cream here; they turn dark wood in #615 (`docs/game/game3d-windows-dark-wood-2026-12-30.md`).

## Colours
Every colour already exists. Contrast is worked out from the hex values at full light. "Can dim to" is how much light may be left before contrast falls under 4.5:1.

| Part | Hex | Existing token | Contrast | Can dim to |
|---|---|---|---|---|
| Ground | `#58321c` | `PAL.timberDark` | | |
| Letters and numbers | `#fbe9c2` | `TOUCH_TOKENS.waxInk` | 9.3 | 28% |
| Small print | `#e2c27a` | `PAL.sand` | 6.5 | 48% |
| Edge | `#b07a45` | `PAL.timberLight` | 3.0 (line only) | not text |
| Facing edge | `#f2d27a` | `LABEL_TOKENS.nowPlate` | 7.6 (line only) | not text |
| Unknown ground | `#3b3a45` | `PAL.iron` | | |
| Unknown letters and note | `#cfd6dc` | `WORLD_TOKENS.mist` | 7.6 | 37% |
| Unknown dashed edge | `#a3a6c0` | `PAL.slate` | 4.7 (line only) | not text |
| Stone ground | `#a3a6c0` | `PAL.slate` | | |
| Stone letters | `#2a1a06` | `LABEL_TOKENS.ink` | 7.0 | 53% |
| Chalk on chalk board | `#f4f1e6` on `#2f3140` | `SIGN_TOKENS` | 11.4 | 24% |

Give these one shared set of sign names in the token file, and add each text pair to the contrast test. No painter keeps its own copy.

## Light
- Signs take the room's light and shadow like the wood around them.
- **Floor: no sign drops below 70% of its full colour.** The first try used 55%; the small print on the name plate looked murky in the library, so it was raised.
- **Ceiling: 100%.** No lamp may bleach a board back to pale.
- Signs skip the game's colour finish, so the sums above are what reaches the screen. A test checks every text pair at 4.5:1 or better in the darkest and brightest light, whatever its tint.

## States, by shape first
- **Unknown:** dashed edge, "?" or the existing note ("in fog", "Not read yet", "No reading", "Not modelled"), and never a number. Grey iron is only the third clue: it is as dark as the timber, so the dashes and words must do the work.
- **Facing:** the same dark board with a gold edge twice as thick. An unknown board you face keeps its dashes, in gold. The full gold plate goes, because it would be the new thing that pops.
- **Stale:** sand number, plus an iron tab (`#3b3a45`, mist letters, slate outline) with the word "stale". Today's slate tab would sink into the wood.
- **Trend line:** cream. **Range bar:** light timber track, gold dot with a dark ring. **Count pins:** gold discs when counted, dashed cream rings when not. Shelf marks do not change.

## Reading from afar and on a phone
- Cream letters on dark look thinner than dark on cream. Keep the bold weight and never shrink below today's sizes. Floating tags keep their size and distance rules.
- A shelf name read from 12 m is about 22 pixels tall on an 800-pixel-high screen, and about 11 on a phone held sideways. That is the size today, and 11 is tight. Check it on the phone screenshot; if it blurs, make the letters larger, not the board brighter.
- Outdoors a dark board is a weaker beacon than a cream one. Tower names must still read from the middle of the courtyard. If not, thicken the light edge first.

## Words and rules kept
No label, button or result line changes: "in fog", "Not read yet" and "stale" stay. The signs are already only names and numbers, so there are no words to delete.
Player verb: read the room. The fact: which thing this is, and whether it is known. Read-only, same data and same mapping, demo mode untouched, no buy or sell wording. Timber is never a verdict: a weak holding gets the same board as a strong one.

## Identity score
Library 2 before, 2 after. Siege Field and courtyard 2 before, 2 after (last recorded scores). Other places keep their score; `game-ux-designer` rescores after seeing screenshots. The places look more like one world, but a sign colour alone does not earn a 3.

## Look and judge (Faiz)
1. Library from the door: do the signs belong to the shelves?
2. A misty shelf beside a read one: can you tell which is unknown without colour?
3. Courtyard in a storm: can you still read the tower names?
4. Weather Tower on a phone: is the small print readable?

## Left as it is
- The "E" prompt at the bottom of the screen was left cream here. It turns dark wood in #615.
- The pale mist over a shelf nobody has read stays. It is how the room says "unknown".

## As built
- One painter (`signBoardArt.ts`), one material (`SignMaterial.tsx`, `signLight.ts`), one set of colours (`SIGNBOARD_TOKENS`). Six copies of the old cream plate are gone.
- The signpost's one cream arrow is timber too.
- A stall with no price, an unread vault, a silent Night Watch and an unread Realm post now have the dashed edge as well as their "?" or words.
- The arch to the Market Quarter has a sand cloth strip, not cream, so it cannot be taken for a blank sign.
- Not seen in the browser check: a stall with no price, and the gold edge in the Weather Tower (the demo data and the test positions did not reach them).
- Same number of pieces drawn as before. Speed on a real graphics card is not measured.
