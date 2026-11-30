/**
 * The practice yard's layout (starter level, #493). Pure data and maths: no three.js, no React.
 *
 * The yard reuses a holding land's layout (same gate, same arrival spot, the tower on the same centre pad, the price post in
 * the same corner) with no survey lanterns and no records house, so it adds no new art place. Only one area is drawn at a
 * time, so the yard sits at the origin like a land. Local frame: x east, z south; you arrive at the south gate looking north.
 */
import { GATE_LEAVE_RANGE, GATE_RANGE, GATE_STONE, LAND_GATE, LAND_SPAWN, LAND_TOWER, PRICE_POST, WORKPLACE } from "./holdingLandLogic";
import { WORLD_TOKENS } from "./gameTokens";
import { NPCS, yawToward } from "./npcs";
import { PIP } from "./practiceCompanyV1";
import type { PracticeLand, PracticeWall } from "./practiceCompanyV1";
import type { Npc } from "./npcs";
import { SIZE_HEIGHT, WALL_LOOK } from "./towerLook";
import { strengthOf } from "./stateToWorld";
import type { TowerView } from "./stateToWorld";
import type { GuideMark } from "./guideQuests";

/** The ground: the same hedge ring as a land of the small size. */
export const YARD_RADIUS = 17.5;
export const YARD_SPAWN = LAND_SPAWN;
export const YARD_GATE = LAND_GATE;
export const YARD_GATE_RANGE = GATE_RANGE;
export const YARD_GATE_LEAVE_RANGE = GATE_LEAVE_RANGE;
/** The empty pad in the middle, where the tower rises. */
export const YARD_PAD = { x: WORKPLACE.x, z: WORKPLACE.z, r: 2.6 } as const;
export const YARD_STONE = GATE_STONE;
export const YARD_PRICE_POST = PRICE_POST;

/** Sal's practice counter, east of the pad and facing the arrival spot, so it is in view as you come in. */
export const COUNTER_AT = { x: 5, z: 2 } as const;
export const COUNTER_YAW = yawToward(COUNTER_AT, YARD_SPAWN);
export const COUNTER_RANGE = 3.0;
export const COUNTER_LEAVE_RANGE = 4.2;

export function nearCounter(p: { x: number; z: number }, range: number = COUNTER_RANGE): boolean {
  return Math.hypot(COUNTER_AT.x - p.x, COUNTER_AT.z - p.z) <= range;
}

/**
 * Barren and Marlie west of the path, behind the gate stone and in the arrival view (further out they stood off the screen's
 * edge), turned to greet you at the arrival spot. Figures only: in the yard they speak in the plates.
 */
const ADVISOR_AT: Record<Npc["id"], { x: number; z: number }> = {
  oracle: { x: -3.4, z: 5 },
  partner: { x: -5, z: 3.6 },
};
export const YARD_ADVISORS: readonly Npc[] = NPCS.map((n) => {
  const at = ADVISOR_AT[n.id];
  return { ...n, x: at.x, z: at.z, facing: yawToward(at, YARD_SPAWN) };
});

/** The quest diamond over Sal's counter roof (the courtyard's own mark look). */
export const COUNTER_MARK: GuideMark = { key: "practice-counter", x: COUNTER_AT.x, y: 4.1, z: COUNTER_AT.z, size: 1 };

/** Where you knock on the walls and fill the moat (#494): anywhere round the tower, out to just past the fact cards. */
export const STATION_RANGE = 7.5;
export const STATION_LEAVE_RANGE = 8.5;
export function nearStation(p: { x: number; z: number }, range: number = STATION_RANGE): boolean {
  return Math.hypot(YARD_PAD.x - p.x, YARD_PAD.z - p.z) <= range;
}

/**
 * The notice board with the four fact cards (beat 3): two posts either side of the path with the cards hung between them,
 * above head height, so it is in the middle of the view from the arrival spot on a wide screen and on a portrait phone, and
 * you walk under it. (By the moat the numbers were too small to read; beside the path a phone cut off half the cards.)
 */
export const PLANK_AT = { x: 0, z: 4.8 } as const;
export const PLANK_YAW = yawToward(PLANK_AT, YARD_SPAWN);
/** Card width, the gap between card centres across a row, and the two rows' heights. */
export const FACT_CARD_W = 1.35;
export const FACT_CARD_STEP = 1.45;
export const FACT_CARD_ROWS = [3.2, 2.55] as const;

/**
 * The plate that says the tower's walls and moat in words, west of the path in front of the moat, and far enough west that
 * the notice board's post does not cut it from the arrival view (playtest, #494).
 */
export const TOWER_PLATE_AT = { x: -3.0, z: 1.6 } as const;

