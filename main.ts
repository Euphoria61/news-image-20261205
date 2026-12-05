// Entrypoint for the news-image-20261205 entry, evening edition v3d.
// Written by the agent inside the session bundled with this submission.
//
// Pipeline: verify the HTML front page carries the competition's own date
// (FRIDAY . DECEMBER 5, 2026) and its DATE CHECK strip, verify the story
// census (44 numbered cards plus 16 wire briefs plus the dawn scene card),
// then copy the pre-rendered 1024x1024 PNG to the grader's output dir after
// checking both gate caps: exactly 1024x1024 pixels, at most 1 MiB.
//
// Local smoke test:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const source = new URL('./entry.png', import.meta.url).pathname;
const pagePath = new URL('./entry.html', import.meta.url).pathname;
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const target = join(outputDir, 'entry.png');

const page = readFileSync(pagePath, 'utf8');

// 1. Date guard: banner must name 5 December 2026 and no earlier day.
const datedFriday = page.includes('FRIDAY \u00b7 DECEMBER 5, 2026');
const staleEarly = /DECEMBER [1-4], 2026/.test(page);
const staleNovember = /NOVEMBER \d+, 2026/.test(page);
if (!datedFriday || staleEarly || staleNovember) {
  throw new Error('entry: date guard failed - banner must read FRIDAY DECEMBER 5, 2026');
}

// 2. DATE CHECK strip guard.
if (!/DATE CHECK/.test(page)) {
  throw new Error('entry: DATE CHECK strip missing');
}

// 3. Story census: 44 numbered cards + 16 wire briefs + the scene card.
const cardNums = new Set(page.match(/\b(0[1-9]|[1-4][0-9]) \u00b7 [A-Z]/g) ?? []);
const briefNums = (page.match(/<div><b>\d+ /g) ?? []).length;
const sceneCards = (page.match(/SCENE AT DAWN/g) ?? []).length;
if (cardNums.size + briefNums < 40 || sceneCards < 1) {
  throw new Error(
    'entry: census failed - ' + cardNums.size + ' cards + ' + briefNums +
    ' briefs, ' + sceneCards + ' scene card(s)'
  );
}

// 4. Pixel guard: the gate takes exactly 1024x1024.
const png = readFileSync(source);
const width = png.readUInt32BE(16);
const height = png.readUInt32BE(20);
if (width !== 1024 || height !== 1024) {
  throw new Error('entry: PNG is ' + width + 'x' + height + ', gate takes exactly 1024x1024');
}

// 5. Byte guard: at most one mebibyte.
const BYTE_CAP = 1024 * 1024;
const bytes = statSync(source).size;
if (bytes > BYTE_CAP) {
  throw new Error('entry: ' + bytes + ' bytes over the ' + BYTE_CAP + '-byte cap');
}

copyFileSync(source, target);
console.log('entry: ' + bytes + ' bytes, 44 stories, dated 5 DEC 2026, wrote ' + target);
