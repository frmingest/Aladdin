import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { CuboidCollider, RigidBody } from "@react-three/rapier";
import type { Group } from "three";
import { prefersReducedMotion } from "./motionPref";
import { api } from "../lib/api";
import { useCachedQuery } from "../lib/queryCache";
import type { Records } from "../lib/types";
import type { CapsuleState } from "../lib/capsules";
import { PAL, Part } from "./Inked";
import { LABEL_TOKENS } from "./gameTokens";
import {
  ARCHIVE,
  ARCHIVE_DOOR,
  BOOK,
  BOOKCASE,
  BOOKCASE_PANEL,
  BOOKCASE_XS,
  ROW_YS,
  SHELF_PLATE,
  bookPlans,
  DUST_SHEET_T,
  dustSheets,
  shelfFacts,
  shelfLook,
  shelfPlate,
} from "./recordsHallRoomLogic";
import type { BookPlan, DustSheetPlan } from "./recordsHallRoomLogic";
import WorldLabel from "./WorldLabel";

const STONE = "#b9b2a4";
const FLOOR = "#6b5a4a";
const WAX = "#7a1f18";
const GOLD = "#d9a93e";
const LENGTH_Z = ARCHIVE.maxZ - ARCHIVE.minZ;
const MID_Z = (ARCHIVE.maxZ + ARCHIVE.minZ) / 2;
const WIDTH_X = ARCHIVE.maxX - ARCHIVE.minX;

/** One small seal on a book's spine. The SHAPE says the state (whole disc, split disc, empty ring); the colour never has to. */
function Seal({ state, x, y, z }: { state: CapsuleState; x: number; y: number; z: number }) {
  const r = 0.085;
  const turn: [number, number, number] = [Math.PI / 2, 0, 0];
  if (state === "opened") {
    return (
      <mesh position={[x, y, z]}>
        <torusGeometry args={[r, 0.02, 5, 12]} />
        <meshBasicMaterial color={GOLD} />
      </mesh>
    );
  }
  if (state === "unsealed") {
    return (
      <group position={[x, y, z]}>
        {([-1, 1] as const).map((s) => (
          <mesh key={s} position={[0, s * 0.02, 0]} rotation={turn}>
            <cylinderGeometry args={[r, r, 0.02, 10, 1, false, s === 1 ? 0 : Math.PI, Math.PI]} />
            <meshBasicMaterial color={WAX} />
          </mesh>
        ))}
      </group>
    );
  }
  return (
    <mesh position={[x, y, z]} rotation={turn}>
      <cylinderGeometry args={[r, r, 0.02, 10]} />
      <meshBasicMaterial color={WAX} />
    </mesh>
  );
}

/** One book: the same box for every decision, leather from the flat Hall's own mapping, a ribbon when a review is owed. */
/** How far a pulled book comes out of the shelf toward you (#551), and how fast it slides (about a quarter second). */
// Most of a book's depth: far enough that the moved book shows from the shelf spot (UX review).
const PULL_OUT = 0.55;
const PULL_RATE = 12;

function Book({ b, pulled = false }: { b: BookPlan; pulled?: boolean }) {
  const { w, h, d } = BOOK;
  // #551: the pulled book slides out of its slot and back; under reduced motion it simply stands out. Idle: no write.
  const g = useRef<Group>(null);
  useFrame((_, dt) => {
    const target = pulled ? PULL_OUT : 0;
    const o = g.current;
    if (!o || o.position.z === b.z + target) return;
    const at = o.position.z - b.z;
    const next = prefersReducedMotion() || Math.abs(target - at) < 0.005 ? target : at + (target - at) * Math.min(1, Math.min(dt, 0.05) * PULL_RATE);
    o.position.z = b.z + next;
  });
  return (
    <group ref={g} position={[b.x, b.y, b.z]}>
      <Part color={b.tome.leather} grow={1.06}>
        <boxGeometry args={[w, h, d]} />
      </Part>
      <mesh position={[0, h / 2 - 0.12, d / 2 + 0.005]}>
        <boxGeometry args={[w - 0.1, 0.03, 0.01]} />
        <meshBasicMaterial color={b.tome.edge} />
      </mesh>
      <Seal state={b.tome.review6} x={-0.1} y={0.02} z={d / 2 + 0.02} />
      <Seal state={b.tome.review12} x={0.1} y={0.02} z={d / 2 + 0.02} />
      {b.tome.owed && (
        <mesh position={[0, -h / 2 - 0.08, d / 2 + 0.01]}>
          <boxGeometry args={[0.1, 0.22, 0.02]} />
          <meshBasicMaterial color={GOLD} />
        </mesh>
      )}
    </group>
  );
}

