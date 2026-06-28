export type CatState =
  | { kind: 'idle' }
  | { kind: 'transitioning' }
  | { kind: 'active' }
  | { kind: 'lookingUp' }
  | { kind: 'jumping' }
  | { kind: 'purring' };

export type CatEvent =
  | { type: 'CLICK' }
  | { type: 'TRANSITION_COMPLETE' }
  | { type: 'PURR_COMPLETE' }
  | { type: 'POINTER_HIGH' }
  | { type: 'POINTER_LOW' }
  | { type: 'JUMP_TIMEOUT' }
  | { type: 'JUMP_COMPLETE' }
  | { type: 'INACTIVITY_TIMEOUT' };

export interface SpriteSheet {
  src: string;
  frameWidth: number;
  frameHeight: number;
  columns: number;
}

export interface AnimationDef {
  id: string;
  sheet: SpriteSheet;
  frameStart: number;
  frameCount: number;
  fps: number;
  loop: boolean;
}
