// לוח הניחושים 6×5 – רינדור בלבד, בלי לוגיקת משחק.
import { WORD_LENGTH, MAX_GUESSES, toDisplay } from './logic.js';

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

  /** שורה בהקלדה: אותיות בלי צבע. */
  setTyping(r, letters) {
    const shown = toDisplay(letters);
    this.rows[r].tiles.forEach((tile, i) => {
      tile.textContent = shown[i] ?? '';
      tile.className = shown[i] ? 'tile filled' : 'tile';
      tile.setAttribute('aria-label', shown[i] ? `אות ${shown[i]}` : 'ריק');
    });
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
