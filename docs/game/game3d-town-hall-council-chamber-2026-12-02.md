# Town Hall: from six windows to a council chamber (2026-12-02, issue #573)

**Status: PR 1 is written on `feature/town-hall-boards-573`, not merged, not deployed.** Seen only in a headless browser
against the local dev server, with made-up test numbers (not Faiz's data). Not seen on a real GPU or a phone.

## What Faiz said

"The boards look boring and not engaging, and clicking on the boards opens a flat page. How can we make this more engaging
game wise?" His screenshot showed six pale blue panels that read as windows. A board's number only appeared when you
stood next to it.

## What the design team proposed

Three reviewers looked at it on 2026-12-02: game-designer (concepts), game-ux-designer (what is wrong, what a fix must
meet) and game-feel-engineer (art, models, motion). They scored the room 1 of 3, as the town review of 2026-11-24 did.

They agreed on the **Council Chamber**: each board becomes one real object whose shape comes from one real number, so you
read it from the door. Every number still comes from the same function the flat page uses. Unknown stays fog.

| Board | Becomes | Fact shown by shape |
|---|---|---|
| The Big Board | A war table in the middle, with hex tiles | Each sector gets hex tiles in proportion to its share; unknown sectors are fog |
| Purse and Scoreboard | A counting desk | One coin stack per account; total return in chalk |
| Storm and Cushion | A rampart with four ledges | One token per holding on its margin-of-safety ledge |
| The Wide Weather | A brass barometer by a window | Mercury height is the policy rate |
| Reasons and Shiny Metal | A shield wall and a bullion shelf | A shield breaks when a tripwire fires; bar stack for metals |
| Roll Call | Banners in the rafters | One banner per holding; furled banners for the watchlist |

Pressing E: a short, skippable camera move and the board unrolls as a scroll, then the page opens dressed as parchment.
Still one press (two for a paired board). Reduced motion: a quick fade.

Concepts not chosen: a single war table for everything (too crowded on a phone) and six advisor characters at lecterns
(the most words, and characters drift toward giving advice).

### Order

1. **Quick wins (this PR, #573):** parchment faces, the number painted big on each board, page names, a bigger Big Board,
   torches.
2. The war table and the scroll-style page.
3. The shield wall, bullion shelf and banners.
4. The counting desk, rampart and barometer, plus any new models Faiz finds.

### Models

Already in the repo and enough for steps 1 to 4: Dungeon pack `table_long`, `sword_shield`, `sword_shield_broken`,
`coin_stack_*`, `torch_mounted`, `banner_thin_*`, `candle_triple`, `pillar_decorated`; Medieval Hexagon `hex_grass`,
`flag_blue`; ResourceBits `Gold_Bars_Stack_*`, `Silver_Bars_Stack_*`; Furniture Bits `pictureframe_standing_A`,
`rug_rectangle_stripes_A`. Worth looking for: a lectern, a quest board with pinned papers, a rolled map or scroll, a
barometer or weather vane, council chairs or a throne, a chandelier, a stone fireplace.

### Open calls for Faiz

- Is a broken shield for "tripwire fired" OK, or too harsh?
- Should total return show on the counting desk's slate, or only in the scroll?
- #503 said this waits until the starter level ships. Faiz asked to start PR 1 on 2026-12-02.

## What PR 1 changes

- **Parchment faces.** Each board is a painted plate in the Weather Tower's style (`townHallBoardArt.ts`), not a flat
  blue panel.
- **The number reads from the door.** Title, the plain page name ("Dashboard", "Risk · Margin of safety") and the
  number are painted on the face. The numbers come from `boardFacts` in `boardHeadlines.ts`, which uses the same
  `lib/headlines.ts` functions as before; the headline text is unchanged.
- **Unknown says so.** While a number is not known, the read failed, or the page itself shows "—": a greyer plate, a
  dashed rim and "No number yet". No digit. A stale number is painted in the softer ink.
- **Counts as pins.** Roll Call draws one pin per holding. Storm and Cushion draws a filled pin per ranked company and an
  open dashed ring per company not ranked yet. Shape, not colour. Over 20, the last slot says "+N".
- **The Big Board is bigger** (5.4 by 3.9 instead of 4.2 by 3.4).
- **Torches** from `scenery.glb` (already shipped), each with a still flame, and two warm lights placed the same on both
  sides. Boards are unlit plates, so no board looks kinder than another. No decoration banners: in PR 3 a banner means
  one holding, so a plain one now would read as data.
- **New words** in `townHallWordsV1.ts`. Board titles and lines are unchanged.
- The near tag now hangs under the board with the one-line description; screen readers get title, page name and number.

![The hall from the door, made-up numbers](game3d-town-hall-boards-2026-12-02-numbers.png)
![The hall while no number is known](game3d-town-hall-boards-2026-12-02-unknown.png)

## Game checklist (PR 1)

- **Pages touched:** the Town Hall interior only.
- **Identity before -> after:** 1 -> 2, scored by game-ux-designer (bespoke plate art, a real count encoded as pins,
  kit plates reused, Plain view unchanged). Not 3 yet: the room is still bare.
- **Visual verb + scene:** *read the hall*: painted parchment boards on a torch-lit wall. Mapping: holding count ->
  pins on Roll Call; ranked vs not ranked -> filled vs open pins on Storm and Cushion; each other number painted big.
  Unknown: grey plate, dashed rim, "No number yet", no pins. Words deleted: none yet (the hidden near number moves onto
  the face); the big word cut comes with the objects in PR 2 to 4. Score: 1 -> 2 (game-ux-designer, 2026-12-02).
- **Taps:** unchanged. The numbers now need 0 taps from the door; a page is still E (plus a pick for paired boards).
- **Words:** six board lines unchanged; six page names and "No number yet" added, replacing the hidden near label's number.
- **Performance:** six canvas textures (one per board, redrawn only when a number arrives or you step up), 10 torches
  through `StaticBatch`, and two point lights without shadows. Not measured: headless only. Faiz: open
  `/game3d?at=townhall` and press P.
- **Not done here:** the war table, objects per board, the scroll page, sound, motion.
