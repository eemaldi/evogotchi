import { describe, expect, it } from 'vitest';
import { MAX_WALK_SPEED, MIN_WALK_SPEED, computeWalkSpeed, isPointerAboveGround } from './movement';

describe('computeWalkSpeed', () => {
  it('returns the minimum speed when the pointer is right next to the cat', () => {
    expect(computeWalkSpeed(0)).toBe(MIN_WALK_SPEED);
  });

  it('returns the maximum speed at the reference distance', () => {
    expect(computeWalkSpeed(300, 300)).toBe(MAX_WALK_SPEED);
  });

  it('clamps speed at the maximum beyond the reference distance', () => {
    expect(computeWalkSpeed(10_000, 300)).toBe(MAX_WALK_SPEED);
  });

  it('increases monotonically with distance', () => {
    const near = computeWalkSpeed(50, 300);
    const far = computeWalkSpeed(250, 300);
    expect(far).toBeGreaterThan(near);
  });
});

describe('isPointerAboveGround', () => {
  it('is false when the pointer is at ground level', () => {
    expect(isPointerAboveGround(380, 380, 120)).toBe(false);
  });

  it('is false when the pointer is just within the threshold above ground', () => {
    expect(isPointerAboveGround(380 - 119, 380, 120)).toBe(false);
  });

  it('is true once the pointer is past the threshold above ground', () => {
    expect(isPointerAboveGround(380 - 121, 380, 120)).toBe(true);
  });
});
