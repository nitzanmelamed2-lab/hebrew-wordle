// לוגיקת המשחק – מודול טהור: בלי DOM, בלי Firebase, בלי localStorage.

export const WORD_LENGTH = 5;
export const MAX_GUESSES = 6;
export const MAX_HINTS = 2;
export const AUTO_REVEAL_AFTER = 4; // אחרי כמה ניחושים לא נכונים הקטגוריה נחשפת אוטומטית

const FINAL_TO_REGULAR = { 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' };
const REGULAR_TO_FINAL = Object.fromEntries(
  Object.entries(FINAL_TO_REGULAR).map(([fin, reg]) => [reg, fin]),
);

/** אות סופית → אות רגילה. כל תו אחר חוזר כמו שהוא. */
export function normalizeLetter(ch) {
  return FINAL_TO_REGULAR[ch] ?? ch;
}

/** מחרוזת/מערך אותיות → מחרוזת מנורמלת (בלי אותיות סופיות). */
export function normalizeWord(word) {
  return [...word].map(normalizeLetter).join('');
}

/** האם התו הוא אות עברית (כולל סופיות). */
export function isHebrewLetter(ch) {
  return typeof ch === 'string' && /^[א-ת]$/.test(ch);
}

/** האם יש לאות צורה סופית (כ, מ, נ, פ, צ). */
export function hasFinalForm(ch) {
  return normalizeLetter(ch) in REGULAR_TO_FINAL;
}

/**
 * צורת התצוגה של אותיות: האות במקום האחרון (החמישי) בצורה סופית,
 * כל השאר בצורה רגילה. מקבל מערך/מחרוזת באורך 0–5.
 */
export function toDisplay(letters) {
  return [...letters].map((ch, i) => {
    const regular = normalizeLetter(ch);
    return i === WORD_LENGTH - 1 ? (REGULAR_TO_FINAL[regular] ?? regular) : regular;
  });
}

/** ניחוש שלם = בדיוק 5 אותיות עבריות. */
export function isCompleteGuess(letters) {
  const arr = [...letters];
  return arr.length === WORD_LENGTH && arr.every(isHebrewLetter);
}

/**
 * צביעת ניחוש מול התשובה, כולל אותיות כפולות כמו בוורדל המקורי:
 * מעבר 1 – ירוקים; מעבר 2 – צהובים לפי מספר המופעים שנשארו בתשובה.
 * @returns {('correct'|'present'|'absent')[]}
 */
export function evaluateGuess(guess, answer) {
  const g = [...normalizeWord(guess)];
  const a = [...normalizeWord(answer)];
  if (g.length !== WORD_LENGTH || a.length !== WORD_LENGTH) {
    throw new Error('evaluateGuess: guess and answer must have 5 letters');
  }

  const result = new Array(WORD_LENGTH).fill('absent');
  const remaining = {};

  for (let i = 0; i < WORD_LENGTH; i++) {
    if (g[i] === a[i]) {
      result[i] = 'correct';
    } else {
      remaining[a[i]] = (remaining[a[i]] ?? 0) + 1;
    }
  }

  for (let i = 0; i < WORD_LENGTH; i++) {
    if (result[i] === 'correct') continue;
    if (remaining[g[i]] > 0) {
      result[i] = 'present';
      remaining[g[i]]--;
    }
  }

  return result;
}

/** האם התוצאה היא פתרון (כל האותיות ירוקות). */
export function isSolved(result) {
  return result.length === WORD_LENGTH && result.every((r) => r === 'correct');
}

const KEY_RANK = { absent: 1, present: 2, correct: 3 };

/**
 * עדכון צבעי המקלדת אחרי ניחוש. צבע לא יורד: ירוק > צהוב > אפור.
 * @returns אובייקט חדש { אות רגילה: מצב }
 */
export function mergeKeyStates(keyStates, guess, result) {
  const next = { ...keyStates };
  [...normalizeWord(guess)].forEach((ch, i) => {
    const state = result[i];
    if ((KEY_RANK[state] ?? 0) > (KEY_RANK[next[ch]] ?? 0)) next[ch] = state;
  });
  return next;
}

/** אינדקסים שכבר ידועים כירוקים מתוך כל תוצאות הניחושים. */
export function correctIndices(results) {
  const set = new Set();
  for (const row of results) {
    row.forEach((r, i) => { if (r === 'correct') set.add(i); });
  }
  return [...set].sort((x, y) => x - y);
}

/**
 * בחירת מקום לחשיפת אות ברמז: מקום שעוד לא ירוק ועוד לא נחשף.
 * @returns אינדקס 0–4, או -1 אם אין מקום פנוי
 */
export function pickHintLetterIndex(knownCorrect = [], revealed = [], rng = Math.random) {
  const taken = new Set([...knownCorrect, ...revealed]);
  const candidates = [];
  for (let i = 0; i < WORD_LENGTH; i++) if (!taken.has(i)) candidates.push(i);
  if (candidates.length === 0) return -1;
  return candidates[Math.floor(rng() * candidates.length)];
}

/**
 * איזה רמז ייתן הכפתור בלחיצה הבאה.
 * רמז ראשון = קטגוריה; אם הקטגוריה כבר גלויה (ברמז או אוטומטית) = אות.
 * @param {{hintsUsed:number, categoryRevealed:'none'|'hint'|'auto', lettersAvailable?:boolean}} state
 * @returns {'category'|'letter'|null}
 */
export function nextHint({ hintsUsed, categoryRevealed, lettersAvailable = true }) {
  if (hintsUsed >= MAX_HINTS) return null;
  if (categoryRevealed === 'none') return 'category';
  return lettersAvailable ? 'letter' : null;
}

/**
 * האם לחשוף את הקטגוריה אוטומטית (בלי לספור רמז):
 * אחרי 4 ניחושים שלא פתרו, אם הקטגוריה עוד לא נחשפה.
 */
export function shouldAutoRevealCategory({ guessesCount, solved, categoryRevealed }) {
  return !solved && categoryRevealed === 'none' && guessesCount >= AUTO_REVEAL_AFTER;
}

export const NICKNAME_MIN = 2;
export const NICKNAME_MAX = 15;

/**
 * ניקוי ובדיקת כינוי: רווחים מיותרים מוסרים; מותרות אותיות (כל שפה), ספרות, רווח ו-_-'.
 * @returns הכינוי הנקי, או null אם הוא לא תקין
 */
export function cleanNickname(raw) {
  if (typeof raw !== 'string') return null;
  const name = raw.normalize('NFC').replace(/\s+/g, ' ').trim();
  const length = [...name].length;
  if (length < NICKNAME_MIN || length > NICKNAME_MAX) return null;
  if (!/^[\p{L}\p{M}\p{N} _\-'.]+$/u.test(name)) return null;
  return name;
}
