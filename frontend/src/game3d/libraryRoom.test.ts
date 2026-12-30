import { describe, expect, it } from "vitest";
import { CHAIRS, DOOR_RANGE, HALL, HALL_DOOR, LADDER, NAME_PLATE, ROOM_SPAWN, RUG_TRIM_Y, RUG_Y, SEAM_Y, SHELF_RANGE, SHELF_SLOTS, TABLE, TABLE_SPOT, nearDoor, nearTable, nearestShelf, readingSpot } from "./libraryRoom";
import { SHELF_ORDER } from "./libraryShelves";

describe("tower library room", () => {
  it("has one bay for each of the seven shelves, once each, in order", () => {
    expect(SHELF_SLOTS.map((s) => s.id)).toEqual([...SHELF_ORDER]);
  });

  it("keeps every bay and every reading spot inside the hall", () => {
    for (const s of SHELF_SLOTS) {
      expect(s.x).toBeGreaterThan(HALL.minX);
      expect(s.x).toBeLessThan(HALL.maxX);
      expect(s.z).toBeGreaterThan(HALL.minZ);
      expect(s.z).toBeLessThan(HALL.maxZ);
      const r = readingSpot(s);
      expect(r.x).toBeGreaterThan(HALL.minX + 1);
      expect(r.x).toBeLessThan(HALL.maxX - 1);
      expect(r.z).toBeGreaterThan(HALL.minZ + 1);
      expect(r.z).toBeLessThan(HALL.maxZ - 1);
    }
  });

  it("does not overlap bays (each is 3.6 wide) or put a reading spot in the table", () => {
    for (let i = 0; i < SHELF_SLOTS.length; i++) {
      for (let j = i + 1; j < SHELF_SLOTS.length; j++) {
        expect(Math.hypot(SHELF_SLOTS[i].x - SHELF_SLOTS[j].x, SHELF_SLOTS[i].z - SHELF_SLOTS[j].z)).toBeGreaterThan(3.8);
      }
      const r = readingSpot(SHELF_SLOTS[i]);
      const inTable = Math.abs(r.x - TABLE.x) < TABLE.hx + 0.5 && Math.abs(r.z - TABLE.z) < TABLE.hz + 0.5;
      expect(inTable).toBe(false);
    }
  });

  it("makes each bay face into the room", () => {
    for (const s of SHELF_SLOTS) {
      const r = readingSpot(s);
      const towardMiddle = Math.hypot(r.x, r.z) < Math.hypot(s.x, s.z);
      expect(towardMiddle).toBe(true);
    }
  });

  it("picks the nearest shelf only when you stand at its reading spot, and nothing in the middle", () => {
    for (const s of SHELF_SLOTS) expect(nearestShelf(readingSpot(s))?.id).toBe(s.id);
    expect(nearestShelf({ x: 0, z: 2 })).toBeNull();
    expect(SHELF_RANGE).toBeLessThan(5);
  });

  it("spawns you inside the hall, away from the door and from every shelf", () => {
    expect(ROOM_SPAWN.x).toBeGreaterThan(HALL.minX);
    expect(ROOM_SPAWN.z).toBeLessThan(HALL.maxZ);
    expect(nearDoor(ROOM_SPAWN)).toBe(false);
    expect(nearestShelf(ROOM_SPAWN)).toBeNull();
    expect(nearTable(ROOM_SPAWN)).toBe(false);
  });

  it("lets you take the door only when you stand by it", () => {
    expect(nearDoor({ x: HALL_DOOR.x, z: HALL_DOOR.z - 1 })).toBe(true);
    expect(nearDoor({ x: 0, z: HALL_DOOR.z - DOOR_RANGE - 1 })).toBe(false);
    // The door never shares a spot with a shelf prompt.
    expect(nearestShelf({ x: HALL_DOOR.x, z: HALL_DOOR.z - 1 })).toBeNull();
  });

  it("keeps the furniture off every spot you stand to read, and the ladder clear of the shelf beside it", () => {
    const stands = [...SHELF_SLOTS.map(readingSpot), TABLE_SPOT, ROOM_SPAWN];
    for (const c of [...CHAIRS, LADDER]) for (const s of stands) expect(Math.hypot(c.x - s.x, c.z - s.z)).toBeGreaterThan(1.2);
    for (const s of SHELF_SLOTS.filter((b) => b.x < -10)) expect(Math.abs(s.z - LADDER.z)).toBeGreaterThan(1.8 + 0.4);
  });

  it("lays each flat layer at least 0.04 over the one below, so none blinks (#516)", () => {
    for (const [lo, hi] of [[0, SEAM_Y], [SEAM_Y, RUG_TRIM_Y], [RUG_TRIM_Y, RUG_Y]]) expect(hi - lo).toBeGreaterThanOrEqual(0.04 - 1e-9);
  });

  it("hangs the name plate between the shelves beside it, under the rail", () => {
    for (const s of SHELF_SLOTS.filter((b) => b.yaw === 0)) expect(Math.abs(s.x - NAME_PLATE.x)).toBeGreaterThan(1.8 + NAME_PLATE.w / 2 + 0.1);
    expect(NAME_PLATE.y + NAME_PLATE.h / 2).toBeLessThan(3.5);
    expect(NAME_PLATE.y - NAME_PLATE.h / 2).toBeGreaterThan(0.5);
  });
});
