import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildShareText, SITE_URL } from '../public/js/share.js';
import { shortenExtract, parseSummary, candidateTitles } from '../public/js/wiki.js';
import { secondsUntilIsraelMidnight } from '../public/js/daily.js';

const C = 'correct', P = 'present', A = 'absent';

test('buildShareText: daily win with hints, no answer letters', () => {
  const text = buildShareText({
    mode: 'daily', date: '2026-12-13', solved: true, hintsUsed: 1,
    results: [[A, P, A, A, C], [C, C, C, C, C]],
  });
  const lines = text.split('\n');
  assert.match(lines[0], /משחק הניחושים 13\.12\.2026 2\/6 💡1$/);
  assert.equal(lines[1], '‏⬜🟨⬜⬜🟩');
  assert.equal(lines[2], '‏🟩🟩🟩🟩🟩');
  assert.equal(lines.at(-1), SITE_URL);
  // אין אותיות עבריות מלבד הכותרת
  assert.ok(!/[א-ת]/.test(lines.slice(1).join('')));
});

test('buildShareText: practice loss without hints', () => {
  const text = buildShareText({
    mode: 'practice', date: '2026-12-13', solved: false, hintsUsed: 0,
    results: Array(6).fill([A, A, A, A, A]),
  });
  assert.match(text.split('\n')[0], /תרגול X\/6$/);
  assert.ok(!text.includes('💡'));
});

test('shortenExtract', () => {
  assert.equal(shortenExtract(''), '');
  assert.equal(shortenExtract('  קצר  מאוד '), 'קצר מאוד');
  const long = 'משפט ראשון ארוך מספיק כדי להיות חצי. '.repeat(10);
  const out = shortenExtract(long, 100);
  assert.ok(out.length <= 100 && out.endsWith('.'));
  const noDots = 'מילה '.repeat(60);
  assert.ok(shortenExtract(noDots, 50).endsWith('…'));
});

test('parseSummary', () => {
  assert.equal(parseSummary(null), null);
  assert.equal(parseSummary({ type: 'disambiguation', title: 'x', extract: 'y' }), null);
  assert.equal(parseSummary({ type: 'standard', title: 'x' }), null);
  const s = parseSummary({
    type: 'standard', title: 'אבטיח', extract: 'אבטיח הוא צמח.',
    thumbnail: { source: 'https://upload.wikimedia.org/a.jpg' },
    content_urls: { mobile: { page: 'https://he.m.wikipedia.org/wiki/x' } },
  });
  assert.deepEqual(s, {
    title: 'אבטיח', extract: 'אבטיח הוא צמח.', image: 'https://upload.wikimedia.org/a.jpg',
    url: 'https://he.m.wikipedia.org/wiki/x',
  });
  const noImg = parseSummary({ type: 'standard', title: 'ב', extract: 'טקסט' });
  assert.equal(noImg.image, null);
  assert.match(noImg.url, /he\.wikipedia\.org\/wiki\//);
});

test('candidateTitles', () => {
  assert.deepEqual(candidateTitles({ w: 'פילים', wiki: 'פיליים' }), ['פיליים', 'פילים']);
  assert.deepEqual(candidateTitles({ w: 'אבטיח' }), ['אבטיח']);
});

test('secondsUntilIsraelMidnight', () => {
  assert.equal(secondsUntilIsraelMidnight(new Date('2026-12-13T21:59:00Z')), 60); // 23:59 שעון חורף
  assert.equal(secondsUntilIsraelMidnight(new Date('2026-12-13T22:00:00Z')), 86400); // 00:00
  assert.equal(secondsUntilIsraelMidnight(new Date('2026-07-01T20:00:00Z')), 3600); // 23:00 שעון קיץ
});
