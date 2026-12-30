import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { ShaderLib } from "three";
import { describe, expect, it } from "vitest";
import { PAL } from "./Inked";
import { LABEL_TOKENS, SIGNBOARD_TOKENS, SIGN_LIGHT, SIGN_TEXT_PAIRS, TOUCH_TOKENS, WORLD_TOKENS, contrastRatio } from "./gameTokens";
import type { Light } from "./gameTokens";
import { namePlate, paintBoard } from "./signBoardArt";
import type { BoardState } from "./signBoardArt";
import { SIGN_PAIRS } from "./signTexture";
import { keepReadable } from "./signLight";

/** The corners of what a room's light can do to a sign: each of red, green and blue at the floor or the ceiling. */
const ENDS = [SIGN_LIGHT.floor, SIGN_LIGHT.ceiling];
const LIGHTS: Light[] = ENDS.flatMap((r) => ENDS.flatMap((g) => ENDS.map((b): Light => [r, g, b])));

function recorder() {
  const calls: { dash: number[]; width: number; stroke: string; fills: string[]; texts: string[] } = { dash: [], width: 0, stroke: "", fills: [], texts: [] };
  const state: Record<string, unknown> = {};
  const ctx = new Proxy(state, {
    get: (t, k: string) => {
      if (k === "setLineDash") return (d: number[]) => void (d.length && (calls.dash = d));
      if (k === "stroke") return () => void ((calls.width = t.lineWidth as number), (calls.stroke = t.strokeStyle as string));
      if (k === "fill") return () => void calls.fills.push(t.fillStyle as string);
      if (k === "fillText") return (s: string) => void calls.texts.push(s);
      return k in t ? t[k] : () => undefined;
    },
    set: (t, k: string, v) => ((t[k] = v), true),
  }) as unknown as CanvasRenderingContext2D;
  return { ctx, calls };
}
const drawn = (state: BoardState) => {
  const r = recorder();
  paintBoard(r.ctx, 400, 100, state, 10);
  return r.calls;
};

describe("signboard colours (#612)", () => {
  it.each([...SIGN_TEXT_PAIRS, ...SIGN_PAIRS])("%s holds 4.5:1 in the brightest and the darkest light, whatever its colour", (_n, ink, ground) => {
    for (const light of LIGHTS) expect(contrastRatio(ink, ground, light)).toBeGreaterThanOrEqual(4.5);
  });
  it("are the world's own colours, not new ones", () => {
    const T = SIGNBOARD_TOKENS;
    expect([T.ground, T.edge, T.small, T.fogGround, T.fogEdge, T.stone, T.stoneEdge]).toEqual([PAL.timberDark, PAL.timberLight, PAL.sand, PAL.iron, PAL.slate, PAL.slate, PAL.slateDark]);
    expect([T.ink, T.fogInk, T.nowEdge, T.stoneInk]).toEqual([TOUCH_TOKENS.waxInk, WORLD_TOKENS.mist, LABEL_TOKENS.nowPlate, LABEL_TOKENS.ink]);
  });
  it("the floating tags in index.css use the same tokens", () => {
    const css = readFileSync(resolve(__dirname, "../index.css"), "utf8");
    const rule = (sel: string) => css.split("\n").find((l) => l.startsWith(`${sel} {`)) ?? "";
    for (const c of [SIGNBOARD_TOKENS.ink, SIGNBOARD_TOKENS.ground, SIGNBOARD_TOKENS.edge]) expect(rule(".g3d-worldtag.world")).toContain(c);
    for (const c of [SIGNBOARD_TOKENS.fogInk, SIGNBOARD_TOKENS.fogGround, SIGNBOARD_TOKENS.fogEdge]) expect(rule(".g3d-worldtag.world.fog")).toContain(c);
    expect(rule(".g3d-worldtag.world.now")).toContain(SIGNBOARD_TOKENS.nowEdge);
  });
});

describe("signboard state is a shape, not only a colour", () => {
  it("only an unknown board has a dashed edge", () => {
    expect(drawn("unknown").dash.length).toBeGreaterThan(0);
    expect(drawn("known").dash).toEqual([]);
    expect(drawn("facing").dash).toEqual([]);
  });
  it("the board you face has an edge twice as thick", () => {
    expect(drawn("facing").width).toBe(drawn("known").width * 2);
  });
  it("an unknown board you face keeps its dashes and gets the thick gold edge", () => {
    const both = drawn("unknown-facing");
    expect(both.dash.length).toBeGreaterThan(0);
    expect(both.width).toBe(drawn("unknown").width * 2);
    expect(both.stroke).toBe(SIGNBOARD_TOKENS.nowEdge);
  });
  it("a name plate prints exactly the rows it is given", () => {
    const { ctx, calls } = recorder();
    namePlate(256, 96, [{ text: "Vault ?", y: 48, size: 46 }], true)(ctx);
    expect(calls.texts).toEqual(["Vault ?"]);
    expect(calls.dash.length).toBeGreaterThan(0);
  });
});

describe("signboard light", () => {
  it("three's Lambert shader still has the line the clamp hooks on to", () => {
    const shader = { fragmentShader: ShaderLib.lambert.fragmentShader };
    keepReadable(shader);
    expect(shader.fragmentShader).toContain("outgoingLight = clamp(");
    expect(shader.fragmentShader.indexOf("outgoingLight = clamp(")).toBeGreaterThan(shader.fragmentShader.indexOf("vec3 outgoingLight"));
  });
  it("no painted sign in the world is unlit any more", () => {
    // The sky backdrop, the soft shadow under a figure and the sparks are not signs.
    const allowed = new Set(["Backdrop.tsx", "BlobShadow.tsx", "Embers.tsx"]);
    const unlit = readdirSync(__dirname).filter((f) => f.endsWith(".tsx") && !allowed.has(f) && /<meshBasicMaterial[^>]*\bmap=/.test(readFileSync(resolve(__dirname, f), "utf8")));
    expect(unlit).toEqual([]);
  });
});
