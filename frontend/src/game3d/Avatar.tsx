import { Component, Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { MutableRefObject, ReactNode } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { AnimationMixer, Box3, LoopOnce, LoopRepeat } from "three";
import type { AnimationAction, AnimationClip, Group, Mesh, Object3D } from "three";
import { clone } from "three/examples/jsm/utils/SkeletonUtils.js";
import { CHEER_SECONDS, FADE_SECONDS, chooseClip, resolveClip } from "./animClips";
import type { Motion } from "./animClips";
import { MODELS3D } from "./models3d";
import type { ModelSpec } from "./models3d";
import { MODEL_YAW, fitToHeight } from "./modelFit";
import { OUTLINE_WORLD, addOutlines } from "./outline";
import type { ModelId } from "./modelFit";
import { prefersReducedMotion } from "./motionPref";

/** If a model file fails to load or draw, the shape figure stays; the courtyard never loses a person. */
class ModelBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    console.warn("3D model failed to load, using the shape figure instead:", error);
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

/** Box round the meshes that are actually shown (Box3.setFromObject would count hidden weapons too). */
function visibleBox(root: Object3D): Box3 {
  root.updateWorldMatrix(true, true);
  const box = new Box3();
  const part = new Box3();
  root.traverseVisible((o) => {
    const m = o as Mesh;
    if (!m.isMesh) return;
    if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
    if (!m.geometry.boundingBox) return;
    part.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld);
    box.union(part);
  });
  return box;
}

/** The extras (a borrowed sword, extra clips) failing to load must not cost the figure its model: they just stay away. */
class ExtrasBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    console.warn("3D extras (clips or a borrowed piece) failed to load; the figure carries on without them:", error);
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

const NO_MOTION: Motion = { moving: false, running: false };

/** One move played once (a sword swing): a new key plays it again; `seconds` is how long it should take. */
export interface AvatarAct {
  clip: string;
  key: number;
  seconds: number;
}

/** A piece borrowed from another model on the same rig (a sword), hung on the bone of the same name. */
export interface AvatarBorrow {
  url: string;
  node: string;
}

/**
 * Clips from an animation-only file on the same 41-bone rig, kept to the tracks this model has a node for (a track for a
 * bone it lacks would only log a warning). Loads on its own, so the figure never waits for it.
 */
function ExtraClips({ url, root, onClips }: { url: string; root: Object3D; onClips: (url: string, clips: AnimationClip[]) => void }) {
  const { animations } = useGLTF(url);
  useEffect(() => {
    const names = new Set<string>();
    root.traverse((o) => names.add(o.name));
    const kept = animations.map((a) => {
      const c = a.clone();
      c.tracks = c.tracks.filter((t) => names.has(t.name.slice(0, t.name.lastIndexOf("."))));
      return c;
    });
    onClips(url, kept);
  }, [url, root, animations, onClips]);
  return null;
}

/** The borrowed piece, cloned onto this model's bone of the same name as its parent there (same rig, same hand). */
function Borrowed({ borrow, root, outline }: { borrow: AvatarBorrow; root: Object3D; outline: number }) {
  const { scene } = useGLTF(borrow.url);
  useEffect(() => {
    const src = scene.getObjectByName(borrow.node);
    const bone = src?.parent ? root.getObjectByName(src.parent.name) : undefined;
    if (!src || !bone) return;
    const piece = src.clone(true);
    piece.visible = true;
    piece.traverse((o) => {
      o.visible = true;
      const m = o as Mesh;
      if (m.isMesh) m.castShadow = true;
    });
    bone.add(piece);
    const unoutline = addOutlines(piece, outline);
    return () => {
      unoutline();
      bone.remove(piece);
    };
  }, [scene, borrow.node, root, outline]);
  return null;
}

