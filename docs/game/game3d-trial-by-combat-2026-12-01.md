# Trial by combat with Marlie Chunger (#566)

Date: 2026-12-01. Status: written, PR open, not deployed.

## In plain words

Talk to Marlie Chunger in the courtyard. Under what he says, he states one blunt rule. Press **That's wrong!** and he
loses his temper: "Trial by combat!" After a three-second countdown you fight him with swords, right where you stand.
Win, lose or back down, he has a line for it, and you can **Rematch** or **Walk away**. The next talk brings a new rule.

It is a side game. It reads no holding data and gives no advice.

**Visual verb + scene:** *duel* in the courtyard, by the gate: the hero and Marlie face to face, swords out, his shield up.

## How the fight works

- He **guards** (your strike clangs off), **winds up** (a gold "Block!" plate fills over him), **swings**, then is
  **open** for a moment.
- **Strike** (J or Space, or the Strike button) lands while he winds up or is open.
- **Block** (hold K, or hold the Block button) when his swing lands and you take nothing. Raise it in the last 0.3 s and
  you **parry**: he staggers, wide open.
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
| Identity | The courtyard keeps its score; the duel is a scene in the world, not a card over it. |
| Fact encoded | None on purpose: a side game with no holding data. His rules are character lines, not advice. |
| Voice | "That's wrong!", "Trial by combat!", "Block!", "He's open!", "Rematch", "Walk away". |
| Kit | `g3d-panel`, `g3d-btn`, `g3d-keycap`, parchment plate colours; new `g3d-duel-*` classes in `index.css`. |
| Taps | E to talk, then 1 tap ("That's wrong!"): the fight starts by itself after the countdown. |
| Colour | Hearts read by shape (filled or outline). Gold cue, cream plates, no red or green verdicts. |
| Reduced motion | No swing animations (figures hold still, the loser still sits); the cue does not pulse; the fight still plays. |
| Screen reader | Every call ("He winds up. Block!") goes to an assertive live region; hearts have text labels. |
| Phone | Big Strike and Block buttons. On a short screen the cue moves into the call line and hearts go to the left. |
| Cut line | Sound effects for clang and hit (not in this change). |

## Verified

- Unit tests: `duelV1.test.ts` (16), `duelLook.test.ts` (6), including "can be won" and "can be lost".
- Headless Chromium against the dev server (software GL, about 8 frames a second): a keyboard bot won; standing still
  lost; Rematch then Esc backed down; the next talk showed a new rule; the phone layout fit. Headless only: the real-GPU
  look is Faiz's.

## Not done

- No sound for clang, hit or parry.
- Not tried on a real phone or a real GPU.
