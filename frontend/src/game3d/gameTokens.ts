/**
 * Text tokens for the 3D world, in one place. The world is dark painted wood with warm cream letters (SIGNBOARD_TOKENS,
 * WOOD_TOKENS); this cream tag is kept for small painted things inside the drawings. The unit test checks every
 * text/plate pair for 4.5:1 or better.
 */
export const LABEL_TOKENS = {
  /** Cream parchment plate and its ink. */
  plate: "#F6EFE0",
  ink: "#2a1a06",
  rim: "#8a6a32",
  /** Fog (unknown) plate: a greyer parchment with a dashed rim. Never carries a number. */
  fogPlate: "#d9d4c8",
  fogInk: "#2e2d38",
  fogRim: "#6b6e8a",
  /** The thing you face: a gold plate so it stands out from the rest. */
  nowPlate: "#f2d27a",
  nowInk: "#2a1a06",
  /** The Stitch outline round every plate. */
  outline: "#26253B",
  /** Softer ink for a name or caption under a big number on a plate. */
  soft: "#5a4a30",
} as const;

/** The Town Hall's torches and ceiling (#573): warm light and a still flame, the same on every torch. Ornament, never a verdict. */
export const HALL_TOKENS = {
  torchLight: "#ffb36b",
  flame: "#f59a3b",
  flameCore: "#ffe08a",
  ceiling: "#8d6b45",
} as const;

/** A holding's library room (#610): panelling, plaster, floorboards and daylight. The same for every holding, so never a verdict. */
export const LIBRARY_TOKENS = {
  plaster: "#d8c6a4",
  panel: "#8d6142",
  floor: "#7a5638",
  floorSeam: "#5e4029",
  rugTrim: "#c79a3a",
  daylight: "#bfe6ee",
} as const;

/**
 * World colours the practice yard's storm and fog use (#495), in one place. `mist` is the same pale mist the price post,
 * the lanterns and an unsurveyed tower already draw. The storm ground is the yard's grass and paddock
 * (`LAND_COLOURS`) greyed by one step, as a field under cloud; never red, never a good-or-bad green.
 */
export const WORLD_TOKENS = {
  mist: "#cfd6dc",
  /** Fired brick, for the wall stone's brick chip (#550): a material, not a verdict colour. */
  brick: "#a5523a",
  stormGrass: "#66805a",
  stormPaddock: "#75876a",
} as const;

/** The courtyard's paving (#597): two close tones of pale stone and a darker kerb, on the cobbles. Ground, never a verdict. */
export const PAVING_TOKENS = {
  slab: "#c9bfab",
  slabAlt: "#bfb49f",
  kerb: "#857c70",
} as const;

/**
 * The touch controls (#485): a brass compass rose (the stick) and a red wax seal with cream letters (the action). Brass and
 * wax are ornament; the seal's word and the rose's shape carry the meaning, never the colour.
 */
export const TOUCH_TOKENS = {
  /** The rose's see-through ground, so the scene shows through it. */
  roseGround: "rgb(18 13 8 / 0.45)",
  /** A soft shadow drawn in the art (not a CSS filter, which would repaint on every thumb move). */
  shadow: "rgb(0 0 0 / 0.35)",
  brass: "#c9a653",
  brassDeep: "#8a6a32",
  brassLight: "#f2d27a",
  wax: "#7a1f14",
  waxDeep: "#4e120b",
  waxInk: "#fbe9c2",
  outline: "#26253B",
} as const;

/**
 * The windows that open from the world (Sal's counter, the Hype Booth): timber, cloth and wall stone, flat like the toon
 * models. Ornament only: cloth and timber never say how a company is doing. Text always sits on a `LABEL_TOKENS` plate.
 */
export const WINDOW_TOKENS = {
  timber: "#8a5432",
  timberDark: "#58321c",
  timberLight: "#b07a45",
  /** The shade inside a stall, behind the goods. */
  shade: "#6b4128",
  teal: "#0ca5b0",
  tealDark: "#075960",
  yellow: "#e6b93a",
  yellowDark: "#8f6a12",
  cream: "#eee4d3",
  slate: "#a3a6c0",
  slateDark: "#6b6e8a",
  iron: "#3b3a45",
  brass: "#c79a3a",
  sack: "#e2c27a",
  leather: "#a5623a",
  /** Where you write: a clean sheet on the plate. */
  paper: "#fffdf6",
  /** What you see through an open gate. */
  sky: "#bfe6ee",
} as const;

