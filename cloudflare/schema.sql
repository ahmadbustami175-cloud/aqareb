-- جداول قاعدة D1 (الاسم المقترح: aqareb-usage). بتتنفذ مرة وحدة من Console بلوحة Cloudflare.
-- عدّادات الأسئلة: صف لكل سؤال انحسب (المفتاح = المستخدم/الفترة/رقم الخانة). المفتاح الأساسي هو اللي بيمنع تجاوز الحد.
CREATE TABLE IF NOT EXISTS ai_slots (
  k TEXT PRIMARY KEY NOT NULL,
  created INTEGER NOT NULL DEFAULT (unixepoch())
);
-- بلاغات المستخدمين عن ردود الذكاء الاصطناعي (للمراجعة)
CREATE TABLE IF NOT EXISTS ai_reports (
  k TEXT PRIMARY KEY NOT NULL,
  data TEXT NOT NULL,
  created INTEGER NOT NULL DEFAULT (unixepoch())
);
