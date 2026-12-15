---
applyTo: "haoma_school/**"
---

All paths below are relative to `haoma_school/`.

# HAOMA EDU – instructions for GitHub Copilot

## Project
Arabic (RTL) school timetable system, deployed on Cloudflare at https://school.haoma.ly.
- `public/index.html`: the whole frontend, a single file, vanilla JS, no frameworks, no build step.
- `public/design/auth.html`: approved design for login, register and first-run school setup.
- `src/worker.js`: Cloudflare Worker API (`/api/*`); everything else is served from `public/`.
- `schema.sql`: D1 tables `schools`, `subscriptions`, `backups`.
- Deploy: `wrangler deploy`. Local test: `wrangler dev`.

## Non-negotiable rules
- All UI text in Arabic, `dir="rtl"`, white theme, purple `#9b51e0`, dark purple `#35175c`, font Tajawal.
- School data stays on the user's device, encrypted with AES-GCM (PBKDF2, key from the data password). Never send plaintext school data to the server. The server only stores account, subscription and an already-encrypted backup blob.
- Never log or commit secrets (`LICENSE_PRIVATE_JWK`, `SESSION_SECRET`, `ADMIN_KEY`). Only the public license key may be embedded in the frontend.
- Escape every user string before inserting into HTML (`esc()` exists). No `eval`, no inline remote scripts except Google Identity Services.
- Do not rename existing data fields (`D.teachers`, `D.classes`, `D.loads`, `D.tt`, `D.slots`, `D.exams`): saved user data depends on them. Add a migration in `migrate()` if a change is needed.
- The official 2026-2027 plan (`PLAN`, `official()`) must not change without asking.
- Keep the app working offline once logged in.

## Tasks, in order
1. **Auth UI**: replace `lock()` / `login()` in `public/index.html` with the three screens from `public/design/auth.html` (login, register, school setup). Keep the existing local encryption logic.
2. **Google sign-in**: use Google Identity Services (`https://accounts.google.com/gsi/client`). Send the credential with `POST /api/auth/google`; store the returned `session` and `license` (session in memory or sessionStorage, license encrypted with the rest).
3. **License check**: `license` is `payload.signature` (base64url, ECDSA P-256 / SHA-256). Verify with WebCrypto against the embedded `PUBLIC_JWK`. Payload: `{school, plan, exp, iat, graceDays}`. Valid while `Date.now() < exp` (+ `graceDays` when offline). Refresh through `GET /api/license` whenever online.
4. **Lock when expired**: if the license is missing or expired, show the subscription screen (plans: فصل واحد 350 د.ل، سنوية 500 د.ل، 3 سنوات 960 د.ل) and block editing, generating and printing. Data stays readable and downloadable.
5. **First-run setup**: after the first successful registration show the school setup form (name, city, head, stages, classes per grade, start time), then create classes from it and apply the official plan.
6. **Cloud backup**: after each save (debounced about 30 s) `PUT /api/backup` with the encrypted blob (`localStorage.haomaEnc`). On a new device, after login, offer `GET /api/backup` and restore it automatically. No file upload by the user.
7. **Admin**: a small page `public/admin.html`, protected by Cloudflare Access, that calls `POST /api/admin/activate` with `{email, plan}` where plan is `term`, `year` or `three`.

## Done means
- `wrangler dev` runs; register, login, setup, generate timetable, print preview all work.
- No console errors; keyboard and phone layouts usable.
- Update `README.md` with any new setup step.
