# Trial by combat with Marlie Chunger (#566)

Date: 2026-12-01. Status: written, PR open, not deployed.

## In plain words

Talk to Marlie Chunger in the courtyard. Under what he says, he states one blunt rule. Press **That's wrong!** and he
loses his temper: "Trial by combat!" After a three-second countdown you fight him with swords, right where you stand.
Win, lose or back down, he has a line for it, and you can **Rematch** or **Walk away**. The next talk brings a new rule.

It is a side game. It reads no holding data and gives no advice.

**Visual verb + scene:** *duel* in the courtyard, by the gate: the hero and Marlie face to face, swords out, his shield up.

## How the fight works

- He **guards** and **winds up** behind his shield (your strikes clang off), **swings**, then is **open** for a moment.
  While he winds up, a gold "Block!" plate fills over him; a dark mark on it shows where the parry window starts.
- **Strike** (J or Space, or the Strike button) lands only while he is open: after his swing, or while he staggers.
- **Block** (hold K, or hold the Block button) when his swing lands and you take nothing. Raise it in the last 0.3 s
  (past the mark) and you **parry**: he staggers for 1.4 s instead of 0.7 s.
- Hide behind plain blocks and his **third in a row bashes through** ("Too slow. Parry it!"): you lose a heart.
- You have 3 hearts, he has 5. He gets faster as he loses hearts.
- Esc backs down mid-fight and walks away at the end.

Rules: `frontend/src/game3d/duelV1.ts` (pure, seeded, tested). Words: `duelWordsV1.ts`. Both are versioned files: a
change after Faiz has seen them is a `V2` file (CLAUDE.md rule 3).

## What changed in the code

- `duelV1.ts`, `duelWordsV1.ts`, `duelLook.ts` (what the scene shows), `DuelHud.tsx` (the loop, keys, buttons, cards).
- `Avatar.tsx`: can show hidden pieces (Marlie's sword and shield), borrow a piece from another model on the same rig
  (the hero holds Marlie's sword model, no extra download), load extra clip files lazily, and play a move once.
- `public/models/clips-duel.glb` (69 KB, two clips) cut from `Skeleton_Warrior.glb` with
  `scripts/export-work-clips.mjs --keep=...`. The hero's chop and the "sit in the dust" pose come from `clips-work.glb`.
  Both load only when a duel starts.
- `DialoguePanel.tsx`: Marlie's rule and the challenge button. `Scene.tsx`, `Player.tsx`, `NpcMesh.tsx`, `Game3DPage.tsx`:
  wiring (the hero steps onto the duel spot and holds still; the camera looks over her shoulder).

## Checklist answers (docs/game/game-sprint-checklist.md)

| Item | Answer |
|---|---|
| Places touched | `/game3d` courtyard: Marlie's talk panel, a new duel HUD and end card. |
| Identity | Duel scene (new): n/a before, 3 after, scored by `game-ux-designer` (live fight scene, hearts, cue, kit panels). Courtyard unchanged. |
| Fact encoded | None on purpose: a side game with no holding data. His rules are character lines, not advice. |
| Voice | "That's wrong!", "Trial by combat!", "Block!", "He's open!", "Rematch", "Walk away". |
| Kit | `g3d-panel`, `g3d-btn`, `g3d-keycap`; new `g3d-duel-*` classes in `index.css` use the kit tokens as CSS variables (`--g3d-plate` and others), kept equal to `gameTokens.ts` by `duelTokensCss.test.ts`. |
| Taps | E to talk, then 1 tap ("That's wrong!"): the fight starts by itself after the countdown. |
| Colour | Hearts read by shape (filled or outline). Gold cue, cream plates, no red or green verdicts. |
| Reduced motion | No swing animations (figures hold still, the loser still sits); the cue does not pulse; the fight still plays. |
| Screen reader | Every call ("He winds up. Block!") goes to an assertive live region; hearts have text labels. |
| Phone | Big Strike and Block buttons. On a short screen the cue moves into the call line and hearts go to the left. |
| Cut line | Sound effects for clang and hit (not in this change). |
| 3D place (item 10) | Draw calls not measured: headless software GL only. The duel adds a sword and shield on Marlie and a sword on the hero (with outlines). Text on cream and gold plates uses the tested token pairs. Plain view: the existing 3D toggle; the duel has no data to show in it. |

## Verified

- Unit tests: `duelV1.test.ts`, `duelLook.test.ts`, `duelTokensCss.test.ts`, including "can be won", "can be lost" and
  "bashes through the third plain block".
- `e2e/regression/duel.spec.ts` (runs in CI's demo-stack job): talk, challenge, countdown, controls, back down, a new rule
  next time; Barren has no challenge.
- Played in this session, headless Chromium against a local dev server with no backend (software GL, 4 to 8 frames a
  second), with a temporary script not kept in the repo: standing still lost, Rematch then Esc backed down, the phone
  layout fit. A keyboard bot won under the first rules; after the review changes (wind-up clangs, bash-through) it lost
  at 4 frames a second, where one frame is about the whole parry window. The unit tests show the fight can be won with
  parries and without any. Headless only: the real-GPU look and feel are Faiz's.

## Not done

- No sound for clang, hit or parry.
- Not tried on a real phone or a real GPU.
