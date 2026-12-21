# عقارب (Aqareb)

تطبيق عربي (RTL) لإدارة مجموعة الساعات الفاخرة. واجهة React + TypeScript + Tailwind + Vite. **المرحلة 3**: تسجيل الدخول بجوجل (Firebase Auth) وحفظ البيانات بـ Firestore تحت `users/{uid}/...`. صور الساعات تبقى على الجهاز (بدون Firebase Storage). لا نفعّل Analytics.

## إعداد Firebase

1. انسخ `.env.example` إلى `.env` واملأ القيم من Firebase Console ← Project settings ← Your apps ← Web app (الملف `.env` لا يُرفع إلى GitHub).
2. فعّل Google من Authentication ← Sign-in method.
3. للتشغيل على غير `localhost` أضف العنوان إلى Authentication ← Settings ← Authorized domains.
4. قواعد Firestore: الوصول فقط إلى `users/{uid}/**` عندما `request.auth.uid == uid`.

البيانات الخاصة: `users/{uid}/watches/{id}` و`users/{uid}/wishlist/{id}` و`users/{uid}/profile/main` و`users/{uid}/following/{handle}`.

### المجتمع (المرحلة 4)
كل المجموعات **خاصة افتراضياً**. لما المستخدم يفعّل "اجعل مجموعتي عامة" (بعد تأكيد صريح) بتنكتب وثيقة `publicProfiles/{handle}` فيها فقط: الاسم المستعار، الاسم الظاهر، وملخص الساعات (ماركة، موديل، لون الميناء، السوار). بدون إيميل أو uid أو أسعار أو صور.

- `handleOwners/{handle}`: بتربط الاسم المستعار بصاحبه (خاصة، ما حدا بيقراها غير صاحبها). إنشاء الوثيقة بيضمن إن الاسم فريد.
- `reports/{id}`: بلاغات، بتنكتب من التطبيق وبتراجعها من Firebase Console فقط.
- القواعد الكاملة بملف `firestore.rules` (للنسخ إلى Firebase Console؛ **لا تُنشر تلقائياً**).

## التشغيل

```bash
npm install
npm run dev      # للتجربة: http://localhost:5173
npm run build    # بناء نسخة الإنتاج (فحص الأنواع + البناء)
npm run lint
```

## الهيكل

- `reference/` النموذج الأولي الأصلي (`watch-collection.html`) وصورتا الساعة الأساسيتان.
- `src/assets/` نسخة من الصورتين تُستخدم لإعادة التلوين على canvas.
- `src/lib/watchImage.ts` إعادة تلوين الميناء والسوار.
- `src/pages/` الشاشات: خزانتي، إضافة/تعديل، تفاصيل الساعة، الأمنيات.
- `src/index.css` نظام التصميم (كحلي `#13284f`، ذهبي `#cdae6c`، خطوط Reem Kufi / Amiri / Cairo).

## المرحلة 5: تبويب «شو ألبس؟» (ذكاء اصطناعي)

- الدالة: `netlify/functions/ask.mts` على المسار `/api/ask`. تتحقق من توكن تسجيل الدخول (توقيع Google بالتشفير المدمج)، وتقرأ ساعات المستخدم من Firestore **بصلاحيته هو** (قواعد Firestore الحالية)، وتسمح بـ **3 أسئلة لكل مستخدم باليوم** (العدّاد بـ Netlify Blobs، ذرّي)، وترسل السؤال مع وصف الساعات (ماركة، موديل، ميناء، سوار، سنة الشراء، مرات اللبس؛ بدون أسعار أو أرقام تسلسلية أو صور) إلى Gemini.
- النموذج: `gemini-3.5-flash-lite` (سريع، يقبل الصور، وعنده طبقة مجانية).
- صورة الإطلالة اختيارية: تُصغَّر بالمتصفح لأقل من 1 ميغابايت، وتُرسل مع السؤال فقط، ولا تُخزَّن.
- المفتاح الوحيد المطلوب بمتغيرات Netlify: `GEMINI_API_KEY` (وتُستخدم `VITE_FIREBASE_PROJECT_ID` الموجودة أصلاً). **لا حاجة لمفتاح خدمة Firebase.**
- قواعد Firestore ما تغيّرت.
- محلياً `vite` لا يشغّل الدالة؛ جرّب التبويب على Netlify أو بـ `netlify dev`.

## المرحلة 6: تطبيق قابل للتثبيت (PWA)

- `public/manifest.webmanifest`: اسم عربي، RTL، اللون الكحلي `#13284f`، وأيقونات 192 و512 (عادية) و192 و512 (maskable) من شعار النجمة وعقارب الساعة (`public/icons/*.svg` هي المصدر).
- `public/sw.js`: عامل خدمة بسيط يخزّن «هيكل التطبيق» فقط (الصفحة، السكربتات، التنسيقات، الخطوط، الأيقونات) ليفتح بدون إنترنت. بيانات Firestore و`/api` والمواقع الثانية ما بتتخزن أبداً. يُسجَّل فقط بالنسخة المنشورة.
- لتحديث الهيكل بعد تغيير جذري، غيّر اسم `CACHE` في `sw.js`.
