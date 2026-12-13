// אימוג'י מונפשים: Noto Animated Emoji מאת Google (CC BY 4.0).
// קבועים נשמרים ב-assets/emoji (ראו tools/fetch-emoji.sh); אחרים נטענים מ-gstatic.
// אם אין גרסה מונפשת, אם הטעינה נכשלה או במצב "הפחתת תנועה" – מוצג אימוג'י טקסט רגיל.

const LOCAL = new Set([
  '1f37d_fe0f', '1f43e', '1f3e0', '1f33f', '1f6a6', '1f914', '1f973', '1f389', '1f622', '1f4a1',
]);

const reducedMotion = () =>
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

export function emojiCode(emoji) {
  return [...emoji].map((ch) => ch.codePointAt(0).toString(16)).join('_');
}

function textEmoji(emoji, className) {
  const span = document.createElement('span');
  span.className = `emoji-text ${className}`;
  span.textContent = emoji;
  span.setAttribute('aria-hidden', 'true');
  return span;
}

/**
 * אלמנט אימוג'י – מונפש אם אפשר.
 * @param {string} emoji
 * @param {{className?:string, remote?:boolean}} options remote=true מאפשר טעינה מ-gstatic
 */
export function emojiElement(emoji, { className = '', remote = false } = {}) {
  if (!emoji) return textEmoji('', className);
  const code = emojiCode(emoji);
  let src = null;
  if (LOCAL.has(code)) src = `assets/emoji/${code}.webp`;
  else if (remote) src = `https://fonts.gstatic.com/s/e/notoemoji/latest/${code}/512.webp`;
  if (!src || reducedMotion()) return textEmoji(emoji, className);

  const img = document.createElement('img');
  img.className = `emoji-anim ${className}`;
  img.src = src;
  img.alt = '';
  img.decoding = 'async';
  img.addEventListener('error', () => img.replaceWith(textEmoji(emoji, className)), { once: true });
  return img;
}