function RealModel({
  spec,
  id,
  height,
  motion,
  pose,
  cheerKey,
  show,
  borrow,
  clipUrls,
  act,
}: {
  spec: ModelSpec;
  id: ModelId;
  height: number;
  motion?: MutableRefObject<Motion>;
  pose?: string | null;
  cheerKey?: number | null;
  show?: readonly string[];
  borrow?: AvatarBorrow | null;
  clipUrls?: readonly string[];
  act?: AvatarAct | null;
}) {
  const { scene, animations } = useGLTF(spec.url);
  const mixer = useRef<AnimationMixer | null>(null);
  const current = useRef<AnimationAction | null>(null);
  const currentName = useRef<string | null>(null);
  const reduced = useRef(prefersReducedMotion());
  const warned = useRef(false);
  const group = useRef<Group>(null);
  const cheerUntil = useRef(0);
  const lastCheer = useRef<number | null>(null);
  // Extra clip files (#566), by url; and the one move playing now.
  const [extra, setExtra] = useState<Record<string, AnimationClip[]>>({});
  const onClips = useCallback((url: string, clips: AnimationClip[]) => setExtra((e) => ({ ...e, [url]: clips })), []);
  const actUntil = useRef(0);
  const lastAct = useRef<number | null>(null);
  // Whether the move asked for last could play when it was asked (its clip loaded, motion allowed). A move whose clip
  // arrives later is dropped, never played late.
  const actPlays = useRef(false);

  const fitted = useMemo(() => {
    const object = clone(scene);
    const hide = new Set(spec.hide);
    object.traverse((o) => {
      if (hide.has(o.name)) o.visible = false;
      const m = o as Mesh;
      if (m.isMesh) {
        m.castShadow = true;
        m.receiveShadow = true;
        m.frustumCulled = false; // skinned bounds are from the bind pose; do not let a pose cull the body
      }
    });
    const box = visibleBox(object);
    return { object, ...fitToHeight(box.min, box.max, height) };
  }, [scene, spec, height]);

  const extraKey = (clipUrls ?? []).join("|");
  const extraClips = useMemo(() => (extraKey ? extraKey.split("|").flatMap((u) => extra[u] ?? []) : []), [extra, extraKey]);
  // The clips this figure can play, built once per change rather than every frame.
  const all = useMemo(() => (extraClips.length ? [...animations, ...extraClips] : animations), [animations, extraClips]);
  const names = useMemo(() => all.map((a) => a.name), [all]);

  useEffect(() => {
    const m = new AnimationMixer(fitted.object);
    mixer.current = m;
    current.current = null;
    currentName.current = null;
    return () => {
      m.stopAllAction();
      m.uncacheRoot(fitted.object);
      mixer.current = null;
    };
  }, [fitted.object]);

  // Ink outline: a shell per visible mesh that shares the skeleton, so it follows the animation.
  useEffect(() => addOutlines(fitted.object, OUTLINE_WORLD / fitted.scale), [fitted]);

  // Pieces hidden in the file that this moment shows (Marlie's sword and shield in a duel). The fitted height was measured
  // without them, so showing them never resizes the figure. Each gets its own outline while it shows.
  const showKey = (show ?? []).join("|");
  useEffect(() => {
    if (!showKey) return;
    const shown: Object3D[] = [];
    for (const name of showKey.split("|")) {
      const o = fitted.object.getObjectByName(name);
      if (o && !o.visible) {
        o.visible = true;
        shown.push(o);
      }
    }
    const unoutline = shown.map((o) => addOutlines(o, OUTLINE_WORLD / fitted.scale));
    return () => {
      unoutline.forEach((u) => u());
      shown.forEach((o) => (o.visible = false));
    };
  }, [fitted, showKey]);

  useFrame((state, delta) => {
    const m = mixer.current;
    if (!m) return;

    // A new cheer key starts a short cheer, once; nothing here loops it.
    if (cheerKey != null && cheerKey !== lastCheer.current) {
      lastCheer.current = cheerKey;
      cheerUntil.current = state.clock.elapsedTime + CHEER_SECONDS;
    }
    // A new act key plays that move once. Reduced motion holds still, as for the cheer.
    if (act && act.key !== lastAct.current) {
      lastAct.current = act.key;
      actPlays.current = !reduced.current && names.includes(act.clip);
      actUntil.current = state.clock.elapsedTime + act.seconds;
      if (actPlays.current) currentName.current = null; // the same move twice in a row starts again from the top
    }
    const acting = !!act && actPlays.current && state.clock.elapsedTime < actUntil.current;
    const cheering = state.clock.elapsedTime < cheerUntil.current;
    const wanted = acting && act ? act.clip : chooseClip(motion?.current ?? NO_MOTION, reduced.current, pose ?? null, cheering);
    const name = resolveClip(wanted, names);
    if (name && name !== wanted && !warned.current) {
      warned.current = true;
      console.warn(`3D model ${spec.url}: clip "${wanted}" missing, using "${name}". Clips:`, names.join(", "));
    }
    if (name && name !== currentName.current) {
      const clip = all.find((a) => a.name === name);
      if (clip) {
        const next = m.clipAction(clip, fitted.object);
        if (acting && act) {
          // Once, at the speed that makes it last `seconds`, holding its last frame until the next clip takes over.
          next.setLoop(LoopOnce, 1);
          next.clampWhenFinished = true;
          next.timeScale = act.seconds > 0 ? clip.duration / act.seconds : 1;
        } else {
          next.setLoop(LoopRepeat, Infinity);
          next.clampWhenFinished = false;
          next.timeScale = 1;
        }
        const again = next === current.current;
        if (again) next.stop();
        next.reset().fadeIn(reduced.current || again ? 0 : acting ? 0.08 : FADE_SECONDS).play();
        if (!again) current.current?.fadeOut(reduced.current ? 0 : FADE_SECONDS);
        current.current = next;
        currentName.current = name;
      }
    }
    m.update(delta);
  });

  return (
    <group ref={group} rotation={[0, MODEL_YAW[id] ?? 0, 0]}>
      <group scale={fitted.scale} position={fitted.offset}>
        <primitive object={fitted.object} />
      </group>
      {(clipUrls?.length || borrow) && (
        <ExtrasBoundary>
        <Suspense fallback={null}>
          {clipUrls?.map((u) => <ExtraClips key={u} url={u} root={fitted.object} onClips={onClips} />)}
          {borrow && <Borrowed borrow={borrow} root={fitted.object} outline={OUTLINE_WORLD / fitted.scale} />}
        </Suspense>
        </ExtrasBoundary>
      )}
    </group>
  );
}

