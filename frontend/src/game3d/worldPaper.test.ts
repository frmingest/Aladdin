import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { LABEL_TOKENS, SIGNBOARD_TOKENS, WINDOW_TOKENS, WOOD_TOKENS } from "./gameTokens";

/** The windows' dark wood follows the kit's tokens, and everything written on it can be read (#589, dark since #615). */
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

describe("the world's dark wood", () => {
  it.each([
    ["--c-background", WOOD_TOKENS.deep], ["--c-surface", SIGNBOARD_TOKENS.ground], ["--c-raised", WOOD_TOKENS.well], ["--c-ink", SIGNBOARD_TOKENS.ink], ["--c-ink-muted", SIGNBOARD_TOKENS.small], ["--c-border", SIGNBOARD_TOKENS.edge],
  ])("%s is the kit's own colour", (name, token) => expect(rgb(name)).toEqual(fromHex(token)));

  it.each([["--wp-line", LABEL_TOKENS.outline], ["--wp-now", LABEL_TOKENS.nowPlate], ["--wp-now-ink", WOOD_TOKENS.nowInk], ["--wp-edge", SIGNBOARD_TOKENS.edge], ["--wp-sack", WINDOW_TOKENS.sack], ["--wp-timber", WINDOW_TOKENS.timber], ["--wp-fog", SIGNBOARD_TOKENS.fogGround], ["--wp-fog-ink", SIGNBOARD_TOKENS.fogInk], ["--wp-fog-rim", SIGNBOARD_TOKENS.fogEdge]])("%s is the kit's own colour", (name, token) =>
    expect(hexOf(name)).toBe(token.toLowerCase()));

  const papers = ["--c-background", "--c-surface", "--c-raised"];
  it.each(["--c-ink", "--c-ink-muted", "--c-ink-faint", "--c-accent", "--c-positive", "--c-negative", "--c-caution"])("%s reads on every paper", (ink) => {
    for (const p of papers) expect(contrast(rgb(ink), rgb(p)), p).toBeGreaterThanOrEqual(4.5);
  });
  it.each(["positive", "negative", "caution", "accent"])("%s reads on its own patch", (n) => expect(contrast(rgb(`--c-${n}`), rgb(`--c-${n}-subtle`))).toBeGreaterThanOrEqual(4.5));

  it("the number on the strongest correlation square can be read", () => {
    const heat = Number(css.match(/--heat: ([\d.]+);/)![1]) * 0.85; // 0.85: the fill of a full correlation, PortfolioRiskPage
    for (const pole of ["--c-positive", "--c-negative"]) {
      const cell = rgb(pole).map((v, i) => v * heat + rgb("--c-surface")[i] * (1 - heat)) as [number, number, number];
      expect(contrast(rgb("--c-ink"), cell), pole).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("anything on gold switches to the dark letters: cream on gold cannot be read", () => {
    const files = ["../world-paper.css", "windows/panels/panels.css", "windows/worldWindow.css", "windows/pages/hall.css", "windows/pages/worldPages.css"];
    const bad: string[] = [];
    for (const f of files) {
      const text = readFileSync(resolve(__dirname, f), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
      for (const [, sel, body] of text.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
        if (/background: var\(--(wp-now|ww-now|g3d-gold)\)/.test(body) && !/::before|> i\s*$/.test(sel) && !/color: var\(--(wp|ww)-now-ink\)/.test(body)) bad.push(`${f}: ${sel.trim()}`);
      }
    }
    expect(bad).toEqual([]);
  });

  it("only dresses a framed page or a panel of the world, never the normal app", () => {
    const rules = css.replace(/\/\*[\s\S]*?\*\//g, "").split("}").map((r) => r.split("{")[0].trim()).filter((s) => s && !s.startsWith("@"));
    for (const r of rules) for (const s of r.split(/,(?![^(]*\))/)) expect(s.trim(), s).toMatch(/data-world|\.g3d-|\.world-sample/);
  });
});
