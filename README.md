# حسابات مستر إسلام — React + Supabase (Web + Android-ready)

هذه الحزمة تحتوي على مشروع React مكتمل لبناء تطبيق ويب وتطبيق أندرويد (APK) لإدارة حسابات الطلاب والمجموعات والمدفوعات، مع تكامل كامل مع قاعدة البيانات السحابية **Supabase**. تم إعداد المشروع ليعمل مع Vite وTypeScript، ويوفر سير عمل متكامل للتشغيل محليًا، والنشر على GitHub Pages، وإنشاء تطبيق أندرويد باستخدام Capacitor.

## 1) التشغيل محليًا

للبدء بالتشغيل على جهازك:

```bash
# انسخ قالب البيئة وأضف قيم مشروعك من لوحة Supabase
cp .env.example .env

# ثبّت التبعيات
npm install

# شغّل التطبيق في وضع التطوير
npm run dev
```

سيفتح Vite الخادم المحلي عادة على `http://localhost:5173`. تأكد من إضافة قيم `VITE_SUPABASE_URL` و`VITE_SUPABASE_ANON_KEY` الصحيحة في ملف `.env` قبل التشغيل.

## 2) البناء والنشر على GitHub Pages

يدعم المشروع النشر على GitHub Pages بدون الحاجة إلى تكوينات إضافية. تأكد من تعيين خاصية `base: "./"` في `vite.config.ts` (وهي مفعّلة بالفعل).

```bash
npm run build           # بناء نسخة الإنتاج في مجلد dist
cp dist/index.html dist/404.html  # إنشاء صفحة 404 لتمكين عميل SPA
npm run deploy          # نشر عبر gh-pages إلى الفرع gh-pages
```

في إعدادات الريبو على GitHub → Pages، اختر الفرع `gh-pages` ودليل الجذر.

## 3) الاختبارات

تم إعداد اختبارات بسيطة باستخدام **Vitest** و**Testing Library** للتأكد من أن التطبيق يمكن أن يُحمَّل بدون أخطاء بناء أو Syntax. لتشغيل الاختبارات:

```bash
npm run test    # يشغل جميع الاختبارات مرة واحدة
npm run test:ui # وضع المراقبة التفاعلي
```

## 4) إعدادات Supabase

قم بإنشاء مشروع جديد في [Supabase](https://supabase.com/)، ثم:

1. من **Project Settings → API** انسخ `Project URL` و`anon public key` وضعهما في ملف `.env`.
2. من **Authentication → URL Configuration** أضف رابط موقعك على GitHub Pages ضمن **Allowed Origins**، بالإضافة إلى `http://localhost:5173` للتطوير المحلي.

الجداول وسياسات RLS يمكن إنشاؤها عبر محرر SQL في Supabase (راجع ملف `eslam_accounts_standalone_supabase_app_web_android_ready.jsx` للتفاصيل).

## 5) إنشاء تطبيق أندرويد لاحقًا (Capacitor)

بعد بناء نسخة الويب (`npm run build`)، يمكنك تحويلها إلى تطبيق أندرويد باستخدام [Capacitor](https://capacitorjs.com/):

```bash
npm install @capacitor/core @capacitor/cli @capacitor/android --save
npx cap init eslam.accounts "Eslam Accounts" --web-dir=dist
npm run build && npx cap copy
npx cap add android
npx cap open android   # يفتح المشروع في Android Studio
```

ستحتاج إلى Android Studio لتوليد ملف APK وتوقيعه، ويمكنك تخصيص إعدادات `capacitor.config.ts` حسب حاجتك (مثل تعيين صلاحيات إضافية أو إعدادات منصة).

## 6) استكشاف الأعطال الشائعة

* **شاشة بيضاء على Pages**: تأكد من أنك استخدمت `base: "./"` في `vite.config.ts`، وقمت بنسخ مجلد `dist` بالكامل إلى الفرع `gh-pages`، وأن ملف `404.html` موجود.
* **خطأ 401/403 من Supabase**: راجع ملف `.env` وأكّد صحة مفاتيح المشروع، وأضف دومين GitHub Pages في قائمة **Allowed Origins** في إعدادات Supabase.
* **أخطاء في مسارات الاستيراد**: تأكد من أن الوسم `<script type="module" src="/src/index.tsx"></script>` في `index.html`، وأن ملفاتك تستخدم المسارات النسبية الصحيحة أو alias `@` كما هو معرفة في `vite.config.ts`.