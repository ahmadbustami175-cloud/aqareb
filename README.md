# عقارب (Aqareb)

تطبيق عربي (RTL) لإدارة مجموعة الساعات الفاخرة. واجهة React + TypeScript + Tailwind + Vite. **المرحلة 3**: تسجيل الدخول بجوجل (Firebase Auth) وحفظ البيانات بـ Firestore تحت `users/{uid}/...`. صور الساعات تبقى على الجهاز (بدون Firebase Storage). لا نفعّل Analytics.

## إعداد Firebase

1. انسخ `.env.example` إلى `.env` واملأ القيم من Firebase Console ← Project settings ← Your apps ← Web app (الملف `.env` لا يُرفع إلى GitHub).
2. فعّل Google من Authentication ← Sign-in method.
3. للتشغيل على غير `localhost` أضف العنوان إلى Authentication ← Settings ← Authorized domains.
4. قواعد Firestore: الوصول فقط إلى `users/{uid}/**` عندما `request.auth.uid == uid`.

البيانات: `users/{uid}/watches/{id}` و`users/{uid}/wishlist/{id}` و`users/{uid}/profile/main`.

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
