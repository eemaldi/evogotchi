import { AnimatedSprite } from '../sprite-engine/AnimatedSprite';
import type { AnimationDef } from '../../domain/cat/types';
import type { Point } from '../../hooks/useMousePosition';

export interface CatSpriteProps {
  animation: AnimationDef;
  position: Point;
  scale: number;
  flipX: boolean;
  onClick: () => void;
  onAnimationComplete?: () => void;
}

export function CatSprite({ animation, position, scale, flipX, onClick, onAnimationComplete }: CatSpriteProps) {
  return (
    <AnimatedSprite
      animation={animation}
      flipX={flipX}
      onAnimationComplete={onAnimationComplete}
      onClick={onClick}
      className="cat-sprite"
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        // translate positions the unscaled box; scale grows it from the
        // bottom-center so Evo's feet stay planted on the ground line.
        transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`,
        transformOrigin: 'bottom center',
        cursor: 'pointer',
      }}
    />
  );
}
