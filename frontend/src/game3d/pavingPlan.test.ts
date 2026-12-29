import { describe, expect, it } from "vitest";
import { BOOTHS, BOOTH_SOLID } from "./boothPlan";
import { DESK } from "./deskLogic";
import { HOURGLASS } from "./hourglassPlan";
import { COBBLE_RADIUS } from "./layout";
import { LEMON_GATE } from "./lemonGate";
import { MARKET } from "./marketPieces";
import { NPCS, NPC_SOLID_RADIUS } from "./npcs";
import { COURSE, PAVED_RECTS, PAVED_ROUNDS, clearOfPaving, courses } from "./pavingPlan";
import { PROPS } from "./props";
import { SCENERY } from "./sceneryPieces";
import { SIGN } from "./signpostLogic";
import { STANDING_TORCHES, STANDING_TORCH_SOLID } from "./standingTorchesLogic";
import { TOWNSFOLK } from "./townsfolkLogic";
import { VAULT } from "./vaultPlan";
import { PERCH, WATCH_POST } from "./watchPlan";

describe("the courtyard's paving (#597)", () => {
  it("keeps the way clear: nothing you walk round stands on the road or a side path", () => {
    const standing = [
      ...PROPS.filter((p) => p.kind !== "fountain").map((p) => ({ id: p.id, x: p.x, z: p.z, r: p.solid })),
      ...SCENERY.filter((s) => s.y === 0).map((s) => ({ id: s.id, x: s.x, z: s.z, r: s.solid })),
      ...MARKET.flatMap((m) => {
        const s = m.solid;
        if (s.kind === "circle") return [{ id: m.id, x: m.x, z: m.z, r: s.r }];
        // A box: its corners and the middles of its sides, turned with it.
        const c = Math.cos(m.yaw);
        const n = Math.sin(m.yaw);
        return [-1, 0, 1].flatMap((i) => [-1, 0, 1].map((j) => ({ id: m.id, x: m.x + i * s.hx * c + j * s.hz * n, z: m.z - i * s.hx * n + j * s.hz * c, r: 0 })));
      }),
      ...NPCS.map((n) => ({ id: n.id, x: n.x, z: n.z, r: NPC_SOLID_RADIUS })),
      ...TOWNSFOLK.map((t) => ({ id: t.id, x: t.x, z: t.z, r: 0.5 })),
      ...STANDING_TORCHES.map((t) => ({ id: t.id, x: t.x, z: t.z, r: STANDING_TORCH_SOLID })),
      ...BOOTHS.map((b) => ({ id: b.id, x: b.x, z: b.z, r: Math.hypot(BOOTH_SOLID.hx, BOOTH_SOLID.hz) })),
      { id: "sign", ...SIGN, r: 0.4 },
      { id: "watch", ...WATCH_POST, r: 0.4 },
      { id: "perch", ...PERCH, r: 0.5 },
      { id: "desk", ...DESK, r: 1.2 },
      { id: "vault", ...VAULT, r: 1.3 },
      { id: "lemon gate post", x: LEMON_GATE.x - 1.3, z: LEMON_GATE.z, r: 0.2 },
    ];
    for (const t of standing) expect(clearOfPaving(t), t.id).toBeGreaterThan(t.r);
  });

  it("both side paths leave the road at the same place, the Hourglass in the middle of its own square", () => {
    const [, market, glass] = PAVED_RECTS;
    expect(market.z).toBe(glass.z);
    expect(glass.z).toBe(HOURGLASS.z);
    expect(PAVED_ROUNDS[2]).toMatchObject({ x: HOURGLASS.x, z: HOURGLASS.z });
  });

  it("stays on the cobbles", () => {
    for (const r of PAVED_RECTS)
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) expect(Math.hypot(r.x + sx * r.hx, r.z + sz * r.hz), r.id).toBeLessThan(COBBLE_RADIUS + 0.1);
    for (const r of PAVED_ROUNDS) expect(Math.hypot(r.x, r.z) + r.r, r.id).toBeLessThan(COBBLE_RADIUS);
  });

  it("lays whole courses that cover each stretch exactly, tones alternating", () => {
    for (const r of PAVED_RECTS) {
      const slabs = courses(r);
      const length = slabs.reduce((sum, c) => sum + 2 * (r.along === "z" ? c.hz : c.hx), 0);
      expect(length, r.id).toBeCloseTo(2 * (r.along === "z" ? r.hz : r.hx), 6);
      slabs.forEach((c, i) => {
        expect(c.tone).toBe(i % 2);
        expect(Math.min(c.hx, c.hz) * 2).toBeLessThan(COURSE * 2);
      });
    }
  });
});

describe("the tidy square (#597)", () => {
  it("the watch post and the signpost face each other across the road, and the gate's flags are a matched pair", () => {
    expect(SIGN).toEqual({ x: -WATCH_POST.x, z: WATCH_POST.z });
    const flag = (id: string) => SCENERY.find((s) => s.id === id)!;
    expect(flag("flag-e").x).toBe(-flag("flag-w").x);
    expect(flag("flag-e").z).toBe(flag("flag-w").z);
  });

  it("Sal and the Hype Booth stand in one row and look the same way", () => {
    expect(BOOTHS[0].x).toBe(BOOTHS[1].x);
    expect(BOOTHS[0].yaw).toBe(BOOTHS[1].yaw);
  });
});
