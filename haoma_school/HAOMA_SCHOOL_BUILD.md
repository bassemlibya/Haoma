# HAOMA EDU: master build specification (for the coding agent)

Build and complete the whole school timetable system inside `haoma_school/` only. Read first, in this order: `HAOMA_SCHOOL_SETUP.md` rules (isolation), `docs/DESIGN.md` (visual spec), `docs/design/*.dc.html` (mockups), `public/design/auth.html` (auth screens). The main haoma.ly files must never change.

## 1. Product
Arabic RTL web app for Libyan schools (primary, preparatory, secondary). School data lives encrypted on the user's device. Access requires a Google account and an active subscription. Plans: فصل واحد 350 د.ل، سنوية 500 د.ل، 3 سنوات 960 د.ل. Domain: https://school.haoma.ly. White theme only.

## 2. Target file tree (create what is missing, do not delete working files)
```
haoma_school/
  wrangler.jsonc          D1 binding DB, assets binding ASSETS, run_worker_first ["/api/*"], var GOOGLE_CLIENT_ID
  schema.sql              schools, subscriptions, backups (+ migrations/ for later changes)
  gen-keys.mjs            prints LICENSE_PRIVATE_JWK, PUBLIC_JWK, SESSION_SECRET, ADMIN_KEY
  .dev.vars.example       placeholder names only, no real values
  README.md               setup, deploy, activate a school, backup, troubleshooting (Arabic)
  src/worker.js           API (exists; do not change behavior without a reason written in the PR)
  public/index.html       the app (single file, vanilla JS)
  public/admin.html       admin page: activate or extend a school (protected by Cloudflare Access)
  public/manifest.webmanifest, public/sw.js, public/icons/   PWA: installable and offline after first load
  public/terms.html, public/privacy.html   short Arabic pages (data stays on device; what the server stores)
  tests/                  node:test unit tests (see section 8)
  docs/                   DESIGN.md, design/ (exists)
```

## 3. Data model (localStorage, encrypted; keep these names)
`D = { school, user, fmt:'s'|'f', teachers:[{name,subs[],max}], classes:[{s,g,n}], loads:[{k,sub,n,x}], slots:[{id,n,a,b,br}], auto:{start,len,brk}, term:{a,b}, tt:{classId:{"day-slotId":[subject,teacher,pinned]}}, exams:{"grade|YYYY-MM-DD":{sub,time}}, ex:{s,a,b}, lv, cv, plan, miss }`
- Stage codes: `ب` primary (grades 1-6), `ع` preparatory (1-3 = 7-9), `ث` secondary (1-3). `gk = stage+grade`, `cid = stage+grade+"-"+section`. Short class name: `2 ث 1`; full: `الثاني ثانوي 1`.
- `loads[].x = 1` means not examined. Official 2026-2027 plan (`PLAN`, `official()`) is fixed data; totals per grade: 23,23,25,28,28,30,32,32,32,35,34,35 (primary 1-6, preparatory 1-3, secondary 1-3 science).
- Storage keys: `haomaEnc` = `{s,iv,d}` (AES-GCM 256, key = PBKDF2-SHA256 250000 iterations from the data password), `haomaSnap` = last 3 daily encrypted copies. Any schema change needs a step in `migrate()` that is idempotent.

