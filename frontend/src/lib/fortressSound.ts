import type { FortressSiegeLevel } from "./types";

/**
 * Optional ambience for the Fortress (F33, G7b). OFF by default and only ever
 * started by the person pressing the Sound button, so no browser autoplay rule
 * is fought and nothing makes noise unasked. It is synthesized in the browser
 * (filtered noise, no audio files, no network) and follows the stored weather.
 * It carries no information a sighted reader lacks and rewards nothing.
 */

export interface SoundProfile {
  /** Filter type for the noise bed. */
  filter: "lowpass" | "bandpass";
  /** Filter centre/cut-off in Hz. */
  freq: number;
  /** Master level 0-1 before the safety cap. */
  gain: number;
  /** Slow swell: LFO rate in Hz (0 = none) and depth as a share of gain. */
  swellHz: number;
  swellDepth: number;
}

/** Hard ceiling for the master level, so even a wrong profile cannot be loud. */
export const MAX_MASTER_GAIN = 0.12;

/** Soft wind when calm, a fuller roar as the weather turns, a low rumble in a siege. */
export function soundProfile(level: FortressSiegeLevel | null | undefined): SoundProfile {
  switch (level) {
    case "calm":
      return { filter: "lowpass", freq: 420, gain: 0.05, swellHz: 0.12, swellDepth: 0.35 };
    case "gathering":
      return { filter: "bandpass", freq: 900, gain: 0.08, swellHz: 0.2, swellDepth: 0.45 };
    case "besieged":
      return { filter: "lowpass", freq: 240, gain: 0.11, swellHz: 0.32, swellDepth: 0.55 };
    default:
      return { filter: "lowpass", freq: 300, gain: 0.03, swellHz: 0, swellDepth: 0 };
  }
}

export function cappedGain(gain: number): number {
  if (!Number.isFinite(gain) || gain < 0) return 0;
  return Math.min(MAX_MASTER_GAIN, gain);
}

export function soundSupported(): boolean {
  return typeof window !== "undefined" && typeof window.AudioContext === "function";
}

export interface Ambience {
  setWeather: (level: FortressSiegeLevel | null | undefined) => void;
  /** One short cue over the bed (#498). Only reachable while the ambience runs, so only when the player turned sound on. */
  cue: (kind: CueKind) => void;
  stop: () => void;
}

/**
 * The yard's one-shot cues (#498), made by code like the bed: no files. Each is a short burst of tone or filtered noise
 * with a fast attack and a decay; none is longer than a second, and none is louder than the bed's own ceiling.
 * - thud: a low sine that drops in pitch, with a dull knock of noise (stone settling).
 * - water: noise through a band that sweeps up (water pouring into the ditch).
 * - clink: two mid, inharmonic tones, twice, the second softer (a weight set on the scale's pan). Kept mid and soft on
 *   purpose, so it reads as the pan, not a till's "ka-ching" for a bargain (game-designer review).
 * - page: a short high hiss that sweeps up (a page turning).
 */
export type CueKind = "thud" | "water" | "clink" | "page";

export interface CueSpec {
  /** Tones: start and end frequency in Hz (a drop or a rise), and each one's share of the gain. */
  tones: { from: number; to: number; share: number }[];
  /** Noise: band-pass filter swept from one centre to another (Hz), and its share of the gain. Share 0 means none. */
  noise: { from: number; to: number; q: number; share: number };
  /** Peak level before the cap. */
  gain: number;
  /** Attack and total length, in seconds. */
  attack: number;
  length: number;
  /** Strike again this many seconds later at this share of the level (the clink's second coin); 0 for none. */
  echoAt: number;
  echoShare: number;
}

/** No cue is ever louder than this, under the bed's own ceiling. */
export const MAX_CUE_GAIN = 0.1;

export const CUE_SPECS: Record<CueKind, CueSpec> = {
  thud: { tones: [{ from: 95, to: 45, share: 1 }], noise: { from: 300, to: 120, q: 0.8, share: 0.5 }, gain: 0.09, attack: 0.005, length: 0.45, echoAt: 0, echoShare: 0 },
  water: { tones: [], noise: { from: 450, to: 1500, q: 2.5, share: 1 }, gain: 0.06, attack: 0.08, length: 0.9, echoAt: 0, echoShare: 0 },
  clink: {
    tones: [
      { from: 1150, to: 1150, share: 0.65 },
      { from: 1780, to: 1780, share: 0.35 },
    ],
    noise: { from: 0, to: 0, q: 1, share: 0 },
    gain: 0.05,
    attack: 0.002,
    length: 0.35,
    echoAt: 0.11,
    echoShare: 0.45,
  },
  page: { tones: [], noise: { from: 2200, to: 5200, q: 1.2, share: 1 }, gain: 0.04, attack: 0.02, length: 0.22, echoAt: 0, echoShare: 0 },
};

