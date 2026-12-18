# HAOMA EDU — تطبيق الموبايل · Mobile App

تطبيق React Native (Expo SDK 58 + TypeScript) لمنصة **HAOMA EDU**: واجهة لولي الأمر (الرئيسية، الجدول، الحضور، النتائج والامتحانات، الرسوم، الرسائل) وواجهة للمعلم (تسجيل الحضور). عربي RTL، يعمل على iOS وAndroid والويب.

> الحالة: **واجهات كاملة تعمل على بيانات تجريبية** خلف طبقة خدمات جاهزة للربط بالخادم. لم يُربط بخادم حقيقي بعد.

## التشغيل · Run

```bash
npm install
npx expo start          # امسح الرمز بتطبيق Expo Go (iOS/Android)
npx expo start --web    # أو جرّبه في المتصفح
npm run typecheck       # فحص الأنواع
```

الدخول التجريبي: أي اسم مستخدم وكلمة مرور. اختر «ولي أمر» أو «معلم» في شاشة الدخول.
لتخطي شاشات الدخول في المعاينات: `EXPO_PUBLIC_DEMO_ROLE=parent npx expo start`.

## الهيكل · Structure

```
App.tsx                    الخطوط (Cairo) وRTL والجلسة والتنقل
src/theme.ts               ألوان الهوية والخطوط
src/ui.tsx                 مكوّنات مشتركة (نص، بطاقة، زر، ترويسة، أيقونات)
src/navigation.tsx         مكدّس التنقل + تبويبات ولي الأمر + روابط عميقة
src/screens/               Welcome, Login, Home, Schedule, Attendance, Results, Fees, Messages, TeacherAttendance
src/services/api.ts        طبقة البيانات: تجريبي أو HTTP حسب EXPO_PUBLIC_API_URL
src/services/useAsync.ts   تحميل/خطأ/إعادة محاولة موحّد
src/state/session.tsx      الجلسة والابن المحدد
src/data/                  الأنواع والبيانات التجريبية
```

## الربط بالخادم · Backend

اضبط `EXPO_PUBLIC_API_URL` (مثل `https://edu.haoma.ly`) فتتحول كل الاستدعاءات من البيانات التجريبية إلى HTTP. العقد المتوقع (JSON، ترويسة `Authorization: Bearer <token>`):

| الاستدعاء | المسار |
|---|---|
| تسجيل الدخول | `POST /api/auth/login` ← `{ username, password, role }` ينتج `{ token, name, role, children[] }` |
| الرئيسية | `GET /api/parent/children/:id/home` |
| الجدول | `GET /api/parent/children/:id/timetable?day=0..4` |
| الحضور | `GET /api/parent/children/:id/attendance?month=YYYY-MM` |
| النتائج | `GET /api/parent/children/:id/results` |
| الرسوم | `GET /api/parent/children/:id/fees` |
| بدء الدفع | `POST /api/parent/payments` ← `{ installmentId }` |
| الرسائل | `GET /api/messages` |
| فصل المعلم الحالي | `GET /api/teacher/current-class` |
| حفظ الحضور | `POST /api/teacher/classes/:id/attendance` ← `{ marks: { studentId: present|late|absent } }` |

أشكال الردود في `src/data/types.ts`. عند الفشل: `{ "message": "نص الخطأ" }`. المسارات مقترحة، عدّلها في `api.ts` بما يطابق واجهتك.

## قبل الإطلاق · Before release

- [ ] ربط الخادم والتحقق من الأشكال في `types.ts`.
- [ ] تخزين الرمز بأمان (`expo-secure-store`) — حالياً في الذاكرة فقط ويضيع عند إغلاق التطبيق.
- [ ] بوابة الدفع التي تعتمدها المدارس (الزر يستدعي `startPayment` ويعرض رسالة تجريبية).
- [ ] إشعارات الدفع (`expo-notifications`) للرسائل والتنبيهات.
- [ ] شاشة إنشاء الحساب واستعادة كلمة المرور داخل التطبيق (متوفرة كصفحات ويب في حزمة الدخول).
- [ ] اختبار RTL على جهاز حقيقي: أول تشغيل يفرض RTL ثم يلزم إعادة تشغيل التطبيق مرة واحدة على Android.
- [ ] سياسة الخصوصية وبيانات المتاجر (`ly.haoma.edu` معرّف مبدئي).

## البناء · Build (EAS)

```bash
npm i -g eas-cli && eas login
eas build -p android --profile preview      # APK للتجربة
eas build -p all --profile production       # للنشر في المتاجر
```
