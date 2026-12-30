import type { MutableRefObject } from "react";
import { CuboidCollider, RigidBody } from "@react-three/rapier";
import { HALL_TOKENS, LIBRARY_TOKENS } from "./gameTokens";
import { PAL, Part } from "./Inked";
import { Bay } from "./LibraryBay";
import { CHAIRS, HALL, HALL_DOOR, LADDER, LAMPS, NAME_PLATE, RUG_TRIM_Y, RUG_Y, SEAM_Y, SHELF_SLOTS, TABLE, WINDOWS } from "./libraryRoom";
import { plateLines } from "./libraryPlate";
import type { NamePlate } from "./libraryPlate";
import type { ShowSpot } from "./libraryShow";
import type { Shelf } from "./libraryShelves";
import { useNear } from "./nearStore";
import ShowMeRing from "./ShowMeRing";
import StaticBatch from "./StaticBatch";
import { WALL_STONE_WORDS } from "./wallStoneWordsV2";
import WorldSign from "./WorldSign";

const T = LIBRARY_TOKENS;
const LENGTH_Z = HALL.maxZ - HALL.minZ;
const MID_Z = (HALL.maxZ + HALL.minZ) / 2;
const WIDTH_X = HALL.maxX - HALL.minX;
const DOOR_H = 3.4;
/** Timber panelling up to just above the shelves, and the rail that caps it. */
const PANEL_H = 3.5;
const PANEL_T = 0.12;
const RAIL_Y = 3.66;
/** The south wall on one side of the door. */
const SIDE_LEN = (WIDTH_X - HALL_DOOR.width) / 2;
const SIDE_X = HALL_DOOR.width / 2 + SIDE_LEN / 2;

/** One wall's panelling: a dark timber sheet with a lighter rail along its top. `len` runs along local x, the room is on +z. */
function Panelling({ len }: { len: number }) {
  return (
    <>
      <mesh position={[0, PANEL_H / 2, PANEL_T / 2]} receiveShadow>
        <boxGeometry args={[len, PANEL_H, PANEL_T]} />
        <meshStandardMaterial color={T.panel} flatShading />
      </mesh>
      <Part color={PAL.timberLight} position={[0, RAIL_Y, 0.14]} grow={1.01}>
        <boxGeometry args={[len, 0.16, 0.28]} />
      </Part>
    </>
  );
}

