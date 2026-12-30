import { Component, Suspense, useMemo } from "react";
import type { ReactNode } from "react";
import { Box3, Vector3 } from "three";
import { Html, useGLTF } from "@react-three/drei";
import { useNear } from "./nearStore";
import { CuboidCollider, RigidBody } from "@react-three/rapier";
import { PAL, Part } from "./Inked";
import { BOARDS, BOARD_SLOTS, HALL, HALL_DOOR, HALL_DRESSING, boardShape } from "./townHallRoomLogic";
import type { Board, BoardSlot } from "./townHallRoomLogic";
import { boardFacts, boardHeadline, boardPins } from "./boardHeadlines";
import type { HeadlineData } from "./boardHeadlines";
import { useBoardHeadlines } from "./useBoardHeadlines";
import { boardPx, drawBoard } from "./townHallBoardArt";
import type { BoardFace } from "./townHallBoardArt";
import { makeTexture, useDispose } from "./plateTexture";
import { TOWN_HALL_WORDS } from "./townHallWordsV1";
import { SCENERY_URL } from "./sceneryPieces";
import StaticBatch from "./StaticBatch";
import { HALL_TOKENS, LABEL_TOKENS } from "./gameTokens";
import WorldLabel from "./WorldLabel";
import SignMaterial from "./SignMaterial";

const PLASTER = "#d8c6a4";
const FLOOR = "#7a5638";
const LAMP = LABEL_TOKENS.nowPlate;
/** Warm torch light, the same on both sides of the hall: the boards are unlit plates, so no board reads kinder than another. */
const TORCH_LIGHT = HALL_TOKENS.torchLight;
const FLAME = HALL_TOKENS.flame;
const FLAME_CORE = HALL_TOKENS.flameCore;
const LENGTH_Z = HALL.maxZ - HALL.minZ;
const MID_Z = (HALL.maxZ + HALL.minZ) / 2;
const WIDTH_X = HALL.maxX - HALL.minX;
/** The pale face sits this far inside the frame on every side. */
const FACE_INSET = 0.2;

/**
 * One notice board: a frame and a painted parchment face with its title, the plain page name and, when known, its number
 * from the flat page's own function (#573). Unknown says "Not read yet". No colour that reads as a verdict.
 */
function BoardMesh({ board, slot, active, data }: { board: Board; slot: BoardSlot; active: boolean; data: HeadlineData }) {
  const { w, h, centreY } = boardShape(board.id);
  const face = { w: w - FACE_INSET * 2, h: h - FACE_INSET * 2 };
  const facts = boardFacts(board.id, data);
  const pins = boardPins(board.id, data);
  const headline = boardHeadline(board.id, data);
  // One string for everything painted, so the face is redrawn only when a number arrives or you step up to it; never per frame.
  const paint = JSON.stringify({ title: board.title, kind: TOWN_HALL_WORDS.kind[board.id], facts, pins, active, fw: face.w, fh: face.h });
  const texture = useMemo(() => {
    const p = JSON.parse(paint) as BoardFace & { active: boolean; fw: number; fh: number };
    const px = boardPx({ w: p.fw, h: p.fh });
    return makeTexture(px, (ctx) => drawBoard(ctx, px, p, p.active));
  }, [paint]);
  useDispose(texture);
  return (
    <group position={[slot.x, 0, slot.z]} rotation={[0, slot.yaw, 0]}>
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[w / 2, h / 2, 0.3]} position={[0, centreY, -0.1]} />
      </RigidBody>
      <Part color={PAL.timberDark} position={[0, centreY, -0.2]} grow={1.02}>
        <boxGeometry args={[w, h, 0.14]} />
      </Part>
      <mesh position={[0, centreY, -0.11]} receiveShadow>
        <planeGeometry args={[face.w, face.h]} />
        <SignMaterial map={texture} />
      </mesh>
      {([-1, 1] as const).map((s) => (
        <Part key={s} color={PAL.timber} position={[s * (w / 2 - 0.1), (centreY - h / 2 + 0.4) / 2, 0]} grow={1.1}>
          <boxGeometry args={[0.14, centreY - h / 2 + 0.4, 0.14]} />
        </Part>
      ))}
      {active && (
        <group position={[0, centreY, -0.05]}>
          {([-1, 1] as const).map((s) => (
            <mesh key={`v${s}`} position={[s * (w / 2 + 0.08), 0, 0]}>
              <boxGeometry args={[0.08, h + 0.2, 0.08]} />
              <meshBasicMaterial color={LAMP} />
            </mesh>
          ))}
          {([-1, 1] as const).map((s) => (
            <mesh key={`h${s}`} position={[0, s * (h / 2 + 0.06), 0]}>
              <boxGeometry args={[w + 0.24, 0.08, 0.08]} />
              <meshBasicMaterial color={LAMP} />
            </mesh>
          ))}
        </group>
      )}
      {/* Title, page name and number are painted on the face. Screen readers get all of it at any distance (the near tag below is hidden from afar). */}
      <Html position={[0, centreY, 0]} style={{ pointerEvents: "none" }}>
        <div className="sr-only">
          {board.title}. {TOWN_HALL_WORDS.kind[board.id]}. {headline ?? TOWN_HALL_WORDS.notReadYet}.
        </div>
      </Html>
      {/* The near tag hangs under the board with the one-line description. */}
      <WorldLabel position={[0, centreY - h / 2 - 0.08, 0.05]} distanceFactor={9} wrap maxWidth={240} hang>
        <div className="text-xs opacity-80">{board.line}</div>
      </WorldLabel>
    </group>
  );
}

