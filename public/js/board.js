// לוח הניחושים 6×5 – רינדור בלבד, בלי לוגיקת משחק.
import { WORD_LENGTH, MAX_GUESSES, toDisplay } from './logic.js';

const FLIP_MS = 500;
const STAGGER_MS = 280;
const BOUNCE_STAGGER_MS = 90;

export const reducedMotion = () =>
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** מפעיל מחדש אנימציית CSS על אלמנט (גם אם אותה מחלקה כבר הופעלה). */
function replay(el, cls) {
  el.classList.remove(cls);
  void el.offsetWidth; // reflow
  el.classList.add(cls);
  el.addEventListener('animationend', () => el.classList.remove(cls), { once: true });
}

const STATE_LABEL = { correct: 'במקום הנכון', present: 'במילה, במקום אחר', absent: 'לא במילה' };

export class Board {
  constructor(container) {
    this.el = container;
    this.rows = [];
    this.el.innerHTML = '';
    for (let r = 0; r < MAX_GUESSES; r++) {
      const row = document.createElement('div');
      row.className = 'board-row';
      row.setAttribute('role', 'row');
      const tiles = [];
      for (let i = 0; i < WORD_LENGTH; i++) {
        const tile = document.createElement('div');
        tile.className = 'tile';
        tile.setAttribute('role', 'gridcell');
        row.append(tile);
        tiles.push(tile);
      }
      this.el.append(row);
      this.rows.push({ row, tiles });
    }
  }

  /** שורה בהקלדה: אותיות בלי צבע. popIndex = האות שנוספה עכשיו (לאנימציה). */
  setTyping(r, letters, popIndex = -1) {
    const shown = toDisplay(letters);
    this.rows[r].tiles.forEach((tile, i) => {
      tile.textContent = shown[i] ?? '';
      tile.className = shown[i] ? 'tile filled' : 'tile';
      tile.setAttribute('aria-label', shown[i] ? `אות ${shown[i]}` : 'ריק');
    });
    if (popIndex >= 0 && !reducedMotion()) replay(this.rows[r].tiles[popIndex], 'pop');
  }

  /** חשיפת שורה: היפוך אות-אות וצביעה באמצע ההיפוך. מחזיר Promise שמסתיים בסוף. */
  async revealRow(r, letters, result) {
    if (reducedMotion()) {
      this.setResult(r, letters, result);
      return;
    }
    const shown = toDisplay(letters);
    const { tiles } = this.rows[r];
    tiles.forEach((tile, i) => {
      setTimeout(() => {
        replay(tile, 'flip');
        setTimeout(() => {
          tile.textContent = shown[i];
          tile.classList.remove('filled');
          tile.classList.add(result[i]);
          tile.setAttribute('aria-label', `${shown[i]}: ${STATE_LABEL[result[i]]}`);
        }, FLIP_MS / 2);
      }, i * STAGGER_MS);
    });
    await wait((tiles.length - 1) * STAGGER_MS + FLIP_MS);
  }

  /** רעידת שורה (ניחוש לא תקין). */
  shakeRow(r) {
    if (!reducedMotion()) replay(this.rows[r].row, 'shake');
  }

  /** קפיצת שמחה בניצחון. */
  async bounceRow(r) {
    if (reducedMotion()) return;
    this.rows[r].tiles.forEach((tile, i) => {
      setTimeout(() => replay(tile, 'bounce'), i * BOUNCE_STAGGER_MS);
    });
    await wait(4 * BOUNCE_STAGGER_MS + 900);
  }

  /** שורה שנבדקה: אותיות וצבעים, בלי אנימציה. */
  setResult(r, letters, result) {
    const shown = toDisplay(letters);
    this.rows[r].tiles.forEach((tile, i) => {
      tile.textContent = shown[i];
      tile.className = `tile ${result[i]}`;
      tile.setAttribute('aria-label', `${shown[i]}: ${STATE_LABEL[result[i]]}`);
    });
  }

  clear() {
    for (let r = 0; r < MAX_GUESSES; r++) this.setTyping(r, []);
  }
}
