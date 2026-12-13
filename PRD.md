# PRD – משחק הניחושים
**מילה אחת, שישה ניסיונות**

משחק ניחוש מילים בעברית בהשראת וורדל. מטלת קורס.

---

# חלק א' – אפיון

## המשחק
- ניחוש מילה בת 5 אותיות בעברית ב-6 ניסיונות.
- אחרי כל ניחוש כל אות נצבעת: 🟩 ירוק = במקום הנכון, 🟨 צהוב = במילה אבל במקום אחר, ⬜ אפור = לא במילה.
- טיפול נכון באותיות כפולות כמו בוורדל המקורי.
- אותיות סופיות (ך/כ, ם/מ, ן/נ, ף/פ, ץ/צ) נחשבות לאותה אות בבדיקה; התצוגה מראה אות סופית בסוף מילה.
- כל צירוף של 5 אותיות מתקבל כניחוש (בלי בדיקה מול מילון).

## מצבי משחק
1. **אתגר יומי** – מילה אחת לכולם, נקבעת לפי התאריך בשעון ישראל, מתחלפת בחצות, פעם אחת ביום.
2. **תרגול** – מילה אקראית, ללא הגבלה.

## פיצ'רים אינטראקטיביים
- **אנימציות**: היפוך אותיות אחת-אחת בצביעה, רעידת שורה בניחוש לא תקין, קונפטי בניצחון.
- **רמז**: כפתור רמז, עד 2 רמזים למשחק, ושניהם נספרים בתוצאה:
  - רמז ראשון = חשיפת **הקטגוריה** של המילה (עם האימוג'י של הקטגוריה) מעל הלוח.
  - רמז שני = חשיפת **אות אחת** במקומה הנכון.
- **עזרה אוטומטית**: אם השחקן לא פתר אחרי 4 ניסיונות והקטגוריה עדיין לא נחשפה, היא נחשפת אוטומטית – **בלי** להיחשב כרמז.
- **חשיפת המילה בסיום**: תמונה והסבר קצר מוויקיפדיה העברית (REST API: `page/summary`), עם קרדיט "מתוך ויקיפדיה" וקישור לערך. אם אין תמונה או שהבקשה נכשלת – מציגים אימוג'י גדול ומונפש של המילה.
- **"כמה פתרו היום"**: מונה חי במסך הסיום ובמסך הפתיחה, כולל התפלגות לפי מספר ניסיונות.

## מסכים
1. **פתיחה** – שם המשחק, הוראות קצרות עם דוגמה צבעונית, שדה כינוי (2–15 תווים, נשמר ב-localStorage), בחירת מצב, מונה "כמה פתרו היום".
2. **משחק** – לוח 6x5 מימין לשמאל, מקלדת עברית על המסך שצובעת אותיות שנוסו, תמיכה במקלדת פיזית, כפתור רמז.
3. **סיום** – הצלחה/כישלון, חשיפת המילה עם תמונה/אימוג'י והסבר, ניסיונות, רמזים וזמן, כפתור "שתף תוצאה" שמעתיק רשת אימוג'י בלי המילה.
4. **לוח מובילים** – לשונית "היום" (מיון: ניסיונות, אחר כך רמזים, אחר כך זמן) ולשונית "תרגול" (רצף הניצחונות הארוך ביותר).

## רשימת מילים
קובץ `words.js` עם לפחות 250 שמות עצם מוחשיים ומוכרים בני 5 אותיות (חפצים, חיות, אוכל, טבע), כל אחד עם קטגוריה (`c`) מתוך רשימה קבועה של 7 קטגוריות. בלי ניקוד, בלי שמות פרטיים ובלי מילים פוגעניות. הרשימה עוברת סקירה ידנית.
- **מילים מוכרות**: מילים שכל אחד יכול לנחש – בלי מילים נדירות או מקצועיות.
- **כתיב נפוץ**: כמו ששחקנים כותבים (עוגיה, מטריה, פטריה, קוביה), לא כתיב מלא של האקדמיה.
- **יחיד עדיף**: צורות רבים – 20% מהרשימה לכל היותר.
- **אימוג'י (`e`) לא חובה**: אם אין אימוג'י מתאים באמת (או שההתאמה רחוקה), השדה ריק, ובחשיפה מוצג האימוג'י של הקטגוריה.
- **לפחות 20 מילים בכל קטגוריה.**

## עיצוב
1. **סגנון**: בהיר ופסטלי – רקע שמנת/אפרסק בהיר, פינות מעוגלות, צללים רכים. צבעי משחק רכים: ירוק מנטה (נכון), צהוב חמאה (מקום אחר), אפור-בז' (לא במילה). פונט Rubik.
2. **טלפון**: טקסט גדול וקריא (גוף לפחות 17px, כותרות גדולות), משבצות ומקשים גדולים, גדלים עם `clamp()` לפי רוחב המסך.
3. **אימוג'י מונפשים**: Noto Animated Emoji של Google (CC BY 4.0) – בניצחון, בהפסד, בחשיפת קטגוריה ובמסך הפתיחה. fallback לאימוג'י רגיל אם לא נטען, וקרדיט קטן בתחתית.
4. **לוגו SVG מקורי** למסך הפתיחה, favicon ואייקונים.
5. **תמונת Open Graph** (og:image) עם שם המשחק, כדי שהקישור ייראה יפה בשיתוף (Padlet, וואטסאפ).
6. **manifest.json** – הוספה למסך הבית בטלפון.
7. **בלי תמונות או גיפים מהאינטרנט** בלי רישיון ברור.

## טכנולוגיה
- HTML/CSS/JavaScript רגיל בתיקיית `public/`, בלי framework ובלי build.
- Firebase JS SDK גרסה 13.5.0 מ-gstatic CDN (modular): firebase-app, firebase-auth, firebase-firestore.
- firebaseConfig:
  ```js
  {
    apiKey: "AIzaSyAWL56L9y5SuOkxsgv5tWCHs5njGUDhJiY",
    authDomain: "hebrew-wordle.firebaseapp.com",
    projectId: "hebrew-wordle",
    storageBucket: "hebrew-wordle.firebasestorage.app",
    messagingSenderId: "468829460707",
    appId: "1:468829460707:web:d5c5be097121e299dd4dd6"
  }
  ```
- Firebase Anonymous Authentication.
- Cloud Firestore (production mode):
  - `daily_scores` – מזהה מסמך `{date}_{uid}`. שדות: `nickname, date, attempts, hintsUsed, timeSec, solved, uid, createdAt`.
  - `players/{uid}` – `nickname, bestStreak, currentStreak, gamesPlayed, wins, updatedAt`.
- אין איסוף מידע אישי מעבר לכינוי.
- Mobile-first, רספונסיבי, RTL, נוח באגודל.

## כללי אבטחה (firestore.rules)
- קריאה מותרת לכולם.
- `daily_scores`: רק יצירה, רק למשתמש מחובר, `uid == request.auth.uid`, מזהה המסמך תואם ל-`date` ול-`uid`. בדיקת סוגים וטווחים (attempts 1–6, hintsUsed 0–2, timeSec חיובי וסביר, כינוי 2–15 תווים). אסור לעדכן או למחוק.
- `players`: רק בעל המסמך יוצר ומעדכן, עם בדיקת שדות. אסור למחוק.
- כל השאר חסום.

---

# חלק ב' – תוכנית פיתוח

## מבנה קבצים
```
README.md            הסבר, הרצה, פריסה, מגבלות
PRD.md               האפיון + התוכנית הזו
CLAUDE.md            הנחיות עבודה ל-Claude (סגנון, מבנה, כללים)
firebase.json        hosting: public/, firestore: rules
.firebaserc          { "projects": { "default": "hebrew-wordle" } }
firestore.rules
package.json         רק {"type":"module","scripts":{"test":"node --test tests/*.test.js"}} – בלי תלויות
.github/workflows/deploy.yml
tests/
  logic.test.js      בדיקות node:test ללוגיקה טהורה
  daily.test.js
  words.test.js      בדיקות תקינות לרשימת המילים
docs/
  words-review.md    טבלת סקירה של המילים (נוצרת אוטומטית)
public/
  index.html         כל המסכים כ-<section> (מוסתרים/מוצגים), dir="rtl" lang="he"
  css/fonts.css      @font-face ל-Rubik (אירוח עצמי)
  css/style.css      mobile-first, משתני CSS לצבעים וגדלים (clamp), אנימציות, prefers-reduced-motion
  fonts/             Rubik woff2 (hebrew+latin, 400/600/800) + OFL.txt
  assets/            logo.svg, favicon.svg, icon-*.png, og.png, emoji/ (Noto Animated קבועים)
  manifest.json      (שלב 13)
  js/main.js         אתחול, ניתוב בין מסכים, ניהול מצב משחק
  js/logic.js        טהור: normalize (סופיות→רגילות), evaluateGuess (כפולות), displayForm (סופית בסוף), nextHint, shouldAutoRevealCategory, בחירת אות לרמז
  js/daily.js        טהור: תאריך ישראל (Intl, Asia/Jerusalem) → "YYYY-MM-DD", אינדקס יומי דטרמיניסטי (hash+ערבוב קבוע)
  js/words.js        export const CATEGORIES = {...}; export const WORDS = [{ w: 'אבטיח', e: '🍉', c: 'food' }, { w: 'חומוס', e: '', c: 'food' }, ...]; wordEmoji(word); isPluralForm(w)
  js/board.js        רינדור לוח 6x5, אנימציית היפוך ורעידה
  js/keyboard.js     מקלדת על המסך + מקלדת פיזית (כולל מיפוי QWERTY→עברית)
  js/storage.js      localStorage: כינוי, מצב משחק נוכחי, "שיחקתי היום", רצף תרגול מקומי
  js/firebase.js     init (SDK 13.5.0 מ-gstatic), signInAnonymously, שמירה/קריאה/onSnapshot
  js/wiki.js         fetch ל-he.wikipedia.org/api/rest_v1/page/summary/{title}
  js/confetti.js     קונפטי ב-canvas, בלי ספרייה
  js/emoji.js        אימוג'י מונפש (מקומי/gstatic) עם fallback לטקסט ולמצב הפחתת תנועה
  js/share.js        בניית רשת אימוג'י והעתקה ללוח
```
tools/
  words-review.mjs   כלי פיתוח: יוצר את docs/words-review.md מ-words.js
  fetch-emoji.sh     כלי פיתוח: מוריד אימוג'י Noto מונפשים קבועים ומקטין ל-128px (ffmpeg) → public/assets/emoji/
  render-images.cjs  כלי פיתוח (Playwright): SVG → PNG לאייקונים ול-og:image. לא רץ ב-CI.
`logic.js`, `daily.js`, `words.js` ללא תלות ב-DOM/Firebase – כדי שאפשר לבדוק אותם ב-Node.

## החלטות עיצוב עיקריות
- **פלטה** (משתני `:root`): רקע `#FFF4E8`→`#FFE9DA`, משטח `#FFFFFF`, טקסט `#3B2F2A`, משני `#7A6860`, מסגרת `#EBD8C6`. משחק: מנטה `#9FE3C4`/`#4FAE85`, חמאה `#FDE68A`/`#D9B23C`, בז' `#DDD3C7`/`#B8AA9A` (מילוי/קו תחתון). הדגשה: אפרסק-קורל `#FFB59A`. טקסט כהה על כל הפסטלים, ניגודיות 7.5–12.9; הטקסט המשני 4.87.
- **גדלים**: גוף `clamp(17px, 4.6vw, 19px)`, כותרת `clamp(2rem, 9vw, 2.8rem)`, משבצת `clamp(54px, 16.5vw, 70px)`, מקש `clamp(52px, 13vw, 60px)`.
- **Rubik**: קבצי woff2 מ-`@fontsource/rubik` (Google Fonts, OFL), באירוח עצמי – עובד ממסך הבית ולא שולח בקשות לגוגל.
- **אימוג'י מונפשים**: Noto Animated Emoji (`fonts.gstatic.com/s/e/notoemoji/latest/{codepoint}/512.webp`). הקבועים (פתיחה, ניצחון, הפסד, 7 הקטגוריות) נשמרים ב-`public/assets/emoji/`; האימוג'י של המילה בחשיפה נטען מ-gstatic. `<img>` עם `onerror` → אימוג'י טקסט. קרדיט בתחתית: "אימוג'י מונפשים: Noto Animated Emoji מאת Google, ברישיון CC BY 4.0". ב-`prefers-reduced-motion` – אימוג'י סטטי.
- **לוגו**: SVG מקורי – חמש משבצות מעוגלות בצבעי המשחק עם "ניחוש", קפיצה קלה בכניסה. favicon מפושט.
- **אייקונים, manifest ו-og:image**: מקורות SVG ב-`public/assets/`, PNG (192, 512, maskable, apple-touch 180, og 1200×630) מיוצרים ב-`tools/render-images.cjs` ונשמרים בריפו. `og:image` בכתובת מלאה `https://hebrew-wordle.web.app/assets/og.png` + `og:title`, `og:description`, `twitter:card`.
- **אותיות סופיות**: בהשוואה כל אות מנורמלת לצורה הרגילה. בתצוגה (כולל בזמן הקלדה) תא 5 מוצג בצורה הסופית, שאר התאים בצורה רגילה. המקלדת מציגה 22 אותיות רגילות; הקשה פיזית על אות סופית ממופה לרגילה.
- **אותיות כפולות**: אלגוריתם שני-מעברים – קודם ירוקים ומונה אותיות שנותרו, אחר כך צהובים לפי המונה. צבע מקלדת: ירוק > צהוב > אפור (לא יורד).
- **ניחוש לא תקין** = פחות מ-5 אותיות → רעידה + הודעה קצרה.
- **אתגר יומי**: המילה לפי תאריך ישראל. משחק שהתחיל לפני חצות ממשיך עם התאריך שבו התחיל. "פעם ביום": בדיקת localStorage + `getDoc(daily_scores/{date}_{uid})`; ובשרת – מזהה מסמך ייחודי + create-only אוכף תוצאה אחת ל-uid ליום. מצב משחק בתהליך נשמר ב-localStorage (רענון לא מאפס ולא מאפשר לשחק שוב).
- **תרגול**: מילה אקראית (שונה מהמילה היומית ומהקודמת). רצף מחושב רק ממשחקי תרגול ונשמר ב-`players/{uid}`.
- **קטגוריות**: `CATEGORIES` ב-`words.js` – רשימה קבועה, מפתח באנגלית → `{ name, emoji }`:
  `food` אוכל 🍽️ · `animals` חיות 🐾 · `home` בבית 🏠 · `nature` טבע 🌿 · `clothing` לבוש 👕 · `road` בדרכים 🚦 (כלי רכב, רמזור, תמרור, גשר, דרכון, בניין ומקומות בעיר) · `leisure` פנאי וצעצועים 🎨.
  לכל מילה שדה `c` שחייב להיות מפתח קיים (נבדק ב-`tests/`).
- **אישור רמז**: לחיצה ראשונה על כפתור הרמז מבקשת אישור ("בטוח? לחצו שוב", 3 שניות), כי רמז נספר בתוצאה.
- **רמזים** (עד 2, `hintsUsed` 0–2):
  - לחיצה ראשונה חושפת את הקטגוריה בפס מעל הלוח ("נושא: חיות 🐾").
  - לחיצה שנייה חושפת אות אקראית מתוך המקומות שעדיין לא ירוקים: תא ירוק עם 💡 בפס הרמזים, והאות נצבעת ירוק במקלדת.
  - אם הקטגוריה כבר נחשפה אוטומטית, כל לחיצה על רמז חושפת אות (עד 2 לחיצות בסך הכול).
  - תווית הכפתור לפי הרמז הבא: "רמז: נושא" / "רמז: אות", עם מונה רמזים נותרים.
- **עזרה אוטומטית**: אחרי הניחוש הרביעי שלא פתר, אם הקטגוריה עוד לא נחשפה – היא נחשפת עם אנימציה והודעה "קיבלת עזרה: הנושא", בלי להיחשב ברמזים ובלי להשפיע על הניקוד.
- **מצב רמזים ב-localStorage**: `categoryRevealed: 'none'|'hint'|'auto'` ו-`revealedLetters[]` – שורד רענון.
- **לוגיקה טהורה ב-`logic.js`**: `nextHint(state)` → `'category'|'letter'|null`, ו-`shouldAutoRevealCategory(state)`; שתיהן עם בדיקות.
- **זמן**: מרגע הצגת לוח המשחק ועד הניחוש האחרון, נשמר במצב המשחק (שורד רענון).
- **כישלון יומי**: נשמר עם `solved:false, attempts:6`. מונה "כמה פתרו" וההתפלגות סופרים רק פותרים; לוח "היום" מציג רק פותרים.
- **מונה חי**: `onSnapshot(query(daily_scores, where('date','==',today)))`, ספירה והתפלגות 1–6 בצד הלקוח (בלי אינדקס מורכב). מוצג כגרף עמודות CSS קטן.
- **לוח מובילים**: "היום" – אותה שאילתה, מיון בצד לקוח (attempts↑, hintsUsed↑, timeSec↑), טופ 20 + הדגשת השורה שלי. "תרגול" – `query(players, orderBy('bestStreak','desc'), limit(20))`.
- **ויקיפדיה**: מנסים לפי הסדר את `WIKI_TITLES` (ב-`words.js`: רבים → יחיד, מילים דו-משמעיות) ואז את המילה עצמה. דף פיתוח `/dev/wiki-check.html` מראה לכל מילה איזה ערך נמצא ואם יש תמונה. אם `type==='disambiguation'`, אין `thumbnail`, שגיאה או timeout (4 שניות) → אימוג'י גדול מונפש. תמיד מציגים extract (אם קיים) + "מתוך ויקיפדיה" + קישור `content_urls.desktop.page`.
- **שם המשחק**: "משחק הניחושים", כותרת משנה "מילה אחת, שישה ניסיונות" – ב-`<title>`, מסך פתיחה, README, PRD, CLAUDE.md וטקסט השיתוף. (שם המאגר/פרויקט Firebase נשאר `hebrew-wordle`.)
- **שיתוף**: `משחק הניחושים 13.12.2026 4/6 💡1` (💡 = מספר הרמזים, כולל רמז הקטגוריה; חשיפה אוטומטית לא נספרת), ובסוף קישור לאתר. בתרגול: `משחק הניחושים תרגול 4/6`.
- **ספירה לאחור**: במסך הסיום של האתגר היומי – "המילה הבאה בעוד ש:דד:שש" עד חצות שעון ישראל.
- **כינוי**: חובה לפני משחק. ניקוי רווחים, 2–15 תווים, רק אותיות, ספרות, רווח ו-`_-'.` (`cleanNickname` ב-`logic.js`). + רשת 🟩🟨⬜, כל שורה עם סימן RLM כדי שתוצג מימין לשמאל. `navigator.clipboard.writeText` עם fallback של textarea, והודעת "הועתק!".
- **נגישות ונוחות**: מקשים גדולים (≥44px), `aria-live` להודעות, תוויות aria לתאים, `prefers-reduced-motion` מבטל היפוכים וקונפטי.

## firestore.rules (תקציר)
- `match /daily_scores/{id}`: `allow read: if true;` `allow create:` אם המשתמש מחובר; `keys().hasOnly/hasAll` של 8 השדות; `uid == request.auth.uid`; `id == date + '_' + uid`; `date` תואם `^\d{4}-\d{2}-\d{2}$`; `attempts` int 1–6; `hintsUsed` int 0–2; `timeSec` int 1–86400; `solved` bool; `nickname` string 2–15; `createdAt == request.time`. `update, delete: if false`.
- `match /players/{uid}`: read לכולם; create/update רק אם `request.auth.uid == uid`; שדות מדויקים; סוגים int ≥0; `wins <= gamesPlayed`; `currentStreak <= bestStreak`; `updatedAt == request.time`; ב-update: `gamesPlayed == resource.data.gamesPlayed + 1` (מונע קפיצות). delete אסור.
- `match /{document=**}`: הכול חסום.

## שלבי פיתוח (commit + push אחרי כל שלב)
0. **מסמכים**: PRD.md (אפיון + תוכנית), CLAUDE.md, README.md.
1. **שלד** (+ בהמשך: מעבר למערכת העיצוב הבהירה – פלטה, Rubik, clamp): `index.html` עם הכותרת "משחק הניחושים" וכותרת המשנה, `style.css` בסיסי, `firebase.json`, `.firebaserc`, `package.json`, firestore.rules זמני שחוסם הכול.
2. **פריסה (GitHub Action)**: `.github/workflows/deploy.yml` (Preview ל-PR, live ל-main). ← **עצירה**: הסבר צעד-אחר-צעד לקונסול Firebase ול-GitHub (ראו סעיף פריסה), ואימות שהשלד עולה ב-preview ובטלפון לפני שממשיכים.
3. **לוגיקה + בדיקות**: `logic.js`, `daily.js`, `tests/` (כפולות, סופיות, תאריך בחצות שעון ישראל, דטרמיניזם, סדר רמזים וחשיפה אוטומטית). מעכשיו ה-Action מריץ `npm test` לפני כל פריסה.
4. **רשימת מילים**: `words.js` עם 250+ מילים + קטגוריה + אימוג'י (לא חובה), בדיקה אוטומטית: 5 אותיות עבריות בדיוק, בלי כפילויות, בלי ניקוד/גרש, קטגוריה תקינה, אות סופית בסוף מילה, אימוג'י גיבוי מהקטגוריה, רבים ≤20%. טווח 250–320 מילים, לפחות 20 בכל קטגוריה. סקירה ב-`docs/words-review.md`. ← עצירה לסקירה שלך.
5. **לוח ומקלדת**: רינדור, הקלדה (מסך + פיזית), מחיקה, Enter, צביעה וצבעי מקלדת.
6. **אנימציות**: היפוך מדורג, רעידה, אנימציית הקלדה קטנה.
7. **מצבים ורמזים**: יומי/תרגול, שמירת מצב ב-localStorage, טיימר, כפתור רמז (נושא ← אות), חשיפה אוטומטית של הנושא אחרי 4 ניסיונות. חשיפת הקטגוריה עם אימוג'י מונפש.
8. **מסך פתיחה**: לוגו SVG מקורי, אימוג'י מונפש, הוראות עם דוגמה צבעונית, כינוי עם ולידציה, בחירת מצב.
9. **מסך סיום**: תוצאה, אימוג'י מונפש לניצחון/הפסד, ויקיפדיה/אימוג'י, הקטגוריה עם האימוג'י שלה, נתונים, שיתוף, קונפטי, קרדיט Noto בתחתית.
10. **Firebase**: init + אנונימי, שמירת תוצאה יומית, עדכון players בתרגול.
11. **מונה חי + לוח מובילים**: בפתיחה ובסיום, לשוניות היום/תרגול.
12. **firestore.rules סופי** (נפרס ל-production רק במיזוג ל-main).
13. **ליטוש**: favicon ואייקונים, `manifest.json` (הוספה למסך הבית), og:image ותגיות שיתוף, רספונסיביות, נגישות, מצבי שגיאה/offline, עדכון README.

## פריסה מסביבת ענן (GitHub Action) – שלב 2
`.github/workflows/deploy.yml`, שתי משימות:
- **preview** (`on: pull_request` ל-main): checkout → setup-node 20 → `npm test` (משלב 3) → `FirebaseExtended/action-hosting-deploy@v0` עם `repoToken: GITHUB_TOKEN`, `firebaseServiceAccount: secrets.FIREBASE_SERVICE_ACCOUNT`, `projectId: hebrew-wordle`, `expires: 7d`, בלי `channelId` → ערוץ זמני לכל PR, והפעולה מוסיפה תגובה ב-PR עם הקישור (מתעדכן בכל push ל-branch). `permissions: pull-requests: write, checks: write, contents: read`.
- **live** (`on: push` ל-main + `workflow_dispatch`): אותה פעולה עם `channelId: live` (Hosting), ואחריה `npx firebase-tools@latest deploy --only firestore:rules --project hebrew-wordle --non-interactive` עם `GOOGLE_APPLICATION_CREDENTIALS` מקובץ זמני של ה-secret.
- זרימת עבודה: אני דוחפת ל-`claude/great-goldberg-gvctsp` → PR פתוח אחד ל-main (נפתח אחרי שתאשרי) → כל push מעדכן קישור preview לבדיקה בטלפון → מיזוג ל-main = פריסה ל-`https://hebrew-wordle.web.app`.
- שימי לב: firestore.rules הם ברמת הפרויקט ואין להם preview – ה-preview משתמש בכללים שכבר פרוסים ב-live. לכן לפני שלב 10 (שמירה ל-Firestore) נמזג ל-main גרסה עם הכללים, אחרת הכתיבות מה-preview ייחסמו.
- **בשלב 2 אעצור ואסביר צעד-אחר-צעד**: הפעלת Hosting בקונסול (Build → Hosting → Get started), הורדת מפתח Service Account (Project settings → Service accounts → Generate new private key, או חשבון ייעודי עם Firebase Hosting Admin + Firebase Rules Admin + Service Usage Consumer + API Keys Viewer), שמירתו כ-secret `FIREBASE_SERVICE_ACCOUNT` ב-GitHub (Settings → Secrets and variables → Actions), הרשאות Actions במאגר (Settings → Actions → General → Read and write), ודומיינים מורשים ל-Auth (ערוצי preview בדומיין `web.app` מכוסים).
- הערה: אם הדחיפה של קובץ workflow תידחה מסיבת הרשאות טוקן, אמסור את התוכן ותיצרי אותו דרך ממשק GitHub (Add file).

## מגבלות ידועות (יתועדו ב-README)
- רשימת המילים והמילה היומית גלויות בקוד צד לקוח – מקובל למטלה.
- התוצאה מחושבת בלקוח; הכללים בודקים סוגים וטווחים בלבד, לא אמיתות. אפשר לזייף תוצאה בכלי מפתחים.
- זהות אנונימית קשורה לדפדפן: ניקוי נתונים/דפדפן אחר = uid חדש = אפשר לשחק שוב את היומי, והרצף מתאפס.
- הכינוי לא ייחודי ולא מסונן מפני מילים פוגעניות.
- המונה החי קורא את כל תוצאות היום – מתאים לעשרות/מאות שחקנים, לא לאלפים.
- `date` נבדק בכללים רק בפורמט, לא מול התאריך האמיתי.
- מפתח ה-API של Firebase ציבורי מטבעו; מומלץ להגביל אותו ל-referrer של הדומיין בקונסול GCP.
- תמונות/תקצירים מוויקיפדיה תלויים בקיום ערך בשם המילה; חלקם ייפלו לאימוג'י.
- גרסת SDK 13.5.0 – לוודא בשלב 1 שהכתובת ב-gstatic קיימת.

## אימות
- `npm test` (node:test, בלי תלויות) על הלוגיקה וה-words – רץ גם ב-Action לפני פריסה.
- מאז שלב 2: כל push → קישור preview בתגובה ב-PR → בדיקה בטלפון.
- בדיקה ידנית/Playwright מקומית (`npx serve public` / `python3 -m http.server`) במסך נייד: הקלדה, כפולות (למשל מילה "אבבאב" מול ניחושים), סופיות, רמזים, רענון באמצע, שיתוף, ויקיפדיה + fallback.
- כללים: Rules Playground בקונסול – יצירה תקינה מצליחה; uid זר / attempts=7 / עדכון / מחיקה נכשלים.
- אחרי פריסה: שני דפדפנים → מונה חי מתעדכן, לוח מובילים מציג את שניהם.