/** If scenery.glb fails to load, the hall simply has no torches. */
class DressingBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    console.warn("Town Hall torches failed to load, leaving them out:", error);
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

const DRESSING_SCALE = 1.6;

function DressingPieces() {
  const gltf = useGLTF(SCENERY_URL);
  const pieces = useMemo(
    () =>
      HALL_DRESSING.map((d) => {
        const node = gltf.scene.getObjectByName(d.model);
        if (!node) return null;
        const object = node.clone(true);
        // The torch model is the bracket only; a still flame sits on its top, the same on every torch.
        const box = new Box3().setFromObject(object);
        const flame = d.model === "torch_mounted" ? new Vector3((box.min.x + box.max.x) / 2, box.max.y, (box.min.z + box.max.z) / 2).multiplyScalar(DRESSING_SCALE) : null;
        return { d, object, flame };
      }).filter((p) => p !== null),
    [gltf.scene],
  );
  return (
    <StaticBatch>
      {pieces.map(({ d, object, flame }) => (
        <group key={d.id} position={[d.x, d.y, d.z]} rotation={[0, d.yaw, 0]}>
          <primitive object={object} scale={DRESSING_SCALE} />
          {flame && (
            <group position={[flame.x, flame.y, flame.z]}>
              <mesh position={[0, 0.16, 0]}>
                <coneGeometry args={[0.13, 0.42, 7]} />
                <meshBasicMaterial color={FLAME} toneMapped={false} />
              </mesh>
              <mesh position={[0, 0.1, 0]}>
                <coneGeometry args={[0.07, 0.24, 6]} />
                <meshBasicMaterial color={FLAME_CORE} toneMapped={false} />
              </mesh>
            </group>
          )}
        </group>
      ))}
    </StaticBatch>
  );
}

/** Torches on the walls: decoration only, no piece reads or shows any data. Two warm lights, mirrored. */
function HallDressing() {
  return (
    <>
      {([-1, 1] as const).map((s) => (
        <pointLight key={s} color={TORCH_LIGHT} intensity={22} distance={18} decay={2} position={[s * 6, 3.8, -4]} />
      ))}
      <DressingBoundary>
        <Suspense fallback={null}>
          <DressingPieces />
        </Suspense>
      </DressingBoundary>
    </>
  );
}

/**
 * The inside of the Town Hall: one hall, six notice boards, a door. Code-built shapes with the same ink outline
 * as the rest; the room is furniture only and carries no fact. Walls are drawn from inside only (single-sided),
 * so the follow camera can sit outside them without a wall in the way. Torches from scenery.glb (#573). Nothing animates.
 */
