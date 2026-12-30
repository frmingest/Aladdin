import { useMemo } from "react";
import { CuboidCollider, RigidBody } from "@react-three/rapier";
import { PAL, Part } from "./Inked";
import StaticBatch from "./StaticBatch";
import { WATCH_FACING, WATCH_POST, WATCH_SOLID, watchLook } from "./watchPlan";
import { WATCH_SIGN } from "./watchWordsV1";
import type { NightWatchStatus } from "../lib/types";
import SignMaterial from "./SignMaterial";
import { makeTexture, useDispose } from "./plateTexture";
import { namePlate } from "./signBoardArt";

/** Where the notice sheets are pinned (above the plate, below the arm): a stagger, so they read as separate papers. */
const NOTICE_SHEETS = [
  { x: 0.0, y: 2.05, tilt: 0.06 },
  { x: 0.14, y: 2.5, tilt: -0.1 },
  { x: -0.14, y: 2.3, tilt: 0.12 },
] as const;

/** Warm lantern light, never red or green. */
const FLAME = "#ffd36b";

/**
 * The Night Watch post (S16, PR 2): a timber post with a lantern and a name plate. Code-built shapes with the usual ink
 * outline. The lantern is lit when the watch reported in and dark when it did not; the plate adds "!" for a night that
 * needs a look and "?" for a watch that is not reporting (or cannot be read). It uses a bright material, not a real light,
 * so it costs nothing and flat neutral lighting stays. Nothing moves, so reduced motion needs nothing.
 */
export default function WatchPost({
  status,
  notices = 0,
}: {
  status: NightWatchStatus | null;
  /** Sheets pinned on the post (0 to 3): the Night Watch reported changes. Shape only; none when it did not report. */
  notices?: number;
}) {
  const look = watchLook(status);
  // The mark after the name ("!" needs a look, "?" not reporting) means colour is never the only signal.
  const tex = useMemo(
    () => makeTexture({ w: 256, h: 96 }, namePlate(256, 96, [{ text: look.mark ? `${WATCH_SIGN} ${look.mark}` : WATCH_SIGN, y: 48, size: 40 }], look.mark === "?")),
    [look.mark],
  );
  useDispose(tex);
  return (
    <RigidBody
      type="fixed"
      colliders={false}
      position={[WATCH_POST.x, 0, WATCH_POST.z]}
      rotation={[0, WATCH_FACING, 0]}
    >
      <CuboidCollider
        args={[WATCH_SOLID, 1.8, WATCH_SOLID]}
        position={[0, 1.8, 0]}
      />
      <StaticBatch rebuildKey={`${look.mark}|${look.lit}|${notices}`}>
        <Part color={PAL.slateDark} position={[0, 0.15, 0]} grow={1.06}>
          <cylinderGeometry args={[0.6, 0.66, 0.3, 9]} />
        </Part>
        <Part color={PAL.timberDark} position={[0, 1.7, 0]} grow={1.12}>
          <boxGeometry args={[0.24, 3.0, 0.24]} />
        </Part>
        {/* Arm and hook, then the lantern: iron frame, glass that is bright only when the watch reported in. */}
        <Part color={PAL.timber} position={[0.4, 3.15, 0]} grow={1.12}>
          <boxGeometry args={[0.9, 0.14, 0.14]} />
        </Part>
        <Part color={PAL.iron} position={[0.8, 2.85, 0]} grow={1.12}>
          <boxGeometry args={[0.46, 0.08, 0.46]} />
        </Part>
        <Part
          color={look.lit ? FLAME : PAL.glass}
          position={[0.8, 2.6, 0]}
          grow={1.1}
          ink
        >
          <boxGeometry args={[0.34, 0.42, 0.34]} />
        </Part>
        <Part color={PAL.iron} position={[0.8, 2.34, 0]} grow={1.12}>
          <boxGeometry args={[0.46, 0.08, 0.46]} />
        </Part>
        {/* Sheets pinned above the plate: one per change the Night Watch listed, up to three. No sheet is not "quiet". */}
        {NOTICE_SHEETS.slice(0, Math.max(0, Math.min(3, notices))).map((s, i) => (
          <Part key={i} color={PAL.cream} position={[s.x, s.y, 0.15]} rotation={[0, 0, s.tilt]} grow={1.08}>
            <boxGeometry args={[0.36, 0.44, 0.03]} />
          </Part>
        ))}
        {/* Name plate on the post. */}
        <Part color={PAL.timber} position={[0, 1.35, 0.16]} grow={1.04}>
          <boxGeometry args={[1.0, 0.42, 0.06]} />
        </Part>
        <mesh position={[0, 1.35, 0.2]} receiveShadow>
          <planeGeometry args={[0.92, 0.35]} />
          <SignMaterial map={tex} />
        </mesh>
      </StaticBatch>
    </RigidBody>
  );
}
