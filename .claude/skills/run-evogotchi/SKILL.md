---
name: run-evogotchi
description: Launch and drive the Evogotchi web app (Vite dev server + headless Chromium via Playwright) to visually verify pet-view behavior. Use when asked to run, start, or screenshot the app, or to confirm a change works for real rather than just passing tests.
---

# Run Evogotchi

This is a client-side Vite SPA — "running" it means starting the dev
server and driving a real (headless) browser against it, since there's
no CLI/API surface to smoke-test directly.

`chromium-cli` is not installed in this environment. Use a small
Playwright script with `chromium.launch()` instead (the project has no
`playwright` devDependency, so `npx --yes playwright` pulls it
transiently — Chromium itself is already cached under
`~/.cache/ms-playwright` on this machine, so no browser download is
needed).

## 1. Start the dev server

```bash
npm run dev &   # Vite, defaults to http://localhost:5173
echo $! > /tmp/evogotchi-dev.pid
timeout 30 bash -c 'until curl -sf http://localhost:5173 >/dev/null; do sleep 1; done'
```

Stop it afterwards with `kill $(cat /tmp/evogotchi-dev.pid)` (or
`pkill -f vite`) — otherwise the next run hits `EADDRINUSE`.

## 2. Drive it with Playwright

There's no auth and no router (just two nav-switched views). The
useful state lives on `[data-testid="pet-view"]`'s `data-cat-state`
attribute, and the clickable sprite is `.cat-sprite`. Write a script
like this to scratch space and run with `node`:

```js
import { chromium } from 'playwright';

const browser = await chromium.launch({ args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1000, height: 700 } });
page.on('pageerror', (err) => console.log('PAGEERROR:', err));

await page.goto('http://localhost:5173', { waitUntil: 'networkidle' });
const petView = '[data-testid="pet-view"]';
const catSelector = '.cat-sprite';
await page.waitForSelector(catSelector);

const state = () => page.getAttribute(petView, 'data-cat-state');
// IMPORTANT: waitForFunction's arg param is ONE value — destructure an
// array inside the page function, don't pass multiple positional args.
const waitForState = (want, timeout = 6000) =>
  page.waitForFunction(
    ([sel, w]) => document.querySelector(sel)?.getAttribute('data-cat-state') === w,
    [petView, want],
    { timeout },
  );

console.log('initial:', await state());
await page.click(catSelector);       // idle -> transitioning
await waitForState('active');        // wake animation auto-resolves (~750ms)
console.log('woke up:', await state());

await page.screenshot({ path: '/tmp/evogotchi-screenshot.png' });
await browser.close();
```

## App-specific gotchas

- **Animation timing isn't instant.** Clicking dispatches a state
  machine event (`src/domain/cat/catStateMachine.ts`), but several
  transitions (`transitioning -> active`, `jumping -> active`) only
  fire once a non-looping sprite animation finishes — `await
  waitForState(...)` rather than a fixed `waitForTimeout`.
- **Purring exits on the next click, not a fixed wait.** Clicking the
  cat while it's `purring` returns it to `active` immediately; clicking
  while `active` enters `purring` (auto-resolves after ~2.5s
  otherwise). To test the "stuck purring" regression: click to wake,
  click to purr, then click again and assert `active` without waiting
  out the purr duration.
- **The jump only triggers from real pointer movement.** Move the
  mouse (`page.mouse.move(x, y)`) to a y at least 120px above the
  cat's ground line and hold it there ~5s to get `lookingUp -> jumping`
  (see `POINTER_HIGH_THRESHOLD_PX` / `JUMP_DELAY_MS` in `PetView.tsx`).
  During the jump the cat leaps toward the pointer's x position at
  takeoff — check the sprite's `boundingBox().x` before/after.
- **`networkidle` can be slow on first load** (Vite compiles on
  demand) — it's still the right wait condition here, just don't be
  surprised by a few seconds' delay on the very first `page.goto`.