/** Floor, walls, ceiling, beams, windows and the closed door. Solid for the hero, drawn from inside only. */
function Shell() {
  return (
    <>
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[WIDTH_X / 2 + 1, 5, LENGTH_Z / 2 + 1]} position={[0, -5, MID_Z]} />
        <CuboidCollider args={[WIDTH_X / 2 + 1, HALL.height / 2, 0.5]} position={[0, HALL.height / 2, HALL.minZ - 0.5]} />
        <CuboidCollider args={[0.5, HALL.height / 2, LENGTH_Z / 2 + 1]} position={[HALL.minX - 0.5, HALL.height / 2, MID_Z]} />
        <CuboidCollider args={[0.5, HALL.height / 2, LENGTH_Z / 2 + 1]} position={[HALL.maxX + 0.5, HALL.height / 2, MID_Z]} />
        <CuboidCollider args={[WIDTH_X / 2 + 1, HALL.height / 2, 0.5]} position={[0, HALL.height / 2, HALL.maxZ + 0.5]} />
      </RigidBody>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, MID_Z]} receiveShadow>
        <planeGeometry args={[WIDTH_X, LENGTH_Z]} />
        <meshStandardMaterial color={T.floor} flatShading />
      </mesh>
      {Array.from({ length: 10 }, (_, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[HALL.minX + (i + 1) * 2, SEAM_Y, MID_Z]} receiveShadow>
          <planeGeometry args={[0.07, LENGTH_Z]} />
          <meshStandardMaterial color={T.floorSeam} flatShading />
        </mesh>
      ))}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, HALL.height, MID_Z]}>
        <planeGeometry args={[WIDTH_X, LENGTH_Z]} />
        <meshStandardMaterial color={HALL_TOKENS.ceiling} flatShading />
      </mesh>
      {[-6, -1, 4].map((z) => (
        <Part key={z} color={PAL.timberDark} position={[0, HALL.height - 0.1, z]} grow={1.04}>
          <boxGeometry args={[WIDTH_X, 0.4, 0.5]} />
        </Part>
      ))}

      {/* North, west and east walls: plaster above, panelling below. */}
      {(
        [
          { key: "n", at: [0, 0, HALL.minZ], yaw: 0, len: WIDTH_X },
          { key: "w", at: [HALL.minX, 0, MID_Z], yaw: Math.PI / 2, len: LENGTH_Z },
          { key: "e", at: [HALL.maxX, 0, MID_Z], yaw: -Math.PI / 2, len: LENGTH_Z },
          { key: "s-", at: [-SIDE_X, 0, HALL.maxZ], yaw: Math.PI, len: SIDE_LEN },
          { key: "s+", at: [SIDE_X, 0, HALL.maxZ], yaw: Math.PI, len: SIDE_LEN },
        ] as const
      ).map((w) => (
        <group key={w.key} position={[w.at[0], w.at[1], w.at[2]]} rotation={[0, w.yaw, 0]}>
          <mesh position={[0, HALL.height / 2, 0]} receiveShadow>
            <planeGeometry args={[w.len, HALL.height]} />
            <meshStandardMaterial color={T.plaster} flatShading />
          </mesh>
          <Panelling len={w.len} />
        </group>
      ))}
      <mesh rotation={[0, Math.PI, 0]} position={[0, (HALL.height + DOOR_H) / 2, HALL.maxZ]}>
        <planeGeometry args={[HALL_DOOR.width, HALL.height - DOOR_H]} />
        <meshStandardMaterial color={T.plaster} flatShading />
      </mesh>

      {/* High windows over the side shelves: plain daylight, the same in every holding. */}
      {WINDOWS.map((w) => (
        <group key={`${w.x}${w.z}`} position={[w.x, w.y, w.z]} rotation={[0, w.yaw, 0]}>
          <Part color={PAL.timberDark} position={[0, 0, 0.05]} grow={1.03}>
            <boxGeometry args={[2.3, 2, 0.1]} />
          </Part>
          <mesh position={[0, 0, 0.12]}>
            <planeGeometry args={[2, 1.7]} />
            <meshBasicMaterial color={T.daylight} />
          </mesh>
          <Part color={PAL.timberDark} position={[0, 0, 0.15]} ink={false}>
            <boxGeometry args={[0.1, 1.7, 0.06]} />
          </Part>
          <Part color={PAL.timberDark} position={[0, 0.2, 0.16]} ink={false}>
            <boxGeometry args={[2, 0.1, 0.06]} />
          </Part>
        </group>
      ))}

      {/* The door: two leaves and a ring. E beside it leads back out. */}
      {([-1, 1] as const).map((s) => (
        <Part key={s} color={PAL.timber} position={[s * (HALL_DOOR.width / 4), DOOR_H / 2, HALL.maxZ - 0.12]} grow={1.04}>
          <boxGeometry args={[HALL_DOOR.width / 2 - 0.05, DOOR_H, 0.2]} />
        </Part>
      ))}
      <Part color={PAL.iron} position={[0, 1.6, HALL.maxZ - 0.3]} grow={1.2}>
        <torusGeometry args={[0.18, 0.04, 6, 14]} />
      </Part>
    </>
  );
}