export default function TownHallRoom() {
  // The board you stand at lights up; the one watcher (near.ts) says which.
  const active = useNear("board");
  const data = useBoardHeadlines();
  const doorGap = HALL_DOOR.width / 2;
  const sideLen = (WIDTH_X - HALL_DOOR.width) / 2;
  return (
    <group>
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[WIDTH_X / 2 + 1, 0.5, LENGTH_Z / 2 + 1]} position={[0, -0.5, MID_Z]} />
        <CuboidCollider args={[WIDTH_X / 2 + 1, HALL.height / 2, 0.5]} position={[0, HALL.height / 2, HALL.minZ - 0.5]} />
        <CuboidCollider args={[0.5, HALL.height / 2, LENGTH_Z / 2 + 1]} position={[HALL.minX - 0.5, HALL.height / 2, MID_Z]} />
        <CuboidCollider args={[0.5, HALL.height / 2, LENGTH_Z / 2 + 1]} position={[HALL.maxX + 0.5, HALL.height / 2, MID_Z]} />
        <CuboidCollider args={[WIDTH_X / 2 + 1, HALL.height / 2, 0.5]} position={[0, HALL.height / 2, HALL.maxZ + 0.5]} />
      </RigidBody>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, MID_Z]} receiveShadow>
        <planeGeometry args={[WIDTH_X, LENGTH_Z]} />
        <meshStandardMaterial color={FLOOR} flatShading />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, HALL.height, MID_Z]}>
        <planeGeometry args={[WIDTH_X, LENGTH_Z]} />
        <meshStandardMaterial color={HALL_TOKENS.ceiling} flatShading />
      </mesh>
      <mesh position={[0, HALL.height / 2, HALL.minZ]} receiveShadow>
        <planeGeometry args={[WIDTH_X, HALL.height]} />
        <meshStandardMaterial color={PLASTER} flatShading />
      </mesh>
      <mesh rotation={[0, Math.PI / 2, 0]} position={[HALL.minX, HALL.height / 2, MID_Z]} receiveShadow>
        <planeGeometry args={[LENGTH_Z, HALL.height]} />
        <meshStandardMaterial color={PLASTER} flatShading />
      </mesh>
      <mesh rotation={[0, -Math.PI / 2, 0]} position={[HALL.maxX, HALL.height / 2, MID_Z]} receiveShadow>
        <planeGeometry args={[LENGTH_Z, HALL.height]} />
        <meshStandardMaterial color={PLASTER} flatShading />
      </mesh>
      {([-1, 1] as const).map((s) => (
        <mesh key={s} rotation={[0, Math.PI, 0]} position={[s * (doorGap + sideLen / 2), HALL.height / 2, HALL.maxZ]} receiveShadow>
          <planeGeometry args={[sideLen, HALL.height]} />
          <meshStandardMaterial color={PLASTER} flatShading />
        </mesh>
      ))}
      <mesh rotation={[0, Math.PI, 0]} position={[0, (HALL.height + 3.4) / 2, HALL.maxZ]}>
        <planeGeometry args={[HALL_DOOR.width, HALL.height - 3.4]} />
        <meshStandardMaterial color={PLASTER} flatShading />
      </mesh>

      {[-6, -1, 4].map((z) => (
        <Part key={z} color={PAL.timberDark} position={[0, HALL.height - 0.25, z]} grow={1.04}>
          <boxGeometry args={[WIDTH_X, 0.4, 0.5]} />
        </Part>
      ))}

      {([-1, 1] as const).map((s) => (
        <Part key={s} color={PAL.timber} position={[s * (HALL_DOOR.width / 4), 1.7, HALL.maxZ - 0.12]} grow={1.04}>
          <boxGeometry args={[HALL_DOOR.width / 2 - 0.05, 3.4, 0.2]} />
        </Part>
      ))}
      <Part color={PAL.iron} position={[0, 1.6, HALL.maxZ - 0.3]} grow={1.2}>
        <torusGeometry args={[0.18, 0.04, 6, 14]} />
      </Part>

      {/* A rug in the middle: furniture, no fact. */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -1]} receiveShadow>
        <planeGeometry args={[8, 5]} />
        <meshStandardMaterial color={PAL.tealDark} flatShading />
      </mesh>

      {BOARD_SLOTS.map((slot) => {
        const board = BOARDS.find((b) => b.id === slot.id);
        return board ? <BoardMesh key={slot.id} board={board} slot={slot} active={active === slot.id} data={data} /> : null;
      })}

      <HallDressing />

    </group>
  );
}
