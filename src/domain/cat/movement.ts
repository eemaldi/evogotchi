// Pure helpers for the horizontal mouse-follow movement. Kept framework-free
// so the speed/threshold math is unit-testable without rendering anything.

export const MIN_WALK_SPEED = 0.6; // px per tick when the pointer is just past the deadzone
export const MAX_WALK_SPEED = 4; // px per tick once distance reaches SPEED_REFERENCE_DISTANCE
export const SPEED_REFERENCE_DISTANCE = 300; // px distance at which speed maxes out

/**
 * Walking speed scales with how far the pointer is: closer is slower,
 * farther is faster, clamped at SPEED_REFERENCE_DISTANCE.
 */
export function computeWalkSpeed(
  distance: number,
  referenceDistance: number = SPEED_REFERENCE_DISTANCE,
): number {
  const clampedDistance = Math.max(0, Math.min(distance, referenceDistance));
  const ratio = referenceDistance === 0 ? 1 : clampedDistance / referenceDistance;
  return MIN_WALK_SPEED + ratio * (MAX_WALK_SPEED - MIN_WALK_SPEED);
}

/** True once the pointer is more than thresholdPx above the ground line. */
export function isPointerAboveGround(pointerY: number, groundY: number, thresholdPx: number): boolean {
  return pointerY < groundY - thresholdPx;
}
