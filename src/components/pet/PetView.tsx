import { useEffect, useRef, useState } from 'react';
import { BACKGROUND_ZOOM, SceneBackground } from './SceneBackground';
import { CatSprite } from './CatSprite';
import { useCatStateMachine } from '../../hooks/useCatStateMachine';
import { useMousePosition } from '../../hooks/useMousePosition';
import { useTimeOfDay } from '../../hooks/useTimeOfDay';
import {
  idleBlink,
  idleTailflick,
  jump,
  lookUp,
  purr,
  transitionWake,
  walk,
} from '../../domain/cat/catAnimations';
import { computeWalkSpeed, isPointerAboveGround } from '../../domain/cat/movement';
import type { AnimationDef } from '../../domain/cat/types';

const PURR_DURATION_MS = 2500;
const JUMP_DELAY_MS = 3000;
const INACTIVITY_TIMEOUT_MS = 20000;
// Matches the jump animation's own length (frameCount / fps), so the horizontal
// leap lands exactly as the one-shot animation finishes.
const JUMP_DURATION_MS = (jump.frameCount / jump.fps) * 1000;
// The animation's first frame is the on-ground crouch; only the remaining
// frames should show Evo airborne, so hold the ground line for that long.
const JUMP_GROUND_PHASE = 1 / jump.frameCount;
const MOVE_START_DELAY_MS = 300;
const MOVE_DEADZONE_PX = 6;
const POINTER_HIGH_THRESHOLD_PX = 120;
// Matches the ground rect (y=380 of 450) drawn by scripts/generate-placeholder-sprites.mjs.
const GROUND_LEVEL_RATIO = 380 / 450;
// The background zooms in around its bottom edge (see BACKGROUND_ZOOM), which pushes
// the on-screen ground line up proportionally — recompute where it lands post-zoom.
const ZOOMED_GROUND_LEVEL_RATIO = 1 - (1 - GROUND_LEVEL_RATIO) * BACKGROUND_ZOOM;
// Evo's bounding box targets roughly 1/9th of the screen's area.
const CAT_AREA_RATIO = 1 / 9;

function animationForState(kind: string, isWalking: boolean): AnimationDef {
  switch (kind) {
    case 'idle':
      return idleBlink;
    case 'transitioning':
      return transitionWake;
    case 'purring':
      return purr;
    case 'lookingUp':
      return lookUp;
    case 'jumping':
      return jump;
    default:
      return isWalking ? walk : idleTailflick;
  }
}

