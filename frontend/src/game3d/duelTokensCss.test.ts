import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { LABEL_TOKENS, TOUCH_TOKENS } from "./gameTokens";

/** #566: the duel's CSS colours are the kit's tokens as CSS variables. This keeps the two from drifting apart. */
describe("duel CSS variables match the kit tokens", () => {
  const css = readFileSync(resolve(__dirname, "../index.css"), "utf8");
  const value = (name: string) => css.match(new RegExp(`${name}:\\s*(#[0-9a-fA-F]{6})`))?.[1]?.toLowerCase();
  const pairs: [string, string][] = [
    ["--g3d-plate", LABEL_TOKENS.plate],
    ["--g3d-ink", LABEL_TOKENS.ink],
    ["--g3d-rim", LABEL_TOKENS.rim],
    ["--g3d-gold", LABEL_TOKENS.nowPlate],
    ["--g3d-outline", LABEL_TOKENS.outline],
    ["--g3d-wax", TOUCH_TOKENS.wax],
    ["--g3d-wax-deep", TOUCH_TOKENS.waxDeep],
    ["--g3d-wax-ink", TOUCH_TOKENS.waxInk],
    ["--g3d-brass", TOUCH_TOKENS.brass],
  ];
  for (const [name, token] of pairs) {
    it(`${name} is ${token}`, () => {
      expect(value(name)).toBe(token.toLowerCase());
    });
  }
});
