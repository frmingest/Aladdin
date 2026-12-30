# Windows in the 3D game: Sal's counter and the Hype Booth (2026-12-29)
Status: **Sal's counter and the Hype Booth (issue #588, PR #591) are merged on 2026-12-29; the live site was not checked.** The shared frame with Roll Call, the holding page and the Big Board (issue #589, section 9) was merged the same day in PR #594; the live site was not checked. Six small windows (issue #595, section 10) were merged in PR #596. Four more (issue #601, section 11) were merged in PR #602. The last nine pages (issue #606, section 12) were merged in PR #608; the live site was not checked. Faiz approved the look on 2026-12-29. Leftovers are issue #592.
**Colours superseded on 2026-12-30 (#615):** the cream parchment below is now dark wood, see `docs/game/game3d-windows-dark-wood-2026-12-30.md`. Layouts, cloth and pictures still hold.

## In plain words
You walk up to a bright toon stall, press E, and a dark web form covers it. That breaks the game.
This plan makes the window the stall itself. At Sal's you see his teal cloth, his counter and goods on planks.
At the Hype Booth you pin a rumour under yellow cloth, and eight little gates show how it holds up.
A big company is a big chest and a tiny one is a pouch. If we don't know, it stays covered or in fog.
Testing a tip drops from typing a ticker plus two presses to typing a few letters plus one tap.
The normal Marketplace page does not change. The other windows follow after you have seen these two.

## 1. The shared look: a stall you lean into
**One object:** a cream parchment plate in a timber frame, a thick ink outline, and a strip of that place's cloth on top.

| Part | Drawn as | Colour source (no new hex inline) |
|---|---|---|
| Plate and outline | Flat cream, dark text, 3 px ink line (2 px on phone), hard 4 px ink drop edge | `LABEL_TOKENS.plate`, `.ink`, `.soft`, `.outline` |
| Frame | Two posts and a counter lip, flat timber | `PAL.timber`, `.timberDark` (`Inked.tsx`) |
| Cloth | Scalloped awning: place colour and cream | `BOOTHS[].cloth` (teal `#0ca5b0`, yellow `#e6b93a`) |
| Unknown | Grey plate, dashed rim, "?" | `LABEL_TOKENS.fogPlate`, `.fogInk`, `.fogRim` |
| Main button | Gold plate, ink outline | `LABEL_TOKENS.nowPlate`, `.nowInk` |

Put the shared timber and cloth colours in a `WINDOW_TOKENS` block in `gameTokens.ts`; The window files read them; `boothPlan.ts` and `Inked.tsx` keep their own copies for now (section 8).
No brown gradients, glow, gold hairlines or thin grey text. Cloth and timber are ornament, never status.
Painted pictures are decoration only. Anything that shows a fact is code-drawn SVG (standard section 4).

**Shell contract** (`game3d/windows/WorldWindow.tsx`, `worldWindow.css`):
- **Head:** the cloth, with the place name on a hanging board, in the same words as the 3D sign.
- **Body:** the only part that scrolls. Never a scroll inside a scroll; Sal's window has three today.
- **Foot:** the counter lip, always in view. It holds one main action, "Plain list" and "House rules".
- **Backdrop:** a light dim (about 25%, not 70%), so the world stays visible around the stall.
- **Close:** one ✕ of at least 44 px, Escape, or a tap outside. No second "Not today" button.
- **Focus and keys:** focus moves in, stays inside, returns to the opener (neither booth does this fully today). Typed letters never reach the world.
- **Phone:** a full-width sheet up to 94% of the height. Cloth 24 px, merchant 72 px, targets 44 px, safe-area padding.
- **Motion:** one short move per result. Under reduced motion, show the end state at once.
- **Plain list:** the same facts as labelled lines in the same shell. Facts never live in the picture alone.

**Flat stays flat.** The normal Marketplace keeps its own dialogs, look and words, in their own files.
The 3D windows load only when you open one, so the flat page does not carry them.

## 2. Sal's counter
**Player verb:** pick a company to watch. **Real fact:** its market-value band. **Feedback:** the item gets a flag, "On your street".
**Visual verb + scene:** *take it off the shelf*. The window is the stall front: teal awning, Sal behind the counter, goods on planks. The size of the goods carries the size of the company.
- Sal (`sal-pitch`, `sal-think`, `sal-cheer`, `sal-oops`) stands behind the lip, cut off by it. No box around him.
- `sal-counter.webp` is drawn at an angle, so it cannot frame a front view. The frame is CSS and SVG.
- Categories are crate-front signs in one row. The chosen one hangs lower on a peg, so shape shows it, not only gold.
- Each plank holds a row of goods. The tag shows name, ticker and size. The whole item is the button: one tap opens the stall.
- Order stays by size. It is not a ranking, and House rules says so.

**Fact to shape:** `goodsFor(item): { shape, heightPx, covered, tag }`, new pure file `lib/salGoods.ts`.

| Band | Shape | Height px | Tag |
|---|---|---|---|
| giant (over 50 bn NOK) | Iron-bound chest | 76 | "Giant · 920 bn" |
| big (10 to 50 bn) | Barrel | 60 | "Big · 32 bn" |
| small (1 to 10 bn) | Sack | 45 | "Small · 4 bn" |
| tiny (under 1 bn) | Pouch | 32 | "Tiny · 420 m" |
| unknown | Dust cover over a fixed-size lump, "?" | 50 | "Size in fog" |

Bands are steps, not to scale. The cover is always the same size, so it hints nothing. Already watched: the item stays and wears the flag.

| State | Look | Line |
|---|---|---|
| Loading | Shutter half down | "Stocking the shelves…" |
| Catalogue empty / error | Bare planks / shutter down; ticker field open | "Bare shelves. Type a ticker." / "Shutter's stuck. Type a ticker." |
| No match | One empty plank | "Nothing here by that name." + "Clear the search" |
| Old stock / no stock date | Dusty tag / fog tag | "Stocked 30 days ago. A bit dusty." / "Stocked: no date" |
| Demo mode | Goods visible, rope across the counter, nothing opens | "Sample day. Look, don't touch." |
| Adding / failed | Item on the counter / back on its plank | "Hammer, nails, sign…" / "Hammer slipped. Try again." + the reason |
| Added, price found | Flag up, Sal cheers | "{name} is on your street!" |
| Added, no price / check failed | Flag up, fog tag | "No price for {ticker}. Check the ticker." / "Couldn't check the price." |

**Key labels:** "Find a name", "Any size", "More goods (417)", "Type a ticker", "Send the runners", "Step inside", "Pick another".
Screen reader: "Put {name} on your street. Giant." Runner result: "Back with 9 yearly and 8 half-year reports, 3 new."
**Words deleted:** "Open the stall" on every card, the repeated GIANTS caption, the category line on each card, "465 stalls" (the sign has the count).
The real sector moves to the sign's tooltip and Plain list. The two-line footer becomes "Nothing is traded here."; the rest goes to House rules.
**Identity:** 1 now, 3 when built (signature: goods sized by company).
**Taps, window open to stall opened:** 1 now, 1 after. The gain is one scroll area and a clear picture, not fewer taps.

## 3. The Hype Booth
**Player verb:** put a rumour to the test. **Real fact:** the status of the eight `market-v1` gates. **Feedback:** eight gates and one line from the Partner.
**Visual verb + scene:** *pin the note, watch the gates*. Yellow awning, a rumour note on the counter, and a low wall with eight small gates.
```
 ~~~~~~~~ yellow and cream awning, board: HYPE BOOTH ~~~~~~~~
 [Sal]   +---------- the rumour ----------+   Who whispered?
         | "Psst…  [ Which company?  ]"   |   (Friend)(Reddit)(Letter)
         +--------------------------------+   (Social)(Podcast)(Other)
   [n] Moat  [n] Walls  [n] Earning power  [n] Fair price
   [n] Your price  [n] Analyst's word  [n] Tripwires  [n] Freshness
 [Partner] "Loud rumour, closed gate."
 ------- counter: Step inside · Keep the note · Plain list -------
```
**Flow: one scene, no steps**
1. The cursor is in the note. Typing filters the same Oslo catalogue (`filterCatalogue`), with up to six name tags below. Before typing, up to six companies already on the street show, A to Z.
2. **Tapping a name reads the gates at once.** This removes "Pitch it!" and "Now ask the Partner".
3. "Who whispered?" is six people tokens, tappable before or after. None is chosen at the start. Today the form presets "a friend", so the saved note can claim something you never said. Not chosen now saves "source not given". "Name or place" opens only after a token is tapped.
4. Company the app has never seen: eight gates in fog and one button, "Open its stall". Three tags beside it say what the tap does: **Stall**, **Reports**, **Analysis**. They then show progress. The catalogue gives name, currency and sector, so there is no form. It never runs without that tap.
5. Not on the shelves: "Type a ticker" takes a typed symbol. Only this path asks for a name and currency.

**Fact to shape:** `gateLook(status)` and `gatesFor(reading)`, new pure file `lib/hypeGates.ts`.

| Status | Shape (no colour needed) | Word |
|---|---|---|
| open | Portcullis fully up, clear arch | Open |
| ajar | Portcullis halfway, spikes showing | Ajar |
| closed | Portcullis down, crossbar over it | Closed |
| unknown | Arch hidden by a fog bank, "?" | In fog |
| na | Arch bricked up, low and flat | Doesn't apply |

- The rules have five answers, not just pass, fail and unknown. All five are drawn, because hiding "ajar" would flatter or scold.
- All eight show together in a fixed order. The note never "travels", because the gates are not a sequence. No total, score or percentage.
- Tapping a gate puts its reading and number on the plate below.
- For a company never seen, `reading.gates` is an empty list. `gatesFor` must return eight fogged gates, never an empty wall.
- Gate rules, verdict rules and `readTip` do not change. The booth and the store page must always agree.

| State | Look | Line |
|---|---|---|
| Empty / reading | Blank note / note pinned, bare gate outlines | "Got a rumour? Pin it here." / "The Partner is checking the gates…" |
| Never seen | Eight fogged gates | "All fog. Never seen it." |
| Part failed / all failed | Those gates in fog / torn note, no gates | "Some of it wouldn't load. Try again." / "Can't read that now. Try again." |
| Catalogue missing | Ticker field in the note | "No names today. Type a ticker." |
| Fetching | Each tag: tick, cross (failed) or dash (skipped) | "Runners are out." |
| Fetched | Report counts on the tag, gates read again | "Analysis runs later on your PC. Still fog until then." |
| Not on Oslo Børs | Reports tag has a dash | "Runners only cover Oslo. Add a report by hand." |
| Demo mode | Cloth half down, blank note, bare outlines, no input | "Sample day. The booth is shut." |

Once the stall is open the window may be closed and the calls carry on. Today it stays locked until all three finish.
**Partner's label and line by verdict:** ready: Gates open, "It holds so far. Now read the reports." · promising: Some doubts, "It stands, but look at the doubts." · wait: Price gate closed, "Good walls. The price is the snag." · pass: A big gate is closed, "Loud rumour, closed gate." · unknown or nothing: Too foggy, "I can't judge what I can't see."
**Trap for the builder:** the analyst gate's reading quotes the model's rating, such as "Buy" or "Sell". The booth must not show it. Use "The analyst liked it", "was lukewarm" or "was against it"; the exact rating stays on the store page. Other readings use banned words ("stored", "filing"). Reword by gate and status, keeping every number.
**Key labels:** "Which company?", "Who whispered?", "Open its stall", "Step inside", "Keep the note", "Note kept", "Test another".
**Words deleted:** the ticker hint paragraph, the pitch paragraph, eight reading sentences on the face, "What is missing" (the fog shows it), the "same three calls" line, the footer. The caveats stay in House rules, the readings in Plain list.
**Identity:** 1 now, 3 when built (signature: eight gates in one wall).

| Taps from window open | Now | After |
|---|---|---|
| Company the app knows | type ticker + 2 | a few letters + **1**; on your street: **1**, no typing |
| Company never seen, stall opened | type ticker and name + 3 | a few letters + **2** |
| Say who whispered | + 2 | + 1 |

The "now" counts come from reading the code. The "after" counts are measured in section 8.

## 4. Rules and build notes
- **Fortress rules kept:** picture maths is plain code; unknown stays fog; demo wins; no buy or sell wording; no points, streaks, timers or praise for speed.
- **Writes:** only today's (watchlist, note, report fetch, analysis queue), each after a named tap. Reading a tip writes nothing.
- **Words:** new wording goes in a new file, `game3d/salHypeWordsV3.ts`, under the V2 word tests. V1 and V2 stay as they are.
- **Reused pictures:** Sal's four poses, `bust-partner`, and `raven` as the runner. Not `market-hype-tent`: it is teal and this booth is yellow.
- **Cut first if needed:** the flag animation and the dusty tag art.
- **Found in the code:** if the holdings list fails to load, Hype treats the company as "never seen". It also ignores partial load failures. Both must say "couldn't read". Open an issue, since the flat booth shares the fault.
- **Tests:** both mappings for every status, gates with no data or a failed read, word bans, first paint, demo with nothing live, contrast. Focus, Escape, typing and tap counts were checked by script in a browser, not by a stored test.
- **Look-and-judge shots** (desktop, phone, Plain list): Sal loaded, Sal with a covered item, Hype all fog, Hype mixed gates (test fixture, since demo shuts the booth), both in demo.
- **Playtest questions:** "Which company here is biggest?" and "Which gates are closed, and which don't we know?" Answer both without reading a sentence.

## 5. The other windows (after Faiz has seen these two)
All take the same shell, with a cloth or material per place. **Spot panels** come first, because they are small and ours: the desk becomes a page, the ravens a perch, the Night Watch a log, the Vault an open chest, the Storm Drill a slate. The **talk card** becomes a speech plate with the speaker beside it. **Framed pages** (`WorldPanel`) come last: they load the normal page in a frame, so first give them the timber frame and a shutter instead of the white flash. A new frame does not make the page inside a game page, so score each one. Redo the scoreboard, holdings and watchlist first; leave Settings and System status plain on purpose. Each window gets its own short spec, with a visual verb and a real fact, before anyone builds it.

## 6. Decisions needed from Faiz
1. **Who runs the Hype Booth window?** The 3D barker is a hooded man, but the window shows Sal. Recommended: keep Sal, since no barker picture exists yet.
2. **May "who whispered" start empty?** Recommended: yes. The note then says "source not given" instead of guessing "a friend".
3. **Build both together, or Hype first?** Recommended: the shell and Hype first. It has the most taps to save, and you can judge the look before Sal's shelves are drawn.

## 7. Every window that opens from the 3D game, scored
Scored 0 to 3 by `game-ux-designer` on 2026-12-29, from pictures of `main` with sample data. Two is the minimum for a game page.

| Order | Windows | Score now |
|---|---|---|
| 1, PR #591 | Sal's counter, Hype Booth | 1, 1 |
| 2, next | Talk card, writing desk, old books, quests, "Where to?" | 0 |
| 2, next | Realm; framed Roll Call, holding page and Big Board | 1 |
| 3, after that | Hourglass (only its empty state was seen) | 0 |
| 3, after that | Towers, Storm Drill, Ravens; framed Purse, Scoreboard, Storm, Cushion, Reasons, Watchlist, Shiny Metal, Wide Weather, sector pages | 1 |
| Leave | Vault, Night Watch, Journal, Siege | 2 |
| Leave | Marketplace, Records, Map | 3 |
| Leave plain on purpose | Genie; framed Settings, Status, Label check, Archive, Report line | 1 |

**Not scored:** a store page, a shelf, a pulled book, the report reader, the Book of Wisdom, the check cards, the counter card and the Plain panels.

**What they share**
- One dark box for everything (`index.css`, `WorldPanel.tsx`), with none of the world's ink, cloth or timber.
- The normal page is poured into a frame, so titles show twice, and a white flash shows while it loads.
- Two voices: the world speaks plainly, the pages speak like a report.
- Little art. Speakers are a letter in a circle.
- Framed pages still show the analyst's rating words inside the world (already issue #375).

**Order recommended:** one shared shell for every panel and frame; then Roll Call, the holding page and the Big Board; then talk, Realm, desk, books, quests and "Where to?"; then the money pages.

## 8. As built (Sal's counter and the Hype Booth)
**Different from the plan above**
- A tag shows name and size, not the ticker. The ticker is in "Plain list" and for screen readers.
- In sample mode the Hype Booth's cloth is not half down. The note and the people tokens go grey instead.
- While a stall is being opened the window waits; once it is open you may close it and the rest carries on.
- If one read fails, only its own gates go to fog, and they say "Couldn't read this one".
- The flat dialogs and the 3D windows are separate files. They share the add-a-stall logic (`useSalBooth.ts`); the `voice` option is gone. A test holds the flat page's own words; there is no markup snapshot.
- `WINDOW_TOKENS` lives in `gameTokens.ts`. `boothPlan.ts` and `Inked.tsx` still hold their own copies of the cloth and timber colours.
- Sal keeps the pitch pose after a stall is added. The cheering picture is cut at the sleeves.
- On a phone "Who whispered?" sits below the gates and the Partner's line, so the gates show first.
- "Step inside" opens the company's store inside the world. It used to leave for the normal page.
- Decisions 1 and 2 of section 6 were built as recommended. Decision 3: both were built together.

**Checklist, section B**

| Page | Before | After | Fact drawn | Plain view |
|---|---|---|---|---|
| Sal's counter | 1 | 3 | company size as chest, barrel, sack, pouch or cover | "Plain list" |
| Hype Booth | 1 | 3 | eight gate states as five shapes | "Plain list" |

- **Taps after, clicked in a headless browser from the open window:** Sal, company added: 1. Hype, a company on your street: 1. Hype, any other: a few letters and 1; opening its stall: 1 more. Opening the window itself is one press on top.
- **Not seen:** a real graphics card, a real phone, or real data. Browser runs used sample data and made-up catalogue answers.
- **Status:** merged in PR #591 on 2026-12-29; the live site was not checked, and it was not seen on real data.
- **Direction memory:** updated with section 9, after Faiz approved the look on 2026-12-29.
- **Debt left:** section 7, in that order (issue #589). The normal page's Hype Booth faults are issue #590.

## 9. As built: one frame for every window, and three pages (issue #589)
Faiz chose "Yes, roll it out" on 2026-12-29.

**In plain words.** Every page that opens in the game now sits in a stall front, on parchment instead of dark. Roll Call shows your towers on a wall. A holding shows its own tower. The Big Board has a slate, pinned notes and a loaded wagon. The normal app looks the same as before.

**The frame**
- `WorldPanel.tsx` is a stall front: cloth, a hanging board, a counter with "Where to?" and "Open in Plain view". A shutter covers the page until it has loaded.
- The board uses the world's own name for a place, and the company's name on a holding. The page does not repeat its title.
- `world-paper.css` re-points the app's colour variables for framed pages (`data-world`) and for the panels in the world (`.g3d-panel`). `worldPaper.test.ts` ties them to the kit's tokens and checks 4.5:1.
- Escape inside the page goes back to "Where to?". In a text field Escape only leaves the field. Links keep you inside the frame.
- While a page is open the 3D view behind it stops redrawing, so the page gets the machine. The gain was not measured.

**The three pages**

| Page | Visual verb and scene | Fact drawn | Before | After |
|---|---|---|---|---|
| Roll Call | Call the roll: every company answers from the wall | height is share, stone is balance sheet, water is moat, flag is your written reason | 1 | 2 to 3 |
| A holding | Stand at the foot of its tower | the same tower, seven plates beside it | 1 | 2 |
| The Big Board | Read the slate, look at the wagon | crate width is share of the purse | 1 | 2 |

- Scores after are from `game-ux-designer` and `game-designer`. Both gave Roll Call 2, and 3 once their blockers were fixed. The fixes are in; they have not scored it again.
- **Flags:** whole when your why stands, a pennant with "!" when something changed, a snapped pole when a tripwire went off, none when nothing is written. The plate and the screen-reader name say it too, and fog never hides it.
- **Share of zero:** the server counts a missing price as zero, so these pages show it as fog (issue #593).
- **Plain view:** "Plain list" on Roll Call and the Big Board; "Every number behind it" and "Open in Plain view" on a holding.
- **Unknown:** pale plates with dashed edges and "?". The Big Board does not say "Nothing pinned up" before the tripwires are read.
- **Rating words:** in a framed page the analyst's rating reads "Analyst loved it / liked it / lukewarm / against it / dead against it". Five words for five ratings, so a change always shows. The exact word is in Plain view. This covers the badge, the verdict card, a store's gate, the Hall of Records and the Big Board's pinned note; prose written by the analysis is not rewritten (issue #375).
- **Taps, clicked in a headless browser with the window open:** Roll Call to a holding: 1. The Big Board: 0. From a cold load: the Big Board 2, a holding 3, which is over the target of 2.

**Not done**
- The other panels wear the new look but have no picture of their own: issue #592. The UX review scores them 1, below the standard's 2. This is a recorded exception.
- The lower part of a holding's page is still the normal cards, on parchment.
- **Not seen:** a real graphics card, a real phone, or real data.
- In sample data the towers and the thesis page disagree about one tripwire, so the Big Board can say "Nothing pinned up" while a flag is down. On real data both start from the same status (`rules.py`), but that was not tried.

## 10. As built: six small windows (issue #595)
**In plain words.** The small windows now look like the thing you stand at. An advisor leans in and talks in a balloon. The desk has sheets of paper and a row of scrolls. Quests are notes on a board. "Where to?" is a signpost.

| Window | Visual verb and scene | Fact drawn | Before |
|---|---|---|---|
| Talk card | Lean in and listen: a face and a balloon | one scroll per holding, sealed or still empty (the Oracle, while whys are missing) | 0 |
| Writing desk | Write on the sheet, seal it | the same scrolls, instead of a bar | 0 |
| Old books | Take a book from the pile | a ribbon when a look-back is due, a dashed page when the wrong-if line is missing | 0 |
| Quests | Read the notes on the board | the same scrolls on "Write Your Whys" | 0 |
| "Where to?" | Follow the sign | a building per place, and a mark where you stand | 0 |
| The whole fortress | Look along the wall | up to nine flags: up, half down, snapped, or "?" | 1 |

- Every state has its own shape (`windows/panels/panels.test.tsx`). Words and rules are the old ones; new words are in `panelWordsV1.ts`.
- Flags speak the same language as the towers' flags in section 9.
- On a touch screen the Quests board steps aside for the desk and for someone talking. It also steps aside for the old books, the vault and the whole fortress. They used to overlap.
- The desk is wider: nearly the full width of a phone.
- **Not seen:** a real graphics card, a real phone, or real data.
- **Scores after**, from `game-ux-designer`: all six 2. Marlie's talk card alone is 1, because he shows no fact.
- **Left for #592:** "Walls" and "Fresh reads" can read Fine when the shares are unknown. That is an old rule (`realm-v1`), and changing it needs a new version.

## 11. As built: towers, Storm Drill, ravens and the Hourglass (issue #601)
**In plain words.** The towers list shows each tower as it stands outside. The Storm Drill draws the storm you pick and the bricks each tower loses. Ravens sit on a perch and show what moved. The Hourglass runs its sand.

| Window | Visual verb and scene | Fact drawn |
|---|---|---|
| Towers | Look at each one | wall, moat, height and flag, as in Roll Call; the raven, smoke, bell or lamp that hangs on it |
| Storm Drill | Gather the clouds, watch the wall | one cloud per 5% of the fall; 20 bricks per tower, dashed where the fall takes them; fog and "?" when it could not be tested |
| Ravens | Read what the bird brought | an open letter with one stone per figure (up, down, level, "?"), or a sealed roll for a text-only report |
| Hourglass | Turn it back | sand left in the top is how far back you stand; a moon per kept night, a dashed place per gap |

- Bricks are rounded to the nearest one. A small loss always takes one; a tower that still stands always keeps one. The exact figure stays beside it (`windows/panels/stand.test.tsx`).
- In the towers list, what stands well is one quiet line. Only what is thin, broken or unknown gets a chip.
- **Scores**, from `game-ux-designer`: Towers 1 to 3, Storm Drill 1 to 2, Ravens 1 to 2, Hourglass 1 to 3.
- A day with no picture says so in the towers list. It used to say "No towers yet".
- The flat Ravens card is the same component and looks as before; the drawings are passed in by the 3D window.
- On a touch screen, opening Quests closes Towers, and the other way round. They used to share a narrow screen. Quests also makes room for the ravens, the watch, the Hourglass and the drill.
- **Not seen:** a real graphics card, a real phone, or real data. The Hourglass was seen with a made-up list of nights, because the sample fortress keeps none.

## 12. As built: the last nine pages (issue #606)
**In plain words.** The town hall pages now open as pictures: chests, a hill, a sky, cushions, flags, carts, coins and weather vanes. The normal page is one tap away, with every number and form.
Project mirror pending.

| Page | Visual verb and scene | Fact drawn |
|---|---|---|
| Purse | Open the chests | one chest per account; one coin per 5% of what you own; fog when the value is not known, bare when it is empty |
| Scoreboard | Climb the hill | the return since the start; hatched ground below the start line; the index as a dashed path on the same scale, with the day it joins. The picture is never less than ten points tall, so a small move looks small |
| Storm | Look up, then along the walls | the sky is the regime, fog when a reading is missing; 20 bricks per company, dashed where a bad storm takes them; ropes tie what moves together, fog when some have too few prices |
| Cushion | Sit each company down | two cushions, one, a thin mat or bare stone, by where the price sits among the three guesses |
| Reasons | Walk the wall | one flag per company: up, half down, snapped or "?"; what went off comes first |
| Watchlist | Watch the carts come | the post is the price you named, the cart is today's price; the road runs from 30% under to 50% over, with an arrow past the end |
| Shiny Metal | Count the hoard | one coin per ounce, or per 10 when a pile passes 60; the same scale for both metals. Coins show ounces, not kroner |
| The Wide Weather | Read the vanes | which way each reading moved in a year, never good or bad |
| A trade (sector) | Walk down its street | your towers in that trade, above the research that was already there |

- One wrapper, `frontend/src/components/WorldPage.tsx`, picks the scene inside the 3D world. Outside it, the pages are unchanged and no scene is loaded.
- Scenes are in `frontend/src/game3d/windows/pages/`, the drawing sums in `frontend/src/lib/townHall.ts`, the words in `frontend/src/game3d/hallPagesWordsV1.ts`.
- The Wide Weather does not ask for the news by itself, because that can spend the daily research quota. The news is in the plain list, as before.
- **Sample numbers (issue #607).** The sample portfolio gave the cushion, the stress total and the board weights 100 times too big, so the flat pages showed "1,449.0%". They now use the same units as the real services. Its return line was each day's own change; it is now the return since the start. Real portfolios were never affected.
- The sample assumed growth and risk premium, and the kind of change for the weather readings, had the same fault and are fixed too.
- **Nothing missing is silent.** A total that leaves something out says so: holdings without a value, walls that could not be tested, a metal without a price.
- **Scores**, from `game-ux-designer` before the fixes: Purse and Scoreboard 0 to 3; Storm, Cushion, Reasons, Watchlist, Shiny Metal and the Wide Weather 0 to 2; a trade 0 to 1, because its research below is still a flat panel.
- Taps from a cold start, measured by `playtest-qa`: 2 for eight of the pages, 3 for a trade. Uploading or adding is one tap more than before.
- **Not seen:** a real graphics card, a real phone, or real data.
