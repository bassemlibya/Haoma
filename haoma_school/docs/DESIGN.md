# HAOMA EDU – design specification (source of truth)

Approved mockups: `docs/design/*.dc.html` (Dashboard, Timetable, Teachers, Exams, Print, Login, Register, Setup). They are custom-tag HTML: read their markup and inline styles as the exact reference, do not try to render them. `public/design/auth.html` is the working HTML of the three auth screens.

## Tokens
- Font Tajawal (400, 700, 800), RTL, Arabic only. Page bg `#f7f4fb`, surfaces `#fff`, border `#dcd0ea`, text `#21152f`, muted `#5b4a70`.
- Purple `#9b51e0` (primary), deep `#35175c` (sidebar, active tab), tint `#f1e7fb`. OK green `#1b7a3d`, warning `#a35a00`, error `#b3261e`.
- Cards: white, 1px border, radius 12, padding 16. Buttons: height 42 (52 in auth), radius 10, bold. Primary = purple fill; secondary `.o` = white, purple border, deep-purple text. Inputs height 42-48, radius 10, border `#cdbfe0`.
- Tables: full-width, 1px `#dcd0ea` borders, header row purple with white text, cells centered, small grey secondary line (teacher name, time) under the main text.

## App shell (all screens after login)
- Right sidebar 220px, bg deep purple: Haoma logo on a white rounded chip (140px), then vertical nav: لوحة التحكم، المعلمون، الفصول، المواد والنصاب، الجدول، الامتحانات، الإعدادات، الاشتراك. Active item purple fill, bold.
- Top bar white: school name (bold 18) + term dates (small), left side: subscription badge pill (plan and end date; "نسخة تجريبية" until a license exists).
- Content padding 20x28. Under 800px the sidebar becomes a horizontal scrolling top strip.

## Screens
1. Dashboard: 4 stat cards (teachers, classes, placed periods %, alerts); card "خطوات الإعداد" (5 rows with status); card "إجراءات سريعة" (generate, print A3, exams, backup) and last automatic backup date; alerts card.
2. Timetable: title and action buttons (generate, print A3, print class A4, all classes A4, print stage A4); class tabs (selected = deep purple); one class grid: days as rows, columns = lessons with times plus a break column "—"; filled cell = bold subject + teacher below; pinned cells tinted and marked; empty cell shows "+". Clicking a cell opens a **popover menu** next to the cell with: إسناد حصة ومعلم، نقل أو تبديل، تثبيت الحصة، إسناد امتحان، تفريغ الخانة (first item highlighted).
3. Teachers/plan: teachers table with weekly load bar ("16 من 24") and edit/delete; plan table per grade with periods, "examined" flag and total.
4. Exams: stage, date range, gap option, auto-distribute and preview/print buttons; date x grade grid, each cell = subject + time; click to edit.
5. Print preview: grey backdrop, toolbar (print / save PDF, close, paper and page count), white sheet with Haoma logo and school name header and the tables. A3 = three classes of the same section per page.
6. Auth: three screens from `public/design/auth.html` (login, register, first-run school setup) with dark-purple left panel.

## Status
Done in `public/index.html`: shell, dashboard, class tabs, load bars, white theme.
Still different from the mockups (implement next): cell popover menu (currently a modal dialog), auth screens, exams grid look, print-preview toolbar look, settings and subscription cards, empty states.
