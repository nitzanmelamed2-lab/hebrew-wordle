// יוצר את קובצי ה-PNG של הסמלים ותמונת השיתוף מתוך המקורות ב-SVG/HTML.
// כלי פיתוח בלבד (לא רץ ב-CI). דורש Playwright מותקן (require('playwright')).
// הרצה: אחרי tools/make-icons.py –   node tools/render-images.mjs
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const assets = path.join(root, 'public/assets');

const ICONS = [
  ['icon.svg', 'icon-192.png', 192],
  ['icon.svg', 'icon-512.png', 512],
  ['icon-maskable.svg', 'icon-maskable-512.png', 512],
  ['icon-maskable.svg', 'apple-touch-icon.png', 180], // iOS מעגל פינות בעצמו – רקע מלא
  ['favicon.svg', 'favicon-32.png', 32],
];

const browser = await chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: 1 });

for (const [src, out, size] of ICONS) {
  const svg = readFileSync(path.join(assets, src), 'utf8');
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(
    `<html><body style="margin:0;background:transparent">${svg.replace('<svg ', `<svg style="display:block;width:${size}px;height:${size}px" `)}</body></html>`,
  );
  await page.screenshot({ path: path.join(assets, out), omitBackground: true });
  console.log('wrote', out);
}

// תמונת שיתוף: התבנית tools/og.html + הלוגו מ-index.html
const logo = readFileSync(path.join(root, 'public/index.html'), 'utf8').match(/<svg class="logo"[\s\S]*?<\/svg>/)[0];
const ogTemplate = path.join(root, 'tools/og.html');
const ogTemp = path.join(root, 'tools/.og-render.html');
writeFileSync(ogTemp, readFileSync(ogTemplate, 'utf8').replace('<!--LOGO-->', logo));
await page.setViewportSize({ width: 1200, height: 630 });
await page.goto(`file://${ogTemp}`);
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: path.join(assets, 'og.png') });
console.log('wrote og.png');

await browser.close();
(await import('node:fs')).unlinkSync(ogTemp);
