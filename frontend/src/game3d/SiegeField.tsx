import { Component, Suspense, useEffect, useMemo, useRef, useState } from "react";
import type { MutableRefObject, ReactNode } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { CuboidCollider, CylinderCollider, RigidBody } from "@react-three/rapier";
import { AnimationMixer, Box3, IcosahedronGeometry, LoopRepeat } from "three";
import type { AnimationAction, Group, Mesh, MeshStandardMaterial, Object3D } from "three";
import { clone } from "three/examples/jsm/utils/SkeletonUtils.js";
import { CAMP_URL } from "./campPieces";
import { SIEGE_URL, SKELETON_URL } from "./holdingPieces";
import { PAL, Part } from "./Inked";
import { fitToHeight } from "./modelFit";
import { prefersReducedMotion } from "./motionPref";
import { OUTLINE_WORLD, addOutlines } from "./outline";
import { SMOKE_COLOUR, jitter } from "./fxPlan";
import { COLLAPSE_SECONDS, poseAt, shownSections } from "./siegeAssaultLogic";
import type { Assault, SkeletonClip } from "./siegeAssaultLogic";
import { useAssault } from "./useAssault";
import {
  ATTACKERS,
  ENGINES,
  FIELD_BANNERS,
  FIELD_MAX_SECTIONS,
  FIELD_ROCKS,
  FIELD_TENT,
  FIELD_PRELOAD_RANGE,
  FIELD_SLEEP_RANGE,
  FIELD_WAKE_RANGE,
  SIEGE_PLOT,
  PART_NATIVE_HEIGHT,
  RUBBLE_SPOTS,
  SECTION_HEIGHT,
  SECTION_THICKNESS,
  SECTION_WIDTH,
  TIER_PARTS,
  TOWER_SCALE,
  ghostsFor,
} from "./siegeFieldLogic";
import type { Attacker, Section } from "./siegeFieldLogic";
import { FIELD_WORDS } from "./siegeFieldWordsV2";
import { BANNER_FOR, SIEGE_STONE, STORM_STONE, WINCH, stonePlate, winchPosition, yardstickName } from "./siegeFieldTools";
import type { FieldTools } from "./siegeFieldTools";
import { FIELD_TOOLS_WORDS } from "./siegeFieldToolsWordsV1";
import { fallPercent } from "./stormDrill";
import { YARD_READING } from "./siegeYardWordsV2";
import { YARD_FAILED_TAG, yardFogTag } from "./siegeYardWordsV3";
import { yardFogWhy } from "./siegeYardWordsV4";
import { useSiegeYard } from "./useSiegeYard";
import type { YardView } from "./siegeYard";
import WorldLabel from "./WorldLabel";
import WorldSign from "./WorldSign";
import { chalkFor } from "./signTexture";