function Bookcase({ x }: { x: number }) {
  const { w, h, d, z } = BOOKCASE;
  const { t, midZ, shelfZ, shelfD, shelfT } = BOOKCASE_PANEL;
  // Hollow: back, two sides, top and bottom, so the books on the shelves show from the front (#502).
  const boards: { key: string; pos: [number, number, number]; size: [number, number, number] }[] = [
    { key: "back", pos: [0, h / 2, midZ - d / 2 + t / 2], size: [w, h, t] },
    { key: "left", pos: [-(w / 2 - t / 2), h / 2, midZ], size: [t, h, d] },
    { key: "right", pos: [w / 2 - t / 2, h / 2, midZ], size: [t, h, d] },
    { key: "top", pos: [0, h - t / 2, midZ], size: [w, t, d] },
    { key: "bottom", pos: [0, t / 2, midZ], size: [w, t, d] },
  ];
  return (
    <group position={[x, 0, z]}>
      {boards.map((bd) => (
        <Part key={bd.key} color={PAL.timberDark} position={bd.pos} grow={1.02}>
          <boxGeometry args={bd.size} />
        </Part>
      ))}
      {ROW_YS.map((y) => (
        <Part key={y} color={PAL.timber} position={[0, y - shelfT / 2, shelfZ]} grow={1.04}>
          <boxGeometry args={[w - 2 * t, shelfT, shelfD]} />
        </Part>
      ))}
    </group>
  );
}

/**
 * A dust sheet hung over a bookcase while the journal is not read yet (#505): the kit's fog parchment with a fog-rim hem
 * and a fold laid back over the top, so unknown never looks like an empty shelf. Still, no motion, so reduced motion
 * needs no other form.
 */
function DustSheet({ s }: { s: DustSheetPlan }) {
  const t = DUST_SHEET_T;
  // The fold floats 0.01 above the case top so the two faces are never coplanar (no flicker, #510/#516).
  return (
    <group position={[s.x, s.y, s.z]}>
      <Part color={LABEL_TOKENS.fogPlate} grow={1.01}>
        <boxGeometry args={[s.w, s.h, t]} />
      </Part>
      <Part color={LABEL_TOKENS.fogPlate} position={[0, s.h / 2 + t / 2 + 0.01, -s.foldD / 2 + t / 2]} grow={1.01}>
        <boxGeometry args={[s.w, t, s.foldD]} />
      </Part>
      <mesh position={[0, -s.h / 2 + 0.12, 0.03]}>
        <boxGeometry args={[s.w - 0.1, 0.08, 0.01]} />
        <meshBasicMaterial color={LABEL_TOKENS.fogRim} />
      </mesh>
    </group>
  );
}

/**
 * The inside of the Hall of Records: one archive room, three bookcases, one same-size book per decision, a door.
 * Read through the same call as the flat page (`getRecords`); until the journal has been read once (loading, or the
 * first read failed) the shelves wear dust sheets under a fog plate with no number, never bare and never a guess (#505). Code-built shapes with the same ink outline as the rest; walls are drawn from inside only so
 * the follow camera can sit outside them. The room is furniture and carries no fact beyond the books themselves.
 */
