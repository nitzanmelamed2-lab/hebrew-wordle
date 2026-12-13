// בחירת המילה היומית ותאריכים – מודול טהור.

const TIME_ZONE = 'Asia/Jerusalem';
const EPOCH_UTC = Date.UTC(2026, 0, 1); // יום 0
const DAY_MS = 24 * 60 * 60 * 1000;
const SEED = 0x5eed2026;

const dateFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

/** התאריך בשעון ישראל בפורמט YYYY-MM-DD. */
export function israelDate(now = new Date()) {
  const parts = Object.fromEntries(
    dateFormatter.formatToParts(now).map((p) => [p.type, p.value]),
  );
  return `${parts.year}-${parts.month}-${parts.day}`;
}

function parseDate(dateStr) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr);
  if (!m) throw new Error(`Invalid date: ${dateStr}`);
  return [Number(m[1]), Number(m[2]), Number(m[3])];
}

/** מספר הימים מ-2026-01-01 (יכול להיות שלילי). */
export function dayNumber(dateStr) {
  const [y, mo, d] = parseDate(dateStr);
  return Math.round((Date.UTC(y, mo - 1, d) - EPOCH_UTC) / DAY_MS);
}

/** מחולל מספרים פסאודו-אקראי דטרמיניסטי. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function rng() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** תמורה דטרמיניסטית של 0..n-1 (Fisher-Yates). */
export function seededPermutation(n, seed) {
  const rng = mulberry32(seed);
  const arr = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * אינדקס המילה היומית. הימים מחולקים למחזורים באורך n,
 * ובכל מחזור יש סדר מעורבב אחר, כך שאף מילה לא חוזרת לפני שכל הרשימה נגמרה.
 */
export function dailyIndex(dateStr, n) {
  if (!Number.isInteger(n) || n <= 0) throw new Error('dailyIndex: n must be a positive integer');
  const day = dayNumber(dateStr);
  const cycle = Math.floor(day / n);
  const pos = day - cycle * n;
  return seededPermutation(n, (SEED + cycle) >>> 0)[pos];
}

/** "2026-12-13" → "13.12.2026" (לטקסט השיתוף). */
export function formatShareDate(dateStr) {
  const [y, mo, d] = parseDate(dateStr);
  return `${d}.${mo}.${y}`;
}

/** אינדקס אקראי לתרגול, שלא נמצא ב-exclude (אם אפשר). */
export function randomPracticeIndex(n, exclude = [], rng = Math.random) {
  const ex = new Set(exclude);
  const pool = [];
  for (let i = 0; i < n; i++) if (!ex.has(i)) pool.push(i);
  if (pool.length === 0) return Math.floor(rng() * n);
  return pool[Math.floor(rng() * pool.length)];
}

const timeFormatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: TIME_ZONE,
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
});

/** כמה שניות נשארו עד חצות בשעון ישראל (המילה היומית הבאה). */
export function secondsUntilIsraelMidnight(now = new Date()) {
  const parts = Object.fromEntries(
    timeFormatter.formatToParts(now).map((p) => [p.type, Number(p.value)]),
  );
  return 24 * 3600 - (parts.hour * 3600 + parts.minute * 60 + parts.second);
}
