# عقارب (Aqareb) — ملاحظات المشروع لـ Claude

تطبيق عربي (RTL) لإدارة مجموعة الساعات الفاخرة. Vite + React 19 + TypeScript + Tailwind v4، Firebase Auth (Google) + Firestore،
ذكاء اصطناعي عبر Gemini من دالة على السيرفر. صاحب المشروع مو مبرمج: اشرح بالعربي الشامي البسيط، وقصير، خطوة خطوة.

## الاستضافة (مهم)
- **الإنتاج الحالي: Cloudflare Pages** على `https://aqareb-bil.pages.dev`، مربوط بفرع `main` (كل push على main بينشر).
- نسخة **Netlify القديمة** (`https://aqareb.netlify.app`) لسا موجودة وشغالة؛ دالتها `netlify/functions/ask.mts` (Netlify Blobs للعدادات).
- دالة الذكاء الاصطناعي على Cloudflare (شغالة ومجرّبة): `functions/api/ask.ts` مع قاعدة D1 للعدادات؛ المنطق المشترك بـ `shared/ask-core.ts`.
- الدومين القديم/الجديد بروابط صفحة المتجر: `store/listing-ar.md`.

## متغيرات البيئة (لا تُكتب بالكود ولا بـ GitHub أبداً)
- Cloudflare Pages ← Settings ← Variables and Secrets:
  - `VITE_FIREBASE_*` (6 متغيرات، مضافة أصلاً): للبناء (مفاتيح الواجهة، مش أسرار).
  - `VITE_FIREBASE_PROJECT_ID`: بتنقرأ كمان من الدالة.
  - `GEMINI_API_KEY`: **Secret** (للدالة فقط).
  - ربط قاعدة D1 باسم `DB` (Settings ← Bindings).
- Netlify (للنسخة القديمة): `GEMINI_API_KEY` + نفس `VITE_FIREBASE_*`.
- Firebase ← Authentication ← Authorized domains لازم يحتوي كل دومين بيشغّل التطبيق (`aqareb-bil.pages.dev` و`aqareb.netlify.app`).

## قواعد العمل
- كل مرحلة على **فرع جديد**؛ ما بنعمل merge على `main` إلا بعد موافقة صريحة من المستخدم ("نعم"). قبل أي ميزة كبيرة: خطة قصيرة وانتظار الموافقة.
- لا مفاتيح سرية بالكود أو GitHub. ما ننشر قواعد Firestore نحنا (نعطي النص والمستخدم بيلصقه بالكونسول).
- ما نغيّر ميزة غير المطلوبة. الصور تبقى على الجهاز (مش Firestore)، والأسعار خاصة (مش بالملف العام ولا بطاقة المشاركة ولا للـ AI).
- بريد المستخدم الشخصي ما بنحطه بأي محتوى عام بدون إذنه (ما عدا بريد التواصل اللي وافق عليه بصفحة الخصوصية).
- الألوان كلها بمكان واحد: `src/index.css` (الغامق افتراضي لأول زيارة، والفاتح بيتحفظ لما المستخدم يختاره: `:root[data-theme='dark']`). نص ذهبي صغير يستخدم `text-gold-text` مش `text-gold`.

## أوامر
- `npm run build` (فحص TypeScript للتطبيق وللدوال ثم Vite)، `npm run lint`.
- لا تحفظ `graphify-out/` بالـ commit (ملفات مؤقتة).
- نسخ الساعة بدون عقارب (`src/assets/*-bare.png`) مولّدة بـ `scripts/make-bare-bases.py` لبطاقة «ساعة اليوم» (العقارب SVG بتدور للوقت الحقيقي).
