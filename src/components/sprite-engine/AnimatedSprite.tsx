import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { AnimationDef } from '../../domain/cat/types';

export interface AnimatedSpriteProps {
  animation: AnimationDef;
  onAnimationComplete?: () => void;
  onClick?: () => void;
  flipX?: boolean;
  style?: CSSProperties;
  className?: string;
}

export function AnimatedSprite({
  animation,
  onAnimationComplete,
  onClick,
  flipX = false,
  style,
  className,
}: AnimatedSpriteProps) {
  const [frameOffset, setFrameOffset] = useState(0);
  const frameOffsetRef = useRef(0);
  const completedRef = useRef(false);
  const onAnimationCompleteRef = useRef(onAnimationComplete);
  onAnimationCompleteRef.current = onAnimationComplete;

  useEffect(() => {
    frameOffsetRef.current = 0;
    setFrameOffset(0);
    completedRef.current = false;
  }, [animation]);

  useEffect(() => {
    const intervalMs = 1000 / animation.fps;
    const interval = setInterval(() => {
      const next = frameOffsetRef.current + 1;
      if (next < animation.frameCount) {
        frameOffsetRef.current = next;
        setFrameOffset(next);
      } else if (animation.loop) {
        frameOffsetRef.current = 0;
        setFrameOffset(0);
      } else if (!completedRef.current) {
        completedRef.current = true;
        onAnimationCompleteRef.current?.();
      }
    }, intervalMs);
    return () => clearInterval(interval);
  }, [animation]);

  const { sheet, frameStart } = animation;
  const { frameWidth, frameHeight } = sheet;
  const absoluteFrame = frameStart + frameOffset;

  const combinedTransform = [style?.transform, flipX ? 'scaleX(-1)' : null].filter(Boolean).join(' ') || undefined;

  const composedStyle: CSSProperties = {
    width: frameWidth,
    height: frameHeight,
    backgroundImage: `url("${sheet.src}")`,
    backgroundPosition: `-${absoluteFrame * frameWidth}px 0px`,
    backgroundRepeat: 'no-repeat',
    imageRendering: 'pixelated',
    ...style,
    transform: combinedTransform,
  };

  return (
    <div
      className={className}
      style={composedStyle}
      onClick={onClick}
      data-animation-id={animation.id}
      data-frame={absoluteFrame}
    />
  );
}
