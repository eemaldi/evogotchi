# Evogotchi

A Tamagotchi-style web app starring the user's real cat, Evo, rendered in pixel art over a static background. Pure client-side SPA, no backend.

## Stack

- React + TypeScript + Vite
- Vitest + React Testing Library (unit/component tests, no e2e yet)
- No router library — only two views exist, see "View switching" below

## Commands

- `npm run dev` — start the dev server
- `npm test` — run the Vitest suite once
- `npm run test:watch` — run Vitest in watch mode
- `npm run test:coverage` — run with coverage
- `npm run typecheck` — `tsc -b --noEmit`
- `npm run build` — typecheck + `vite build`
- `npm run lint` — oxlint

Run a single test file: `npx vitest run path/to/file.test.ts`.

## Project structure

```
src/
├── domain/           # pure, framework-free logic — the main unit-test surface
│   ├── cat/          # state machine, animation defs
│   └── time/         # time-of-day calculation
├── hooks/            # thin React adapters over domain logic (useReducer/useEffect wrappers)
├── components/
│   ├── sprite-engine/  # generic frame-based sprite player — knows nothing about "cat"
│   ├── pet/            # the main Pet view: background, cat sprite, view composition
│   ├── camera/         # Camera view (stub for now)
│   └── layout/         # NavMenu
└── views/            # AppView enum + view-id -> component lookup (no router needed for 2 views)
```

`domain/` is deliberately decoupled from React so the core logic (state transitions, time-of-day, animation selection) is testable without rendering anything. `hooks/` is the only layer that touches `useState`/`useEffect`/`useReducer` for this logic.

## Cat state machine

`src/domain/cat/catStateMachine.ts` — a pure reducer, no React dependency.

States: `idle` (default, sleeping animation; re-entered after a period of inactivity) → `transitioning` (one-shot "wake up" animation, triggered by clicking the idle cat) → `active` (sits awake when stationary, walks horizontally toward the mouse otherwise) → `lookingUp` (sits and looks up for `JUMP_DELAY_MS` — 3s — when the pointer is held far above the ground) → `jumping` (one-shot jump after that delay) → `purring` (triggered by clicking the cat in any of the above states; auto-resolves back to `active` after a timer).

| State | Event | Next state |
|---|---|---|
| idle | CLICK | transitioning |
| transitioning | TRANSITION_COMPLETE | active |
| active | CLICK | purring |
| active | POINTER_HIGH | lookingUp |
| active | INACTIVITY_TIMEOUT | idle |
| lookingUp | CLICK | purring |
| lookingUp | POINTER_LOW | active |
| lookingUp | JUMP_TIMEOUT | jumping |
| jumping | CLICK | purring |
| jumping | JUMP_COMPLETE | active |
| purring | PURR_COMPLETE | active |

Any other (state, event) pair is a no-op — notably `purring` + `CLICK`: clicking the cat again while it's already purring does *not* transition out, it only resets the purr duration in `PetView` (via a local `purrResetCount` dependency on the purr-timeout effect) so the purr continues instead of ending early. Movement and pointer-position checks are *not* FSM events themselves — `PetView` runs a continuous effect while `state.kind` is `active` or `lookingUp` that compares the live mouse position against the cat's x position and the ground line, dispatching `POINTER_HIGH`/`POINTER_LOW`/`JUMP_TIMEOUT` accordingly; a separate effect resets a timer on every pointer move while `active` and dispatches `INACTIVITY_TIMEOUT` if it fires uninterrupted (`INACTIVITY_TIMEOUT_MS` in `PetView.tsx`). New cat behaviors should be added to this reducer + the transition table above, kept in sync.

### Horizontal walk movement

The cat only ever moves along the x-axis — `PetView` fixes a ground-level y once on mount and only animates x. While `active`, it walks toward `mousePosition.x` rather than snapping to it: `src/domain/cat/movement.ts`'s pure `computeWalkSpeed(distance)` scales speed with how far the pointer is (closer = slower, farther = faster, clamped past `SPEED_REFERENCE_DISTANCE`), and movement only starts after `MOVE_START_DELAY_MS` of the pointer sitting outside `MOVE_DEADZONE_PX` — mirrored by the `walk` animation only playing once that delay elapses (`isWalking` flips true); otherwise the idle animation plays even while `active`. The same module's `isPointerAboveGround(pointerY, groundY, thresholdPx)` decides when the pointer is "way above the ground" and triggers the `lookingUp` transition.

