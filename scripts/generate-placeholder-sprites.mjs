#!/usr/bin/env node
// Generates placeholder pixel-art-style assets as plain SVG so no native
// image library (e.g. node-canvas) is required. Re-run after editing this
// file to regenerate src/assets/sprites/cat-placeholder.svg and the two
// background SVGs. Frame layout is documented in CLAUDE.md.

import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const FRAME_SIZE = 32;
const COLUMNS = 16;

// Frame ranges (must match src/domain/cat/catAnimations.ts):
// 0-3   idle-blink      (loop)
// 4-6   idle-tailflick  (loop)
// 7-9   transition-wake (one-shot)
// 10-12 active-follow   (loop)
// 13-15 purr            (loop)
const BODY = '#f5a25d';
const BODY_DARK = '#d9853f';
const EAR = '#f08a3c';
const EYE = '#1a1a1a';

function frameSvg(index) {
  const blinkClosed = index === 2; // one closed-eye frame inside idle-blink
  const tailOffset = [4, -7][index - 4] ?? 0; // wag for idle-tailflick
  const isWake = index >= 7 && index <= 9;
  const earPerk = isWake ? (index - 7) * 2 : 0;
  const isWalk = index >= 10 && index <= 12;
  const legShift = isWalk ? [0, 3, 0][index - 10] : 0;
  const isPurr = index >= 13 && index <= 15;
  const purrPulse = isPurr ? [0, 1, 2][index - 13] : 0;

  const eyeHeight = blinkClosed ? 1 : isPurr ? 1 : 4;
  const tailX = 22 + tailOffset;

  return `
    <g transform="translate(${index * FRAME_SIZE}, 0)">
      <ellipse cx="16" cy="20" rx="10" ry="8" fill="${BODY}" />
      <polygon points="${8 - earPerk * 0.3},10 11,2 14,11" fill="${EAR}" />
      <polygon points="${24 + earPerk * 0.3},10 21,2 18,11" fill="${EAR}" />
      <rect x="${tailX}" y="${18 - Math.abs(tailOffset) * 0.4}" width="6" height="3" fill="${BODY_DARK}" />
      <rect x="11" y="${16 - eyeHeight / 2}" width="3" height="${eyeHeight}" fill="${EYE}" />
      <rect x="18" y="${16 - eyeHeight / 2}" width="3" height="${eyeHeight}" fill="${EYE}" />
      <rect x="10" y="${26 + legShift}" width="3" height="4" fill="${BODY_DARK}" />
      <rect x="19" y="${26 - legShift}" width="3" height="4" fill="${BODY_DARK}" />
      ${isPurr ? `<text x="26" y="${8 - purrPulse}" font-size="6" fill="#ff7fbf">~</text>` : ''}
    </g>`;
}

const frames = Array.from({ length: COLUMNS }, (_, i) => frameSvg(i)).join('\n');

const spriteSheet = `<svg xmlns="http://www.w3.org/2000/svg" width="${
  COLUMNS * FRAME_SIZE
}" height="${FRAME_SIZE}" viewBox="0 0 ${COLUMNS * FRAME_SIZE} ${FRAME_SIZE}">
${frames}
</svg>
`;

writeFileSync(path.join(ROOT, 'src/assets/sprites/cat-placeholder.svg'), spriteSheet);

function backgroundSvg({ sky, ground }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450">
  <rect width="800" height="450" fill="${sky}" />
  <rect y="380" width="800" height="70" fill="${ground}" />
</svg>
`;
}

writeFileSync(
  path.join(ROOT, 'src/assets/backgrounds/day.svg'),
  backgroundSvg({ sky: '#8fd3f4', ground: '#7cc576' }),
);
writeFileSync(
  path.join(ROOT, 'src/assets/backgrounds/night.svg'),
  backgroundSvg({ sky: '#1b2143', ground: '#162033' }),
);

console.log('Generated placeholder assets in src/assets/');
