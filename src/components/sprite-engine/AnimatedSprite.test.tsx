import { act, cleanup, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AnimatedSprite } from './AnimatedSprite';
import type { AnimationDef, SpriteSheet } from '../../domain/cat/types';

const sheet: SpriteSheet = {
  src: 'sheet.svg',
  frameWidth: 32,
  frameHeight: 32,
  columns: 16,
};

function makeAnimation(overrides: Partial<AnimationDef> = {}): AnimationDef {
  return {
    id: 'test-anim',
    sheet,
    frameStart: 0,
    frameCount: 3,
    fps: 1,
    loop: true,
    ...overrides,
  };
}

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('AnimatedSprite', () => {
  it('advances frames over time and loops back to start', () => {
    const animation = makeAnimation({ loop: true, frameCount: 3, fps: 1 });
    render(<AnimatedSprite animation={animation} />);
    const el = document.querySelector('[data-animation-id="test-anim"]');
    expect(el?.getAttribute('data-frame')).toBe('0');

    act(() => { vi.advanceTimersByTime(1000); });
    expect(el?.getAttribute('data-frame')).toBe('1');

    act(() => { vi.advanceTimersByTime(1000); });
    expect(el?.getAttribute('data-frame')).toBe('2');

    act(() => { vi.advanceTimersByTime(1000); });
    expect(el?.getAttribute('data-frame')).toBe('0');
  });

  it('fires onAnimationComplete exactly once for a non-looping animation', () => {
    const onAnimationComplete = vi.fn();
    const animation = makeAnimation({ loop: false, frameCount: 2, fps: 1 });
    render(<AnimatedSprite animation={animation} onAnimationComplete={onAnimationComplete} />);

    act(() => { vi.advanceTimersByTime(1000); }); // -> frame 1 (last frame)
    expect(onAnimationComplete).not.toHaveBeenCalled();

    act(() => { vi.advanceTimersByTime(1000); }); // would-be frame 2, clamps + fires complete
    expect(onAnimationComplete).toHaveBeenCalledTimes(1);

    act(() => { vi.advanceTimersByTime(5000); }); // stays clamped, no further calls
    expect(onAnimationComplete).toHaveBeenCalledTimes(1);
  });

  it('never fires onAnimationComplete for a looping animation', () => {
    const onAnimationComplete = vi.fn();
    const animation = makeAnimation({ loop: true, frameCount: 2, fps: 1 });
    render(<AnimatedSprite animation={animation} onAnimationComplete={onAnimationComplete} />);

    act(() => { vi.advanceTimersByTime(10_000); });
    expect(onAnimationComplete).not.toHaveBeenCalled();
  });

  it('stops advancing and does not call back after unmount', () => {
    const onAnimationComplete = vi.fn();
    const animation = makeAnimation({ loop: false, frameCount: 1, fps: 1 });
    const { unmount } = render(
      <AnimatedSprite animation={animation} onAnimationComplete={onAnimationComplete} />,
    );
    unmount();
    act(() => { vi.advanceTimersByTime(5000); });
    expect(onAnimationComplete).not.toHaveBeenCalled();
  });

  it('applies a horizontal flip transform when flipX is true', () => {
    const animation = makeAnimation();
    render(<AnimatedSprite animation={animation} flipX />);
    const el = document.querySelector('[data-animation-id="test-anim"]') as HTMLElement;
    expect(el.style.transform).toBe('scaleX(-1)');
  });

  it('resets to the start frame when the animation prop changes', () => {
    const first = makeAnimation({ id: 'first', frameStart: 0, frameCount: 3, fps: 1 });
    const second = makeAnimation({ id: 'second', frameStart: 10, frameCount: 3, fps: 1 });
    const { rerender } = render(<AnimatedSprite animation={first} />);

    act(() => { vi.advanceTimersByTime(1000); });
    let el = document.querySelector('[data-animation-id="first"]');
    expect(el?.getAttribute('data-frame')).toBe('1');

    rerender(<AnimatedSprite animation={second} />);
    el = document.querySelector('[data-animation-id="second"]');
    expect(el?.getAttribute('data-frame')).toBe('10');
  });
});
