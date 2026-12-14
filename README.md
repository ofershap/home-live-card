<div dir="rtl" lang="he" markdown="1">

# הבית החכם שלך, בעברית

רוצה לראות מה קורה בבית בלי לדלג בין מסכים? **Home Live Card בעברית** מרכז את החדרים, התאורה, המיזוג וצריכת החשמל בכרטיס אחד ל־Home Assistant. גם לוח הבקרה וגם העורך מסודרים מימין לשמאל. לא צריך לצלם את הבית: הכרטיס יכול להציג איורים לפי סוג החדר.

[התקנה](#התקנה) · [דוגמאות](#דוגמאות) · [גלריית מסכים](#גלריית-מסכים) · [English](#english)

![סקירת הבית בעברית במחשב: חדרים, מזג אוויר, תאורה, מיזוג ואנרגיה](docs/he/overview-desktop.webp)

כל הצילומים בדף הם של הכרטיס שרץ עם נתוני דמה. שמות של חדרים, מכשירים ושירים מגיעים מההגדרות ונשארים כפי שנכתבו.

## התקנה

פתח את [מדריך ההתקנה והחזרה לגרסה הקודמת](docs/HEBREW-INSTALL.md). להורדה ידנית: פתח את [קובץ הכרטיס](dist/home-live-card.js) ובחר **Download raw file**. שמור אותו ב־`/config/www/`, רשום אותו כמשאב מסוג **JavaScript Module** והוסף את `custom:home-live-card` לתצוגת **Panel**.

בחנות של Home Assistant, בחר **Add from link** והוסף את כתובת [הפורק הזה](https://github.com/ofershap/home-live-card), לא את הרשומה של RomanM78. הדבר דורש חיבור GitHub. הגרסה מהענף הראשי מופיעה כמזהה commit כל עוד אין Release נפרד.

**כבר מותקן הכרטיס המקורי?** אל תטען את שתי הגרסאות יחד. המשאב משותף ללוחות, ולכן לוח חדש באותה מערכת לא מבודד אותן. אם חשוב שהלוח הקיים לא ישתנה, בדוק קודם במופע נפרד של Home Assistant.

## דוגמאות

### חדר אחד בלי מכשירים ובלי תמונות

התחל כאן כדי לוודא שהכרטיס מציג סלון בעברית. לא צריך להתאים מזהי ישויות לדוגמה הזאת.

</div>

```yaml
type: custom:home-live-card
language: he
load_font: false
rooms:
  - id: living
    name: סלון
    type: living
    image: false
    devices: []
```

<div dir="rtl" lang="he" markdown="1">

### סלון ומטבח עם תאורה וחיישן

החלף את מזהי הדוגמה במזהי הישויות אצלך. `language: auto` משאיר לכל משתמש את שפת הפרופיל שלו; `language: he` מחיל עברית על הכרטיס הזה גם אם הפרופיל בשפה אחרת.

</div>

```yaml
type: custom:home-live-card
language: auto
load_font: false
palette: glass
rooms:
  - id: living
    name: סלון
    type: living
    temp: sensor.living_temp
    devices:
      - entity: light.living_ceiling
        name: תאורת תקרה
  - id: kitchen
    name: מטבח
    type: kitchen
    devices:
      - entity: light.kitchen_ceiling
        name: תאורת מטבח
```

<div dir="rtl" lang="he" markdown="1">

רוצה גם סקירה, צריכת חשמל, מצלמות או חיישני פתיחה? ראה את [דוגמת ההגדרות המלאה](examples/full.yaml). לא חייבים להגדיר את כולם כדי להתחיל.

## גלריית מסכים

| סקירה בנייד | חדר ומכשירים |
| :---: | :---: |
| [![סקירת הבית בעברית בנייד](docs/he/overview-mobile.webp)](docs/he/overview-mobile.webp) | [![סלון בעברית עם איור, בקרי תאורה וטמפרטורה](docs/he/room-mobile.webp)](docs/he/room-mobile.webp) |

| עורך הכרטיס | אנרגיה ומים חמים |
| :---: | :---: |
| [![עורך הכרטיס בעברית, כולל בחירת שפה וערכת צבעים](docs/he/editor.webp)](docs/he/editor.webp) | [![צריכת חשמל ומצב מים חמים בעברית](docs/he/energy.webp)](docs/he/energy.webp) |

| חיישנים ומצלמות | לוח מקשים לאזעקה |
| :---: | :---: |
| [![מסך אבטחה בעברית עם חיישנים ומצלמות לדוגמה](docs/he/security.webp)](docs/he/security.webp) | [![לוח מקשים לדוגמה עם כפתורי אישור וביטול בעברית](docs/he/alarm-keypad.webp)](docs/he/alarm-keypad.webp) |

צילום נוסף: [בקרי המיזוג ומצבי המאוורר](docs/he/room-controls.webp). לערכות המראה המקוריות יש תמונות נוספות ב־[תיעוד באנגלית](docs/UPSTREAM-README.md).

<details markdown="1">
<summary>שאלות נפוצות: עברית, תמונות ופרטיות</summary>

- **איך עוברים לאנגלית או לגרמנית?** בחר את השפה בעורך הכרטיס, או השאר "אוטומטי" כדי להשתמש בשפת הפרופיל. לא משנים את מזהי הישויות או את שמות המכשירים כדי לתרגם את התצוגה.
- **אפשר להוסיף תמונות משלי?** כן. אפשר לבחור תמונה לסקירת הבית או לשמור תמונות חדרים בשרת המקומי. [פרטי שמות הקבצים והאפשרויות](docs/UPSTREAM-README.md#pictures).
- **הכרטיס פונה לשירותים חיצוניים?** הגופנים ורקעים מסוימים יכולים להיטען מבחוץ. `load_font: false` מבטל את בקשת הגופנים. לפרטי רקעים ולהגדרה מקומית, ראה [הוראות ההתקנה](docs/HEBREW-INSTALL.md).

</details>

## תרומה לפרויקט

לדיווח על בעיות בעברית או ב־RTL, צרף את שפת הכרטיס, ערכת הצבעים ורוחב המסך. אפשר להשתמש בצילום של הדמו, בלי לשלוח תמונות, כתובות או שמות ישויות מהבית. [איך תורמים](CONTRIBUTING.md) · [איך משחזרים את הבדיקות](qa/README.md) · [דיווח על בעיית אבטחה](SECURITY.md).

מאת [עופר שפירא](https://ofershapira.com/), על בסיס [Home Live Card של RomanM78](https://github.com/RomanM78/home-live-card), ברישיון [MIT](LICENSE).

</div>

## English

**Home Live Card in Hebrew** is a Home Assistant dashboard card for rooms, lights, climate, energy and security. Hebrew mirrors the card and editor; English and German are still available. Enable `language: he` to override your profile on this card, or `language: auto` to follow your profile. Device and room names stay as configured.

[Install and roll back](docs/HEBREW-INSTALL.md) · [Full YAML example](examples/full.yaml) · [Configuration and theme reference](docs/UPSTREAM-README.md) · [Visual QA](qa/README.md).
