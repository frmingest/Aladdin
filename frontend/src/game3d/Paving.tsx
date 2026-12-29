import StaticBatch from "./StaticBatch";
import type { V3 } from "./Inked";
import { PAVING_TOKENS } from "./gameTokens";
import { KERB, PAVED_RECTS, PAVED_ROUNDS, courses } from "./pavingPlan";

/** Heights over the cobbles (their top is y 0.06), a centimetre apart: enough not to flicker, low enough that the hero's feet stay on top. No colliders: you walk over it. */
const KERB_Y = 0.07;
const SLAB_Y = 0.08;
const ROUND_KERB_Y = 0.09;
const ROUND_Y = 0.1;
const FLAT: V3 = [-Math.PI / 2, 0, 0];
const SLABS = [PAVING_TOKENS.slab, PAVING_TOKENS.slabAlt] as const;

/** The road, the plaza and the two side paths (#597). Flat shapes in three tones, merged into one draw per tone. */
export default function Paving() {
  return (
    <StaticBatch>
      {PAVED_RECTS.map((r) => (
        <mesh key={r.id} position={[r.x, KERB_Y, r.z]} rotation={FLAT} receiveShadow>
          <planeGeometry args={[(r.hx + (r.along === "z" ? KERB : 0)) * 2, (r.hz + (r.along === "x" ? KERB : 0)) * 2]} />
          <meshStandardMaterial color={PAVING_TOKENS.kerb} flatShading />
        </mesh>
      ))}
      {PAVED_RECTS.flatMap((r) =>
        courses(r).map((c, i) => (
          <mesh key={`${r.id}-${i}`} position={[c.x, SLAB_Y, c.z]} rotation={FLAT} receiveShadow>
            <planeGeometry args={[c.hx * 2, c.hz * 2]} />
            <meshStandardMaterial color={SLABS[c.tone]} flatShading />
          </mesh>
        )),
      )}
      {PAVED_ROUNDS.flatMap((r) => [
        <mesh key={`${r.id}-kerb`} position={[r.x, ROUND_KERB_Y, r.z]} rotation={FLAT} receiveShadow>
          <circleGeometry args={[r.r + KERB, 40]} />
          <meshStandardMaterial color={PAVING_TOKENS.kerb} flatShading />
        </mesh>,
        <mesh key={r.id} position={[r.x, ROUND_Y, r.z]} rotation={FLAT} receiveShadow>
          <circleGeometry args={[r.r, 40]} />
          <meshStandardMaterial color={PAVING_TOKENS.slab} flatShading />
        </mesh>,
      ])}
    </StaticBatch>
  );
}
