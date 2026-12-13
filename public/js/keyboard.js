// מקלדת עברית על המסך + מקלדת פיזית.
// השורות מסודרות כמו במקלדת עברית רגילה (משמאל לימין), בלי אותיות סופיות.

const ROWS = [
  ['ק', 'ר', 'א', 'ט', 'ו', 'פ'],
  ['ש', 'ד', 'ג', 'כ', 'ע', 'י', 'ח', 'ל'],
  ['ז', 'ס', 'ב', 'ה', 'נ', 'מ', 'צ', 'ת'],
];

// מקלדת פיזית באנגלית → האות העברית באותו מקום
const CODE_TO_HEBREW = {
  KeyE: 'ק', KeyR: 'ר', KeyT: 'א', KeyY: 'ט', KeyU: 'ו', KeyI: 'ן', KeyO: 'ם', KeyP: 'פ',
  KeyA: 'ש', KeyS: 'ד', KeyD: 'ג', KeyF: 'כ', KeyG: 'ע', KeyH: 'י', KeyJ: 'ח', KeyK: 'ל',
  KeyL: 'ך', Semicolon: 'ף',
  KeyZ: 'ז', KeyX: 'ס', KeyC: 'ב', KeyV: 'ה', KeyB: 'נ', KeyN: 'מ', KeyM: 'צ',
  Comma: 'ת', Period: 'ץ',
};

const FINAL_TO_REGULAR = { 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' };

export const ENTER = 'Enter';
export const BACKSPACE = 'Backspace';

export class Keyboard {
  /** @param {(key:string)=>void} onKey מקבל אות רגילה, ENTER או BACKSPACE */
  constructor(container, onKey) {
    this.el = container;
    this.onKey = onKey;
    this.keys = new Map();
    this.enabled = true;
    this.render();

    this.el.addEventListener('click', (event) => {
      const btn = event.target.closest('button[data-key]');
      if (btn && this.enabled) this.onKey(btn.dataset.key);
    });

    this.onPhysical = (event) => {
      if (!this.enabled || event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.target.closest?.('input, textarea')) return;
      const key = this.translate(event);
      if (!key) return;
      event.preventDefault();
      this.onKey(key);
    };
    document.addEventListener('keydown', this.onPhysical);
  }

  render() {
    this.el.innerHTML = '';
    for (const letters of ROWS) {
      const row = document.createElement('div');
      row.className = 'kb-row';
      for (const ch of letters) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'key';
        btn.dataset.key = ch;
        btn.textContent = ch;
        btn.setAttribute('aria-label', ch);
        row.append(btn);
        this.keys.set(ch, btn);
      }
      this.el.append(row);
    }
    const actions = document.createElement('div');
    actions.className = 'kb-row kb-actions';
    actions.innerHTML = `
      <button type="button" class="key key-wide key-back" data-key="${BACKSPACE}" aria-label="מחיקה">⌫ מחק</button>
      <button type="button" class="key key-wide key-enter" data-key="${ENTER}" aria-label="שליחת ניחוש">שלח ✓</button>`;
    this.el.append(actions);
  }

  translate(event) {
    if (event.key === 'Enter') return ENTER;
    if (event.key === 'Backspace') return BACKSPACE;
    let ch = event.key;
    if (!/^[א-ת]$/.test(ch)) ch = CODE_TO_HEBREW[event.code];
    if (!ch) return null;
    return FINAL_TO_REGULAR[ch] ?? ch;
  }

  /** צביעת המקשים לפי { אות: 'correct'|'present'|'absent' }. */
  setStates(states) {
    for (const [ch, btn] of this.keys) {
      btn.classList.remove('correct', 'present', 'absent');
      if (states[ch]) btn.classList.add(states[ch]);
    }
  }

  setEnabled(on) {
    this.enabled = on;
  }
}
