# CLAUDE.md – הנחיות עבודה

## הפרויקט
"משחק הניחושים – מילה אחת, שישה ניסיונות": וורדל בעברית, מטלת קורס.
האפיון והתוכנית המלאים ב-`PRD.md` – זה מקור האמת. שינוי באפיון → לעדכן את PRD.md באותו commit.

## כללי עבודה
- עובדים לפי שלבי הפיתוח ב-PRD.md, שלב אחד בכל פעם, commit + push אחרי כל שלב.
- בנקודות העצירה שבתוכנית (שלב 2 – פריסה, שלב 4 – רשימת מילים) עוצרים ומחכים לאישור.
- branch עבודה: `claude/great-goldberg-gvctsp`. לא לדחוף ל-main ישירות; מיזוג דרך PR.
- הודעות commit קצרות באנגלית, בזמן הווה (`Add game board rendering`).

## טכנולוגיה – מה מותר ומה לא
- HTML/CSS/JavaScript רגיל בתוך `public/`. **בלי framework, בלי build, בלי bundler, בלי npm dependencies בצד לקוח.**
- מודולים: `<script type="module">` ו-`import` יחסי (`./logic.js`).
- Firebase JS SDK 13.5.0 modular מ-gstatic בלבד, למשל:
  `import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-app.js";`
- `package.json` קיים רק בשביל `npm test` (node:test) – בלי תלויות.
- ספריות חיצוניות (קונפטי וכו') – לא. כותבים לבד.

## מבנה קוד
- `public/js/logic.js`, `daily.js`, `words.js` – **טהורים**: בלי DOM, בלי Firebase, בלי localStorage. נבדקים ב-`tests/`.
- כל גישה ל-Firebase רק דרך `public/js/firebase.js`.
- כל גישה ל-localStorage רק דרך `public/js/storage.js`.
- שמות משתנים ופונקציות באנגלית; טקסטים למשתמש בעברית.

## עברית ו-RTL
- `<html lang="he" dir="rtl">`. להשתמש ב-CSS לוגי (`margin-inline-start` וכו').
- השוואת אותיות תמיד אחרי נרמול סופיות (ך→כ, ם→מ, ן→נ, ף→פ, ץ→צ).
- בתצוגה: האות במקום החמישי בצורה סופית, שאר המקומות בצורה רגילה.
- שם המשחק בכל מקום: "משחק הניחושים" (לא "וורדל עברי").

## עיצוב ונגישות
- Mobile-first, מקשים ≥44px, נוח באגודל.
- צבעים דרך משתני CSS. ניגודיות טובה.
- `aria-live` להודעות, `prefers-reduced-motion` מבטל אנימציות וקונפטי.

## פרטיות ואבטחה
- לא אוספים שום מידע אישי מעבר לכינוי.
- כל שינוי במבנה מסמכי Firestore מחייב עדכון `firestore.rules` באותו commit.
- לא לשמור קבצי Service Account או סודות במאגר. firebaseConfig הוא ציבורי ומותר בקוד.

## בדיקות
- `npm test` לפני כל commit שנוגע ללוגיקה או לרשימת המילים.
- בדיקה ידנית: `python3 -m http.server -d public 8000` ובדיקה בתצוגת נייד.
