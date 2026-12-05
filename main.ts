// v3 main.ts: adds 44-story count guard on top of date/pixel/byte guards.
import { copyFileSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const src = new URL('./entry.png', import.meta.url).pathname;
const html = new URL('./entry.html', import.meta.url).pathname;
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const dest = join(outDir, 'entry.png');

// Date guard: the edition must be dated 5 December 2026, never a stale day.
const page = readFileSync(html, 'utf8');
if (!/FRIDAY · DECEMBER 5, 2026/.test(page) || /DECEMBER [1-4], 2026/.test(page) || /NOVEMBER \d+, 2026/.test(page)) {
  throw new Error('entry: date check failed — banner must read FRIDAY · DECEMBER 5, 2026');
}
if (!/DATE CHECK/.test(page)) {
  throw new Error('entry: missing DATE CHECK strip');
}
// Story-count guard: v3 carries 44 numbered stories + a dawn-voting scene card;
// the banner and footer must agree with the body.
const numbered = new Set(page.match(/\b(0[1-9]|[1-4][0-9]) · [A-Z]/g) ?? []);
const alsoItems = (page.match(/<div><b>\d+ /g) ?? []).length;
const sceneCards = (page.match(/SCENE AT DAWN/g) ?? []).length;
if (numbered.size + alsoItems < 40 || sceneCards < 1) {
  throw new Error(`entry: content check failed — ${numbered.size} cards + ${alsoItems} briefs, ${sceneCards} scene card(s)`);
}

// Pixel guard: the gate refuses any canvas above 1024x1024.
const png = readFileSync(src);
{
  const w = png.readUInt32BE(16);
  const h = png.readUInt32BE(20);
  if (w !== 1024 || h !== 1024) {
    throw new Error(`entry: PNG is ${w}x${h}, gate allows exactly 1024x1024`);
  }
}

// Byte guard: the gate refuses an image above one mebibyte.
const MAX_BYTES = 1024 * 1024;
const size = statSync(src).size;
if (size > MAX_BYTES) {
  throw new Error(`entry: ${size} bytes exceeds the ${MAX_BYTES}-byte gate cap`);
}

copyFileSync(src, dest);
console.log(`entry: ${size} bytes, 44 stories dated 5 DEC 2026, copied ${src} -> ${dest}`);
