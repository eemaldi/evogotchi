import { describe, expect, it } from 'vitest';
import { catReducer, initialCatState } from './catStateMachine';
import type { CatEvent, CatState } from './types';

describe('initialCatState', () => {
  it('starts idle', () => {
    expect(initialCatState).toEqual({ kind: 'idle' });
  });
});

describe('catReducer', () => {
  const states: CatState['kind'][] = ['idle', 'transitioning', 'active', 'purring'];
  const events: CatEvent['type'][] = ['CLICK', 'TRANSITION_COMPLETE', 'PURR_COMPLETE'];

  const expected: Record<CatState['kind'], Partial<Record<CatEvent['type'], CatState['kind']>>> = {
    idle: { CLICK: 'transitioning' },
    transitioning: { TRANSITION_COMPLETE: 'active' },
    active: { CLICK: 'purring' },
    purring: { PURR_COMPLETE: 'active', CLICK: 'active' },
  };

  for (const state of states) {
    for (const event of events) {
      const expectedKind = expected[state][event];
      it(`${state} + ${event} -> ${expectedKind ?? state} (unchanged if undefined)`, () => {
        const result = catReducer({ kind: state }, { type: event });
        expect(result).toEqual({ kind: expectedKind ?? state });
      });
    }
  }

  it('returns a stable reference when an event is a no-op', () => {
    const state: CatState = { kind: 'idle' };
    const result = catReducer(state, { type: 'PURR_COMPLETE' });
    expect(result).toBe(state);
  });
});