## 4. Frontend features (public/index.html)
1. Auth flow: Google sign-in (Google Identity Services) -> data password (create or enter) -> first-run school setup -> app. Recovery key shown once at registration (random 128-bit, base32); it can unlock the data if the password is forgotten (store the data key wrapped by the recovery key).
2. Shell, dashboard, class tabs, popover cell menu, exams grid, print preview, settings, subscription: exactly as in `docs/DESIGN.md` and the mockups.
3. Timetable generator: randomized greedy with restarts (150), respects teacher max load, no teacher clash across classes, spreads a subject across days, keeps pinned cells, reports unplaced lessons in `D.miss`. Manual edit validates teacher clashes (move, swap, assign).
4. Exams: auto-distribute per stage between dates (Sun-Thu only), one exam per grade per day, optional rest day gap, only examined subjects, manual edit per cell.
5. Printing: A3 landscape = three classes of the same section (grades 1-3 or 4-6), A4 per class or per stage, exam table A4. Preview screen first, then `print()`; header has Haoma logo and school name. Print CSS must hide the app shell.
6. Settings: school and user names, class name format, term dates (auto defaults), lesson times auto-computed from start time, lesson length and break (manual override allowed), encrypted backup download, snapshot restore, lock and exit.
7. Subscription: license verified offline with WebCrypto ECDSA P-256/SHA-256 against the embedded `PUBLIC_JWK` (`payload.signature`, base64url; payload `{school,plan,exp,iat,graceDays}`). Active while `now < exp`; offline grace of `graceDays` only if last successful online check is within that window. Expired: editing, generating and printing are disabled; data stays viewable and downloadable. Refresh via `GET /api/license` whenever online.
8. Cloud backup: debounced (30 s) `PUT /api/backup` with the already-encrypted `haomaEnc`; after login on a new device offer `GET /api/backup` and restore. The server can never read school data.
9. PWA: service worker caches the app shell for offline use; update prompt when a new version exists.
10. Accessibility and mobile: real buttons and labels, visible focus, touch targets 44px+, layout usable at 360px width, Escape closes popovers and dialogs.

## 5. API contract (src/worker.js; all JSON)
- `POST /api/auth/google {credential}` -> verifies with Google tokeninfo (aud = GOOGLE_CLIENT_ID, email_verified) -> `{email, session, active, plan, ends, license}`.
- `GET /api/license` (Bearer session) -> `{active, plan, ends, license}`.
- `PUT|GET /api/backup` (Bearer): PUT needs an active subscription (402 otherwise), max 1.5 MB.
- `POST /api/admin/activate` header `x-admin-key`, body `{email, plan}` with plan `term` (150 days), `year` (365), `three` (1095); extends from the later of now and current end.
- Add: `POST /api/admin/revoke`, `GET /api/admin/schools?q=` (list with plan and end date), rate limiting per IP on `/api/auth/google`, CORS closed (same origin only), security headers on all responses (CSP allowing only self and accounts.google.com, no inline eval).
- Admin routes must also be protected with Cloudflare Access (document how in README).

## 6. Security rules
- Never log or commit secrets or school data. Only `PUBLIC_JWK` may be embedded in the frontend.
- Escape every user string (`esc()`) before inserting into HTML. No `eval`, no remote scripts except Google Identity Services.
- Session token in `sessionStorage` only. Timing-safe comparison for the admin key.
- Validate every API input (types, lengths, plan names, email format).

## 7. Design rules
White theme, Tajawal font, purple `#9b51e0` / deep `#35175c`, 12px card radius, tokens in `docs/DESIGN.md`. All user-facing text Arabic. Use the Haoma logo from `docs/design/haoma-logo.png` (embed small versions as data URIs or in `public/icons/`).

## 8. Tests and checks (required)
- `node:test` unit tests for: license sign/verify round trip, session sign/verify, plan duration math and extension, schedule generator (no teacher clash, pinned cells kept, totals match the plan), exam distribution (no weekends, one exam per grade per day), official plan totals.
- Manual script in README: register, setup, generate, edit a cell, print preview, expire a license (set `ends` in the past), restore from cloud backup on a second browser profile.
- `wrangler dev` must start with no errors; no console errors in the browser.

## 9. Delivery
Work in small commits in this order: (1) DESIGN parity of existing screens, (2) auth + setup screens, (3) license + lock, (4) cloud backup + recovery key, (5) admin page and admin endpoints, (6) PWA, (7) tests and README. One pull request, not merged. In the PR description list: what is done, what could not be verified (anything that needs real Google, Cloudflare or a printer), and every visible difference from the mockups.
