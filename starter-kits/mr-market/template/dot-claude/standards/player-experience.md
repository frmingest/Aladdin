# Player experience standard (Mr Market)

**Scope:** everything the player sees, hears, reads and presses in the 3D world. That is onboarding, controls, HUD, words, access, Plain view and place quality.
It replaces Aladdin's `game-visual-identity.md`, `game-ui-standards.md` and the player-facing parts of `game3d-standard.md`.

**Precedence:** the constitution (`specs/constitution.md`) wins over this file. On budgets, assets, loading, engine code, contrast, phone fit, sound and motion loops, `3d-world.md` wins. On unknown, stale, formatter, practice and art-honesty rules, `economy-and-truth.md` wins. On onboarding, taps, HUD, words, keyboard and screen-reader access, Plain view content and the place ladder, this file wins. A rule lives in one file; the other points to it.

**Reviewer:** `player-checker`, with the skill `player-experience`. Every rule says how a reviewer checks it. A rule nobody can check gets rewritten or deleted.

**Words used here:**
- **Tap:** one key press, click or touch tap. A hold to walk counts as a hold, not a tap.
- **Main task:** the one thing a place is for, named in its spec.
- **Screen:** what shows at one moment in one state. `data/words/screens.ts` lists them.
- **Newcomer:** a browser that has not finished or skipped the practice.

## A. Truth

1. **Unknown is fog.** Owned by `economy-and-truth.md` ET-4 and ET-5 (and `3d-world.md` rule 36). Not restated here.
    PX check: the reviewer sees an unknown and a stale state on every touched screen.

2. **Art never flatters.** Owned by `economy-and-truth.md` ET-15 and ET-16. Not restated here.
    PX check: the reviewer compares a strong and a weak screenshot.

3. **No nudge to trade** (constitution rule 6). No buy or sell words, no points, streaks, timers or rewards for activity or return visits. A Book page is earned once, for understanding.
   Check: the voice test over every string.
4. **Practice says practice.** The rule is `economy-and-truth.md` ET-12. PX adds the screen: every practice screen shows the practice tag.
    Check: the practice e2e records requests (reads only) and storage (one key) and sees the tag on every beat.

## B. The first ten minutes

5. **A newcomer's bare URL opens the practice yard, with 0 taps.** An explicit place link always wins.
   Check: gate e2e for both cases.
6. **The first card is up within 10 s of the world drawing.** Any key or tap ends an intro early. The first useful act is 1 tap.
   Check: e2e timer from the scene-ready mark, and the tap script.
7. **Skip practice is 1 tap.** It is always on screen in the yard and under every "After practice" door. It is never on E or the seal.
   Check: e2e presses E at a locked door and sees no change; one tap on Skip opens every door.
8. **One teacher.** At most one "next thing" shows: one goal-strip line and one quest mark in the world. No checklist, tutorial list or second guide.
   Check: unit test of `nextStep(state)` for each state; e2e counts strips and marks.
9. **The hand-over is 1 tap.** The practice ends at the player's first real tower, or at the practice counter when there is none.
   Check: e2e with a seeded portfolio and with an empty one.

## C. Interaction cost

10. **The main task takes 2 taps or fewer from arriving at the place.** Holds are counted apart.
    Check: a committed tap script asserts the numbers, on desktop and on 390 x 844 touch. The PR says "N taps, was M".
11. **Selecting acts.** No Save, Next or Confirm after a choice. No step that only unlocks the next step. No empty form where a default exists. No button that only scrolls.
    Check: the tap script; the reviewer's walk-through names any such step.
12. **No control twice on one screen, and one name means one target.** Two "Plain view" controls that go to different places is a finding.
    Check: e2e collects the visible control names per place and fails on a duplicate.

## D. Controls and HUD

13. **One action table.** Each walk-up action is one entry: verb, object, effect. The prompt, E, a click on the prompt and the touch seal all call that entry. A prompt shows only when its action will run.
    Check: unit test that every spot kind has a prompt and an action; e2e walks to one spot per place, reads the prompt, presses E and checks the effect.
14. **Every key is visible.** On a desktop each key beyond movement shows on its chip or prompt. No hidden keys, except developer tools (F3, `?debug`). Touch strings name no key.
    Check: unit test maps every bound key to a visible label; the voice test rejects key letters in touch strings.
15. **Fixed HUD regions.** At the top: the goal strip and at most 5 chips. Bottom centre: one prompt. At most one panel and one card open. Touch controls hide under any panel or card.
    Check: e2e asserts the counts in each state.
16. **A move between places has a name and a fade.** Owned by `3d-world.md` rules 25 and 31 (name, fade, instant cut under reduced motion). PX adds only the words: the name shows in both paths.
    Check: `areaMachine` tests.

