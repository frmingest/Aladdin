import { describe, expect, it, vi } from "vitest";
import { CUE_SPECS, MAX_CUE_GAIN, MAX_MASTER_GAIN, cueGain, type CueKind } from "../lib/fortressSound";
import { PAGE_CUE_DELAY_MS, yardCues } from "./soundPlan";

const KINDS = Object.keys(CUE_SPECS) as CueKind[];

describe("the yard's one-shot cues (#498)", () => {
  it("are the spec's four: stone thud, water, scale clink, page turn", () => {
    expect(KINDS.sort()).toEqual(["clink", "page", "thud", "water"]);
  });

  it("are short and quiet: under a second, never louder than the weather bed's ceiling", () => {
    expect(MAX_CUE_GAIN).toBeLessThanOrEqual(MAX_MASTER_GAIN);
    for (const k of KINDS) {
      const s = CUE_SPECS[k];
      expect(s.length + s.echoAt, k).toBeLessThanOrEqual(1);
      expect(cueGain(k), k).toBeGreaterThan(0);
      expect(cueGain(k), k).toBeLessThanOrEqual(MAX_CUE_GAIN);
      expect(s.attack, k).toBeLessThan(s.length);
      expect(s.tones.length + (s.noise.share > 0 ? 1 : 0), `${k} makes some sound`).toBeGreaterThan(0);
    }
  });

  it("the tower rising is a stone thud", () => {
    expect(yardCues({ kind: "rise" })).toEqual([{ cue: "thud", atMs: 0 }]);
  });

  it("the walls thud when the second storm turns them brick, not only when they turn granite (bad news is not silent)", () => {
    expect(yardCues({ kind: "brick" })).toEqual([{ cue: "thud", atMs: 0 }]);
  });

  it("each right check sounds what the world does: stone walls, water in the moat, coins on the scale", () => {
    expect(yardCues({ kind: "check", beat: "walls", right: true, page: "held" })).toEqual([{ cue: "thud", atMs: 0 }]);
    expect(yardCues({ kind: "check", beat: "moat", right: true, page: "held" })).toEqual([{ cue: "water", atMs: 0 }]);
    expect(yardCues({ kind: "check", beat: "price", right: true, page: "held" })).toEqual([{ cue: "clink", atMs: 0 }]);
    // No cue for the storm's right answer: a cheer would make a price drop sound like a win.
    expect(yardCues({ kind: "check", beat: "storm", right: true, page: "held" })).toEqual([]);
  });

  it("a new page turns once, after the world's cue; a page already held never turns again", () => {
    expect(yardCues({ kind: "check", beat: "moat", right: true, page: "new" })).toEqual([
      { cue: "water", atMs: 0 },
      { cue: "page", atMs: PAGE_CUE_DELAY_MS },
    ]);
    expect(yardCues({ kind: "check", beat: "storm", right: true, page: "new" })).toEqual([{ cue: "page", atMs: 0 }]);
    expect(yardCues({ kind: "why", page: "new" })).toEqual([{ cue: "page", atMs: 0 }]);
    expect(yardCues({ kind: "why", page: "held" })).toEqual([]);
  });

  it("the page turn starts after the world's cue has mostly faded, so two sounds never start together", () => {
    for (const k of ["thud", "water", "clink"] as const) expect(PAGE_CUE_DELAY_MS / 1000, k).toBeGreaterThanOrEqual(CUE_SPECS[k].length / 2);
  });

  it("a wrong pick makes no sound at all (no sound of failure)", () => {
    for (const beat of ["walls", "moat", "price", "storm"] as const) {
      expect(yardCues({ kind: "check", beat, right: false, page: "locked" })).toEqual([]);
    }
  });
});

/** A stand-in for Web Audio that records what a cue builds, so the cue code runs here without a sound card. */
class FakeParam {
  value = 0;
  calls: [string, number, number][] = [];
  setValueAtTime(v: number, t: number) { this.calls.push(["set", v, t]); }
  linearRampToValueAtTime(v: number, t: number) { this.calls.push(["lin", v, t]); }
  exponentialRampToValueAtTime(v: number, t: number) {
    // The real Web Audio throws on a ramp to or from zero.
    if (v <= 0) throw new RangeError("exponential ramp to 0");
    this.calls.push(["exp", v, t]);
  }
  setTargetAtTime() {}
}
class FakeNode {
  connect() {}
}
class FakeCtx {
  static last: FakeCtx | null = null;
  currentTime = 0;
  sampleRate = 8000;
  destination = new FakeNode();
  started: string[] = [];
  peaks: number[] = [];
  constructor() { FakeCtx.last = this; }
  createBuffer(_c: number, n: number) { return { getChannelData: () => new Float32Array(n) }; }
  createBufferSource() { return Object.assign(new FakeNode(), { buffer: null, loop: false, start: () => this.started.push("noise"), stop() {} }); }
  createBiquadFilter() { return Object.assign(new FakeNode(), { type: "", frequency: new FakeParam(), Q: new FakeParam() }); }
  createGain() {
    const gain = new FakeParam();
    const orig = gain.linearRampToValueAtTime.bind(gain);
    gain.linearRampToValueAtTime = (v: number, t: number) => { this.peaks.push(v); orig(v, t); };
    return Object.assign(new FakeNode(), { gain });
  }
  createOscillator() { return Object.assign(new FakeNode(), { type: "", frequency: new FakeParam(), start: () => this.started.push("tone"), stop() {} }); }
  resume() { return Promise.resolve(); }
  close() { return Promise.resolve(); }
}

describe("playing a cue through Web Audio (#498)", () => {
  it("builds each cue without an error, and never peaks over the cue ceiling", async () => {
    const { startAmbience } = await import("../lib/fortressSound");
    vi.stubGlobal("window", { AudioContext: FakeCtx, setTimeout: () => 0 });
    try {
      const a = startAmbience("calm");
      expect(a).not.toBeNull();
      const ctx = FakeCtx.last!;
      for (const k of KINDS) {
        const before = ctx.started.length;
        a!.cue(k);
        expect(ctx.started.length, k).toBeGreaterThan(before);
      }
      expect(Math.max(...ctx.peaks)).toBeLessThanOrEqual(MAX_CUE_GAIN);
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
