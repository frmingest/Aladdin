---
name: player-experience
description: Review and design method for what the player sees, reads and presses in the Mr Market 3D world - tap count, first ten minutes, the Readable Place ladder, Plain view, words, states and access. Use when specifying, building or reviewing any place, screen, HUD, dialog or words file.
---
# Player experience method

Replaces three Aladdin skills: `game-visual-identity`, `game-ux-onboarding-accessibility` and the review lanes of
the `game-ux-designer` agent. The rules and numbers are in `.claude/standards/player-experience.md` (sections A
to H); this skill is the order to apply them in.

## Review, in this order
0. **Tap count, first.** Name the place's main task (from its spec). Do it from a cold load in a browser and
   count taps. Target 2 or fewer. Blockers: the same control twice on one screen; a step that only unlocks
   the next; an empty form where a default would do; a button that only moves the camera or nags.
   Selecting should act. Report "N taps, was M".
1. **First ten minutes.** Can a newcomer say where they are, what matters most here and what to do, without
   reading a paragraph? The practice yard teaches by doing.
2. **Readable Place ladder (0 to 3; ship at 2).** With labels off, does a screenshot name the place? Is one real
   fact drawn through a tested pure mapping, with unknown as fog? Is the main task an act in the world? Is
   there a Plain view (same facts as labelled rows, one key away, works with no WebGL)? Write
   "place: before -> after" with the evidence for each point.
3. **Truth.** Unknown looks unknown. A weak fact never looks good. Mr Market's moods look equally attractive.
4. **Words.** Short, plain, player verbs, one idea per line; caveats in a foldout. Read every string aloud.
   No banned words (see `reward-knowing`). Numbers as people say them ("3.4 bn", "80% sure").
5. **States.** Loading, empty, unknown, stale, error, offline, first and return visit: each has a designed look.
6. **Access.** Keyboard path for every act; reduced motion honoured; colour never the only signal; contrast
   4.5:1 on every label plate; touch targets 44 px; phone portrait at 390 x 844 with no clipped or one-word-
   per-line text; screen-reader text for the Plain view.

## Design, when writing a spec or building a place
Name the player verb and the one real fact. Pick the visual verb: a motif that carries the fact (the stall, the
scale, the slate, the lemonade stand, fog, weather on the place) and where it stands. Write the mapping as a
pure function `fact -> shape, size, fill, fog`, with the unknown case first. Compose from the shared kit; a
missing piece goes into the kit first. Cut the sentence the picture now says.

## Output
Findings as blocker / should / nit with `file:line` and the concrete change; the ladder table; the tap count;
the screenshot paths (kept outside git) and the look-and-judge questions for Faiz. Say "headless only" when
that is all that ran.
