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

const FRAME_SIZE = 128;
const COLUMNS = 21;

// Frame ranges (must match src/domain/cat/catAnimations.ts):
// 0-3   idle-blink      (loop)
// 4-6   idle-tailflick  (loop)
// 7-9   transition-wake (one-shot)
// 10-12 walk            (loop)
// 13-15 purr            (loop)
// 16-17 look-up         (loop)
// 18-20 jump            (one-shot)
const BODY = '#f5a25d';
const BODY_DARK = '#d9853f';
const EAR = '#f08a3c';
const EYE = '#1a1a1a';

const SCALE = FRAME_SIZE / 32;

function frameSvg(index) {
  const blinkClosed = index === 2; // one closed-eye frame inside idle-blink
  const tailOffset = ([4, -7][index - 4] ?? 0) * SCALE; // wag for idle-tailflick
  const isWake = index >= 7 && index <= 9;
  const earPerk = isWake ? (index - 7) * 2 * SCALE : 0;
  const isWalk = index >= 10 && index <= 12;
  const legShift = isWalk ? [0, 3, 0][index - 10] * SCALE : 0;
  const isPurr = index >= 13 && index <= 15;
  const purrPulse = isPurr ? [0, 1, 2][index - 13] * SCALE : 0;
  const isLookUp = index >= 16 && index <= 17;
  const lookUpTilt = isLookUp ? [3, 5][index - 16] * SCALE : 0;
  const isJump = index >= 18 && index <= 20;
  const jumpLift = isJump ? [0, 6, 2][index - 18] * SCALE : 0;
  const jumpLegShift = isJump ? [2, 4, 1][index - 18] * SCALE : 0;

  const eyeHeight = (blinkClosed ? 1 : isPurr ? 1 : 4) * SCALE;
  const tailX = 22 * SCALE + tailOffset;
  const bodyCy = 20 * SCALE - jumpLift;
  const eyeY = 16 * SCALE - jumpLift - lookUpTilt;

  return `
    <g transform="translate(${index * FRAME_SIZE}, 0)">
      <ellipse cx="${16 * SCALE}" cy="${bodyCy}" rx="${10 * SCALE}" ry="${8 * SCALE}" fill="${BODY}" />
      <polygon points="${8 * SCALE - earPerk * 0.3},${10 * SCALE - jumpLift} ${11 * SCALE},${2 * SCALE - jumpLift} ${14 * SCALE},${11 * SCALE - jumpLift}" fill="${EAR}" />
      <polygon points="${24 * SCALE + earPerk * 0.3},${10 * SCALE - jumpLift} ${21 * SCALE},${2 * SCALE - jumpLift} ${18 * SCALE},${11 * SCALE - jumpLift}" fill="${EAR}" />
      <rect x="${tailX}" y="${18 * SCALE - Math.abs(tailOffset) * 0.4 - jumpLift}" width="${6 * SCALE}" height="${3 * SCALE}" fill="${BODY_DARK}" />
      <rect x="${11 * SCALE}" y="${eyeY - eyeHeight / 2}" width="${3 * SCALE}" height="${eyeHeight}" fill="${EYE}" />
      <rect x="${18 * SCALE}" y="${eyeY - eyeHeight / 2}" width="${3 * SCALE}" height="${eyeHeight}" fill="${EYE}" />
      <rect x="${10 * SCALE}" y="${26 * SCALE + legShift - jumpLegShift}" width="${3 * SCALE}" height="${4 * SCALE}" fill="${BODY_DARK}" />
      <rect x="${19 * SCALE}" y="${26 * SCALE - legShift - jumpLegShift}" width="${3 * SCALE}" height="${4 * SCALE}" fill="${BODY_DARK}" />
      ${isPurr ? `<text x="${26 * SCALE}" y="${8 * SCALE - purrPulse}" font-size="${6 * SCALE}" fill="#ff7fbf">~</text>` : ''}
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
