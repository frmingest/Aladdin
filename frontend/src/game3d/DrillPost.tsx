import { CuboidCollider, RigidBody } from "@react-three/rapier";
import { PAL, Part } from "./Inked";
import StaticBatch from "./StaticBatch";
import { DRILL_POST, DRILL_POST_FACING } from "./stormDrill";
import { STORM_GROUND } from "./practiceYardLogic";

/**
 * The drill post: a timber stake with a board and a blue pennant, where you start a Storm Drill. It stands on the Siege
 * Field (#551) on a round of the practice yard's storm ground (the grey-green of a field under cloud), so a player who
 * learned the storm in the yard knows the look. Plain code-built shapes with the usual ink outline. Furniture only: it
 * carries no fact and does not move (so reduced motion needs nothing).
 */
export default function DrillPost() {
  return (
    <RigidBody type="fixed" colliders={false} position={[DRILL_POST.x, 0, DRILL_POST.z]} rotation={[0, DRILL_POST_FACING, 0]}>
      <CuboidCollider args={[0.9, 1.2, 0.2]} position={[0, 1.2, 0]} />
      {/* The storm ground under the post: one flat disc, just above the meadow. */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0.6]} receiveShadow>
        <circleGeometry args={[2.6, 32]} />
        {/* Pulled toward the camera in depth, so it never flickers against the meadow (feel review). */}
        <meshStandardMaterial color={STORM_GROUND.paddock} flatShading polygonOffset polygonOffsetFactor={-1} />
      </mesh>
      <StaticBatch>
        {([-0.8, 0.8] as const).map((x) => (
          <Part key={x} color={PAL.timberDark} position={[x, 1.2, 0]} grow={1.2}>
            <boxGeometry args={[0.16, 2.4, 0.16]} />
          </Part>
        ))}
        <Part color={PAL.timberLight} position={[0, 1.9, 0.02]} grow={1.08}>
          <boxGeometry args={[1.9, 0.9, 0.1]} />
        </Part>
        {/* Two crossed strokes on the board: a target mark, no words to read. */}
        <Part color={PAL.iron} position={[0, 1.9, 0.09]} grow={1.1} ink={false}>
          <boxGeometry args={[0.9, 0.12, 0.04]} />
        </Part>
        <Part color={PAL.iron} position={[0, 1.9, 0.09]} grow={1.1} ink={false}>
          <boxGeometry args={[0.12, 0.6, 0.04]} />
        </Part>
        <Part color={PAL.teal} position={[0, 2.65, 0]} grow={1.15}>
          <boxGeometry args={[0.9, 0.35, 0.05]} />
        </Part>
      </StaticBatch>
    </RigidBody>
  );
}
