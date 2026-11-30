import { useRef, useSyncExternalStore } from "react";
import type { MutableRefObject } from "react";
import { MeshStandardMaterial } from "three";
import type { Group } from "three";
import { useFrame } from "@react-three/fiber";
import { PAL } from "./Inked";
import { prefersReducedMotion, subscribeReducedMotion } from "./motionPref";
import { SHOW_SPOTS, showReached } from "./wallStoneV1";
import { WALL_STONE_WORDS } from "./wallStoneWordsV1";
import WorldLabel from "./WorldLabel";
import type { ShowSpot } from "./wallStoneV1";

/** The ring's size on the ground: round the moat it circles the whole tower. */
const RING_RADIUS: Record<ShowSpot, number> = { wallStone: 1.3, moat: 4.6, price: 1.2 };
const MARK_Y: Record<ShowSpot, number> = { wallStone: 3.2, moat: 13, price: 3.6 };
/** One brass material for the ring and the arrow (feel review). */
const BRASS = new MeshStandardMaterial({ color: PAL.brass, emissive: PAL.brass, emissiveIntensity: 0.6, flatShading: true });

/**
 * The "Show me" mark (#550): a gold ring on the ground round the spot a Book page points at, and a gold arrow over it, so
 * you see where to walk from the gate. The arrow bobs; with reduced motion it stands still. One small group, no light, no
 * collider; the page takes it away once you reach the spot.
 */
export default function ShowMeRing({
  spot,
  pos,
  onReached,
}: {
  spot: ShowSpot;
  pos: MutableRefObject<{ x: number; z: number }>;
  /** Called once, the frame you come within reach of the spot. */
  onReached?: () => void;
}) {
  const reduced = useSyncExternalStore(subscribeReducedMotion, prefersReducedMotion, () => false);
  const arrow = useRef<Group>(null);
  const at = SHOW_SPOTS[spot];
  const y = MARK_Y[spot];
  const told = useRef(false);
  const since = useRef<number | null>(null);
  useFrame((state) => {
    // Half a second's grace after the ring appears: the hero's spot is only set once the new land has been placed.
    if (since.current === null) since.current = state.clock.elapsedTime;
    if (!told.current && state.clock.elapsedTime - since.current > 0.5 && showReached(spot, pos.current)) {
      told.current = true;
      onReached?.();
    }
    if (reduced || !arrow.current) return;
    arrow.current.position.y = y + Math.sin(state.clock.elapsedTime * 2.4) * 0.25;
  });
  return (
    <group position={[at.x, 0, at.z]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.12, 0]} material={BRASS}>
        <torusGeometry args={[RING_RADIUS[spot], 0.09, 6, 40]} />
      </mesh>
      <group ref={arrow} position={[0, y, 0]}>
        <mesh rotation={[Math.PI, 0, 0]} material={BRASS}>
          <coneGeometry args={[0.35, 0.7, 4]} />
        </mesh>
      </group>
      {/* A word as well as a gold ring: the mark never rests on colour alone (UX review). */}
      <WorldLabel position={[0, y + 0.9, 0]} distanceFactor={9} now reveal="always">
        {WALL_STONE_WORDS.showHere}
      </WorldLabel>
    </group>
  );
}