export function PetView() {
  const { state, dispatch } = useCatStateMachine();
  const timeOfDay = useTimeOfDay();
  const mousePosition = useMousePosition();
  const containerRef = useRef<HTMLDivElement>(null);
  const [catX, setCatX] = useState(0);
  const [catY, setCatY] = useState(0);
  const catXRef = useRef(0);
  const groundYRef = useRef(0);
  const [catScale, setCatScale] = useState(1);
  const [flipX, setFlipX] = useState(false);
  const [isWalking, setIsWalking] = useState(false);
  const isWalkingRef = useRef(false);
  const walkStartTimeoutRef = useRef<number | null>(null);
  const mousePositionRef = useRef(mousePosition);
  mousePositionRef.current = mousePosition;

  const isMoving = state.kind === 'active' || state.kind === 'lookingUp';
  const { frameWidth, frameHeight } = idleBlink.sheet;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const { width, height } = container.getBoundingClientRect();
    const scale = Math.sqrt((width * height * CAT_AREA_RATIO) / (frameWidth * frameHeight));
    setCatScale(scale);
    const x = width / 2 - frameWidth / 2;
    catXRef.current = x;
    setCatX(x);
    groundYRef.current = height * ZOOMED_GROUND_LEVEL_RATIO - frameHeight;
    setCatY(groundYRef.current);
    // Initial placement only — runs once on mount, before walking takes over.
  }, []);

  // Horizontal-only walk toward the pointer: starts after a small delay and
  // speeds up the farther away the pointer is (see computeWalkSpeed).
  useEffect(() => {
    if (!isMoving) {
      isWalkingRef.current = false;
      setIsWalking(false);
      if (walkStartTimeoutRef.current !== null) {
        clearTimeout(walkStartTimeoutRef.current);
        walkStartTimeoutRef.current = null;
      }
      return;
    }

    let frameId: number;
    const tick = () => {
      const dx = mousePosition.x - catXRef.current;
      const distance = Math.abs(dx);

      if (distance <= MOVE_DEADZONE_PX) {
        if (walkStartTimeoutRef.current !== null) {
          clearTimeout(walkStartTimeoutRef.current);
          walkStartTimeoutRef.current = null;
        }
        if (isWalkingRef.current) {
          isWalkingRef.current = false;
          setIsWalking(false);
        }
      } else if (!isWalkingRef.current && walkStartTimeoutRef.current === null) {
        walkStartTimeoutRef.current = window.setTimeout(() => {
          walkStartTimeoutRef.current = null;
          isWalkingRef.current = true;
          setIsWalking(true);
        }, MOVE_START_DELAY_MS);
      }

      if (isWalkingRef.current) {
        const step = Math.min(computeWalkSpeed(distance), distance) * Math.sign(dx);
        const nextX = catXRef.current + step;
        catXRef.current = nextX;
        setCatX(nextX);
        setFlipX(dx < 0);
      }

      frameId = requestAnimationFrame(tick);
    };
    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [isMoving, mousePosition]);

  // Pointer way above the ground -> sit and look up at it.
  useEffect(() => {
    const pointerHigh = isPointerAboveGround(mousePosition.y, groundYRef.current, POINTER_HIGH_THRESHOLD_PX);
    if (state.kind === 'active' && pointerHigh) {
      dispatch({ type: 'POINTER_HIGH' });
    } else if (state.kind === 'lookingUp' && !pointerHigh) {
      dispatch({ type: 'POINTER_LOW' });
    }
  }, [mousePosition, state.kind, dispatch]);

  // Falls back asleep if left alone for a while; any pointer movement resets the timer.
  useEffect(() => {
    if (state.kind !== 'active') return;
    const timeout = setTimeout(() => dispatch({ type: 'INACTIVITY_TIMEOUT' }), INACTIVITY_TIMEOUT_MS);
    return () => clearTimeout(timeout);
  }, [state.kind, mousePosition, dispatch]);

  // After looking up for a while with no luck, jump to try to catch the pointer.
  useEffect(() => {
    if (state.kind !== 'lookingUp') return;
    const timeout = setTimeout(() => dispatch({ type: 'JUMP_TIMEOUT' }), JUMP_DELAY_MS);
    return () => clearTimeout(timeout);
  }, [state.kind, dispatch]);

  // The jump is a single committed leap toward wherever the pointer was at takeoff,
  // covering the horizontal distance over the jump animation's duration while arcing
  // up toward the pointer's height (clamped to the container) and back down to the
  // ground, so Evo actually leaves the ground line instead of sliding along it.
  useEffect(() => {
    if (state.kind !== 'jumping') return;
    const startX = catXRef.current;
    const targetX = mousePositionRef.current.x;
    const groundY = groundYRef.current;
    const apexY = Math.max(0, Math.min(mousePositionRef.current.y, groundY));
    setFlipX(targetX < startX);
    const startTime = performance.now();

    let frameId: number;
    const tick = () => {
      const t = Math.min((performance.now() - startTime) / JUMP_DURATION_MS, 1);
      const nextX = startX + (targetX - startX) * t;
      const airborneT = Math.max(0, (t - JUMP_GROUND_PHASE) / (1 - JUMP_GROUND_PHASE));
      const nextY = groundY - (groundY - apexY) * Math.sin(airborneT * Math.PI);
      catXRef.current = nextX;
      setCatX(nextX);
      setCatY(nextY);
      if (t < 1) frameId = requestAnimationFrame(tick);
    };
    frameId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frameId);
      setCatY(groundY);
    };
  }, [state.kind]);

  // A click while already purring resets the duration instead of ending it.
  const [purrResetCount, setPurrResetCount] = useState(0);
  useEffect(() => {
    if (state.kind !== 'purring') return;
    const timeout = setTimeout(() => dispatch({ type: 'PURR_COMPLETE' }), PURR_DURATION_MS);
    return () => clearTimeout(timeout);
  }, [state.kind, purrResetCount, dispatch]);

  const animation = animationForState(state.kind, isWalking);

  return (
    <div
      ref={containerRef}
      data-testid="pet-view"
      data-cat-state={state.kind}
      data-cat-walking={isWalking}
      style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden' }}
    >
      <SceneBackground timeOfDay={timeOfDay} />
      <CatSprite
        animation={animation}
        position={{ x: catX, y: catY }}
        scale={catScale}
        flipX={flipX}
        onClick={() => {
          if (state.kind === 'purring') setPurrResetCount((count) => count + 1);
          dispatch({ type: 'CLICK' });
        }}
        onAnimationComplete={() => {
          if (state.kind === 'transitioning') dispatch({ type: 'TRANSITION_COMPLETE' });
          if (state.kind === 'jumping') dispatch({ type: 'JUMP_COMPLETE' });
        }}
      />
    </div>
  );
}