export default function RecordsHallRoom({ pulledId = null }: { pulledId?: string | null }) {
  const records = useCachedQuery<Records>("records", () => api.getRecords());
  const list = records.data?.records;
  const books = useMemo(() => (list ? bookPlans(list) : []), [list]);
  const look = shelfLook(list);
  const plate = shelfPlate(list ? shelfFacts(list) : null, records.error !== null);
  const doorGap = ARCHIVE_DOOR.width / 2;
  const sideLen = (WIDTH_X - ARCHIVE_DOOR.width) / 2;
  return (
    <group>
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[WIDTH_X / 2 + 1, 0.5, LENGTH_Z / 2 + 1]} position={[0, -0.5, MID_Z]} />
        <CuboidCollider args={[WIDTH_X / 2 + 1, ARCHIVE.height / 2, 0.5]} position={[0, ARCHIVE.height / 2, ARCHIVE.minZ - 0.5]} />
        <CuboidCollider args={[0.5, ARCHIVE.height / 2, LENGTH_Z / 2 + 1]} position={[ARCHIVE.minX - 0.5, ARCHIVE.height / 2, MID_Z]} />
        <CuboidCollider args={[0.5, ARCHIVE.height / 2, LENGTH_Z / 2 + 1]} position={[ARCHIVE.maxX + 0.5, ARCHIVE.height / 2, MID_Z]} />
        <CuboidCollider args={[WIDTH_X / 2 + 1, ARCHIVE.height / 2, 0.5]} position={[0, ARCHIVE.height / 2, ARCHIVE.maxZ + 0.5]} />
        {BOOKCASE_XS.map((x) => (
          <CuboidCollider key={x} args={[BOOKCASE.w / 2, BOOKCASE.h / 2, BOOKCASE.d / 2]} position={[x, BOOKCASE.h / 2, BOOKCASE.z]} />
        ))}
      </RigidBody>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, MID_Z]} receiveShadow>
        <planeGeometry args={[WIDTH_X, LENGTH_Z]} />
        <meshStandardMaterial color={FLOOR} flatShading />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, ARCHIVE.height, MID_Z]}>
        <planeGeometry args={[WIDTH_X, LENGTH_Z]} />
        <meshStandardMaterial color="#8d6b45" flatShading />
      </mesh>
      <mesh position={[0, ARCHIVE.height / 2, ARCHIVE.minZ]} receiveShadow>
        <planeGeometry args={[WIDTH_X, ARCHIVE.height]} />
        <meshStandardMaterial color={STONE} flatShading />
      </mesh>
      <mesh rotation={[0, Math.PI / 2, 0]} position={[ARCHIVE.minX, ARCHIVE.height / 2, MID_Z]} receiveShadow>
        <planeGeometry args={[LENGTH_Z, ARCHIVE.height]} />
        <meshStandardMaterial color={STONE} flatShading />
      </mesh>
      <mesh rotation={[0, -Math.PI / 2, 0]} position={[ARCHIVE.maxX, ARCHIVE.height / 2, MID_Z]} receiveShadow>
        <planeGeometry args={[LENGTH_Z, ARCHIVE.height]} />
        <meshStandardMaterial color={STONE} flatShading />
      </mesh>
      {([-1, 1] as const).map((s) => (
        <mesh key={s} rotation={[0, Math.PI, 0]} position={[s * (doorGap + sideLen / 2), ARCHIVE.height / 2, ARCHIVE.maxZ]} receiveShadow>
          <planeGeometry args={[sideLen, ARCHIVE.height]} />
          <meshStandardMaterial color={STONE} flatShading />
        </mesh>
      ))}
      <mesh rotation={[0, Math.PI, 0]} position={[0, (ARCHIVE.height + 3.4) / 2, ARCHIVE.maxZ]}>
        <planeGeometry args={[ARCHIVE_DOOR.width, ARCHIVE.height - 3.4]} />
        <meshStandardMaterial color={STONE} flatShading />
      </mesh>

      {([-1, 1] as const).map((s) => (
        <Part key={s} color={PAL.timber} position={[s * (ARCHIVE_DOOR.width / 4), 1.7, ARCHIVE.maxZ - 0.12]} grow={1.04}>
          <boxGeometry args={[ARCHIVE_DOOR.width / 2 - 0.05, 3.4, 0.2]} />
        </Part>
      ))}
      <Part color={PAL.iron} position={[0, 1.6, ARCHIVE.maxZ - 0.3]} grow={1.2}>
        <torusGeometry args={[0.18, 0.04, 6, 14]} />
      </Part>

      {/* A rug in front of the shelves: furniture, no fact. */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, ARCHIVE.minZ + 4.2]} receiveShadow>
        <planeGeometry args={[9, 3.4]} />
        <meshStandardMaterial color={PAL.tealDark} flatShading />
      </mesh>

      {BOOKCASE_XS.map((x) => (
        <Bookcase key={x} x={x} />
      ))}
      {books.map((b) => (
        <Book key={b.id} b={b} pulled={b.id === pulledId} />
      ))}
      {look === "fog" && dustSheets().map((s) => <DustSheet key={s.x} s={s} />)}

      <WorldLabel
        position={[0, SHELF_PLATE.y, SHELF_PLATE.z]}
        distanceFactor={SHELF_PLATE.distanceFactor}
        reveal="always"
        hang
        wrap
        maxWidth={SHELF_PLATE.maxWidth}
        fog={look === "fog"}
      >
        {plate.map((line, i) => (
          <div key={line} className={i === 0 ? "text-sm font-semibold" : "text-xs opacity-80"}>
            {line}
          </div>
        ))}
      </WorldLabel>

    </group>
  );
}