/** If a model file fails to load, the piece (and only that group) is left out; the ground, the walls' plates and the road back stay. */
class PiecesBoundary extends Component<{ what: string; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    console.warn(`3D siege field ${this.props.what} failed to load, leaving it out:`, error);
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function Model({ source, name, scale }: { source: Object3D; name: string; scale: number | [number, number, number] }) {
  const object = useMemo(() => {
    const node = source.getObjectByName(name);
    if (!node) return null;
    const copy = node.clone(true);
    copy.traverse((o) => {
      o.castShadow = true;
      o.receiveShadow = true;
    });
    return copy;
  }, [source, name]);
  return object ? <primitive object={object} scale={scale} /> : null;
}

/** Seconds a puff of dust hangs where a tower came down. */
const DUST_SECONDS = 1.3;
const DUST = Array.from({ length: 7 }, (_, i) => ({ x: (jitter(i) - 0.5) * 2.6, z: (jitter(i, 1) - 0.5) * 2 + 0.8, size: 0.7 + jitter(i, 2) * 0.8 }));

/** One shape for every puff; kept for the life of the page, never disposed. */
const DUST_SHAPE = new IcosahedronGeometry(1, 1);

/** One burst of dust, then nothing. It hides the swap from tower to rubble; it carries no fact. */
function Dust({ active }: { active: MutableRefObject<boolean> }) {
  const group = useRef<Group>(null);
  const t = useRef(0);
  const [done, setDone] = useState(false);
  useFrame((_, delta) => {
    const g = group.current;
    if (!g || done || !active.current) return;
    t.current += delta;
    const k = t.current / DUST_SECONDS;
    if (k >= 1) {
      setDone(true);
      return;
    }
    g.children.forEach((c, i) => {
      const d = DUST[i];
      c.position.set(d.x * (0.6 + k), 0.5 + k * 1.8, d.z * (0.6 + k));
      c.scale.setScalar(d.size * (0.5 + k * 1.3));
      ((c as Mesh).material as MeshStandardMaterial).opacity = 0.75 * (1 - k);
    });
  });
  if (done) return null;
  return (
    <group ref={group}>
      {DUST.map((_, i) => (
        <mesh key={i} scale={0.001} geometry={DUST_SHAPE}>
          <meshStandardMaterial color={SMOKE_COLOUR} transparent opacity={0} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
}

/**
 * One holding's tower. Its shape is the share the fall takes: whole, roof gone, a broken shaft, or a stump in its rubble.
 * `struck` turns true when the skeletons bring it down: the tower that stood there sinks to the height that is left, in
 * dust, and then the new shape takes its place.
 */
function Tower({ s, source, struck, active }: { s: Section; source: Object3D; struck: boolean; active: MutableRefObject<boolean> }) {
  const body = useRef<Group>(null);
  const [reduced] = useState(prefersReducedMotion);
  const [seen, setSeen] = useState({ tier: s.tier, height: s.height, struck });
  /** The tower as it stood before the blow, while it sinks. */
  const [sinking, setSinking] = useState<{ tier: Section["tier"]; height: number } | null>(null);
  if (seen.struck !== struck || seen.tier !== s.tier) {
    setSeen({ tier: s.tier, height: s.height, struck });
    setSinking(struck && !seen.struck && !reduced ? { tier: seen.tier, height: seen.height } : null);
  }
  const t = useRef(0);
  useFrame((_, delta) => {
    const g = body.current;
    if (!g) return;
    if (!sinking) {
      t.current = 0;
      g.scale.y = 1;
      g.position.x = 0;
      return;
    }
    if (!active.current) return;
    t.current += delta;
    const k = Math.min(1, t.current / COLLAPSE_SECONDS);
    g.scale.y = 1 - (1 - Math.min(1, s.height / sinking.height)) * k * k;
    g.position.x = Math.sin(t.current * 60) * 0.08 * (1 - k);
    if (k >= 1) setSinking(null);
  });
  const tall = Math.max(s.height, 0.5);
  return (
    <group position={[s.x, 0, s.z]}>
      {s.solid && (
        <RigidBody type="fixed" colliders={false}>
          <CuboidCollider args={[SECTION_WIDTH / 2, tall / 2, SECTION_THICKNESS / 2]} position={[0, tall / 2, 0]} />
        </RigidBody>
      )}
      <group ref={body}>
        {TIER_PARTS[sinking?.tier ?? s.tier].map((p) => (
          <group key={p.node} position={[0, p.from * SECTION_HEIGHT, 0]}>
            <Model source={source} name={p.node} scale={[TOWER_SCALE, (p.share * SECTION_HEIGHT) / PART_NATIVE_HEIGHT[p.node], TOWER_SCALE]} />
          </group>
        ))}
      </group>
      {RUBBLE_SPOTS.slice(0, s.rubble).map((r, i) => (
        <group key={i} position={[r.x, r.y, r.z]} rotation={[0, r.yaw, 0]}>
          <Model source={source} name={r.node} scale={r.scale} />
        </group>
      ))}
      {struck && !reduced && <Dust active={active} />}
    </group>
  );
}

/** Banner width on a tower; it is a little narrower than the tower's plot, so neighbours never touch. */
const BANNER_W = SECTION_WIDTH - 0.4;
/** The middle of every board: its lower edge clears the skeletons' heads, so the number stays readable while they swing. */
const BANNER_Y = 3.15;

/**
 * A banner on the face of each tower: the holding's name, and under it the share lost chalked on a board
 * (stripe, glyph and the number as the flat page prints it). It stays at one height for every tower; where too little
 * of the tower is left to hang it on, it flies from a pole in the rubble.
 */
function SectionPlate({ s }: { s: Section }) {
  const pole = s.tier >= 2;
  const z = s.solid ? SECTION_THICKNESS / 2 + 0.2 : 0;
  return (
    <group position={[s.x, 0, s.z]}>
      {pole && (
        <Part color={PAL.timberDark} position={[0, BANNER_Y / 2, z - 0.08]} grow={1.1}>
          <boxGeometry args={[0.16, BANNER_Y, 0.1]} />
        </Part>
      )}
      <WorldSign spec={{ kind: "banner", lines: [s.name], chalk: chalkFor(s.shock) }} position={[0, BANNER_Y, z]} width={BANNER_W} both={false} />
    </group>
  );
}

/** Fog white, the ghosts' one colour. */
function FogStone() {
  return <meshStandardMaterial color="#e8eef2" transparent opacity={0.3} depthWrite={false} />;
}

function Wall({ view, sections, fallen, source, active }: { view: YardView; sections: readonly Section[]; fallen: readonly string[]; source: Object3D; active: MutableRefObject<boolean> }) {
  const ghosts = useMemo(() => ghostsFor(view.fog), [view]);
  const why = yardFogWhy(view.fog);
  return (
    <>
      {sections.map((s) => (
        <Tower key={s.id} s={s} source={source} struck={fallen.includes(s.id)} active={active} />
      ))}
      {sections.map((s) => (
        <SectionPlate key={`plate-${s.id}`} s={s} />
      ))}
      {/* Towers that could not be tested stand behind the line as pale outlines with a "?": the same for all, never a height. */}
      {ghosts.map((g) => (
        <group key={g.id} position={[g.x, 0, g.z]}>
          <mesh position={[0, 2.2, 0]}>
            <cylinderGeometry args={[1.35, 1.45, 4.4, 6]} />
            <FogStone />
          </mesh>
          <mesh position={[0, 5.3, 0]}>
            <coneGeometry args={[1.6, 1.8, 6]} />
            <FogStone />
          </mesh>
          <WorldSign
            spec={{ kind: "banner", lines: [g.name], chalk: chalkFor(null), fog: true }}
            position={[0, 3, 1.5]}
            width={BANNER_W}
            both={false}
          />
        </group>
      ))}
      {view.fog.length > 0 && (
        <WorldLabel position={[0, 7.4, ghosts[0]?.z ?? -30]} distanceFactor={16} fog ariaHidden>
          {yardFogTag(view.fog.length)}
          {why && (
            <>
              <br />
              <em>{why}</em>
            </>
          )}
        </WorldLabel>
      )}
    </>
  );
}

function Engines({ source }: { source: Object3D }) {
  return (
    <>
      {ENGINES.map((e) => (
        <RigidBody key={e.id} type="fixed" colliders={false} position={[e.x, 0, e.z]} rotation={[0, e.yaw, 0]}>
          <CylinderCollider args={[1, e.solid * 0.8]} position={[0, 1, 0]} />
          <Model source={source} name={e.model} scale={e.scale} />
        </RigidBody>
      ))}
    </>
  );
}

/** What the skeletons share during an assault: the plan, its clock, and where each one stands now. */
interface March {
  assault: Assault | null;
  time: MutableRefObject<number>;
  places: MutableRefObject<{ x: number; z: number }[]>;
  /** In their ranks: only then can you bump into them. */
  home: boolean;
}

/** One skeleton. It breathes in its rank; at the largest fall it runs to the towers the fall hurts and swings at them (issue #581). */
function Skeleton({ a, index, active, march }: { a: Attacker; index: number; active: MutableRefObject<boolean>; march: March }) {
  const { scene, animations } = useGLTF(SKELETON_URL(a.file));
  const group = useRef<Group>(null);
  const mixer = useRef<AnimationMixer | null>(null);
  const playing = useRef<{ clip: SkeletonClip; action: AnimationAction } | null>(null);
  const reduced = useRef(prefersReducedMotion());
  const fitted = useMemo(() => {
    const object = clone(scene);
    object.traverse((o) => {
      const m = o as Mesh;
      if (m.isMesh) {
        m.castShadow = true;
        m.receiveShadow = true;
        m.frustumCulled = false;
      }
    });
    object.updateWorldMatrix(true, true);
    const box = new Box3().setFromObject(object);
    return { object, ...fitToHeight(box.min, box.max, a.height) };
  }, [scene, a.height]);
  useEffect(() => {
    const m = new AnimationMixer(fitted.object);
    mixer.current = m;
    const clip = animations.find((c) => c.name === "Idle");
    if (clip) {
      const action = m.clipAction(clip, fitted.object);
      action.setLoop(LoopRepeat, Infinity);
      action.play();
      playing.current = { clip: "Idle", action };
      // Reduced motion: one still frame, held. Otherwise start part-way in, so the ranks do not breathe in step.
      m.update(a.phase);
    }
    return () => {
      m.stopAllAction();
      m.uncacheRoot(fitted.object);
      mixer.current = null;
      playing.current = null;
    };
  }, [fitted.object, animations, a.phase]);
  useEffect(() => addOutlines(fitted.object, OUTLINE_WORLD / fitted.scale), [fitted]);
  useFrame((_, delta) => {
    // Asleep (the hero is far away): no bone work at all.
    if (!active.current) return;
    const g = group.current;
    const pose = poseAt(march.assault?.marches[index] ?? [], march.time.current, a);
    if (g) {
      g.position.set(pose.x, 0, pose.z);
      // Turn the short way round, quickly but not in one frame.
      const turn = Math.atan2(Math.sin(pose.yaw - g.rotation.y), Math.cos(pose.yaw - g.rotation.y));
      g.rotation.y += reduced.current ? turn : turn * Math.min(1, delta * 12);
    }
    const place = march.places.current[index];
    place.x = pose.x;
    place.z = pose.z;
    // Reduced motion: they stand at the towers without running there, on the one still frame.
    if (reduced.current || !mixer.current) return;
    const now = playing.current;
    if (now && now.clip !== pose.clip) {
      const clip = animations.find((c) => c.name === pose.clip);
      if (clip) {
        const next = mixer.current.clipAction(clip, fitted.object);
        next.reset().setLoop(LoopRepeat, Infinity).play();
        next.crossFadeFrom(now.action, 0.15, false);
        playing.current = { clip: pose.clip, action: next };
      }
    }
    mixer.current.update(delta);
  });
  return (
    <>
      {march.home && (
        <RigidBody type="fixed" colliders={false} position={[a.x, 0, a.z]}>
          <CylinderCollider args={[0.9, 0.45]} position={[0, 0.9, 0]} />
        </RigidBody>
      )}
      <group ref={group} position={[a.x, 0, a.z]} rotation={[0, a.yaw, 0]}>
        <group scale={fitted.scale} position={fitted.offset}>
          <primitive object={fitted.object} />
        </group>
      </group>
    </>
  );
}

function Attackers({ active, march }: { active: MutableRefObject<boolean>; march: March }) {
  return (
    <>
      {ATTACKERS.map((a, i) => (
        <PiecesBoundary key={a.id} what={a.id}>
          <Suspense fallback={null}>
            <Skeleton a={a} index={i} active={active} march={march} />
          </Suspense>
        </PiecesBoundary>
      ))}
    </>
  );
}

function Scatter({ source, tools }: { source: Object3D; tools: FieldTools }) {
  return (
    <>
      {FIELD_ROCKS.map((r) => (
        <group key={r.id} position={[r.x, 0, r.z]} rotation={[0, r.yaw, 0]}>
          <Model source={source} name={r.model} scale={r.scale} />
        </group>
      ))}
      {/* The two yardstick banners: the one in use flies full height, the other hangs low. Shape, not colour. */}
      {FIELD_BANNERS.map((b) => {
        const key = b.id === BANNER_FOR.local ? "local" : "global";
        const active = tools.benchmark === key;
        return (
          <group key={b.id} position={[b.x, 0, b.z]}>
            <Model source={source} name="flag_banner_long" scale={active ? b.scale : b.scale * 0.65} />
            <WorldLabel position={[0, active ? 6 : 4.3, 0]} distanceFactor={16} ariaHidden>
                {yardstickName(key)}
                {active ? ` · ${FIELD_TOOLS_WORDS.bannerNow}` : ""}
              </WorldLabel>
          </group>
        );
      })}
    </>
  );
}

/** The fall winch: a frame, a rope and a weight that sits higher the bigger the fall. It only mirrors the fall. */
function Winch({ tools }: { tools: FieldTools }) {
  const t = winchPosition(tools.fall, tools.min, tools.max);
  const weightY = 0.9 + t * 2.4;
  return (
    <group position={[WINCH.x, 0, WINCH.z]}>
      <RigidBody type="fixed" colliders={false}>
        <CylinderCollider args={[1.2, 0.7]} position={[0, 1.2, 0]} />
      </RigidBody>
      <Part color={PAL.timberDark} position={[-0.6, 1.9, 0]} grow={1.1}>
        <boxGeometry args={[0.22, 3.8, 0.22]} />
      </Part>
      <Part color={PAL.timberDark} position={[0.6, 1.9, 0]} grow={1.1}>
        <boxGeometry args={[0.22, 3.8, 0.22]} />
      </Part>
      <Part color={PAL.timberLight} position={[0, 3.8, 0]} grow={1.1}>
        <boxGeometry args={[1.5, 0.22, 0.22]} />
      </Part>
      <Part color={PAL.timberLight} position={[0, 2.35, 0]} grow={1.05}>
        <boxGeometry args={[0.05, 2.9, 0.05]} />
      </Part>
      <Part color={PAL.teal} position={[0, weightY, 0]} grow={1.15}>
        <boxGeometry args={[0.55, 0.5, 0.55]} />
      </Part>
      <WorldLabel position={[0, 4.7, 0]} distanceFactor={16} ariaHidden>
          {FIELD_TOOLS_WORDS.winchPlate(fallPercent(tools.fall))}
        </WorldLabel>
    </group>
  );
}

/** A marker stone: "Storm line" or "Siege line", with the fall that reaches it. A pennant tops the one the fall is at. */
function MarkerStone({ source, id, tools }: { source: Object3D; id: "storm" | "siege"; tools: FieldTools }) {
  const at = id === "storm" ? STORM_STONE : SIEGE_STONE;
  const fall = id === "storm" ? tools.toStorm : tools.toSiege;
  const chosen = fall !== null && fall === tools.fall;
  return (
    <group position={[at.x, 0, at.z]}>
      <RigidBody type="fixed" colliders={false}>
        <CylinderCollider args={[0.8, 0.9]} position={[0, 0.8, 0]} />
      </RigidBody>
      <Model source={source} name="rocks_large" scale={1.9} />
      {chosen && (
        <Part color={PAL.teal} position={[0, 2.5, 0]} grow={1.15}>
          <boxGeometry args={[0.7, 0.3, 0.05]} />
        </Part>
      )}
      <WorldLabel position={[0, 3.3, 0]} distanceFactor={16} ariaHidden>
          {stonePlate(id, tools)}
        </WorldLabel>
    </group>
  );
}

interface PiecesProps {
  view: YardView | null;
  sections: readonly Section[];
  fallen: readonly string[];
  tools: FieldTools;
  active: MutableRefObject<boolean>;
}

function SiegePieces({ view, sections, fallen, tools, active }: PiecesProps) {
  const gltf = useGLTF(SIEGE_URL);
  return (
    <>
      {view && <Wall view={view} sections={sections} fallen={fallen} source={gltf.scene} active={active} />}
      <Engines source={gltf.scene} />
      <Scatter source={gltf.scene} tools={tools} />
      <MarkerStone source={gltf.scene} id="storm" tools={tools} />
      <MarkerStone source={gltf.scene} id="siege" tools={tools} />
    </>
  );
}

/** The command tent, and over it the whole book's answer in the flat page's words. */
function Tent({ status }: { status: "reading" | "failed" | YardView }) {
  const camp = useGLTF(CAMP_URL);
  return (
    <>
      <RigidBody type="fixed" colliders={false} position={[FIELD_TENT.x, 0, FIELD_TENT.z]} rotation={[0, FIELD_TENT.yaw, 0]}>
        <CylinderCollider args={[1.5, FIELD_TENT.solid]} position={[0, 1.5, 0]} />
        <Model source={camp.scene} name="tent" scale={FIELD_TENT.scale} />
      </RigidBody>
      <WorldLabel position={[FIELD_TENT.x, 6, FIELD_TENT.z]} distanceFactor={16} ariaHidden>
        {status === "reading" ? (
          YARD_READING
        ) : status === "failed" ? (
          YARD_FAILED_TAG
        ) : (
          <>
            <strong>{status.level}</strong>
            <br />
            <em>{FIELD_WORDS.whatIf}</em>
          </>
        )}
      </WorldLabel>
    </>
  );
}

interface Props {
  /** The fall and yardstick being drawn (the page owns them, so E can change them). */
  tools: FieldTools;
  /** The preset falls and range the backend answered with, so the stones know their numbers. */
  onPresets: (p: { toStorm: number | null; toSiege: number | null; min: number; max: number }) => void;
  /** The hero's place on the meadow: the field reads the book only once she walks up to it. */
  pos: MutableRefObject<{ x: number; z: number }>;
  /** True while the Hourglass shows a past day: the camp reads today's book, so it is not drawn. */
  hidden?: boolean;
}

/** How the hero stands to the camp: `awake` once she has come near (stays true, so the camp is built once), `near` while she is within range (hysteresis). */
function useAwake(pos: MutableRefObject<{ x: number; z: number }>): { awake: boolean; near: boolean; active: MutableRefObject<boolean> } {
  const [state, setState] = useState({ awake: false, near: false });
  const active = useRef(false);
  const preloaded = useRef(false);
  useFrame(() => {
    const d = Math.hypot(pos.current.x - SIEGE_PLOT.x, pos.current.z - SIEGE_PLOT.z);
    if (!preloaded.current && d <= FIELD_PRELOAD_RANGE) {
      preloaded.current = true;
      // Start the files now (about 3 MB), so the camp builds from the cache when she gets close. Nothing is read from the backend yet.
      useGLTF.preload(SIEGE_URL);
      useGLTF.preload(CAMP_URL);
      for (const f of new Set(ATTACKERS.map((a) => a.file))) useGLTF.preload(SKELETON_URL(f));
    }
    const near = active.current ? d <= FIELD_SLEEP_RANGE : d <= FIELD_WAKE_RANGE;
    active.current = near;
    if (near !== state.near || (near && !state.awake)) setState((s) => ({ awake: s.awake || near, near }));
  });
  return { ...state, active };
}

/** The part that reads the book and draws what it says. It only mounts once the field is awake. */
function Camp({ tools, onPresets, pos, active }: Omit<Props, "hidden"> & { active: MutableRefObject<boolean> }) {
  const yard = useSiegeYard(tools.fall, FIELD_MAX_SECTIONS, tools.benchmark);
  const view = yard.status === "ready" ? yard.view : null;
  // The stones' numbers come from the same answer the wall line is drawn from.
  const toStorm = view?.toStorm ?? null;
  const toSiege = view?.toSiege ?? null;
  const dropMin = view?.dropMin;
  const dropMax = view?.dropMax;
  useEffect(() => {
    if (dropMin !== undefined && dropMax !== undefined) onPresets({ toStorm, toSiege, min: dropMin, max: dropMax });
  }, [toStorm, toSiege, dropMin, dropMax, onPresets]);
  const { stage, fallen, time, places } = useAssault(view, pos, active);
  const sections = useMemo(() => shownSections(stage.now, stage.before, stage.phase === "charge" ? stage.assault : null, fallen), [stage, fallen]);
  return (
    <>
      <Winch tools={tools} />
      <PiecesBoundary what="pieces">
        <Suspense fallback={null}>
          <SiegePieces view={view} sections={sections} fallen={fallen} tools={tools} active={active} />
        </Suspense>
      </PiecesBoundary>
      <Attackers active={active} march={{ assault: stage.assault, time, places, home: stage.phase === "home" }} />
      <PiecesBoundary what="tent">
        <Suspense fallback={null}>
          <Tent status={yard.status === "ready" ? yard.view : yard.status} />
        </Suspense>
      </PiecesBoundary>
    </>
  );
}

/**
 * The Siege Field, out on the meadow (issue #466): a line of towers, one per holding (its shape is the share that holding loses at the
 * chosen fall), three siege engines, eight skeletons in front of them and a command tent, on the open lawn south-west of
 * the fortress. It stands on the courtyard's own ground: no ground, no invisible walls and no way back of its own. The camp is the same
 * size whatever the fall says; only the towers carry a number. At the largest fall the skeletons charge the towers it hurts (issue #581). A failed model load leaves a bare but working field.
 */
export default function SiegeField({ tools, onPresets, pos, hidden = false }: Props) {
  const { awake, near, active } = useAwake(pos);
  return (
    <group position={[SIEGE_PLOT.x, 0, SIEGE_PLOT.z]} rotation={[0, SIEGE_PLOT.yaw, 0]}>
      {awake && !hidden && (
        <group visible={near}>
          <Camp tools={tools} onPresets={onPresets} pos={pos} active={active} />
        </group>
      )}
    </group>
  );
}
