import { CuboidCollider, RigidBody } from "@react-three/rapier";
import { PAL, Part } from "./Inked";
import StaticBatch from "./StaticBatch";
import WorldSign from "./WorldSign";
import { LEMON_GATE, LEMON_GATE_FACING } from "./lemonGate";
import { LEMON_GATE_WORDS } from "./lemonGateWordsV1";

/**
 * The lemon gate (#545): a small timber arch with a brass lintel and a big lemon crest on top, straight ahead of the courtyard
 * arrival. It is the door into the practice yard, whose made-up shop is Pip's Lemonade, so the lemon is the one picture that
 * says "the practice shop" before you read the plank. Plain code-built shapes with the usual ink outline, palette colours only,
 * the same build as the Market Quarter's arch but smaller. It carries no fact and does not move. The gap between the posts is
 * open ground.
 */
export default function LemonGate() {
  return (
    <RigidBody type="fixed" colliders={false} position={[LEMON_GATE.x, 0, LEMON_GATE.z]} rotation={[0, LEMON_GATE_FACING, 0]}>
      {([-1.3, 1.3] as const).map((x) => (
        <CuboidCollider key={x} args={[0.2, 1.5, 0.2]} position={[x, 1.5, 0]} />
      ))}
      <StaticBatch>
        {([-1.3, 1.3] as const).map((x) => (
          <Part key={x} color={PAL.timberLight} position={[x, 1.5, 0]} grow={1.1}>
            <boxGeometry args={[0.4, 3, 0.4]} />
          </Part>
        ))}
        <Part color={PAL.brass} position={[0, 3.1, 0]} grow={1.05}>
          <boxGeometry args={[3.2, 0.3, 0.4]} />
        </Part>
        {/* The crest: a lemon on its side, with a leaf, standing on the lintel. */}
        <Part color={PAL.lemon} position={[0, 3.85, 0]} scale={[1, 0.72, 0.55]} grow={1.08}>
          <sphereGeometry args={[0.6, 16, 12]} />
        </Part>
        {/* The two pointed ends that make it a lemon and not an egg. */}
        {([-1, 1] as const).map((side) => (
          <Part key={side} color={PAL.lemon} position={[side * 0.62, 3.85, 0]} rotation={[0, 0, (-side * Math.PI) / 2]} grow={1.08}>
            <coneGeometry args={[0.16, 0.26, 10]} />
          </Part>
        ))}
        <Part color={PAL.moss} position={[0.42, 4.25, 0]} rotation={[0, 0, -0.6]} grow={1.1}>
          <boxGeometry args={[0.36, 0.14, 0.06]} />
        </Part>
      </StaticBatch>
      <WorldSign spec={{ kind: "plank", lines: [LEMON_GATE_WORDS.label] }} position={[0, 2.55, 0.25]} width={2} />
    </RigidBody>
  );
}
