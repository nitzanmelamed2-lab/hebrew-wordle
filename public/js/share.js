// שיתוף תוצאה: רשת אימוג'י בלי המילה, והעתקה ללוח.
import { formatShareDate } from './daily.js';
import { MAX_GUESSES } from './logic.js';

export const SITE_URL = 'https://hebrew-wordle.web.app';
const SQUARE = { correct: '🟩', present: '🟨', absent: '⬜' };
const RLM = '‏'; // סימן כיווניות – השורה תוצג מימין לשמאל

/** טקסט השיתוף. טהור – לא כולל את המילה. */
export function buildShareText({ mode, date, solved, results, hintsUsed }) {
  const when = mode === 'daily' ? formatShareDate(date) : 'תרגול';
  const score = `${solved ? results.length : 'X'}/${MAX_GUESSES}`;
  const hints = hintsUsed > 0 ? ` 💡${hintsUsed}` : '';
  const grid = results.map((row) => RLM + row.map((r) => SQUARE[r]).join(''));
  return [`${RLM}משחק הניחושים ${when} ${score}${hints}`, ...grid, '', SITE_URL].join('\n');
}

/** העתקה ללוח, עם גיבוי לדפדפנים ישנים. מחזיר true אם הצליח. */
export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    area.remove();
    return ok;
  }
}
