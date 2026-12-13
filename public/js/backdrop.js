// רקע חי: משבצות אותיות מרחפות בצבעי המשחק (קישוט בלבד, aria-hidden).
// כמה משבצות מוצגות נקבע ב-CSS לפי tier: 1 = תמיד, 2 = מ-600px, 3 = מ-900px.
// בטלפון המשבצות רק בשוליים ובאזור הכותרת; במסך משחק נשארות רק אלו שמסומנות top.

// [x%, y%, size(px), letter, color, tier, top]
// x נמדד מצד ההתחלה (ימין, RTL). במחשב: רק x<11% או x>86%, כדי לא להיכנס לעמודות התוכן.
const TILES = [
  // טלפון: אזור הכותרת ושוליים צרים (חלקן חתוכות מחוץ למסך)
  [3, 4, 34, 'מ', 'correct', 1, true],
  [91, 3, 30, 'י', 'present', 1, true],
  [14, 13, 26, 'ל', 'accent', 1, false],
  [-2, 42, 36, 'ה', 'present', 1, false],
  [97, 58, 34, 'ש', 'correct', 1, false],
  [-1, 84, 30, 'ק', 'absent', 1, false],
  // מ-600px
  [80, 14, 40, 'ח', 'absent', 2, false],
  [6, 66, 44, 'ב', 'correct', 2, false],
  [92, 32, 42, 'ג', 'accent', 2, false],
  [90, 86, 46, 'נ', 'present', 2, false],
  // מ-900px: רק בשוליים, מחוץ לעמודות התוכן
  [3, 26, 58, 'ע', 'present', 3, false],
  [7, 50, 50, 'ר', 'absent', 3, false],
  [2, 94, 60, 'ט', 'accent', 3, false],
  [93, 22, 46, 'צ', 'correct', 3, false],
  [91, 46, 62, 'ו', 'correct', 3, false],
  [87, 70, 48, 'ד', 'present', 3, false],
  [86, 4, 52, 'פ', 'accent', 3, true],
  [93, 92, 56, 'ס', 'absent', 3, false],
];

export function renderBackdrop(container) {
  if (!container || container.childElementCount) return;
  container.append(...TILES.map(([x, y, size, letter, color, tier, top], i) => {
    const tile = document.createElement('span');
    tile.className = `bg-tile t-${color} tier-${tier}${top ? ' top' : ''}`;
    tile.textContent = letter;
    tile.style.cssText = `--x:${x}%;--y:${y}%;--s:${size}px;--dur:${12 + (i * 7) % 9}s;--delay:-${(i * 2.3) % 11}s;--tilt:${i % 2 ? -1 : 1}`;
    return tile;
  }));
}