`idle` always renders `idleBlink` (sleeping); `idleTailflick` is the awake-but-stationary pose shown while `active` and not walking (see `animationForState` in `PetView.tsx`). The jump itself is split across its 3 frames: the first frame is the on-ground crouch, held for `JUMP_GROUND_PHASE` (`1 / jump.frameCount`) of the leap's duration before the vertical arc starts, so the takeoff pose stays grounded and only the remaining frames show Evo airborne.

## Sprite engine

`src/components/sprite-engine/AnimatedSprite.tsx` is a generic CSS-sprite-sheet frame player — it only knows about `AnimationDef`/`SpriteSheet` (see `src/domain/cat/types.ts`), never about "cat". Swapping in real pixel-art sprite sheets later is purely a data change (new `SpriteSheet.src` + frame geometry in `catAnimations.ts`), not a code change to this component.

Placeholder art is generated by `scripts/generate-placeholder-sprites.mjs` (plain SVG, no native image library) into `src/assets/sprites/cat-placeholder.svg` and `src/assets/backgrounds/{day,night}.svg`. Re-run it with `node scripts/generate-placeholder-sprites.mjs` after editing.

Frame layout in the placeholder sheet (single row, 128x128 cells, 21 columns total) — keep this in sync with `catAnimations.ts`:

| Frames | Animation | Loop |
|---|---|---|
| 0-3 | idle-blink | yes |
| 4-6 | idle-tailflick | yes |
| 7-9 | transition-wake | no |
| 10-12 | walk | yes |
| 13-15 | purr | yes |
| 16-17 | look-up | yes |
| 18-20 | jump | no |

## Time-of-day backgrounds

`src/domain/time/timeOfDay.ts` exports `getTimeOfDay(date, dayStartHour = 6, dayEndHour = 18)` — pure, takes a `Date` parameter rather than calling `Date.now()` internally, so it's trivially unit-testable at hour boundaries. `src/hooks/useTimeOfDay.ts` wraps it with a ~60s poll (and an injectable `now()` for tests) so the background flips live if the app is left open across the boundary. `SceneBackground` is purely presentational — it takes `timeOfDay` as a prop and never computes it itself.

## View switching

No router: `src/views/viewTypes.ts` defines `AppView` and the `APP_VIEWS` list the nav renders from; `src/views/ViewRouter.tsx` maps a view id to its component. `App.tsx` holds the active view in state. To add a new view: append to `APP_VIEWS` and to the `viewComponents` lookup in `ViewRouter.tsx`.

## Testing conventions

- Tests are co-located as `*.test.ts(x)` next to the source they cover.
- Prefer injecting dependencies (a `now()` clock, an `rng()` function) over mocking globals like `Date` or `Math.random`.
- Component tests that need to assert on cat/view state use test-only attributes (`data-cat-state`, `data-testid`) rather than CSS transform/background-position values, which are implementation details.
- Timer-driven behavior (sprite frame advance, purr auto-resolve, time-of-day poll) is tested with `vi.useFakeTimers()` + `act()`; prefer `fireEvent` over `userEvent` in tests that combine clicks with fake-timer advances, since `userEvent`'s internal delays don't mix well with fake timers.

## Asset conventions

Sprites and backgrounds live in `src/assets/sprites/` and `src/assets/backgrounds/`. Real pixel-art assets can replace the generated placeholders directly (same file paths) — no code changes required as long as frame geometry in `catAnimations.ts` is updated to match the new sheet.

## Skill usage

Before starting work on a task that doesn't clearly match an existing in-repo convention (a new domain like deployment, CI, design tooling, etc.), invoke the `find-skills` skill to check whether an installable skill already covers it, rather than improvising from scratch.

## Known gaps (deliberate phase-1 scope)

- Camera view is a stub only — no webcam integration yet.
- No backend/persistence.
- No e2e test layer (Vitest + RTL only).
