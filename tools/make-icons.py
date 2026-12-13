#!/usr/bin/env python3
"""יוצר את קובצי ה-SVG של הסמל: favicon.svg, icon.svg, icon-maskable.svg (ב-public/assets/).

כלי פיתוח בלבד (לא רץ ב-CI). הצבעים נקראים מ-:root ב-public/css/style.css, כך שמקור האמת
של הפלטה נשאר אחד. האות משורטטת כ-path מתוך Rubik 800 (רישיון OFL), כדי שתיראה זהה בכל מכשיר,
גם כשהפונט לא נטען (favicon, מסך הבית).

הרצה (דורש fonttools + brotli, מחוץ לריפו):
    python3 -m venv /tmp/ftenv && /tmp/ftenv/bin/pip install fonttools brotli
    /tmp/ftenv/bin/python tools/make-icons.py
ואחריו: node tools/render-images.mjs  (קובצי PNG)
"""
import re
from pathlib import Path

from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parent.parent
CSS = ROOT / 'public/css/style.css'
FONT = ROOT / 'public/fonts/rubik-hebrew-800-normal.woff2'
OUT = ROOT / 'public/assets'

css = CSS.read_text(encoding='utf-8')
root_block = css[css.index(':root {'):css.index('}', css.index(':root {'))]
C = dict(re.findall(r'--([\w-]+):\s*(#[0-9A-Fa-f]{6})', root_block))

font = TTFont(FONT)
glyphs = font.getGlyphSet()
cmap = font.getBestCmap()


def letter_path(ch, cx, cy, height):
    """path של אות, ממורכזת סביב (cx, cy), בגובה height (לפי תיבת הגבול של האות)."""
    name = cmap[ord(ch)]
    bounds = BoundsPen(glyphs)
    glyphs[name].draw(bounds)
    x0, y0, x1, y1 = bounds.bounds
    scale = height / (y1 - y0)
    # הפונט: y כלפי מעלה; SVG: y כלפי מטה
    dx = cx - (x0 + x1) / 2 * scale
    dy = cy + (y0 + y1) / 2 * scale
    pen = SVGPathPen(glyphs, ntos=lambda v: f'{v:.1f}'.rstrip('0').rstrip('.'))
    glyphs[name].draw(TransformPen(pen, (scale, 0, 0, -scale, dx, dy)))
    return pen.getCommands()


def tile(x, y, size, fill, edge, ch=None, rotate=0, letter_ratio=0.56):
    """משבצת בסגנון הלוגו: פינות מעוגלות, קו תחתון כהה, אות כהה."""
    r = size * 0.22
    edge_h = size * 0.1
    cx, cy = x + size / 2, y + size / 2
    parts = [
        f'<rect x="{x}" y="{y}" width="{size}" height="{size}" rx="{r:.1f}" fill="{edge}"/>',
        f'<rect x="{x}" y="{y}" width="{size}" height="{size - edge_h:.1f}" rx="{r:.1f}" fill="{fill}"/>',
    ]
    if ch:
        parts.append(f'<path d="{letter_path(ch, cx, cy - edge_h / 2, size * letter_ratio)}" fill="{C["text"]}"/>')
    transform = f' transform="rotate({rotate} {cx:.1f} {cy:.1f})"' if rotate else ''
    return f'<g{transform}>' + ''.join(parts) + '</g>'


def svg(view, body):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {view} {view}" width="{view}" height="{view}">'
            f'{body}</svg>\n')


def background(size, radius):
    return (f'<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">'
            f'<stop offset="0" stop-color="{C["bg"]}"/><stop offset="1" stop-color="{C["bg-2"]}"/>'
            f'</linearGradient></defs>'
            f'<rect width="{size}" height="{size}" rx="{radius}" fill="url(#bg)"/>')


def icon_body(main_size):
    """הסמל: משבצת מנטה גדולה עם נ, ושתי משבצות קטנות (חמאה ואפרסק) מסביב."""
    c = 256
    main = tile(c - main_size / 2, c - main_size / 2 + 8, main_size, C['correct'], C['correct-edge'], 'נ')
    small = main_size * 0.36
    deco1 = tile(c - main_size / 2 - small * 0.35, c - main_size / 2 - small * 0.25, small,
                 C['present'], C['present-edge'], 'י', rotate=-10)
    deco2 = tile(c + main_size / 2 - small * 0.6, c + main_size / 2 - small * 0.25, small,
                 C['accent'], C['accent-edge'], 'ש', rotate=8)
    return deco1 + main + deco2


OUT.mkdir(parents=True, exist_ok=True)
files = {
    # favicon: משבצת אחת, בלי רקע, קריאה גם ב-16px
    'favicon.svg': svg(64, tile(2, 2, 60, C['correct'], C['correct-edge'], 'נ', letter_ratio=0.6)),
    # אייקון רגיל: פינות מעוגלות
    'icon.svg': svg(512, background(512, 112) + icon_body(270)),
    # maskable: רקע מלא; התוכן בתוך אזור הבטיחות (עיגול ברדיוס 40%)
    'icon-maskable.svg': svg(512, background(512, 0) + icon_body(230)),
}
for name, content in files.items():
    (OUT / name).write_text(content, encoding='utf-8')
    print('wrote', OUT / name, f'{len(content)} bytes')
