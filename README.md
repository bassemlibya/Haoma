# HAOMA — haoma.ly

موقع HAOMA Technologies الرسمي · The official HAOMA Technologies website.
React 19 + Vite · ثنائي اللغة (عربي RTL / English LTR) · يُنشر على Cloudflare Pages.

## التشغيل · Run

```bash
npm install
npm run dev      # التطوير · development
npm run build    # البناء إلى dist/ · production build
npm run preview  # معاينة البناء · preview the build
```

Node 20+ (see `.nvmrc`).

## الهيكل · Structure

```
index.html                     الصفحة الرئيسية · home entry
products/haoma-one/index.html  صفحة HAOMA ONE · product entry
public/                        ملفات تُنسخ كما هي: assets, sitemap, robots, _headers, 404
  assets/                      الشعارات والأيقونات والشخصيات · logos, icons, characters
src/
  main.jsx · haoma-one.jsx     نقطتا الدخول · one entry per page
  pages/                       HomePage, HaomaOnePage
  components/                  Header, Hero, Sections (About … Contact), Footer, Icon
  content/                     كل النصوص: home.{ar,en}.js · haoma-one.{ar,en}.js · products.js
  hooks/                       useLanguage, useReveal
  lib/contact.js               الهاتف وروابط واتساب · phone & WhatsApp helpers
  styles/                      tokens.css · base.css · home.css · haoma-one.css
```

## تعديل المحتوى · Editing content

- النصوص العربية والإنجليزية في `src/content/` فقط، لا تحتاج لمس المكوّنات.
- لإضافة منتج: أضف صفًا إلى `products.items` في ملفَّي اللغتين، ثم أضف هويته (لون/أيقونة/شخصية) في `src/content/products.js`.
- رقم الهاتف والواتساب في `src/lib/contact.js`.
- ألوان الهوية في `src/styles/tokens.css`.

## النشر · Deploy (Cloudflare Pages)

Build command: `npm run build` · Output directory: `dist` · Node: 20+.
الرؤوس الأمنية في `public/_headers`، وصفحة 404 في `public/404.html`.

## الشخصيات · Brand characters

صور الشخصيات الست لكل منتج في `public/assets/characters/` (WebP بخلفية شفافة)، وشخصية HAOMA ONE في `public/assets/haoma-mascot.webp`.
