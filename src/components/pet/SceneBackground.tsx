import dayBg from '../../assets/backgrounds/day.svg';
import nightBg from '../../assets/backgrounds/night.svg';
import type { TimeOfDay } from '../../domain/time/timeOfDay';

const backgrounds: Record<TimeOfDay, string> = {
  day: dayBg,
  night: nightBg,
};

export interface SceneBackgroundProps {
  timeOfDay: TimeOfDay;
}

// Zooms the background in around the ground line so the sky's empty space is
// cropped instead of dominating the frame. Keep in sync with
// BACKGROUND_ZOOM in PetView.tsx, which derives the on-screen ground line
// from this same factor.
export const BACKGROUND_ZOOM = 1.4;

export function SceneBackground({ timeOfDay }: SceneBackgroundProps) {
  return (
    <div
      className="scene-background"
      data-testid="scene-background"
      data-time-of-day={timeOfDay}
      style={{
        backgroundImage: `url("${backgrounds[timeOfDay]}")`,
        position: 'absolute',
        inset: 0,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        transform: `scale(${BACKGROUND_ZOOM})`,
        transformOrigin: 'center bottom',
      }}
    />
  );
}
