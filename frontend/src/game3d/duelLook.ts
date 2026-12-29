/**
 * What the courtyard shows of a trial by combat (#566). Pure: the duel's events in, the two figures' moves out. The scene
 * reads this; it never reads the fight itself, so a frame of the fight never re-draws the world.
 */
import { CHEER_SECONDS, CLIP } from "./animClips";
import { SWING_COOLDOWN, windupFor } from "./duelV1";
import type { DuelEvent, DuelState } from "./duelV1";
import { yawToward } from "./npcs";
import type { Npc } from "./npcs";

/** One move played once: a new key plays it again. `seconds` is how long it should take. */
export interface DuelAct {
  clip: string;
  key: number;
  seconds: number;
}

export interface DuelFigure {
  act: DuelAct | null;
  /** A clip held until the duel closes (the loser sits in the dust). */
  pose: string | null;
}

export interface DuelLook {
  /** Swords out, the hero held still in front of him, Marlie facing her. */
  active: boolean;
  /** A new number puts the hero on the duel spot. */
  spotKey: number | null;
  hero: DuelFigure;
  marlie: DuelFigure;
}

const STILL: DuelFigure = { act: null, pose: null };
export const NO_DUEL: DuelLook = { active: false, spotKey: null, hero: STILL, marlie: STILL };

/** Clip files the two fighters need on top of their own: bound by bone name (same rig). */
export const DUEL_CLIPS_URL = "/models/clips-duel.glb";
export const DUEL_CLIP_FILES: readonly string[] = ["/models/clips-work.glb", DUEL_CLIPS_URL];
/** Marlie's own sword and shield (hidden in the courtyard), shown while he fights. */
export const MARLIE_ARMS: readonly string[] = ["1H_Sword", "Round_Shield"];
/** The hero borrows Marlie's sword model (same rig, same hand bone): no extra download. */
export const HERO_SWORD = { url: "/models/Knight.glb", node: "1H_Sword" } as const;

/** How far in front of Marlie the hero stands for the duel. */
export const DUEL_GAP = 1.7;

/** The camera swings this far round from straight behind her, so she does not hide him (over her shoulder). */
export const DUEL_CAMERA_TURN = 0.75;

/**
 * Where the hero stands: on Marlie's side toward the middle of the courtyard, turned toward him (`face`). `yaw` is the
 * camera's: behind her and a little to one side, so both fighters are in view. Not the way Marlie faces at rest: he looks
 * at the gate (#597), and from there Barren stood between the camera and the fight.
 */
export function duelSpot(marlie: Pick<Npc, "x" | "z">): { x: number; z: number; yaw: number; face: number } {
  const toMiddle = yawToward(marlie, { x: 0, z: 0 });
  const x = marlie.x + Math.sin(toMiddle) * DUEL_GAP;
  const z = marlie.z + Math.cos(toMiddle) * DUEL_GAP;
  const face = yawToward({ x, z }, marlie);
  return { x, z, face, yaw: face - Math.PI + DUEL_CAMERA_TURN };
}

/** The duel opens: swords out, hero to the spot. */
export function openLook(spotKey: number): DuelLook {
  return { active: true, spotKey, hero: STILL, marlie: STILL };
}

/** Apply what just happened in the fight. Same look back when nothing shows. */
export function nextLook(look: DuelLook, events: readonly DuelEvent[], state: DuelState, key: number): DuelLook {
  let { hero, marlie } = look;
  for (const e of events) {
    switch (e) {
      case "swing":
        hero = { ...hero, act: { clip: CLIP.chop, key, seconds: SWING_COOLDOWN } };
        break;
      case "windup":
        // His slice takes the wind-up and a little after, so the blade comes round as the swing lands.
        marlie = { ...marlie, act: { clip: CLIP.slice, key, seconds: windupFor(state.marlieHearts) + 0.3 } };
        break;
      case "hit":
        // A hit during his wind-up does not stop his swing: his slice keeps playing so the cue stays true.
        if (state.stance !== "windup") marlie = { ...marlie, act: { clip: CLIP.hit, key, seconds: 0.5 } };
        break;
      case "parried":
        marlie = { ...marlie, act: { clip: CLIP.hit, key, seconds: 0.7 } };
        break;
      case "hurt":
      case "bashed":
        hero = { ...hero, act: { clip: CLIP.hit, key, seconds: 0.5 } };
        break;
      case "won":
        marlie = { act: null, pose: CLIP.sitFloor };
        hero = { act: { clip: CLIP.cheer, key, seconds: CHEER_SECONDS }, pose: null };
        break;
      case "lost":
        hero = { act: null, pose: CLIP.sitFloor };
        marlie = { act: { clip: CLIP.cheer, key, seconds: CHEER_SECONDS }, pose: null };
        break;
      default:
        break;
    }
  }
  return hero === look.hero && marlie === look.marlie ? look : { ...look, hero, marlie };
}
