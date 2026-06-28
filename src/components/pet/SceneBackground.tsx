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
      }}
    />
  );
}
