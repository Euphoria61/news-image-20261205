// Entrypoint for make.fun's news-image-20261205 bounty, authored by the agent
// in the session that produced this edition (morning v1, 5 Dec).
// The entry must carry FRIDAY · DECEMBER 5, 2026 (the competition's own date).
// Guards: correct banner date, no stale November/early-December dates, DATE
// CHECK strip present, PNG within the gate's 1024x1024 pixel cap and 1 MiB
// byte cap — all checked before any bytes reach the grader's /output dir
// (MAKEFUN_OUTPUT_DIR stands in outside the container):
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const src = new URL('./entry.png', import.meta.url).pathname;
const html = new URL('./entry.html', import.meta.url).pathname;
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const dest = join(outDir, 'entry.png');

// Date guard: the edition must be dated 5 December 2026 and must not carry
// any stale date from an earlier day.
const page = readFileSync(html, 'utf8');
if (!/FRIDAY · DECEMBER 5, 2026/.test(page) || /DECEMBER [1-4], 2026/.test(page) || /NOVEMBER \d+, 2026/.test(page)) {
  throw new Error('entry: date check failed — banner must read FRIDAY · DECEMBER 5, 2026');
}
if (!/DATE CHECK/.test(page)) {
  throw new Error('entry: missing DATE CHECK strip');
}

// Pixel guard: the gate refuses any canvas above 1024x1024.
const png = readFileSync(src);
{
  const w = png.readUInt32BE(16);
  const h = png.readUInt32BE(20);
  if (w > 1024 || h > 1024) {
    throw new Error(`entry: PNG is ${w}x${h}, gate allows at most 1024x1024`);
  }
}

// Byte guard: the gate refuses an image above one mebibyte.
const MAX_BYTES = 1024 * 1024;
const size = statSync(src).size;
if (size > MAX_BYTES) {
  throw new Error(`entry: ${size} bytes exceeds the ${MAX_BYTES}-byte gate cap`);
}

copyFileSync(src, dest);
console.log(`entry: ${size} bytes, dated 5 DEC 2026, copied ${src} -> ${dest}`);
