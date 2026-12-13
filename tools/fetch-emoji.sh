#!/usr/bin/env bash
# כלי פיתוח: מוריד אימוג'י מונפשים קבועים מ-Noto Animated Emoji (Google, CC BY 4.0)
# ומקטין אותם ל-128px ו-20 פריימים בשנייה (WebP מונפש). נשמר ב-public/assets/emoji/{codepoint}.webp.
# הרצה: bash tools/fetch-emoji.sh   (דורש curl ו-ffmpeg עם libwebp)
set -euo pipefail

OUT="$(cd "$(dirname "$0")/.." && pwd)/public/assets/emoji"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
mkdir -p "$OUT"

# codepoint ותיאור. קטגוריות: 🍽️ 🐾 🏠 🌿 👕 🚦 🎨 · פתיחה 🤔 · ניצחון 🥳 🎉 · הפסד 😢 · רמז 💡
CODES="1f37d_fe0f 1f43e 1f3e0 1f33f 1f455 1f6a6 1f3a8 1f914 1f973 1f389 1f622 1f4a1"

for code in $CODES; do
  url="https://fonts.gstatic.com/s/e/notoemoji/latest/$code/512.gif"
  if ! curl -sf -o "$TMP/$code.gif" "$url"; then
    echo "$code: no animated version – the site shows a text emoji"
    continue
  fi
  ffmpeg -loglevel error -y -i "$TMP/$code.gif" -vf "fps=20,scale=128:128:flags=lanczos" \
    -c:v libwebp_anim -lossless 0 -q:v 50 -compression_level 6 -loop 0 "$OUT/$code.webp"
  echo "$code: $(( $(stat -c %s "$OUT/$code.webp") / 1024 ))KB"
done