/** A deep reading chair, facing local +z. */
function Chair() {
  return (
    <>
      <Part color={PAL.tealDark} position={[0, 0.35, 0]} grow={1.06}>
        <boxGeometry args={[1, 0.5, 0.95]} />
      </Part>
      <Part color={PAL.teal} position={[0, 0.68, 0.06]} grow={1.05}>
        <boxGeometry args={[0.72, 0.16, 0.78]} />
      </Part>
      <Part color={PAL.tealDark} position={[0, 0.98, -0.4]} grow={1.05}>
        <boxGeometry args={[1, 1.1, 0.2]} />
      </Part>
      {([-1, 1] as const).map((s) => (
        <Part key={s} color={PAL.tealDark} position={[s * 0.46, 0.74, 0.04]} grow={1.08}>
          <boxGeometry args={[0.18, 0.34, 0.84]} />
        </Part>
      ))}
    </>
  );
}

/** Rug, reading table with an open book and a candle, two chairs, a ladder and two hanging lamps: furniture, no facts. */
function Furniture() {
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, RUG_TRIM_Y, TABLE.z]} receiveShadow>
        <planeGeometry args={[8.4, 5.4]} />
        <meshStandardMaterial color={T.rugTrim} flatShading />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, RUG_Y, TABLE.z]} receiveShadow>
        <planeGeometry args={[7.9, 4.9]} />
        <meshStandardMaterial color={PAL.tealDark} flatShading />
      </mesh>

      <RigidBody type="fixed" colliders={false} position={[TABLE.x, 0, TABLE.z]}>
        <CuboidCollider args={[TABLE.hx, 0.5, TABLE.hz]} position={[0, 0.5, 0]} />
        <Part color={PAL.timberLight} position={[0, 1.0, 0]} grow={1.08}>
          <boxGeometry args={[TABLE.hx * 2, 0.12, TABLE.hz * 2]} />
        </Part>
        {([-1, 1] as const).flatMap((sx) =>
          ([-1, 1] as const).map((sz) => (
            <Part key={`${sx}${sz}`} color={PAL.timberDark} position={[sx * (TABLE.hx - 0.15), 0.5, sz * (TABLE.hz - 0.12)]} grow={1.25}>
              <boxGeometry args={[0.14, 1, 0.14]} />
            </Part>
          )),
        )}
        {/* The open book: two leaning pages over a leather cover. */}
        <Part color={PAL.timber} position={[0, 1.08, 0.05]} grow={1.05}>
          <boxGeometry args={[1.04, 0.04, 0.68]} />
        </Part>
        {([-1, 1] as const).map((s) => (
          <Part key={s} color={PAL.cream} position={[s * 0.25, 1.14, 0.05]} rotation={[0, 0, s * 0.12]} ink={false}>
            <boxGeometry args={[0.48, 0.06, 0.6]} />
          </Part>
        ))}
        <Part color={PAL.brass} position={[0.85, 1.09, -0.25]} grow={1.12}>
          <cylinderGeometry args={[0.14, 0.17, 0.06, 10]} />
        </Part>
        <Part color={PAL.cream} position={[0.85, 1.27, -0.25]} grow={1.15}>
          <cylinderGeometry args={[0.055, 0.055, 0.3, 8]} />
        </Part>
        <mesh position={[0.85, 1.52, -0.25]}>
          <coneGeometry args={[0.05, 0.18, 7]} />
          <meshBasicMaterial color={HALL_TOKENS.flame} toneMapped={false} />
        </mesh>
      </RigidBody>

      {CHAIRS.map((c) => (
        <RigidBody key={c.x} type="fixed" colliders={false} position={[c.x, 0, c.z]} rotation={[0, c.yaw, 0]}>
          <CuboidCollider args={[0.55, 0.75, 0.5]} position={[0, 0.75, 0]} />
          <Chair />
        </RigidBody>
      ))}

      {/* The ladder leans on the west wall. */}
      <RigidBody type="fixed" colliders={false} position={[LADDER.x, 0, LADDER.z]} rotation={[0, LADDER.yaw, 0]}>
        <CuboidCollider args={[0.4, 1.5, 0.45]} position={[0, 1.5, 0]} />
        <group rotation={[-0.2, 0, 0]} position={[0, 0, 0.4]}>
          {([-1, 1] as const).map((s) => (
            <Part key={s} color={PAL.timberLight} position={[s * 0.32, 1.9, 0]} grow={1.05}>
              <boxGeometry args={[0.09, 3.8, 0.1]} />
            </Part>
          ))}
          {Array.from({ length: 8 }, (_, i) => (
            <Part key={i} color={PAL.timber} position={[0, 0.4 + i * 0.44, 0]} ink={false}>
              <boxGeometry args={[0.6, 0.07, 0.07]} />
            </Part>
          ))}
        </group>
      </RigidBody>

      {LAMPS.map((l) => (
        <group key={l.x} position={[l.x, l.y, l.z]}>
          <Part color={PAL.iron} position={[0, (HALL.height - l.y) / 2, 0]} ink={false}>
            <cylinderGeometry args={[0.025, 0.025, HALL.height - l.y, 6]} />
          </Part>
          <Part color={PAL.brass} position={[0, 0.3, 0]} grow={1.08}>
            <coneGeometry args={[0.42, 0.34, 8]} />
          </Part>
          <mesh position={[0, 0.02, 0]}>
            <sphereGeometry args={[0.2, 10, 8]} />
            <meshBasicMaterial color={HALL_TOKENS.flameCore} toneMapped={false} />
          </mesh>
        </group>
      ))}
    </>
  );
}

