// כלי פיתוח: יוצר את docs/words-review.md מתוך public/js/words.js לסקירה נוחה.
// הרצה: node tools/words-review.mjs
import { writeFileSync } from 'node:fs';
import { WORDS, CATEGORIES, wordEmoji, isPluralForm } from '../public/js/words.js';

// מילים שכדאי להחליט עליהן במיוחד, וסיבה
const FLAGS = {
  'אמנון': 'מוכר בעיקר כדג למאכל',
  'קרמבו': 'מוכר מאוד, אבל עונתי',
  'חרוסת': 'מוכר מפסח',
  'פרגית': 'מוכר מהמטבח הישראלי',
  'דורבן': 'חיה מוכרת פחות',
  'ברדלס': 'חיה מוכרת פחות',
  'שממית': 'חיה מוכרת פחות',
  'מזוזה': 'חפץ דתי',
  'מישור': 'מושג גאוגרפי – אולי מופשט מדי',
  'קליפה': 'משמעות כפולה (קליפת עץ / פרי)',
  'גרעין': 'משמעות כפולה (גרעין לפיצוח / גרעין אטום)',
  'תכשיט': 'גם כינוי לילד שובב',
  'בניין': 'הועבר לבדרכים',
  'דרכון': 'בדרכים – לא כלי רכב',
  'קניון': 'מקום בעיר',
  'מסעדה': 'מקום בעיר',
  'קיוסק': 'מקום בעיר',
  'ספריה': 'מקום בעיר',
  'שכונה': 'מקום בעיר',
  'שמיים': 'נראה כמו רבים, נספר כיחיד',
};

const total = WORDS.length;
const plural = WORDS.filter(({ w }) => isPluralForm(w)).length;
const noEmoji = WORDS.filter(({ e }) => !e).length;

const lines = [];
lines.push('# סקירת רשימת המילים');
lines.push('');
lines.push('> קובץ זה נוצר אוטומטית מ-`public/js/words.js` על ידי `node tools/words-review.mjs`. לא לערוך ידנית.');
lines.push('');
lines.push(`**סה"כ: ${total} מילים** · רבים: ${plural} (${Math.round((plural / total) * 100)}%) · בלי אימוג'י משלהן: ${noEmoji}`);
lines.push('');
lines.push('| קטגוריה | מילים | מהן ברבים |');
lines.push('|---|---|---|');
for (const [key, { name, emoji }] of Object.entries(CATEGORIES)) {
  const list = WORDS.filter((x) => x.c === key);
  lines.push(`| ${emoji} ${name} | ${list.length} | ${list.filter(({ w }) => isPluralForm(w)).length} |`);
}
lines.push('');
lines.push('## כללים');
lines.push('');
lines.push('- **כתיב נפוץ**, כמו ששחקנים כותבים: עוגיה, מטריה, פטריה, קוביה.');
lines.push('- **יחיד עדיף.** רבים – עד 20% מהרשימה (נבדק אוטומטית).');
lines.push('- **אימוג\'י לא חובה.** בטבלה, אימוג\'י בסוגריים = אין למילה אימוג\'י מתאים, ובחשיפה יוצג האימוג\'י של הקטגוריה.');
lines.push('- **מילים לועזיות שמסתיימות בפ"א רגילה** (כמו קטשופ) לא נכנסו, כי המשחק מציג אות סופית בסוף מילה.');
lines.push('');
lines.push('## מילים להחלטה');
lines.push('');
lines.push('| מילה | קטגוריה | למה |');
lines.push('|---|---|---|');
for (const { w, c } of WORDS) {
  if (FLAGS[w]) lines.push(`| ${w} | ${CATEGORIES[c].name} | ${FLAGS[w]} |`);
}
lines.push('');
lines.push('## כל המילים לפי קטגוריה');
for (const [key, { name, emoji }] of Object.entries(CATEGORIES)) {
  lines.push('');
  lines.push(`### ${emoji} ${name}`);
  lines.push('');
  lines.push('| # | מילה | אימוג\'י |');
  lines.push('|---|---|---|');
  WORDS.filter((x) => x.c === key).forEach((word, i) => {
    const marks = `${isPluralForm(word.w) ? ' (רבים)' : ''}${FLAGS[word.w] ? ' ⚠️' : ''}`;
    const emo = word.e ? word.e : `(${wordEmoji(word)})`;
    lines.push(`| ${i + 1} | ${word.w}${marks} | ${emo} |`);
  });
}
lines.push('');

writeFileSync(new URL('../docs/words-review.md', import.meta.url), lines.join('\n'));
console.log(`docs/words-review.md: ${total} words, ${plural} plural, ${noEmoji} without emoji`);
