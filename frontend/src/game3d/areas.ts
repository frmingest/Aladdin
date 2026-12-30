/**
 * The map of places (S21). Pure data and maths, no three.js and no React.
 *
 * Every place you can stand in (the courtyard, the Town, the Town Hall (its door is on the meadow outside the gate), the Hall of Records, the Weather Tower, the Royal Mint, a holding's library)
 * is one entry here: where you arrive, where its doors are, how it is lit and where "leave" takes you. The numbers
 * are NOT new: each entry points at the spawn, door and exit constants that already live in the room modules, so
 * adding this list moved nothing. `quarter` is the Market Quarter (A6). The Siege Field (asset plan A5) is no longer a place: it stands on the meadow (issue #466). A tower door leads to that
 * holding's library, the same indoor room for every holding (#610; before that, an outdoor land of its own, S25).
 */
import { HORIZON_LIMIT } from "./horizonPieces";
import { LEMON_GATE, LEMON_GATE_LEAVE_RANGE, LEMON_GATE_RANGE, LEMON_GATE_RETURN, LEMON_GATE_RETURN_YAW } from "./lemonGate";
import { YARD_GATE, YARD_GATE_LEAVE_RANGE, YARD_GATE_RANGE, YARD_RADIUS, YARD_SPAWN } from "./practiceYardLogic";
import { INTERIOR_BOX } from "./interiorBox";
import {
  DOOR_LEAVE_RANGE as LIBRARY_DOOR_LEAVE_RANGE,
  DOOR_RANGE as LIBRARY_DOOR_RANGE,
  HALL as LIBRARY,
  HALL_DOOR as LIBRARY_DOOR,
  ROOM_SPAWN,
  ROOM_YAW,
} from "./libraryRoom";
import { HALL_DOOR, HALL_DOOR_LEAVE_RANGE, HALL_DOOR_RANGE, HALL_SPAWN, HALL_YAW, hallExit } from "./townHallRoomLogic";
import {
  ARCHIVE,
  ARCHIVE_DOOR,
  ARCHIVE_DOOR_LEAVE_RANGE,
  ARCHIVE_DOOR_RANGE,
  ARCHIVE_SPAWN,
  ARCHIVE_YAW,
  archiveExit,
} from "./recordsHallRoomLogic";
import {
  MINT,
  MINT_DOOR,
  MINT_DOOR_LEAVE_RANGE,
  MINT_DOOR_RANGE,
  MINT_SPAWN,
  MINT_YAW,
  mintExit,
} from "./mintRoomLogic";
import {
  TOWER,
  TOWER_DOOR,
  TOWER_DOOR_LEAVE_RANGE,
  TOWER_DOOR_RANGE,
  TOWER_SPAWN,
  TOWER_YAW,
  towerExit,
} from "./weatherTowerRoomLogic";
import {
  BUILDINGS,
  DOOR_LEAVE_RANGE as BUILDING_DOOR_LEAVE_RANGE,
  DOOR_RANGE as BUILDING_DOOR_RANGE,
  GATE_RETURN,
  GATE_RETURN_YAW,
  doorSpot,
} from "./townPlan";
import { exitCameraYaw, exitSpot, outdoorExit } from "./towerDoor";
import {
  QUARTER_EXIT,
  QUARTER_EXIT_LEAVE_RANGE,
  QUARTER_EXIT_RANGE,
  QUARTER_GATE,
  QUARTER_GATE_LEAVE_RANGE,
  QUARTER_GATE_RANGE,
  QUARTER_GATE_RETURN,
  QUARTER_GATE_RETURN_YAW,
  QUARTER_RADIUS,
  QUARTER_SPAWN,
} from "./quarterPlan";
import type { Enterable } from "./towerDoor";

/** Where the lights come from. Never from a verdict: nothing flatters a weak tower. */
export type LightingId = "outdoor" | "indoor";

/** The places that exist today. */
export type AreaRef =
  | { id: "courtyard" }
  | { id: "townhall" }
  | { id: "records" }
  | { id: "weather" }
  | { id: "mint" }
  | { id: "quarter" }
  | { id: "holding"; holdingId: string }
  /** The starter level's practice yard (#477, #493): a made-up shop, nothing real, nothing saved but the starter's own key. */
  | { id: "practice" };

export type AreaId = AreaRef["id"];

/** The places that existed before the practice yard. The version 1 words files were written for these and are not edited. */
export type AreaRefV1 = Exclude<AreaRef, { id: "practice" }>;

/** Names held back for later sprints. None now: the Market Quarter became the place `quarter` (asset plan A6). */
export const RESERVED_AREA_IDS: readonly string[] = [];

