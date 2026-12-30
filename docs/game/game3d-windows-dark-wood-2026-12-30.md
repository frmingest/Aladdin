# Windows in the 3D game: dark wood instead of white (2026-12-30)
Status: **written, not deployed** (issue #615). Claude project mirror pending. Not yet judged by Faiz.

## In plain words
Every window you open in the 3D game had a pale, almost white background.
They now wear the same dark wood as the signs, with warm cream letters.
The stall cloth, the pictures, the layouts and the numbers do not change.

Faiz asked on 2026-12-30: "same applied for these windows we open, they also all show up with white background".
This replaces the cream parchment he approved on 2026-12-29 (`game3d-windows-redesign-2026-12-29.md`).

## The look
| Part | Colour |
|---|---|
| Board and side panel | the signs' wood, `#58321c` |
| Ground behind boards in a framed page | deep wood, `#3d2212` |
| Cards, fields, speech | let into the board, `#2c180c` |
| Letters, small print | cream `#fbe9c2`, sand `#e2c27a` |
| Edges | light timber `#b07a45` |
| Pressed, picked, main button | gold `#f2d27a` with dark letters |
| Unknown | iron grey, dashed edge, "?" or words |

Tokens: `SIGNBOARD_TOKENS` and `WOOD_TOKENS` in `frontend/src/game3d/gameTokens.ts`. Framed pages and panels read them through
`frontend/src/world-paper.css`; the stall windows through `windows/shell.tsx`.

## What changed with it
- Side panels, stall windows, pages framed in the world, the talk card, the duel, the "E" prompt and floating tags.
- Good, bad and caution colours are lighter, so they read on wood. Their meaning is the same.
- Bare lines in drawings (weather arrows, rope, trip wire, price post, raven) are sand colour. Dark lines vanished on wood.
- Skies, sand and cloth stay light: they are pictures, not backgrounds.

## Rules
- A pale background never fills a window. Pale is for letters, cloth, paper and skies inside a picture.
- Anything gold switches its letters to dark. `worldPaper.test.ts` checks every gold rule in the window styles.
- A bare line straight on wood uses `ON_WOOD`, never the dark outline.
- The normal app and the flat game pages are not touched.

## Not checked
Only seen in a headless browser with sample data. How it feels on a real screen is Faiz's look after deploy.
