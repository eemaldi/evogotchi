import { AnimatedSprite } from '../sprite-engine/AnimatedSprite';
import type { AnimationDef } from '../../domain/cat/types';
import type { Point } from '../../hooks/useMousePosition';

export interface CatSpriteProps {
  animation: AnimationDef;
  position: Point;
  flipX: boolean;
  onClick: () => void;
  onAnimationComplete?: () => void;
}

export function CatSprite({ animation, position, flipX, onClick, onAnimationComplete }: CatSpriteProps) {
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
        transform: `translate(${position.x}px, ${position.y}px)`,
        cursor: 'pointer',
      }}
    />
  );
}
