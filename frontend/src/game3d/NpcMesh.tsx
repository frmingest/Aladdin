import { useRef } from "react";
import type { MutableRefObject } from "react";
import { useFrame } from "@react-three/fiber";
import { CylinderCollider, RigidBody } from "@react-three/rapier";
import type { Group } from "three";
import Avatar from "./Avatar";
import BlobShadow from "./BlobShadow";
import { CLIP } from "./animClips";
import { DUEL_CLIP_FILES, MARLIE_ARMS } from "./duelLook";
import type { DuelFigure } from "./duelLook";
import { OracleFigure, PartnerFigure } from "./Figures";
import { shortestAngle } from "./movement";
import { NPC_SOLID_RADIUS, yawToward } from "./npcs";
import type { Npc } from "./npcs";
import WorldLabel from "./WorldLabel";

const TURN_RATE = 6;

/**
 * A person in the courtyard, a solid figure turned toward the middle. You walk round them.
 * The real model (models3d.ts) shows when it has loaded; the shape figure shows while it loads
 * and if it ever fails. When you are close enough to talk, they turn to face you, then turn back.
 */
export default function NpcMesh({
  npc,
  active,
  playerPos,
  talking = false,
  cheerKey = null,
  duel = null,
}: {
  npc: Npc;
  active: boolean;
  /** Their dialogue is open: the Oracle casts. */
  talking?: boolean;
  cheerKey?: number | null;
  playerPos?: MutableRefObject<{ x: number; z: number }>;
  /** In a trial by combat (#566): sword and shield out, his moves. Null in peace. */
  duel?: DuelFigure | null;
}) {
  const turn = useRef<Group>(null);

  useFrame((_, delta) => {
    const g = turn.current;
    if (!g) return;
    // The body already faces npc.facing; this extra turn is relative to that.
    const target = active && playerPos ? yawToward(npc, playerPos.current) - npc.facing : 0;
    g.rotation.y += shortestAngle(g.rotation.y, target) * Math.min(1, TURN_RATE * Math.min(delta, 0.05));
  });

  const shape = (
    <group scale={npc.height / 1.9}>{npc.art === "oracle" ? <OracleFigure /> : <PartnerFigure />}</group>
  );

  return (
    <RigidBody type="fixed" colliders={false} position={[npc.x, 0, npc.z]} rotation={[0, npc.facing, 0]}>
      <CylinderCollider args={[0.9, NPC_SOLID_RADIUS]} position={[0, 0.9, 0]} />
      <BlobShadow radius={0.65} />
      <group ref={turn}>
        <Avatar
          id={npc.art}
          height={npc.height}
          fallback={shape}
          pose={duel ? duel.pose : talking && npc.id === "oracle" ? CLIP.cast : null}
          cheerKey={cheerKey}
          show={duel ? MARLIE_ARMS : undefined}
          clipUrls={duel ? DUEL_CLIP_FILES : undefined}
          act={duel?.act ?? null}
        />
      </group>
      {/* In a duel the HUD's cue stands where his name tag would: the tag steps aside. */}
      {!duel && (
        <WorldLabel position={[0, npc.height + 0.5, 0]} distanceFactor={14}>
          {npc.name}
        </WorldLabel>
      )}
    </RigidBody>
  );
}
