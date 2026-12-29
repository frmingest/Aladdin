import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { LABEL_TOKENS, WINDOW_TOKENS } from "./gameTokens";

/** The parchment follows the kit's tokens, and everything written on it can be read (2026-12-29, #589). */
const css = readFileSync(resolve(__dirname, "../world-paper.css"), "utf8");
const rgb = (name: string): number[] => css.match(new RegExp(`${name}:\\s*(\\d+) (\\d+) (\\d+);`))!.slice(1, 4).map(Number);
const hexOf = (name: string) => css.match(new RegExp(`${name}:\\s*(#[0-9a-fA-F]{6})`))![1].toLowerCase();
const fromHex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const lum = (c: number[]) => {
  const [r, g, b] = c.map((v) => (v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: number[], b: number[]) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

describe("the world's parchment", () => {
  it.each([
    ["--c-background", WINDOW_TOKENS.cream], ["--c-surface", LABEL_TOKENS.plate], ["--c-ink", LABEL_TOKENS.ink], ["--c-border", LABEL_TOKENS.rim],
  ])("%s is the kit's own colour", (name, token) => expect(rgb(name)).toEqual(fromHex(token)));

  it.each([["--wp-line", LABEL_TOKENS.outline], ["--wp-now", LABEL_TOKENS.nowPlate], ["--wp-sack", WINDOW_TOKENS.sack], ["--wp-timber", WINDOW_TOKENS.timber], ["--wp-fog", LABEL_TOKENS.fogPlate], ["--wp-fog-ink", LABEL_TOKENS.fogInk], ["--wp-fog-rim", LABEL_TOKENS.fogRim]])("%s is the kit's own colour", (name, token) =>
    expect(hexOf(name)).toBe(token.toLowerCase()));

  const papers = ["--c-background", "--c-surface", "--c-raised"];
  it.each(["--c-ink", "--c-ink-muted", "--c-ink-faint", "--c-accent", "--c-positive", "--c-negative", "--c-caution"])("%s reads on every paper", (ink) => {
    for (const p of papers) expect(contrast(rgb(ink), rgb(p)), p).toBeGreaterThanOrEqual(4.5);
  });
  it.each(["positive", "negative", "caution", "accent"])("%s reads on its own pale patch", (n) => expect(contrast(rgb(`--c-${n}`), rgb(`--c-${n}-subtle`))).toBeGreaterThanOrEqual(4.5));

  it("only dresses a framed page or a panel of the world, never the normal app", () => {
    const rules = css.replace(/\/\*[\s\S]*?\*\//g, "").split("}").map((r) => r.split("{")[0].trim()).filter((s) => s && !s.startsWith("@"));
    for (const r of rules) for (const s of r.split(/,(?![^(]*\))/)) expect(s.trim(), s).toMatch(/data-world|\.g3d-|\.world-sample/);
  });
});
