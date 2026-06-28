import { describe, expect, it } from 'vitest';
import { catReducer, initialCatState } from './catStateMachine';
import type { CatEvent, CatState } from './types';

describe('initialCatState', () => {
  it('starts idle', () => {
    expect(initialCatState).toEqual({ kind: 'idle' });
  });
});

describe('catReducer', () => {
  const states: CatState['kind'][] = ['idle', 'transitioning', 'active', 'lookingUp', 'jumping', 'purring'];
  const events: CatEvent['type'][] = [
    'CLICK',
    'TRANSITION_COMPLETE',
    'PURR_COMPLETE',
    'POINTER_HIGH',
    'POINTER_LOW',
    'JUMP_TIMEOUT',
    'JUMP_COMPLETE',
    'INACTIVITY_TIMEOUT',
  ];

  const expected: Record<CatState['kind'], Partial<Record<CatEvent['type'], CatState['kind']>>> = {
    idle: { CLICK: 'transitioning' },
    transitioning: { TRANSITION_COMPLETE: 'active' },
    active: { CLICK: 'purring', POINTER_HIGH: 'lookingUp', INACTIVITY_TIMEOUT: 'idle' },
    lookingUp: { CLICK: 'purring', POINTER_LOW: 'active', JUMP_TIMEOUT: 'jumping' },
    jumping: { CLICK: 'purring', JUMP_COMPLETE: 'active' },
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
