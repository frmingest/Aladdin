import { CuboidCollider, RigidBody } from "@react-three/rapier";
import { MeshStandardMaterial } from "three";
import { WORLD_TOKENS } from "./gameTokens";
import { PAL, Part } from "./Inked";
import { WALL_STONE } from "./wallStoneV1";
import type { WallStoneView } from "./wallStoneV1";
import type { StoneTier } from "./wallStoneWordsV1";
import { WALL_STONE_WORDS } from "./wallStoneWordsV1";
import WorldLabel from "./WorldLabel";
import WorldSign from "./WorldSign";

/** One moss material for every patch, made once (feel review: no new material per patch). */
const MOSS_MATERIAL = new MeshStandardMaterial({ color: PAL.moss, flatShading: true });

/**
 * A chip of the wall itself, set on the stone's cap: what the walls are made of, as a thing you can see. Shape carries it
 * as well as colour: basalt is a dark six-sided column, granite a squared block, brick two courses, timber a plank with a
 * crack, rotted a broken stump. Never drawn while the card waits (the tier stays carved over) or when the walls are unknown.
 */
function TierChip({ tier }: { tier: StoneTier }) {
  if (tier === "basalt") {
    return (
      <Part color={PAL.iron} position={[0, 0.22, 0]} grow={1.08}>
        <cylinderGeometry args={[0.22, 0.22, 0.44, 6]} />
      </Part>
    );
  }
  if (tier === "granite") {
    return (
      <Part color={PAL.stone} position={[0, 0.17, 0]} grow={1.08}>
        <boxGeometry args={[0.5, 0.34, 0.34]} />
      </Part>
    );
  }
  if (tier === "brick") {
    return (
      <>
        {[0, 1].map((row) => (
          <Part key={row} color={WORLD_TOKENS.brick} position={[row === 0 ? -0.08 : 0.08, 0.09 + row * 0.18, 0]} grow={1.08}>
            <boxGeometry args={[0.42, 0.16, 0.28]} />
          </Part>
        ))}
      </>
    );
  }
  if (tier === "timber") {
    return (
      <Part color={PAL.timberLight} position={[0, 0.2, 0]} rotation={[0, 0, 0.12]} grow={1.1}>
        <boxGeometry args={[0.14, 0.4, 0.3]} />
      </Part>
    );
  }
  return (
    <Part color={PAL.timberDark} position={[0, 0.1, 0]} rotation={[0.3, 0, -0.25]} grow={1.12}>
      <boxGeometry args={[0.16, 0.2, 0.26]} />
    </Part>
  );
}

/** Moss patches by level: a little on the cap when ageing; thick, and creeping down the face, when overgrown. */
const MOSS_PATCHES: Record<1 | 2, readonly { p: [number, number, number]; s: [number, number, number] }[]> = {
  1: [
    { p: [-0.45, 1.72, 0.05], s: [0.5, 0.08, 0.4] },
    { p: [0.62, 1.2, 0.26], s: [0.12, 0.4, 0.06] },
  ],
  2: [
    { p: [-0.35, 1.72, 0.0], s: [0.8, 0.1, 0.48] },
    { p: [0.45, 1.72, -0.05], s: [0.4, 0.1, 0.4] },
    { p: [-0.62, 1.1, 0.26], s: [0.14, 0.8, 0.06] },
    { p: [0.62, 0.9, 0.26], s: [0.14, 1.0, 0.06] },
    { p: [0.1, 0.35, 0.27], s: [0.9, 0.3, 0.06] },
  ],
};

/**
 * The wall stone (#550), east of the path, opposite the gate stone. It carves what the backend stored about the walls: the
 * tier, the one number that decided it, and how old the look is. Moss grows on an old look. Unknown walls are a "?" in a
 * cloud of mist, never a weak-looking stone. Nothing here moves, so it costs no frame work.
 */
export default function WallStone({ view, active }: { view: WallStoneView; active: boolean }) {
  const fog = view.look === "fog";
  const lines = [view.title, ...view.lines, ...(view.look === "known" ? [view.age] : []), ...(view.sample ? [WALL_STONE_WORDS.sample] : [])];
  const showChip = view.look === "known" && view.tier !== null && !view.covered;
  return (
    <group position={[WALL_STONE.x, 0, WALL_STONE.z]}>
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[0.7, 0.85, 0.25]} position={[0, 0.85, 0]} />
      </RigidBody>
      <Part color={PAL.slate} position={[0, 0.85, 0]} grow={1.05}>
        <boxGeometry args={[1.4, 1.7, 0.5]} />
      </Part>
      <Part color={PAL.slateDark} position={[0, 0.08, 0]} grow={1.05}>
        <boxGeometry args={[1.8, 0.16, 0.8]} />
      </Part>
      {showChip && view.tier && (
        <group position={[0, 1.7, 0]}>
          <TierChip tier={view.tier} />
        </group>
      )}
      {view.moss > 0 &&
        MOSS_PATCHES[view.moss as 1 | 2].map((m, i) => (
          <mesh key={i} position={m.p} material={MOSS_MATERIAL}>
            <boxGeometry args={m.s} />
          </mesh>
        ))}
      <WorldSign spec={{ kind: "stone", lines, fog }} position={[0, 0.95, 0.26]} width={1.3} both={false} />
      {fog && (
        // Drawn after the carved sign, so the two see-through layers never sort the wrong way round (feel review).
        <mesh position={[0, 1.0, 0]} renderOrder={1}>
          <sphereGeometry args={[1.3, 12, 10]} />
          <meshStandardMaterial color={WORLD_TOKENS.mist} transparent opacity={0.3} depthWrite={false} />
        </mesh>
      )}
      <WorldLabel position={[0, 2.5, 0]} distanceFactor={9} now={active} fog={fog}>
        <span aria-hidden="true" className="mr-1 font-bold">
          {fog ? "?" : "▦"}
        </span>
        {fog ? WALL_STONE_WORDS.fogLine : view.title}
      </WorldLabel>
    </group>
  );
}
