import type { CatEvent, CatState } from './types';

export const initialCatState: CatState = { kind: 'idle' };

export function catReducer(state: CatState, event: CatEvent): CatState {
  switch (state.kind) {
    case 'idle':
      if (event.type === 'CLICK') return { kind: 'transitioning' };
      return state;
    case 'transitioning':
      if (event.type === 'TRANSITION_COMPLETE') return { kind: 'active' };
      return state;
    case 'active':
      if (event.type === 'CLICK') return { kind: 'purring' };
      if (event.type === 'POINTER_HIGH') return { kind: 'lookingUp' };
      if (event.type === 'INACTIVITY_TIMEOUT') return { kind: 'idle' };
      return state;
    case 'lookingUp':
      if (event.type === 'CLICK') return { kind: 'purring' };
      if (event.type === 'POINTER_LOW') return { kind: 'active' };
      if (event.type === 'JUMP_TIMEOUT') return { kind: 'jumping' };
      return state;
    case 'jumping':
      if (event.type === 'CLICK') return { kind: 'purring' };
      if (event.type === 'JUMP_COMPLETE') return { kind: 'active' };
      return state;
    case 'purring':
      if (event.type === 'PURR_COMPLETE' || event.type === 'CLICK') return { kind: 'active' };
      return state;
  }
}
