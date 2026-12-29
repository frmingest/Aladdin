import { describe, expect, it } from "vitest";
import { CLIP } from "./animClips";
import { DUEL_CAMERA_TURN, DUEL_CLIPS_URL, DUEL_GAP, HERO_SWORD, MARLIE_ARMS, NO_DUEL, duelSpot, nextLook, openLook } from "./duelLook";
import { startDuel } from "./duelV1";
import { glbJointNames, glbJson } from "./glbJson";
import { NPCS, TALK_RANGE, nearestNpc } from "./npcs";
import { MODELS3D } from "./models3d";
import { STANDING_TORCHES } from "./standingTorchesLogic";
import { DUEL_WORDS, EVENT_CALL, MARLIE_RULES, ruleFor } from "./duelWordsV1";

const marlie = NPCS.find((n) => n.id === "partner")!;

describe("trial by combat in the courtyard", () => {
  it("puts the hero in front of Marlie, facing him, nearer to him than to anyone else", () => {
    const spot = duelSpot(marlie);
    expect(Math.hypot(spot.x - marlie.x, spot.z - marlie.z)).toBeCloseTo(DUEL_GAP);
    expect(nearestNpc(spot)?.id).toBe("partner");
    // Clear of the other advisor's body, and the duel never ends the talk range check by being out of reach.
    const oracle = NPCS.find((n) => n.id === "oracle")!;
    expect(Math.hypot(spot.x - oracle.x, spot.z - oracle.z)).toBeGreaterThan(1.5);
    expect(DUEL_GAP).toBeLessThan(TALK_RANGE);
    // She faces him; the camera is behind her, turned a little to one side.
    expect(Math.sin(spot.face) * (marlie.x - spot.x) + Math.cos(spot.face) * (marlie.z - spot.z)).toBeCloseTo(DUEL_GAP);
    expect(spot.yaw + Math.PI - spot.face).toBeCloseTo(DUEL_CAMERA_TURN);
    expect(DUEL_CAMERA_TURN).toBeLessThan(Math.PI / 2);
  });

  it("keeps Barren and the Standing torches out of the camera's line to both fighters (#597)", () => {
    const spot = duelSpot(marlie);
    // A camera yaw looks along (-sin, -cos), so the camera stands the other way. It follows the hero from about 7 m at most.
    const cam = { x: spot.x + Math.sin(spot.yaw) * 7, z: spot.z + Math.cos(spot.yaw) * 7 };
    const oracle = NPCS.find((n) => n.id === "oracle")!;
    const offLine = (p: { x: number; z: number }, to: { x: number; z: number }) => {
      const dx = to.x - cam.x;
      const dz = to.z - cam.z;
      const t = Math.max(0, Math.min(1, ((p.x - cam.x) * dx + (p.z - cam.z) * dz) / (dx * dx + dz * dz)));
      return Math.hypot(p.x - cam.x - t * dx, p.z - cam.z - t * dz);
    };
    for (const fighter of [spot, marlie]) {
      expect(offLine(oracle, fighter), "Barren").toBeGreaterThan(0.6);
      for (const t of STANDING_TORCHES) expect(offLine(t, fighter), t.id).toBeGreaterThan(0.4);
    }
  });

  it("swings, winds up, flinches and sits down on the right events", () => {
    let look = openLook(1);
    expect(look.active).toBe(true);
    const s = { ...startDuel(), phase: "fight" as const, stance: "guard" as const };
    look = nextLook(look, ["swing"], s, 2);
    expect(look.hero.act).toMatchObject({ clip: CLIP.chop, key: 2 });
    look = nextLook(look, ["windup"], { ...s, stance: "windup" }, 3);
    expect(look.marlie.act).toMatchObject({ clip: CLIP.slice, key: 3 });
    // A hit during his wind-up keeps his slice playing.
    const same = nextLook(look, ["hit"], { ...s, stance: "windup" }, 4);
    expect(same.marlie.act?.clip).toBe(CLIP.slice);
    look = nextLook(look, ["hit"], { ...s, stance: "recover" }, 5);
    expect(look.marlie.act).toMatchObject({ clip: CLIP.hit, key: 5 });
    look = nextLook(look, ["hurt"], s, 6);
    expect(look.hero.act).toMatchObject({ clip: CLIP.hit, key: 6 });
    const won = nextLook(look, ["won"], s, 7);
    expect(won.marlie.pose).toBe(CLIP.sitFloor);
    expect(won.hero.act?.clip).toBe(CLIP.cheer);
    const lost = nextLook(look, ["lost"], s, 8);
    expect(lost.hero.pose).toBe(CLIP.sitFloor);
    expect(lost.marlie.act?.clip).toBe(CLIP.cheer);
  });

  it("gives back the same look when nothing shows", () => {
    const look = openLook(1);
    expect(nextLook(look, ["clang", "blocked", "fight"], startDuel(), 2)).toBe(look);
    expect(NO_DUEL.active).toBe(false);
  });

  it("uses clips and weapons that really are in the files", () => {
    const knight = glbJson("/models/Knight.glb");
    const nodes = new Set((knight.nodes ?? []).map((n) => n.name));
    for (const n of MARLIE_ARMS) {
      expect(nodes.has(n), n).toBe(true);
      expect(MODELS3D.partner?.hide).toContain(n);
    }
    expect(HERO_SWORD.url).toBe(MODELS3D.partner?.url);
    expect(nodes.has(HERO_SWORD.node)).toBe(true);
    const duel = glbJson(DUEL_CLIPS_URL);
    expect((duel.animations ?? []).map((a) => a.name).sort()).toEqual([CLIP.slice, CLIP.hit].sort());
    expect(duel.meshes ?? []).toHaveLength(0);
    const joints = new Set(glbJointNames(knight));
    for (const a of duel.animations ?? []) for (const c of a.channels) expect(joints.has(duel.nodes?.[c.target.node ?? -1]?.name ?? "")).toBe(true);
    const work = (glbJson("/models/clips-work.glb").animations ?? []).map((a) => a.name);
    expect(work).toContain(CLIP.chop);
    expect(work).toContain(CLIP.sitFloor);
  });
});

describe("trial by combat words v1", () => {
  it("keeps every line short, and gives no advice about a holding", () => {
    const lines = [...MARLIE_RULES, ...DUEL_WORDS.angry, DUEL_WORDS.won, DUEL_WORDS.lost, DUEL_WORDS.yielded, ...Object.values(EVENT_CALL).filter((x): x is string => !!x)];
    for (const l of lines) {
      expect(l.split(/\s+/).length, l).toBeLessThanOrEqual(15);
      expect(l, l).not.toMatch(/\b(buy|sell|trim|add to|NOK|\d+%)\b/i);
    }
  });
  it("cycles through his rules, a new one each time", () => {
    expect(ruleFor(0)).toBe(MARLIE_RULES[0]);
    expect(ruleFor(1)).not.toBe(ruleFor(0));
    expect(ruleFor(MARLIE_RULES.length)).toBe(MARLIE_RULES[0]);
    expect(ruleFor(-1)).toBe(MARLIE_RULES[MARLIE_RULES.length - 1]);
  });
});
