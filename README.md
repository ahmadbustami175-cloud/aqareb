# عقارب (Aqareb)

تطبيق عربي (RTL) لإدارة مجموعة الساعات الفاخرة. **المرحلة 1**: واجهة React + TypeScript + Tailwind + Vite، والبيانات محفوظة محلياً في `localStorage` (بدون Firebase أو ذكاء اصطناعي بعد).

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