/** The level a cue peaks at: its spec's gain, capped, so even a wrong spec cannot be loud. */
export function cueGain(kind: CueKind): number {
  const g = CUE_SPECS[kind].gain;
  if (!Number.isFinite(g) || g < 0) return 0;
  return Math.min(MAX_CUE_GAIN, g);
}

/** Plays one cue on a running context. Every node is let go when the cue ends. */
function playCue(ctx: AudioContext, kind: CueKind, noiseBuffer: AudioBuffer, bus: AudioNode) {
  const spec = CUE_SPECS[kind];
  const strike = (at: number, level: number) => {
    const t0 = ctx.currentTime + at;
    const end = t0 + spec.length;
    const env = ctx.createGain();
    env.gain.setValueAtTime(0, t0);
    env.gain.linearRampToValueAtTime(level, t0 + spec.attack);
    env.gain.exponentialRampToValueAtTime(0.0001, end);
    env.connect(bus);
    for (const tone of spec.tones) {
      const osc = ctx.createOscillator();
      const share = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(tone.from, t0);
      if (tone.to !== tone.from) osc.frequency.exponentialRampToValueAtTime(tone.to, end);
      share.gain.value = tone.share;
      osc.connect(share);
      share.connect(env);
      osc.start(t0);
      osc.stop(end + 0.02);
    }
    if (spec.noise.share > 0) {
      const src = ctx.createBufferSource();
      const band = ctx.createBiquadFilter();
      const share = ctx.createGain();
      src.buffer = noiseBuffer;
      band.type = "bandpass";
      band.Q.value = spec.noise.q;
      band.frequency.setValueAtTime(spec.noise.from, t0);
      band.frequency.exponentialRampToValueAtTime(spec.noise.to, end);
      share.gain.value = spec.noise.share;
      src.connect(band);
      band.connect(share);
      share.connect(env);
      src.start(t0);
      src.stop(end + 0.02);
    }
  };
  const level = cueGain(kind);
  strike(0, level);
  if (spec.echoAt > 0) strike(spec.echoAt, level * spec.echoShare);
}

/** Start the ambience. Call only from a user gesture. Returns null if the
 * browser has no Web Audio (the caller then hides the control). */
export function startAmbience(level: FortressSiegeLevel | null | undefined): Ambience | null {
  if (!soundSupported()) return null;
  let ctx: AudioContext;
  try {
    ctx = new window.AudioContext();
  } catch {
    return null;
  }

  // Two seconds of white noise, looped.
  const length = ctx.sampleRate * 2;
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1;
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.loop = true;

  const filter = ctx.createBiquadFilter();
  const master = ctx.createGain();
  master.gain.value = 0;
  const lfo = ctx.createOscillator();
  const lfoDepth = ctx.createGain();
  lfo.connect(lfoDepth);
  lfoDepth.connect(master.gain);
  source.connect(filter);
  filter.connect(master);
  master.connect(ctx.destination);
  // The cues have their own bus beside the bed, so turning sound off fades a cue that is still ringing instead of cutting it.
  const cueBus = ctx.createGain();
  cueBus.gain.value = 1;
  cueBus.connect(ctx.destination);

  const apply = (l: FortressSiegeLevel | null | undefined, fade: number) => {
    const p = soundProfile(l);
    const g = cappedGain(p.gain);
    const t = ctx.currentTime;
    filter.type = p.filter;
    filter.frequency.setTargetAtTime(p.freq, t, 0.4);
    master.gain.setTargetAtTime(g, t, fade);
    lfo.frequency.setTargetAtTime(p.swellHz, t, 0.4);
    lfoDepth.gain.setTargetAtTime(g * p.swellDepth, t, 0.4);
  };

  source.start();
  lfo.start();
  void ctx.resume();
  apply(level, 1.2); // fade in, no sudden noise

  return {
    setWeather: (l) => apply(l, 0.8),
    cue: (kind) => {
      try {
        playCue(ctx, kind, buffer, cueBus);
      } catch {
        /* a closed context: the sound was just turned off */
      }
    },
    stop: () => {
      const t = ctx.currentTime;
      master.gain.setTargetAtTime(0, t, 0.25);
      cueBus.gain.setTargetAtTime(0, t, 0.1);
      window.setTimeout(() => {
        try {
          source.stop();
          lfo.stop();
          void ctx.close();
        } catch {
          /* already stopped */
        }
      }, 900);
    },
  };
}
