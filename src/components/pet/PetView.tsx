import { useEffect, useState } from 'react';
import { SceneBackground } from './SceneBackground';
import { CatSprite } from './CatSprite';
import { useCatStateMachine } from '../../hooks/useCatStateMachine';
import { useMousePosition, type Point } from '../../hooks/useMousePosition';
import { useTimeOfDay } from '../../hooks/useTimeOfDay';
import {
  activeFollow,
  pickRandomIdleAnimation,
  purr,
  transitionWake,
} from '../../domain/cat/catAnimations';
import type { AnimationDef } from '../../domain/cat/types';

const PURR_DURATION_MS = 2500;
const FOLLOW_EASE = 0.15;

function animationForState(kind: string, idleAnimation: AnimationDef): AnimationDef {
  switch (kind) {
    case 'idle':
      return idleAnimation;
    case 'transitioning':
      return transitionWake;
    case 'purring':
      return purr;
    default:
      return activeFollow;
  }
}

export function PetView() {
  const [idleAnimation] = useState(() => pickRandomIdleAnimation());
  const { state, dispatch } = useCatStateMachine();
  const timeOfDay = useTimeOfDay();
  const mousePosition = useMousePosition();
  const [catPosition, setCatPosition] = useState<Point>({ x: 0, y: 0 });
  const [flipX, setFlipX] = useState(false);

  const isFollowing = state.kind === 'active' || state.kind === 'purring';

  useEffect(() => {
    if (!isFollowing) return;
    let frameId: number;
    const tick = () => {
      setCatPosition((prev) => {
        const dx = mousePosition.x - prev.x;
        const dy = mousePosition.y - prev.y;
        if (Math.abs(dx) > 1) setFlipX(dx < 0);
        return { x: prev.x + dx * FOLLOW_EASE, y: prev.y + dy * FOLLOW_EASE };
      });
      frameId = requestAnimationFrame(tick);
    };
    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [isFollowing, mousePosition]);

  useEffect(() => {
    if (state.kind !== 'purring') return;
    const timeout = setTimeout(() => dispatch({ type: 'PURR_COMPLETE' }), PURR_DURATION_MS);
    return () => clearTimeout(timeout);
  }, [state.kind, dispatch]);

  const animation = animationForState(state.kind, idleAnimation);

  return (
    <div data-testid="pet-view" data-cat-state={state.kind} style={{ position: 'relative', width: '100%', height: '100%' }}>
      <SceneBackground timeOfDay={timeOfDay} />
      <CatSprite
        animation={animation}
        position={catPosition}
        flipX={flipX}
        onClick={() => dispatch({ type: 'CLICK' })}
        onAnimationComplete={() => {
          if (state.kind === 'transitioning') dispatch({ type: 'TRANSITION_COMPLETE' });
        }}
      />
    </div>
  );
}
