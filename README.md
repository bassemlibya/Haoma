# نشر HAOMA EDU على Cloudflare

1. تثبيت الأدوات ثم الدخول: `npm i -g wrangler` ثم `wrangler login`
2. قاعدة البيانات: `wrangler d1 create haoma-school` وانسخ database_id إلى wrangler.jsonc
3. الجداول: `wrangler d1 execute haoma-school --remote --file=schema.sql`
4. المفاتيح: `node gen-keys.mjs` ثم لكل قيمة:
   `wrangler secret put LICENSE_PRIVATE_JWK` و `SESSION_SECRET` و `ADMIN_KEY`
   (PUBLIC_JWK يُحفظ لتضمينه في المنظومة، ولا يُرفع كسر)
5. Google: أنشئ OAuth Client (Web) من Google Cloud Console، وأضف https://school.haoma.ly إلى Authorized JavaScript origins، وضع معرفه في GOOGLE_CLIENT_ID.
6. النشر: `wrangler deploy`
7. النطاق: من لوحة Cloudflare اربط school.haoma.ly بهذا الـ Worker (Settings > Domains & Routes).
8. تفعيل مشترك بعد الدفع:
   curl -X POST https://school.haoma.ly/api/admin/activate -H "x-admin-key: ADMIN_KEY" -d '{"email":"school@gmail.com","plan":"year"}'
   plan: term (150 يوماً) أو year (365) أو three (1095).
ملاحظة: public/index.html هي المنظومة الحالية، ولم تُربط بعد بتسجيل Google والرخصة.