/** The reading lectern with the Book of Wisdom, by the gate on the west of the path (#494). */
export const LECTERN_AT = { x: -2.6, z: 11.8 } as const;
// Turned to the tower: you read it walking back towards the gate (its sign has words on both faces).
export const LECTERN_YAW = yawToward(LECTERN_AT, YARD_PAD);
export const LECTERN_RANGE = 1.8;
export const LECTERN_LEAVE_RANGE = 2.6;
export function nearLectern(p: { x: number; z: number }, range: number = LECTERN_RANGE): boolean {
  return Math.hypot(LECTERN_AT.x - p.x, LECTERN_AT.z - p.z) <= range;
}

/**
 * Beat 5's scale and gauge (#495): either side of the path, in front of the notice board, so both are in view from the
 * arrival spot on a wide screen and on a portrait phone. (A land's price post stands by its exit, behind the arrival camera:
 * in the yard, where the camera does not turn yet, nobody saw it move. Under the board, the board's posts hid them.) The path
 * between them stays open to the tower.
 */
export const SCALE_AT = { x: -2.0, z: 6.6 } as const;
/** The gauge plank stands here; the post's own group sits 0.9 east of it (`PricePost` draws the plank at x -0.9). */
export const YARD_GAUGE_AT = { x: 2.0, z: 6.6 } as const;
export const YARD_POST_AT = { x: YARD_GAUGE_AT.x + 0.9, z: YARD_GAUGE_AT.z } as const;
/** How far the scale's beam tips toward worth once the price has been weighed (radians, left pan down). */
export const SCALE_TIP = 0.28;
/** The yard's ground under the storm (#495): the same grass and paddock, greyed as a field under cloud. Never red or green-for-good. */
export const STORM_GROUND = { grass: WORLD_TOKENS.stormGrass, paddock: WORLD_TOKENS.stormPaddock } as const;

/** The practice tower's flag: none, up whole once a why is pinned, or review once the bell has rung (#549). */
export type YardFlag = "none" | "intact" | "review";

/** The two looks the checks change (#494): the walls, and the moat. Fog until the player has looked. */
export type YardWall = PracticeWall;
export type YardMoat = typeof PIP.moat | "unsurveyed";

/**
 * The practice tower as the courtyard draws a tower that nobody has looked at yet: the great size (one piece of the only
 * shop is the whole practice fortress), the walls not surveyed (pale, no crenels) and the moat as mist. Beats 3 and 4 turn
 * the fog into what the numbers give (#494): the walls into their real look once the walls check is over, the moat into
 * water at the land's narrow width once the moat check is.
 */
export function practiceTowerView(wall: YardWall = "unsurveyed", moat: YardMoat = "unsurveyed", flag: YardFlag = "none"): TowerView {
  const look = WALL_LOOK[wall];
  const known = wall !== "unsurveyed";
  const moatKnown = moat !== "unsurveyed";
  return {
    slot: 0,
    spot: { x: YARD_PAD.x, z: YARD_PAD.z },
    holdingId: "practice",
    name: PIP.name,
    ticker: "",
    shape: "keep",
    height: Math.min(SIZE_HEIGHT.great, LAND_TOWER.maxHeight),
    radius: LAND_TOWER.radius,
    wallColor: look.color,
    strength: strengthOf(wall),
    crenels: look.crenels,
    cracks: look.cracks,
    // The land's own narrow width (`centreTowerFor`), so the yard's moat looks like a real land's.
    moatWidth: moat === "narrow" ? LAND_TOWER.moatNarrow : 0,
    moatFog: !moatKnown,
    // The body is pale fog until the walls are known; the moat can still be mist after that.
    fog: !known,
    freshness: known ? "fresh" : "unsurveyed",
    // Build step 4 (#496): the flag goes up whole once the why is pinned, as on a real tower whose why still stands. #549: it
    // turns to review when the bell rings, the same look as a real tower whose why is due a look.
    flag,
    facts: { size: "great", wall, moat, thesis: "not_analyzed", weightPct: null, wallReason: "Not looked at yet" },
  };
}

/**
 * Beat 7 (#496): where the why is pinned and the banner hangs, and where the hero is put to see them. From the arrival spot the
 * notice board and the HUD hide the tower's lower face, so when the why card opens the hero is placed once, front-left of the
 * tower, facing it (the cheap stand-in for the spec's camera turn). The sheet and the banner hang on the tower face toward that
 * spot, a little out from the wall so the 14-sided body never cuts them.
 */