export interface AreaBox {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface AreaDoor {
  id: string;
  x: number;
  z: number;
  /** Near enough to be offered. */
  range: number;
  /** Still counted near once offered (wider, so standing on the edge does not flicker). */
  leaveRange: number;
  /** Where it leads: an area id, or "parent" for the way you came. */
  to: AreaId | "parent";
}

export interface AreaDef {
  id: AreaId;
  /** Where "leave" goes. The courtyard has none. */
  parent: AreaId | null;
  kind: "outdoor" | "indoor";
  lighting: LightingId;
  /** The ground you can walk on. */
  bounds: AreaBox;
  /** Where you stand on arriving from the parent (or, for the courtyard, from the Town). */
  spawn: { x: number; z: number; yaw: number };
  doors: readonly AreaDoor[];
}

const circleBox = (r: number): AreaBox => ({ minX: -r, maxX: r, minZ: -r, maxZ: r });
const insideBox = (b: AreaBox): AreaBox => ({ minX: b.minX, maxX: b.maxX, minZ: b.minZ, maxZ: b.maxZ });

const buildingDoor = (id: "townhall" | "records" | "weather" | "mint"): AreaDoor => {
  const b = BUILDINGS.find((x) => x.id === id);
  const s = b ? doorSpot(b) : { x: 0, z: 0 };
  return { id, x: s.x, z: s.z, range: BUILDING_DOOR_RANGE, leaveRange: BUILDING_DOOR_LEAVE_RANGE, to: id };
};

export const AREAS: Record<AreaId, AreaDef> = {
  courtyard: {
    id: "courtyard",
    parent: null,
    kind: "outdoor",
    lighting: "outdoor",
    // The walled courtyard and the meadow round it (the holdings and the Town Hall stand out there), out to where the horizon begins.
    bounds: circleBox(HORIZON_LIMIT),
    spawn: { x: GATE_RETURN.x, z: GATE_RETURN.z, yaw: GATE_RETURN_YAW },
    // Tower doors stand wherever the towers do (see towerDoor.ts); the gate is the one fixed door.
    doors: [
      { id: "quarter", x: QUARTER_GATE.x, z: QUARTER_GATE.z, range: QUARTER_GATE_RANGE, leaveRange: QUARTER_GATE_LEAVE_RANGE, to: "quarter" },
      // The lemon gate (#545), straight ahead of the arrival: the practice yard's door in the courtyard.
      { id: "practice", x: LEMON_GATE.x, z: LEMON_GATE.z, range: LEMON_GATE_RANGE, leaveRange: LEMON_GATE_LEAVE_RANGE, to: "practice" },
      // The Town stands on the meadow just outside the gate (2026-11-10): three of its doors lead into rooms of their own.
      buildingDoor("townhall"),
      buildingDoor("records"),
      buildingDoor("weather"),
      buildingDoor("mint"),
    ],
  },
  townhall: {
    id: "townhall",
    parent: "courtyard",
    kind: "indoor",
    lighting: "indoor",
    bounds: insideBox(INTERIOR_BOX),
    spawn: { x: HALL_SPAWN.x, z: HALL_SPAWN.z, yaw: HALL_YAW },
    doors: [{ id: "door", x: HALL_DOOR.x, z: HALL_DOOR.z, range: HALL_DOOR_RANGE, leaveRange: HALL_DOOR_LEAVE_RANGE, to: "parent" }],
  },
  records: {
    id: "records",
    parent: "courtyard",
    kind: "indoor",
    lighting: "indoor",
    bounds: insideBox(ARCHIVE),
    spawn: { x: ARCHIVE_SPAWN.x, z: ARCHIVE_SPAWN.z, yaw: ARCHIVE_YAW },
    doors: [
      { id: "door", x: ARCHIVE_DOOR.x, z: ARCHIVE_DOOR.z, range: ARCHIVE_DOOR_RANGE, leaveRange: ARCHIVE_DOOR_LEAVE_RANGE, to: "parent" },
    ],
  },
  weather: {
    id: "weather",
    parent: "courtyard",
    kind: "indoor",
    lighting: "indoor",
    bounds: insideBox(TOWER),
    spawn: { x: TOWER_SPAWN.x, z: TOWER_SPAWN.z, yaw: TOWER_YAW },
    doors: [{ id: "door", x: TOWER_DOOR.x, z: TOWER_DOOR.z, range: TOWER_DOOR_RANGE, leaveRange: TOWER_DOOR_LEAVE_RANGE, to: "parent" }],
  },
  mint: {
    id: "mint",
    parent: "courtyard",
    kind: "indoor",
    lighting: "indoor",
    bounds: insideBox(MINT),
    spawn: { x: MINT_SPAWN.x, z: MINT_SPAWN.z, yaw: MINT_YAW },
    doors: [{ id: "door", x: MINT_DOOR.x, z: MINT_DOOR.z, range: MINT_DOOR_RANGE, leaveRange: MINT_DOOR_LEAVE_RANGE, to: "parent" }],
  },
  quarter: {
    id: "quarter",
    parent: "courtyard",
    kind: "outdoor",
    lighting: "outdoor",
    bounds: circleBox(QUARTER_RADIUS),
    spawn: { x: QUARTER_SPAWN.x, z: QUARTER_SPAWN.z, yaw: QUARTER_SPAWN.yaw },
    doors: [{ id: "exit", x: QUARTER_EXIT.x, z: QUARTER_EXIT.z, range: QUARTER_EXIT_RANGE, leaveRange: QUARTER_EXIT_LEAVE_RANGE, to: "parent" }],
  },
  // Every holding opens into the same library room (#610); only the books and the name plate differ.
  holding: {
    id: "holding",
    parent: "courtyard",
    kind: "indoor",
    lighting: "indoor",
    bounds: insideBox(LIBRARY),
    spawn: { x: ROOM_SPAWN.x, z: ROOM_SPAWN.z, yaw: ROOM_YAW },
    doors: [
      { id: "door", x: LIBRARY_DOOR.x, z: LIBRARY_DOOR.z, range: LIBRARY_DOOR_RANGE, leaveRange: LIBRARY_DOOR_LEAVE_RANGE, to: "parent" },
    ],
  },
  // The starter's practice yard (#493): an outdoor yard with one empty pad. Its gate goes back to the courtyard.
  practice: {
    id: "practice",
    parent: "courtyard",
    kind: "outdoor",
    lighting: "outdoor",
    bounds: circleBox(YARD_RADIUS),
    spawn: { x: YARD_SPAWN.x, z: YARD_SPAWN.z, yaw: YARD_SPAWN.yaw },
    doors: [{ id: "gate", x: YARD_GATE.x, z: YARD_GATE.z, range: YARD_GATE_RANGE, leaveRange: YARD_GATE_LEAVE_RANGE, to: "parent" }],
  },
};

export const COURTYARD: AreaRef = { id: "courtyard" };

export function areaDef(ref: AreaRef): AreaDef {
  return AREAS[ref.id];
}

export function sameArea(a: AreaRef, b: AreaRef): boolean {
  if (a.id !== b.id) return false;
  return a.id === "holding" && b.id === "holding" ? a.holdingId === b.holdingId : true;
}

/** The place "leave" takes you to, or null at the courtyard. A holding's library has the courtyard as its parent. */
export function parentOf(ref: AreaRef): AreaRef | null {
  const p = AREAS[ref.id].parent;
  return p === null ? null : { id: p as Exclude<AreaId, "holding"> };
}

export interface Arrival {
  x: number;
  z: number;
  yaw: number;
}

/** Where the hero stands on stepping back out of `from` into `to` (its parent). Null when it cannot be worked out. */
export function returnSpot(from: AreaRef, to: AreaRef, towers: readonly Enterable[]): Arrival | null {
  if (from.id === "holding" && to.id === "courtyard") {
    const t = towers.find((w) => w.holdingId === from.holdingId);
    if (!t) return null;
    const out = t.outdoorDoorYaw !== undefined ? outdoorExit(t.spot, t.outdoorDoorYaw, t.radius) : exitSpot(t.spot, t.radius);
    return { x: out.x, z: out.z, yaw: exitCameraYaw(t.spot, out) };
  }
  if (from.id === "quarter" && to.id === "courtyard") return { x: QUARTER_GATE_RETURN.x, z: QUARTER_GATE_RETURN.z, yaw: QUARTER_GATE_RETURN_YAW };
  if (from.id === "townhall" && to.id === "courtyard") return hallExit();
  if (from.id === "records" && to.id === "courtyard") return archiveExit();
  if (from.id === "weather" && to.id === "courtyard") return towerExit();
  if (from.id === "mint" && to.id === "courtyard") return mintExit();
  // Whether you went in by the lemon gate, a link or "Where to?", you come back out in front of the lemon gate (#545).
  if (from.id === "practice" && to.id === "courtyard") return { x: LEMON_GATE_RETURN.x, z: LEMON_GATE_RETURN.z, yaw: LEMON_GATE_RETURN_YAW };
  return null;
}

/** Where the hero is put when the area changes from `from` to `to`: out through the parent door, or in at the spawn. */
export function transitionSpot(from: AreaRef, to: AreaRef, towers: readonly Enterable[]): Arrival | null {
  if (sameArea(from, to)) return null;
  if (AREAS[from.id].parent === to.id) return returnSpot(from, to, towers);
  return { ...AREAS[to.id].spawn };
}

/** Every area can walk back to the courtyard through its parents (no loops, no orphans). */
export function pathToCourtyard(id: AreaId): AreaId[] {
  const path: AreaId[] = [id];
  while (path[path.length - 1] !== "courtyard") {
    const p = AREAS[path[path.length - 1]].parent;
    if (p === null || path.includes(p)) return path;
    path.push(p);
  }
  return path;
}
