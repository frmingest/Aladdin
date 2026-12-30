/**
 * The tower library room (game3d, 2026-11-01). Pure data and maths, no three.js and no React.
 *
 * One hall, the same for every holding: furniture never depends on a fact. Seven shelf bays stand against
 * the walls, a closed door is in the south wall. Local coordinates: x east, z south, y up, the hall
 * centred near the origin. The courtyard is not drawn while you are in here, so the room can sit at the
 * origin without touching anything.
 */
import { INTERIOR_BOX, INTERIOR_DOOR } from "./interiorBox";
import type { Spot } from "./layout";
import { SHELF_ORDER, type ShelfId } from "./libraryShelves";

export const HALL = INTERIOR_BOX;
/** The door is a closed pair of doors in the south wall; E beside it leads back out. */
export const HALL_DOOR = INTERIOR_DOOR;
/** Just inside the door, facing the shelves: out of reach of the door, the table and every shelf. */
export const ROOM_SPAWN = { x: 0, z: 4.2 } as const;

/** The reading table in the middle: you stand on its south side to open the latest report. */
export const TABLE = { x: 0, z: -1, hx: 1.15, hz: 0.6 } as const;
export const TABLE_SPOT = { x: 0, z: 0.9 } as const;
export const TABLE_RANGE = 2.4;
export const TABLE_LEAVE_RANGE = 3.4;
/** Camera yaw that puts the hero looking north (toward the shelves) on arrival. */
export const ROOM_YAW = 0;

export interface ShelfSlot {
  id: ShelfId;
  /** Centre of the bay on the floor. */
  x: number;
  z: number;
  /** Yaw so the bay's front (local +z) faces into the room. */
  yaw: number;
}

const BAY_DEPTH_CENTRE = 0.55;
const NORTH_Z = HALL.minZ + BAY_DEPTH_CENTRE;
const WEST_X = HALL.minX + BAY_DEPTH_CENTRE;
const EAST_X = HALL.maxX - BAY_DEPTH_CENTRE;

/**
 * Four bays on the north wall, two either side of the name plate, so what you came for faces you on arrival. One more on the
 * west wall and two on the east. Order matches SHELF_ORDER.
 */
export const SHELF_SLOTS: readonly ShelfSlot[] = [
  { id: SHELF_ORDER[0], x: -7.8, z: NORTH_Z, yaw: 0 },
  { id: SHELF_ORDER[1], x: -3.95, z: NORTH_Z, yaw: 0 },
  { id: SHELF_ORDER[2], x: 3.95, z: NORTH_Z, yaw: 0 },
  { id: SHELF_ORDER[3], x: 7.8, z: NORTH_Z, yaw: 0 },
  { id: SHELF_ORDER[4], x: WEST_X, z: -4, yaw: Math.PI / 2 },
  { id: SHELF_ORDER[5], x: EAST_X, z: -4, yaw: -Math.PI / 2 },
  { id: SHELF_ORDER[6], x: EAST_X, z: 3, yaw: -Math.PI / 2 },
];

export const SHELF_RANGE = 3.2;
/** Wider to leave than to arrive, so standing on the edge does not flicker. */
export const SHELF_LEAVE_RANGE = 4.4;
export const DOOR_RANGE = 3.4;
export const DOOR_LEAVE_RANGE = 4.6;

/** Where you stand to read a bay: 1.6 in front of it. */
export function readingSpot(s: ShelfSlot): Spot {
  return { x: s.x + Math.sin(s.yaw) * 1.6, z: s.z + Math.cos(s.yaw) * 1.6 };
}

export function nearestShelf(
  pos: { x: number; z: number },
  slots: readonly ShelfSlot[] = SHELF_SLOTS,
  range: number = SHELF_RANGE,
): ShelfSlot | null {
  let best: ShelfSlot | null = null;
  let bestD = Infinity;
  for (const s of slots) {
    const p = readingSpot(s);
    const d = Math.hypot(p.x - pos.x, p.z - pos.z);
    if (d <= range && d < bestD) {
      best = s;
      bestD = d;
    }
  }
  return best;
}

export function nearTable(pos: { x: number; z: number }, range: number = TABLE_RANGE): boolean {
  return Math.hypot(TABLE_SPOT.x - pos.x, TABLE_SPOT.z - pos.z) <= range;
}

export function nearDoor(pos: { x: number; z: number }, range: number = DOOR_RANGE): boolean {
  return Math.hypot(HALL_DOOR.x - pos.x, HALL_DOOR.z - pos.z) <= range;
}

// --- Furniture and flat layers. The same for every holding: none of it carries a fact. ---------------------------------

/** The floor is at 0; each flat layer lies at least 0.04 over the one below, or the two would blink (#516). */
export const SEAM_Y = 0.04;
export const RUG_TRIM_Y = 0.08;
export const RUG_Y = 0.12;

/** The holding's name plate, in the middle of the north wall at eye height: over the table and under the buttons on arrival. */
export const NAME_PLATE = { x: 0, y: 2.2, w: 3.7, h: 2.22 } as const;

/** Two reading chairs, one at each end of the table, facing it. */
export const CHAIRS = [
  { x: -2.4, z: -1, yaw: Math.PI / 2 },
  { x: 2.4, z: -1, yaw: -Math.PI / 2 },
] as const;

/** Against the west wall, past its one shelf. */
export const LADDER = { x: HALL.minX + 0.6, z: 0.4, yaw: Math.PI / 2 } as const;

/** Hung either side of the middle. */
export const LAMPS = [
  { x: -5, y: 5, z: -1 },
  { x: 5, y: 5, z: -1 },
] as const;

/** High on the side walls, over the shelves. */
export const WINDOWS = [
  { x: HALL.minX, y: 5.2, z: -4, yaw: Math.PI / 2 },
  { x: HALL.minX, y: 5.2, z: 3, yaw: Math.PI / 2 },
  { x: HALL.maxX, y: 5.2, z: -4, yaw: -Math.PI / 2 },
  { x: HALL.maxX, y: 5.2, z: 3, yaw: -Math.PI / 2 },
] as const;
