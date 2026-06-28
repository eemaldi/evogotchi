import { useReducer } from 'react';
import { catReducer, initialCatState } from '../domain/cat/catStateMachine';

export function useCatStateMachine() {
  const [state, dispatch] = useReducer(catReducer, initialCatState);
  return { state, dispatch };
}
