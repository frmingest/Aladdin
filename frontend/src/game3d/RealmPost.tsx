import { useMemo } from "react";
import type { CanvasTexture } from "three";
import { CuboidCollider, RigidBody } from "@react-three/rapier";
import StaticBatch from "./StaticBatch";
import { PAL, Part } from "./Inked";
import {
  REALM_FACING,
  REALM_POST,
  REALM_SOLID,
  pennantLook,
} from "./realmPlan";
import type { PennantShape } from "./realmPlan";
import { REALM_PLATE } from "./realmWordsV1";
import { SIEGE_LABEL } from "../lib/fortress";
import type { RealmLevel } from "../lib/realmVerdict";
import type { FortressSiegeLevel } from "../lib/types";
import SignMaterial from "./SignMaterial";
import { makeTexture, useDispose } from "./plateTexture";
import { namePlate } from "./signBoardArt";

/** A plate with one word on it. The word is always there, so colour is never the only signal. */
function usePlate(text: string, size: number, unknown: boolean): CanvasTexture {
  const tex = useMemo(() => makeTexture({ w: 256, h: 96 }, namePlate(256, 96, [{ text, y: 48, size }], unknown)), [text, size, unknown]);
  useDispose(tex);
  return tex;
}

/** One shape per level, so the pennant reads without colour. */
function PennantShapeMesh({
  shape,
  color,
}: {
  shape: PennantShape;
  color: string;
}) {
  switch (shape) {
    case "square":
      return (
        <Part color={color} grow={1.08}>
          <boxGeometry args={[0.9, 0.9, 0.06]} />
        </Part>
      );
    case "triangle":
      return (
        <Part
          color={color}
          rotation={[Math.PI / 2, 0, -Math.PI / 2]}
          grow={1.08}
        >
          <cylinderGeometry args={[0.6, 0.6, 0.06, 3]} />
        </Part>
      );
    case "disc":
      return (
        <Part color={color} rotation={[Math.PI / 2, 0, 0]} grow={1.08}>
          <cylinderGeometry args={[0.48, 0.48, 0.06, 20]} />
        </Part>
      );
    default:
      // The open ring: "I do not know".
      return (
        <Part color={color} grow={1.1}>
          <torusGeometry args={[0.4, 0.1, 8, 18]} />
        </Part>
      );
  }
}

/**
 * The Realm post (S16, PR 3): a banner pole on the road to the keep. The pennant is the verdict on the whole fortress
 * (one level, by shape and word); a second plate says the weather in the flat page's own words. Code-built, the usual
 * ink outline, no light, no animation. Press E and the flat verdict card opens in a panel.
 */
export default function RealmPost({
  level,
  siege,
}: {
  level: RealmLevel | null;
  siege: FortressSiegeLevel | null;
}) {
  const look = pennantLook(level);
  const verdictTex = usePlate(REALM_PLATE[look.level], 40, look.level === "unknown");
  const weatherTex = usePlate(SIEGE_LABEL[siege ?? "unsurveyed"], 34, (siege ?? "unsurveyed") === "unsurveyed");
  return (
    <RigidBody
      type="fixed"
      colliders={false}
      position={[REALM_POST.x, 0, REALM_POST.z]}
      rotation={[0, REALM_FACING, 0]}
    >
      <CuboidCollider
        args={[REALM_SOLID, 2.2, REALM_SOLID]}
        position={[0, 2.2, 0]}
      />
      <StaticBatch rebuildKey={`${look.level}|${siege ?? "unsurveyed"}`}>
        <Part color={PAL.slateDark} position={[0, 0.15, 0]} grow={1.06}>
          <cylinderGeometry args={[0.6, 0.66, 0.3, 9]} />
        </Part>
        <Part color={PAL.timberDark} position={[0, 2.1, 0]} grow={1.12}>
          <boxGeometry args={[0.24, 3.8, 0.24]} />
        </Part>
        {/* Arm and pennant at the top. */}
        <Part color={PAL.timber} position={[0.55, 3.75, 0]} grow={1.12}>
          <boxGeometry args={[1.1, 0.12, 0.12]} />
        </Part>
        <group position={[0.75, 3.2, 0]}>
          <PennantShapeMesh shape={look.shape} color={look.color} />
        </group>
        {/* Verdict plate (the word for the pennant) and weather plate (the flat page's own weather words). */}
        <Part color={PAL.timber} position={[0, 1.75, 0.16]} grow={1.04}>
          <boxGeometry args={[1.0, 0.42, 0.06]} />
        </Part>
        <mesh position={[0, 1.75, 0.2]} receiveShadow>
          <planeGeometry args={[0.92, 0.35]} />
          <SignMaterial map={verdictTex} />
        </mesh>
        <Part color={PAL.timber} position={[0, 1.25, 0.16]} grow={1.04}>
          <boxGeometry args={[1.0, 0.42, 0.06]} />
        </Part>
        <mesh position={[0, 1.25, 0.2]} receiveShadow>
          <planeGeometry args={[0.92, 0.35]} />
          <SignMaterial map={weatherTex} />
        </mesh>
      </StaticBatch>
    </RigidBody>
  );
}
