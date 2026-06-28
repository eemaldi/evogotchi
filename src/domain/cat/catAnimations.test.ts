import { describe, expect, it } from 'vitest';
import { idleAnimations, pickRandomIdleAnimation } from './catAnimations';

describe('pickRandomIdleAnimation', () => {
  it('picks the first idle animation when rng returns 0', () => {
    expect(pickRandomIdleAnimation(() => 0)).toBe(idleAnimations[0]);
  });

  it('picks the last idle animation when rng returns just under 1', () => {
    expect(pickRandomIdleAnimation(() => 0.9999)).toBe(idleAnimations[idleAnimations.length - 1]);
  });

  it('never returns an out-of-bounds animation, even at the rng boundary', () => {
    const result = pickRandomIdleAnimation(() => 1);
    expect(idleAnimations).toContain(result);
  });

  it('defaults to Math.random when no rng is provided', () => {
    const result = pickRandomIdleAnimation();
    expect(idleAnimations).toContain(result);
  });
});
