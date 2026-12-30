# 3D: every holding opens into a library room (2026-12-30)

Issue #610. Faiz, with a screenshot of a holding's land: "can we update all 3D holding areas to only show a library room and not all this?"
Status: written, not deployed. Claude project mirror pending.

**Visual verb + scene:** walk into the library and read the shelves. The books on a shelf, and the mist over one nobody has read, are the facts.

This replaces the outdoor land of `game3d-s25-holding-land-2026-11-03.md` and moves the wall stone of `game3d-first-real-tower-2026-11-30.md` indoors.

## What you walk into
One indoor room, the same for every holding: seven shelves, a reading table with the latest report, a name plate, a door. Two chairs, a rug, a ladder, two lamps and four windows are furniture and carry no fact.
Each shelf's name and mark are painted on it. From the door you see six of the seven; turn left or right for The Council.

## Where each thing on the old land went
| Old land | Now |
|---|---|
| Name stone: name, share, value | Name plate on the north wall, and the Plain view |
| Tower and moat in the middle | The Walls and The Moat shelves. The building itself still stands outside in the main area |
| Wall stone, with the "Which walls?" card | The Walls shelf. While the card waits, a sheet covers the books and E knocks |
| Price post: room, why, storm | The Land, The Whys and The Storm Drill shelves |
| Four lamps: what has been checked | The Plain view, under "What has been checked" |
| Records house | The room itself |
| Gate | The door. "Back outside" and B still work |
| "Show me" in the Book | Rings the shelf instead of a spot on the land |

The size of the ground used to follow the size of the holding. The room is one size. The Treasury shelf still says the size.

## Numbers
- Draw calls inside Apple's sample library: 111, was 153 on the land. Counted by the game's own readout (P) in a headless browser. Headless only: speed on a real graphics card is not measured.
- Fixed on the way: a fund no longer says "Not surveyed yet" on its plate. It has no walls to survey.

## Where it lives
- `libraryRoom.ts` (plan), `Library.tsx` and `LibraryBay.tsx` (drawing), `libraryPlate.ts`, `libraryShow.ts`. Colours: `LIBRARY_TOKENS`.
- New word files: `holdingLandWordsV2.ts`, `areaWordsV3.ts`, `loadingWordsV3.ts`, `landPlainWordsV2.ts`, `starterWordsV6.ts`, `wallStoneWordsV2.ts`.
- `holdingLandLogic.ts` keeps only what the practice yard and the meadow still use. The practice yard is unchanged and stays outdoors.
- The Plain view no longer pulls the keyboard back to its close button while you read it.
- A misty Walls or Land shelf now also gives the stored reason.

## Review
- Identity score (`game-ux-designer`): 2 before, 2 after. Reading a shelf is one key press after walking up to it.
- `playtest-qa` ran three demo holdings (Apple, JPMorgan in fog, P&G) in a headless browser: all seven shelves, the door, B and the tower door work.
- Left open: while the "Which walls?" card waits, a line on The Council shelf can already name the walls.
- Left open: on a phone the room shows about two shelves on arrival, and the Quests card can cover part of it.
