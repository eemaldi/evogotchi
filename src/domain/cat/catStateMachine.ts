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
      return state;
    case 'purring':
      if (event.type === 'PURR_COMPLETE' || event.type === 'CLICK') return { kind: 'active' };
      return state;
  }
}