/**
 * Every sign that stands in the 3D world (#612): dark painted timber with warm cream letters, so it belongs to the shelf, tower
 * or stall it hangs on instead of popping out as a white board. The windows wear it too (#615). A material, never a
 * verdict: a weak holding wears the same board as a strong one. The colours are the palette's own (`PAL` in Inked.tsx).
 */
export const SIGNBOARD_TOKENS = {
  ground: "#58321c",
  ink: "#fbe9c2",
  small: "#e2c27a",
  edge: "#b07a45",
  /** The thing you face: the same board, a gold edge twice as thick. */
  nowEdge: "#f2d27a",
  /** Unknown: iron with a dashed edge. The dashes and the words say it; the colour only helps. */
  fogGround: "#3b3a45",
  fogInk: "#cfd6dc",
  fogEdge: "#a3a6c0",
  stone: "#a3a6c0",
  stoneInk: "#2a1a06",
  stoneEdge: "#6b6e8a",
} as const;

/** Bare lines of a drawing that sits straight on the wood (an arrow, a wire, a flag pole). */
export const ON_WOOD = SIGNBOARD_TOKENS.small;

/** The two darker steps of the signs' wood, for the windows (#615): the ground behind the boards, and a field or card let into one. */
export const WOOD_TOKENS = {
  deep: "#3d2212",
  well: "#2c180c",
  /** Letters on anything gold: what you press or picked. */
  nowInk: LABEL_TOKENS.nowInk,
} as const;

/** How dark and how bright the room may make a sign, as a share of its painted colour (see SignMaterial.tsx). */
export const SIGN_LIGHT = { floor: 0.7, ceiling: 1 } as const;

/** Text on a world sign. Kept apart because these must also hold in the darkest light a room can put on them. */
export const SIGN_TEXT_PAIRS: ReadonlyArray<readonly [string, string, string]> = [
  ["signboard letters", SIGNBOARD_TOKENS.ink, SIGNBOARD_TOKENS.ground],
  ["signboard small print", SIGNBOARD_TOKENS.small, SIGNBOARD_TOKENS.ground],
  ["unknown signboard", SIGNBOARD_TOKENS.fogInk, SIGNBOARD_TOKENS.fogGround],
  ["cut stone", SIGNBOARD_TOKENS.stoneInk, SIGNBOARD_TOKENS.stone],
];

/** The (ink, plate) pairs the tokens promise are readable. */
export const LABEL_PAIRS: ReadonlyArray<readonly [string, string, string]> = [
  ["plate", LABEL_TOKENS.ink, LABEL_TOKENS.plate],
  ["fog", LABEL_TOKENS.fogInk, LABEL_TOKENS.fogPlate],
  ["now", LABEL_TOKENS.nowInk, LABEL_TOKENS.nowPlate],
  ["seal", TOUCH_TOKENS.waxInk, TOUCH_TOKENS.wax],
  ["window caption", SIGNBOARD_TOKENS.small, SIGNBOARD_TOKENS.ground],
  ["window ground", SIGNBOARD_TOKENS.small, WOOD_TOKENS.deep],
  ["window field", SIGNBOARD_TOKENS.small, WOOD_TOKENS.well],
  ["counter lip and buttons", SIGNBOARD_TOKENS.ink, WINDOW_TOKENS.timber],
  ...SIGN_TEXT_PAIRS,
];

function channel(v: number): number {
  const c = v / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

/** A light on a colour: how much of its red, green and blue comes back. */
export type Light = readonly [number, number, number];
const FULL: Light = [1, 1, 1];

function luminance(hex: string, light: Light): number {
  const h = hex.replace("#", "");
  const n = parseInt(h, 16);
  return 0.2126 * light[0] * channel((n >> 16) & 255) + 0.7152 * light[1] * channel((n >> 8) & 255) + 0.0722 * light[2] * channel(n & 255);
}

/** WCAG contrast ratio of two `#rrggbb` colours, 1 to 21, optionally both under the same light. */
export function contrastRatio(a: string, b: string, light: Light = FULL): number {
  const la = luminance(a, light);
  const lb = luminance(b, light);
  const [hi, lo] = la >= lb ? [la, lb] : [lb, la];
  return (hi + 0.05) / (lo + 0.05);
}
