---
name: feel-and-performance
description: Motion, juice, sound and frame-budget method for the Mr Market 3D world (React Three Fiber, drei, rapier). Use when adding meshes, models, animation, camera moves, particles, lights, shadows, physics or audio, and when reviewing their cost.
---
# Feel without cost or lies (3D)

Ported from Aladdin `.claude/skills/game-feel-and-performance/SKILL.md` (written for SVG and CSS) and the 3D
practice in `.claude/standards/game3d-standard.md`. The numbers live in `.claude/standards/3d-world.md`; this
skill is the method. Aladdin's courtyard reached 528 draw calls against a 300 budget with shadows and 2x
resolution on every device and no phone tier (`docs/game/game3d-next-phase-contest-2026-11-28.md`).

## Budget first
1. Before building, read the place's declared budget (draw calls, triangles, bytes, per tier).
2. Repeated pieces are one draw: instancing or a static batch. No shadow casting on scatter.
3. Outlines cost about one extra draw per mesh; drop them on small pieces first.
4. Phone tier: lower pixel ratio, no shadow map, no post-processing. Design for it, do not bolt it on.
5. No allocation inside the frame loop; per-frame values live in refs, never React state.
6. Measure, do not guess: state the draw-call change per place as "measured headless" or "not measured".
   Headless software WebGL counts draws and triangles; it cannot measure frame rate, GPU time or the look.

## Feel
- Anticipation, action, settle: 150 to 400 ms for feedback; one hero moment per ritual.
- Camera moves have a name and a fade, and an instant path under reduced motion.
- Ambient loops are slow and few; pause them when the tab is hidden.
- Physics only where the player touches the world; a fixed step with interpolation.
- Sound is opt-in, muted by default, short, volume-capped, and never tied to a price move or a trade.

## Honesty
Juice decorates a fact; it never changes what the fact means. A weak or unknown holding never looks handsome
because a model, light or particle is pretty. Unknown is fog, never a default-good look. Mr Market's moods get
equal care: no mood may look like a call to act.

## Output in a review
Per touched place: draw calls and triangles before and after (and how measured), tier settings used, any new
model with its size and licence row, the reduced-motion path, and what only a real GPU or the reference phone
can judge, for "After merge".
