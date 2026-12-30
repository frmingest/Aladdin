import { useMemo } from "react";
import { CuboidCollider, RigidBody } from "@react-three/rapier";
import { DoubleSide } from "three";

const HEDGE = "#4f7a3a";
const HEDGE_SEGMENTS = 40;

/** The hedge round the edge of the practice yard: one drawn tube, and a ring of solid blocks so the hero cannot walk out. */
export default function HedgeRing({ radius }: { radius: number }) {
  const blocks = useMemo(() => {
    const half = (Math.PI * radius) / HEDGE_SEGMENTS + 0.15;
    return Array.from({ length: HEDGE_SEGMENTS }, (_, i) => {
      const a = (i / HEDGE_SEGMENTS) * Math.PI * 2;
      return { key: i, half, x: Math.cos(a) * (radius + 0.4), z: Math.sin(a) * (radius + 0.4), rot: -a - Math.PI / 2 };
    });
  }, [radius]);
  return (
    <>
      <RigidBody type="fixed" colliders={false}>
        {blocks.map((b) => (
          <CuboidCollider key={b.key} args={[b.half, 1.5, 0.4]} position={[b.x, 1.5, b.z]} rotation={[0, b.rot, 0]} />
        ))}
      </RigidBody>
      <mesh position={[0, 0.7, 0]}>
        <cylinderGeometry args={[radius, radius, 1.4, 48, 1, true]} />
        <meshStandardMaterial color={HEDGE} flatShading side={DoubleSide} />
      </mesh>
    </>
  );
}