/**
 * One person in the courtyard: the real model if that slot has one (models3d.ts), otherwise the
 * shape figure. While the model loads the shape figure shows (unless `loadingFallback` says otherwise), and if the
 * model ever fails to load it shows for good.
 */
export default function Avatar({
  id,
  height,
  fallback,
  motion,
  pose,
  cheerKey,
  show,
  borrow,
  clipUrls,
  act,
  loadingFallback = fallback,
}: {
  id: ModelId;
  height: number;
  fallback: ReactNode;
  motion?: MutableRefObject<Motion>;
  /** A clip to hold while it is set (the Oracle casting while he talks). */
  pose?: string | null;
  /** A new number starts one short cheer. */
  cheerKey?: number | null;
  /** Pieces the model file has but the slot hides, shown for now (a sword and shield in a duel). */
  show?: readonly string[];
  /** A piece borrowed from another model on the same rig, hung on the same bone (the hero's sword). */
  borrow?: AvatarBorrow | null;
  /** Animation-only files on the same rig whose clips this figure may play (loaded only when given). */
  clipUrls?: readonly string[];
  /** A move to play once; a new key plays it again. Reduced motion skips it. */
  act?: AvatarAct | null;
  /** Shown only while the model loads (default: the fallback). Pass null to show nothing, so the old shape figure never flashes. */
  loadingFallback?: ReactNode;
}) {
  const spec = MODELS3D[id];
  if (!spec) return <>{fallback}</>;
  return (
    <ModelBoundary fallback={fallback}>
      <Suspense fallback={loadingFallback}>
        <RealModel spec={spec} id={id} height={height} motion={motion} pose={pose} cheerKey={cheerKey} show={show} borrow={borrow} clipUrls={clipUrls} act={act} />
      </Suspense>
    </ModelBoundary>
  );
}
