import { useEffect, useState } from 'react';
import { getTimeOfDay, type TimeOfDay } from '../domain/time/timeOfDay';

export interface UseTimeOfDayOptions {
  pollIntervalMs?: number;
  now?: () => Date;
}

export function useTimeOfDay({ pollIntervalMs = 60_000, now = () => new Date() }: UseTimeOfDayOptions = {}): TimeOfDay {
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>(() => getTimeOfDay(now()));

  useEffect(() => {
    const interval = setInterval(() => {
      setTimeOfDay(getTimeOfDay(now()));
    }, pollIntervalMs);
    return () => clearInterval(interval);
  }, [pollIntervalMs, now]);

  return timeOfDay;
}
