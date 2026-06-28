import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useTimeOfDay } from './useTimeOfDay';

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe('useTimeOfDay', () => {
  it('returns the initial time of day from the injected clock', () => {
    const now = () => new Date(2024, 0, 1, 8, 0);
    const { result } = renderHook(() => useTimeOfDay({ now }));
    expect(result.current).toBe('day');
  });

  it('re-evaluates the clock after the poll interval elapses', () => {
    let hour = 5;
    const now = () => new Date(2024, 0, 1, hour, 0);
    const { result } = renderHook(() => useTimeOfDay({ now, pollIntervalMs: 1000 }));
    expect(result.current).toBe('night');

    hour = 7;
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(result.current).toBe('day');
  });
});
