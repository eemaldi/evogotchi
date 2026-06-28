import { describe, expect, it } from 'vitest';
import { getTimeOfDay } from './timeOfDay';

function atHour(hour: number, minute = 0) {
  return new Date(2024, 0, 1, hour, minute);
}

describe('getTimeOfDay', () => {
  it('is night just before the default day start (05:59)', () => {
    expect(getTimeOfDay(atHour(5, 59))).toBe('night');
  });

  it('is day at the default day start (06:00)', () => {
    expect(getTimeOfDay(atHour(6, 0))).toBe('day');
  });

  it('is day just before the default day end (17:59)', () => {
    expect(getTimeOfDay(atHour(17, 59))).toBe('day');
  });

  it('is night at the default day end (18:00)', () => {
    expect(getTimeOfDay(atHour(18, 0))).toBe('night');
  });

  it('is night at midnight', () => {
    expect(getTimeOfDay(atHour(0, 0))).toBe('night');
  });

  it('is day at noon', () => {
    expect(getTimeOfDay(atHour(12, 0))).toBe('day');
  });

  it('respects custom day boundaries', () => {
    expect(getTimeOfDay(atHour(7, 0), 8, 20)).toBe('night');
    expect(getTimeOfDay(atHour(8, 0), 8, 20)).toBe('day');
    expect(getTimeOfDay(atHour(19, 59), 8, 20)).toBe('day');
    expect(getTimeOfDay(atHour(20, 0), 8, 20)).toBe('night');
  });
});