// West of the tower, clear of the two advisors by the gate (their name tags filled a phone screen from a spot nearer them).
const DOOR_SPOT = { x: -4.4, z: -2.0 } as const;
// Facing the tower: yaw 0 looks down -z (the arrival spot's own yaw).
export const DOOR_VIEW = { ...DOOR_SPOT, yaw: Math.atan2(-(YARD_PAD.x - DOOR_SPOT.x), -(YARD_PAD.z - DOOR_SPOT.z)) } as const;
const toView = { x: DOOR_VIEW.x - YARD_PAD.x, z: DOOR_VIEW.z - YARD_PAD.z };
const toViewLen = Math.hypot(toView.x, toView.z);
/** The point on the tower face toward the door view, `out` metres from the tower's centre, and the yaw that faces the view. */
export function doorFace(out: number): { x: number; z: number; yaw: number } {
  return { x: YARD_PAD.x + (toView.x / toViewLen) * out, z: YARD_PAD.z + (toView.z / toViewLen) * out, yaw: Math.atan2(toView.x, toView.z) };
}

/**
 * #549: the "Check your why" bell, beside the pinned sheet on the door side of the tower, so the sheet, the bell and the flag
 * are all in view from the door spot. It stands clear of the tower's moat (the moat ring ends near 3.3 m out).
 */
export const BELL_AT = (() => {
  const face = doorFace(3.6);
  // Two steps sideways of the door line (to the left as you face the tower), so it never covers the sheet, and clear of the
  // walls-and-moat plate on the other side (feel review).
  const side = { x: Math.cos(face.yaw), z: -Math.sin(face.yaw) };
  return { x: face.x - side.x * 2.0, z: face.z - side.z * 2.0, yaw: face.yaw } as const;
})();

/** What the page tells the yard: whether the tower stands, and a new number when it has just been raised (so it rises once). */
export interface PracticeLook {
  standing: boolean;
  /** Sal's card is waiting for the pick: the quest diamond hangs over the counter. */
  counterWaiting: boolean;
  /** Set when the pick happened in this visit: the tower rises instead of simply standing. */
  riseKey: number | null;
  /** Build step 2 (#494): the walls and the moat as the checks left them, and whether the fact cards stand. */
  wall: YardWall;
  moat: YardMoat;
  factCards: boolean;
  /** Build step 3 (#495): the gauge and the scale once the price has been weighed, the price on the scale, the storm. */
  gauge: PracticeLand | "fog";
  scale: "fog" | "tipped";
  /** The price of one piece on the scale's sign: 7, then 4.9 once the storm has come. */
  price: number;
  /** The fact card a wrong storm pick points at (index into the four), or null. */
  pointAt: number | null;
  /** Set when the storm hits in this visit: the tower shakes once (never under reduced motion). */
  shakeKey: number | null;
  /** The storm is overhead (beat 6, until its card is answered): the yard's ground goes the grey-green of a clouded field. */
  stormy: boolean;
  /** Build step 4 (#496): what the Owes card says (5, or 15 once the second storm has hit). */
  owes: number;
  /** #549: what the Year 3 card says (10, or 4 once the rainy summer has hit). */
  earned: number;
  /** The worth of a piece on the scale's sign: "calm" (10, low 8), or "second" after the second storm (9, low 7). */
  worth: "calm" | "second";
  /** The why pinned on the tower door (beat 7): its two lines, or null; and the flag, up whole once it is pinned. */
  sheet: readonly [string, string] | null;
  flag: YardFlag;
  /** #549: the "Check your why" bell stands by the tower (in a replay), and a new number swings it once (never under reduced motion). */
  bell: boolean;
  ringKey: number | null;
  /** The lemon banner down the tower (beat 8, all five pages, once), and the cheer's burst when it unrolls in this visit. */
  banner: boolean;
  cheerKey: number | null;
  /** A new number puts the hero at `DOOR_VIEW`, facing the tower door (once per visit, when the why card opens). */
  doorViewKey: number | null;
}

export const NO_PRACTICE: PracticeLook = {
  standing: false,
  counterWaiting: false,
  riseKey: null,
  wall: "unsurveyed",
  moat: "unsurveyed",
  factCards: false,
  gauge: "fog",
  scale: "fog",
  price: PIP.price,
  pointAt: null,
  shakeKey: null,
  stormy: false,
  owes: PIP.owes,
  earned: PIP.leftOver[PIP.leftOver.length - 1],
  worth: "calm",
  sheet: null,
  flag: "none",
  bell: false,
  ringKey: null,
  banner: false,
  cheerKey: null,
  doorViewKey: null,
};

/** How long after the end shows an Enter or Space is ignored, so a key held from the last card does not leave the yard. */
export const END_KEY_GUARD_MS = 400;

/** Beat 8's end panel: an Enter or Space that repeats, or comes within the guard after the panel took focus, presses nothing. */
export function endKeyBlocked(key: string, repeat: boolean, sinceShownMs: number): boolean {
  return (key === "Enter" || key === " ") && (repeat || sinceShownMs < END_KEY_GUARD_MS);
}