interface Props {
  ticker: string;
  /** A named gap from the Standing ("no tagged filing"), shown honestly under the name. */
  gap?: string | null;
  plate: NamePlate;
  shelves: Shelf[];
  /** The "Which walls?" card waits at The Walls shelf (#550): a dust sheet hangs over it until you answer. */
  wallsCovered?: boolean;
  pos: MutableRefObject<{ x: number; z: number }>;
  /** The shelf a Book page's "Show me" rang, until you reach it (#550). */
  showing?: ShowSpot | null;
  onShowReached?: () => void;
}

/**
 * What you walk into through a holding's door: one library room, the same for every holding (#610). Seven shelves, a reading
 * table, a name plate and a door. How many books stand on a shelf, and the mist over one nobody has read, are the facts
 * (`shelvesFor`); everything else is furniture. The light is the same everywhere, and nothing moves.
 */
export default function Library({ ticker, gap = null, plate, shelves, wallsCovered = false, pos, showing = null, onShowReached }: Props) {
  // The shelf you stand at lights up; the one watcher (near.ts) says which.
  const active = useNear("shelf");
  const byId = new Map(shelves.map((s) => [s.id, s]));
  return (
    <group>
      <StaticBatch>
        <Shell />
        <Furniture />
        <Part color={PAL.timberDark} position={[NAME_PLATE.x, NAME_PLATE.y, HALL.minZ + PANEL_T + 0.06]} grow={1.02}>
          <boxGeometry args={[NAME_PLATE.w + 0.2, NAME_PLATE.h + 0.2, 0.1]} />
        </Part>
      </StaticBatch>
      {LAMPS.map((l) => (
        <pointLight key={l.x} color={HALL_TOKENS.torchLight} intensity={22} distance={18} decay={2} position={[l.x, l.y - 0.4, l.z]} />
      ))}

      <WorldSign
        spec={{ kind: "banner", lines: plateLines(plate, ticker, gap), fog: plate.note !== null, small: 52 }}
        position={[NAME_PLATE.x, NAME_PLATE.y, HALL.minZ + PANEL_T + 0.1]}
        width={NAME_PLATE.w}
        both={false}
      />

      {SHELF_SLOTS.map((slot) => {
        const shelf = byId.get(slot.id);
        const cover = slot.id === "walls" && wallsCovered ? WALL_STONE_WORDS.knock : null;
        return shelf ? <Bay key={slot.id} shelf={shelf} x={slot.x} z={slot.z} yaw={slot.yaw} active={active === slot.id} cover={cover} /> : null;
      })}

      {showing && <ShowMeRing key={showing} spot={showing} pos={pos} onReached={onShowReached} />}
    </group>
  );
}