## E. Words

17. **One words file per place.** Each place has `places/<place>/words.ts`; shared words sit in `data/words/`. No string over 40 characters in a scene or HUD component.
    Check: grep test for long string literals in `.tsx` files.
18. **UI words are edited in place; git is their version** (constitution rule 3). A test dumps every string to `data/words/words.snapshot.txt`, so a PR that changes words shows those lines. Frozen and versioned instead: prompts, schemas, rules that produced a stored result, and any string saved inside a record (it gets a stable id). No `*WordsV*` files.
    Check: snapshot test; `guard_frozen.py`; the PR template line "Words changed: N lines".
19. **Game voice.** One breath per sentence: 12 words or fewer on a card face, plate or label. Verbs for the player's act ("Pin your why", "Caught it"). Nouns from the world. A miss never scolds. Caveats go in the rules foldout.
    Check: voice test for length; the reviewer reads each changed string aloud and quotes any rewrite.
20. **At most 35 words on any screen.** A change that adds a visual must not raise its screen's count.
    Check: word-cap test over `screens.ts`; the PR gives the before and after count for each touched screen.
21. **Numbers as people say them.** The formatter rule is `economy-and-truth.md` ET-11. PX owns the voice check: a regex over rendered strings rejects 3 or more decimals and raw digit strings.
    Check: voice test.

22. **Same word for the same thing.** Every capitalised world noun is in `data/words/glossary.ts`. A new noun needs a spec line naming the fact it carries. Spec 201 sets the cap on new nouns in the first ten minutes.
    Check: glossary test; spec review.

## F. Access

23. **Reduced motion has a still line.** The loops and instant paths are owned by `3d-world.md` rule 31. PX adds: each moving beat has a still version that says the same thing, such as a plate instead of a shake.
    Check: e2e with `reducedMotion: "reduce"` finds the still line.

24. **Contrast.** Owned by `3d-world.md` rules 17 and 18 (4.5:1, every pair in `LABEL_PAIRS`). Not restated here.

25. **Never colour alone.** Owned by `economy-and-truth.md` ET-16 and `3d-world.md` rule 20. PX adds one check: one colour-blind simulation screenshot per touched place.

26. **Keyboard path.** The whole game plays with the keyboard alone. Focus is visible. A card moves focus to its line on open and back on close. Esc closes the top panel.
    Check: e2e plays the practice keyboard-only.
27. **Screen reader.** The canvas is named with the place and how to move. A polite live region announces once: arriving at a place, each result, each new Book page. Doors and gates the player must find have a line when near.
    Check: e2e reads the accessibility tree and the live regions.
28. **Touch.** Targets are 44 px or more and clear of the notch and home bar. Stick and seal hide under panels.
    Check: touch e2e measures the boxes at 390 x 844.
29. **Phone text.** Owned by `3d-world.md` rule 19 (360 x 640 and 390 x 844, fit tests). Not restated here.

30. **Sound is off on every load.** Owned by `3d-world.md` rule 33. Not restated here.

## G. Place quality: the Readable Place ladder

31. **Score every new or changed place 0 to 3. Ship at 2 or more.** A new or changed place below 2 is a blocker.
    - **0 Menu:** the main task happens in a panel or list; the world is a backdrop.
    - **1 Dressed:** the place looks like itself, but no real fact is drawn. You open a panel to learn anything.
    - **2 Readable:** all of (a) a labels-off screenshot names the place; (b) one real fact is drawn through a tested pure mapping, unknown as fog; (c) the main task is an act in the world, 2 taps or fewer; (d) a Plain view; (e) section F passes.
    - **3 Taught by touch:** a newcomer learns what the drawn fact means by acting on it. Shown by a real playtest, or a scripted pass labelled "proxy".
    Check: the reviewer writes "place: before, after" with the evidence for each of (a) to (e).
32. **A Plain view in every place.** Same facts as labelled rows, built from the same pure plan as the world. One key or tap opens it. It also works with no WebGL.
    Check: unit test that Plain rows equal the plan's facts; e2e opens it in every place, and once with WebGL off.
33. **Kit first.** Use the shared 3D pieces and tokens. A missing piece goes into the kit before a place uses it. No emoji standing in for an icon or an object.
    Check: grep test for inline hex; the reviewer names any one-off.

## H. Evidence in a PR

34. **A PR that changes what the player sees lists:** places touched; ladder score before and after; tap count measured in a browser; words per screen before and after; screenshots at desktop, 390 x 844, labels-off and Plain view; the reduced-motion path. It says "headless only" when that is all that ran. The real-GPU look and the first-ten-minutes playtest belong to Faiz or a real player, under "After deploy (Faiz)".
    Check: the PR template; `player-checker`.
