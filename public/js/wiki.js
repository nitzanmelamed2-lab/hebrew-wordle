// ויקיפדיה העברית – תקציר ותמונה לחשיפת המילה (REST API: page/summary).

const API = 'https://he.wikipedia.org/api/rest_v1/page/summary/';
const TIMEOUT_MS = 4000;
const EXTRACT_MAX = 230;

/** קיצור התקציר לגבול משפט/מילה. טהור. */
export function shortenExtract(text, max = EXTRACT_MAX) {
  if (!text) return '';
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max);
  const sentenceEnd = cut.lastIndexOf('. ');
  if (sentenceEnd > max * 0.5) return cut.slice(0, sentenceEnd + 1);
  return `${cut.slice(0, cut.lastIndexOf(' '))}…`;
}

/**
 * מתשובת ה-API לאובייקט שימושי, או null אם הערך לא מתאים (פירושונים / אין תוכן). טהור.
 * @returns {{title:string, extract:string, image:string|null, url:string}|null}
 */
export function parseSummary(json) {
  if (!json || json.type === 'disambiguation' || !json.title) return null;
  const extract = shortenExtract(json.extract);
  const image = json.thumbnail?.source ?? null;
  if (!extract && !image) return null;
  const url = json.content_urls?.mobile?.page ?? json.content_urls?.desktop?.page
    ?? `https://he.wikipedia.org/wiki/${encodeURIComponent(json.title)}`;
  return { title: json.title, extract, image, url };
}

/** רשימת כותרות לנסות לפי הסדר: כותרת מותאמת (wiki), ואז המילה עצמה. טהור. */
export function candidateTitles(word) {
  return [...new Set([word.wiki, word.w].filter(Boolean))];
}

async function fetchOne(title) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(API + encodeURIComponent(title.replace(/ /g, '_')), {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return null;
    return parseSummary(await res.json());
  } catch {
    return null; // רשת / timeout / CORS
  } finally {
    clearTimeout(timer);
  }
}

/** מחפש ערך מתאים למילה. מחזיר null אם אין – ואז מציגים אימוג'י. */
export async function fetchWordSummary(word) {
  for (const title of candidateTitles(word)) {
    const summary = await fetchOne(title);
    if (summary) return summary;
  }
  return null;
}
