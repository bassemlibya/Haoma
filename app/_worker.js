// HAOMA EDU Worker — Stage 1: server-side organisation kind (school | higher_ed).
const ORG_KINDS = ["school", "higher_ed"];
function orgKindOf(org) { return org && ORG_KINDS.includes(org.kind) ? org.kind : "school"; }
// HAOMA EDU Worker — Stage 0 merge:
// Identity + auth + email + identity-admin restored from v30 backup (selected modules only),
// preserving the current deployed worker's subscriptions, admin panel, assets and notifications.
// Legacy subscription/admin/panel module is isolated in LEGACY (no global name clashes).
var __defProp = Object.defineProperty;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
var __esm = (fn, res, err) => function __init() {
  if (err) throw err[0];
  try {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  } catch (e) {
    throw err = [e], e;
  }
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// src/crypto.js
var crypto_exports = {};
__export(crypto_exports, {
  PBKDF2_ITER: () => PBKDF2_ITER,
  b64u: () => b64u,
  cookieHeader: () => cookieHeader,
  hashPassword: () => hashPassword,
  hex: () => hex,
  parseCookies: () => parseCookies,
  randBytes: () => randBytes,
  randToken: () => randToken,
  safeEqualBytes: () => safeEqualBytes,
  safeEqualStr: () => safeEqualStr,
  sha256hex: () => sha256hex,
  td: () => td,
  te: () => te,
  ub64u: () => ub64u,
  verifyPassword: () => verifyPassword
});
async function sha256hex(str) {
  return hex(await crypto.subtle.digest("SHA-256", te.encode(String(str))));
}
function validatePassword(pw) {
  const s = String(pw || "");
  if (s.length < 8 || s.length > 128) return false;
  if (!/[A-Za-z]/.test(s) || !/[0-9]/.test(s)) return false;
  return true;
}
__name(validatePassword, "validatePassword");
function normPhoneE164(raw, country) {
  let v = String(raw || "").trim();
  if (!v) return "";
  v = v.replace(/[\s()-]/g, "");
  if (v.startsWith("+")) {
    if (!/^\+[1-9][0-9]{6,14}$/.test(v)) return null;
    return v;
  }
  const cc = String(country || "LY").toUpperCase();
  const defaults = { LY: "218" };
  const code = defaults[cc] || "";
  if (!code) return null;
  if (v.startsWith("0")) v = v.slice(1);
  const out = "+" + code + v;
  if (!/^\+[1-9][0-9]{6,14}$/.test(out)) return null;
  return out;
}
__name(normPhoneE164, "normPhoneE164");
async function hashPassword(password) {
  const salt = randBytes(16);
  const key = await crypto.subtle.importKey("raw", te.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt, iterations: PBKDF2_ITER, hash: "SHA-256" },
    key,
    256
  );
  return { algo: "PBKDF2-SHA256", it: PBKDF2_ITER, s: b64u(salt), h: b64u(bits) };
}
function safeEqualBytes(a, b) {
  const x = new Uint8Array(a), y = new Uint8Array(b);
  if (x.length !== y.length) return false;
  let d = 0;
  for (let i = 0; i < x.length; i++) d |= x[i] ^ y[i];
  return d === 0;
}
function safeEqualStr(a, b) {
  const x = te.encode(String(a)), y = te.encode(String(b));
  if (x.length !== y.length) return false;
  return safeEqualBytes(x, y);
}
async function verifyPassword(password, pass) {
  if (!pass || pass.algo !== "PBKDF2-SHA256" || !pass.s || !pass.h) return false;
  const key = await crypto.subtle.importKey("raw", te.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt: ub64u(pass.s), iterations: pass.it, hash: "SHA-256" },
    key,
    256
  );
  return safeEqualBytes(bits, ub64u(pass.h));
}
function parseCookies(header) {
  const out = {};
  String(header || "").split(";").forEach((p) => {
    const i = p.indexOf("=");
    if (i < 0) return;
    const k = p.slice(0, i).trim();
    if (!k) return;
    try {
      out[k] = decodeURIComponent(p.slice(i + 1).trim());
    } catch {
      out[k] = p.slice(i + 1).trim();
    }
  });
  return out;
}
function cookieHeader(name, value, { maxAge, domain, secure = true } = {}) {
  let c = `${name}=${encodeURIComponent(value)}; Path=/; HttpOnly; SameSite=Lax`;
  if (secure) c += "; Secure";
  if (domain) c += `; Domain=${domain}`;
  if (maxAge != null) c += `; Max-Age=${maxAge}`;
  return c;
}
var te, td, b64u, ub64u, hex, randBytes, randToken, PBKDF2_ITER;
var init_crypto = __esm({
  "src/crypto.js"() {
    te = new TextEncoder();
    td = new TextDecoder();
    b64u = /* @__PURE__ */ __name((b) => {
      const u = new Uint8Array(b);
      let s = "";
      for (let i = 0; i < u.length; i++) s += String.fromCharCode(u[i]);
      return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    }, "b64u");
    ub64u = /* @__PURE__ */ __name((s) => {
      const p = s.replace(/-/g, "+").replace(/_/g, "/");
      const bin = atob(p + "=".repeat((4 - p.length % 4) % 4));
      const out = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
      return out;
    }, "ub64u");
    hex = /* @__PURE__ */ __name((b) => {
      const u = new Uint8Array(b);
      let s = "";
      for (let i = 0; i < u.length; i++) s += u[i].toString(16).padStart(2, "0");
      return s;
    }, "hex");
    randBytes = /* @__PURE__ */ __name((n = 32) => crypto.getRandomValues(new Uint8Array(n)), "randBytes");
    randToken = /* @__PURE__ */ __name((n = 32) => b64u(randBytes(n)), "randToken");
    __name(sha256hex, "sha256hex");
    PBKDF2_ITER = 1e5;
    __name(hashPassword, "hashPassword");
    __name(safeEqualBytes, "safeEqualBytes");
    __name(safeEqualStr, "safeEqualStr");
    __name(verifyPassword, "verifyPassword");
    __name(parseCookies, "parseCookies");
    __name(cookieHeader, "cookieHeader");
  }
});

// src/store.js
var store_exports = {};
__export(store_exports, {
  audit: () => audit,
  consumeToken: () => consumeToken,
  createSession: () => createSession,
  createToken: () => createToken,
  delUser: () => delUser,
  getOrg: () => getOrg,
  getUser: () => getUser,
  isNewDevice: () => isNewDevice,
  jget: () => jget,
  jput: () => jput,
  kvKey: () => kvKey,
  listKeys: () => listKeys,
  listUserSessions: () => listUserSessions,
  listUsers: () => listUsers,
  listValues: () => listValues,
  logMail: () => logMail,
  normEmail: () => normEmail,
  putOrg: () => putOrg,
  putUser: () => putUser,
  rateLimit: () => rateLimit,
  readSession: () => readSession,
  revokeAllSessions: () => revokeAllSessions,
  revokeSession: () => revokeSession,
  saveUserSessions: () => saveUserSessions
});
async function jget(env, key) {
  const raw = await env.SCHOOL.get(key);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}
async function jput(env, key, value, opts = {}) {
  await env.SCHOOL.put(key, JSON.stringify(value), opts);
}
async function listKeys(env, prefix, limit = 1e3) {
  const keys = [];
  let cursor;
  do {
    const page = await env.SCHOOL.list({ prefix, cursor, limit: Math.min(1e3, limit) });
    for (const k of page.keys) {
      keys.push(k);
      if (keys.length >= limit) return keys;
    }
    cursor = page.list_complete ? void 0 : page.cursor;
  } while (cursor);
  return keys;
}
async function listValues(env, prefix, limit = 200, newestFirst = true) {
  const keys = await listKeys(env, prefix, limit);
  const sorted = keys.sort((a, b) => (a.name < b.name ? 1 : -1) * (newestFirst ? 1 : -1)).slice(0, limit);
  const vals = await Promise.all(sorted.map((k) => jget(env, k.name)));
  return vals.filter(Boolean);
}
async function listUsers(env) {
  const keys = await listKeys(env, "idn:user:", 5e3);
  const users = await Promise.all(keys.map((k) => jget(env, k.name)));
  return users.filter(Boolean).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
}
async function delUser(env, email) {
  await env.SCHOOL.delete(kvKey.user(normEmail(email)));
}
async function rateLimit(env, key, limit, windowSec) {
  const k = kvKey.rl(key);
  const cur = Number(await env.SCHOOL.get(k)) || 0;
  if (cur >= limit) return false;
  await env.SCHOOL.put(k, String(cur + 1), { expirationTtl: Math.max(60, windowSec) });
  return true;
}
async function audit(env, req, type, email, detail = "") {
  const cf = req.cf || {};
  const ts = Date.now();
  const id = crypto.randomUUID().slice(0, 8);
  const rec = {
    ts,
    type,
    email: normEmail(email),
    ip: req.headers.get("cf-connecting-ip") || "",
    country: cf.country || "",
    city: cf.city || "",
    ua: (req.headers.get("user-agent") || "").slice(0, 180),
    detail: String(detail || "").slice(0, 300)
  };
  try {
    await jput(env, kvKey.audit(ts, id), rec, { expirationTtl: 180 * 24 * 3600 });
  } catch {
  }
  return rec;
}
async function logMail(env, rec) {
  const ts = Date.now();
  const id = crypto.randomUUID().slice(0, 8);
  try {
    await jput(env, kvKey.mail(ts, id), { ts, ...rec }, { expirationTtl: 180 * 24 * 3600 });
  } catch {
  }
}
async function listUserSessions(env, uid) {
  const arr = await jget(env, kvKey.usess(uid)) || [];
  const now = Date.now();
  return arr.filter((s) => s.exp > now);
}
async function saveUserSessions(env, uid, arr) {
  await jput(env, kvKey.usess(uid), arr);
}
async function createSession(env, user, req, { remember = false } = {}) {
  const { sha256hex: sha256hex2, randToken: randToken2 } = await Promise.resolve().then(() => (init_crypto(), crypto_exports));
  const token = randToken2(32);
  const hash = await sha256hex2(token);
  const sid = crypto.randomUUID().slice(0, 8);
  const cf = req.cf || {};
  const days = remember ? 90 : 30;
  const now = Date.now();
  const s = {
    sid,
    uid: user.id,
    email: user.email,
    ua: (req.headers.get("user-agent") || "").slice(0, 180),
    ip: req.headers.get("cf-connecting-ip") || "",
    country: cf.country || "",
    city: cf.city || "",
    ct: now,
    seen: now,
    exp: now + days * 864e5
  };
  await jput(env, kvKey.sess(hash), s, { expirationTtl: days * 86400 });
  const arr = await listUserSessions(env, user.id);
  arr.unshift({ ...s, hash });
  const kept = arr.slice(0, 10);
  const dropped = arr.slice(10);
  for (const d of dropped) if (d.hash) await env.SCHOOL.delete(kvKey.sess(d.hash));
  const __kept = kept.map((x) => { const copy = { ...x }; if (copy.hash) { copy.h = copy.hash; delete copy.hash; } return copy; });
  await saveUserSessions(env, user.id, __kept);
  return { token, session: s, hash };
}
async function readSession(env, req) {
  const { parseCookies: parseCookies2, sha256hex: sha256hex2 } = await Promise.resolve().then(() => (init_crypto(), crypto_exports));
  const token = parseCookies2(req.headers.get("cookie")).haoma_id;
  if (!token) return null;
  const hash = await sha256hex2(token);
  const s = await jget(env, kvKey.sess(hash));
  if (!s || s.exp < Date.now()) return null;
  return { ...s, hash };
}
async function revokeSession(env, uid, hash) {
  await env.SCHOOL.delete(kvKey.sess(hash));
  const arr = await listUserSessions(env, uid);
  await saveUserSessions(env, uid, arr.filter((s) => s.h !== hash));
}
async function revokeAllSessions(env, uid, { exceptHash } = {}) {
  const arr = await listUserSessions(env, uid);
  for (const s of arr) if (s.h !== exceptHash) await env.SCHOOL.delete(kvKey.sess(s.h));
  await saveUserSessions(env, uid, arr.filter((s) => s.h === exceptHash));
}
async function isNewDevice(env, user, req) {
  const { sha256hex: sha256hex2 } = await Promise.resolve().then(() => (init_crypto(), crypto_exports));
  const ua = (req.headers.get("user-agent") || "").slice(0, 180);
  const key = `idn:dev:${user.id}:${(await sha256hex2(ua)).slice(0, 16)}`;
  const seen = await env.SCHOOL.get(key);
  if (!seen) {
    await env.SCHOOL.put(key, String(Date.now()), { expirationTtl: 365 * 86400 });
    return true;
  }
  return false;
}
async function createToken(env, email, type, extra = {}) {
  const { randToken: randToken2, sha256hex: sha256hex2 } = await Promise.resolve().then(() => (init_crypto(), crypto_exports));
  const token = randToken2(32);
  const hash = await sha256hex2(token);
  const rec = { email: normEmail(email), type, exp: Date.now() + TTL[type] * 1e3, ...extra };
  await jput(env, kvKey.tok(hash), rec, { expirationTtl: TTL[type] });
  return token;
}
async function consumeToken(env, token, allowedTypes) {
  const { sha256hex: sha256hex2 } = await Promise.resolve().then(() => (init_crypto(), crypto_exports));
  if (!token || typeof token !== "string" || token.length > 200) return null;
  const hash = await sha256hex2(token);
  const rec = await jget(env, kvKey.tok(hash));
  if (!rec) return null;
  if (allowedTypes && !allowedTypes.includes(rec.type)) return null;
  if (rec.exp < Date.now()) {
    await env.SCHOOL.delete(kvKey.tok(hash));
    return null;
  }
  await env.SCHOOL.delete(kvKey.tok(hash));
  return rec;
}
var kvKey, normEmail, getUser, putUser, getOrg, putOrg, TTL;
var init_store = __esm({
  "src/store.js"() {
    kvKey = {
      user: /* @__PURE__ */ __name((email) => `idn:user:${email}`, "user"),
      org: /* @__PURE__ */ __name((id) => `idn:org:${id}`, "org"),
      sess: /* @__PURE__ */ __name((hash) => `idn:sess:${hash}`, "sess"),
      usess: /* @__PURE__ */ __name((uid) => `idn:usess:${uid}`, "usess"),
      tok: /* @__PURE__ */ __name((hash) => `idn:tok:${hash}`, "tok"),
      rl: /* @__PURE__ */ __name((k) => `idn:rl:${k}`, "rl"),
      audit: /* @__PURE__ */ __name((ts, id) => `idn:audit:${String(ts).padStart(14, "0")}:${id}`, "audit"),
      mail: /* @__PURE__ */ __name((ts, id) => `idn:mail:${String(ts).padStart(14, "0")}:${id}`, "mail"),
      adm: /* @__PURE__ */ __name((hash) => `idn:adm:${hash}`, "adm")
    };
    normEmail = /* @__PURE__ */ __name((e) => String(e || "").trim().toLowerCase(), "normEmail");
    __name(jget, "jget");
    __name(jput, "jput");
    getUser = /* @__PURE__ */ __name((env, email) => jget(env, kvKey.user(normEmail(email))), "getUser");
    putUser = /* @__PURE__ */ __name((env, user) => jput(env, kvKey.user(user.email), user), "putUser");
    getOrg = /* @__PURE__ */ __name((env, id) => id ? jget(env, kvKey.org(id)) : null, "getOrg");
    putOrg = /* @__PURE__ */ __name(async (env, org) => {
      const existing = await getOrg(env, org.id);
      if (existing) {
        if (existing.kind && org.kind && existing.kind !== org.kind) throw new Error("org_kind_immutable");
        if (existing.kind && !org.kind) org.kind = existing.kind;
      }
      return jput(env, kvKey.org(org.id), org);
    }, "putOrg");
    __name(listKeys, "listKeys");
    __name(listValues, "listValues");
    __name(listUsers, "listUsers");
    __name(delUser, "delUser");
    __name(rateLimit, "rateLimit");
    __name(audit, "audit");
    __name(logMail, "logMail");
    __name(listUserSessions, "listUserSessions");
    __name(saveUserSessions, "saveUserSessions");
    __name(createSession, "createSession");
    __name(readSession, "readSession");
    __name(revokeSession, "revokeSession");
    __name(revokeAllSessions, "revokeAllSessions");
    __name(isNewDevice, "isNewDevice");
    TTL = { verify: 30 * 60, reset: 15 * 60, invite: 7 * 24 * 3600 };
    __name(createToken, "createToken");
    __name(consumeToken, "consumeToken");
  }
});

// src/emailstore.js
var emailstore_exports = {};
__export(emailstore_exports, {
  QUOTA_INCLUDED: () => QUOTA_INCLUDED,
  QUOTA_WARN_PCT: () => QUOTA_WARN_PCT,
  activeBatch: () => activeBatch,
  addEmailLog: () => addEmailLog,
  claimDedupe: () => claimDedupe,
  clearSuppressed: () => clearSuppressed,
  createBatch: () => createBatch,
  ek: () => ek,
  getBatch: () => getBatch,
  getBatchRecipient: () => getBatchRecipient,
  getPrefs: () => getPrefs,
  isSuppressed: () => isSuppressed,
  listBatchRecipients: () => listBatchRecipients,
  listBatches: () => listBatches,
  listEmailLog: () => listEmailLog,
  putBatch: () => putBatch,
  putBatchRecipient: () => putBatchRecipient,
  quotaUsage: () => quotaUsage,
  releaseDedupe: () => releaseDedupe,
  setPrefs: () => setPrefs,
  setSuppressed: () => setSuppressed,
  todaySentCount: () => todaySentCount
});
async function addEmailLog(env, rec) {
  const ts = toNum(rec.ts, Date.now());
  const row = {
    id: rid(),
    ts,
    school_id: rec.school_id == null ? "" : String(rec.school_id),
    to_addr: normEmail(rec.to_addr || ""),
    kind: rec.kind || "transactional",
    template: rec.template || "",
    subject: String(rec.subject || "").slice(0, 120),
    status: rec.status || "failed",
    error: String(rec.error || "").slice(0, 300),
    batch_id: rec.batch_id || "",
    created: ts
  };
  try {
    await jput(env, ek.log(ts, row.id), row, { expirationTtl: 400 * 86400 });
  } catch {
  }
  return row;
}
async function listEmailLog(env, opts = {}) {
  const all = await listValues(env, "idn:elog:", 5e3, true);
  const rows = all.filter((r) => (!opts.batchId || r.batch_id === opts.batchId) && (!opts.kind || r.kind === opts.kind) && (!opts.template || r.template === opts.template) && (!opts.schoolId || String(r.school_id) === String(opts.schoolId)) && (!opts.status || r.status === opts.status) && (!opts.to || r.to_addr === opts.to) && (!opts.since || toNum(r.ts) >= opts.since) && (!opts.until || toNum(r.ts) < opts.until));
  return rows.sort((a, b) => toNum(b.ts) - toNum(a.ts)).slice(0, opts.limit || 200);
}
async function quotaUsage(env, now = Date.now()) {
  const d = new Date(now);
  const start = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1);
  const next = Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1);
  const rows = await listEmailLog(env, { limit: 5e3, since: start, until: next, status: "sent" });
  const used = rows.length;
  const percent = Math.round(used / QUOTA_INCLUDED * 1e3) / 10;
  return {
    used,
    included: QUOTA_INCLUDED,
    remaining: Math.max(0, QUOTA_INCLUDED - used),
    percent,
    warning: percent >= QUOTA_WARN_PCT,
    warnAt: QUOTA_WARN_PCT,
    month: `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`
  };
}
async function todaySentCount(env, now = Date.now()) {
  const d = new Date(now);
  const start = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
  const rows = await listEmailLog(env, { limit: 5e3, since: start, kind: "announcement", status: "sent" });
  return rows.length;
}
async function getPrefs(env, schoolId) {
  const p = await jget(env, ek.pref(String(schoolId || "")));
  return {
    schoolId: String(schoolId || ""),
    announcements: p ? toNum(p.announcements, 1) ? 1 : 0 : 1,
    updated: p ? toNum(p.updated) : 0
  };
}
async function setPrefs(env, schoolId, announcements) {
  const rec = { schoolId: String(schoolId || ""), announcements: announcements ? 1 : 0, updated: Date.now() };
  await jput(env, ek.pref(rec.schoolId), rec);
  return rec;
}
async function isSuppressed(env, email) {
  return !!await env.SCHOOL.get(ek.sup(email));
}
async function setSuppressed(env, email, schoolId = "") {
  await jput(env, ek.sup(email), { at: Date.now(), schoolId: String(schoolId || "") });
}
async function clearSuppressed(env, email) {
  await env.SCHOOL.delete(ek.sup(email));
}
async function createBatch(env, { subject, body, lang = "ar", audience, total, created_by, recipients, now = Date.now() }) {
  const id = "br_" + crypto.randomUUID().replace(/-/g, "").slice(0, 12);
  const batch = {
    id,
    subject: String(subject || "").slice(0, 70),
    body: String(body || "").slice(0, 2e4),
    lang: lang === "en" ? "en" : "ar",
    audience: String(audience || "all").slice(0, 200),
    total: toNum(total),
    sent: 0,
    failed: 0,
    skipped: 0,
    state: "queued",
    created: now,
    created_by: String(created_by || "admin").slice(0, 120),
    nextIndex: 0,
    nextAt: 0,
    consecutiveErrors: 0,
    lastError: "",
    lastCode: "",
    stoppedReason: "",
    updated: now
  };
  await jput(env, ek.batch(id), batch);
  await Promise.all((recipients || []).map((r, i) => jput(env, ek.br(id, i), {
    i,
    schoolId: String(r.schoolId || ""),
    school: String(r.name || "").slice(0, 160),
    to: normEmail(r.email || ""),
    status: "pending",
    attempts: 0,
    error: "",
    code: "",
    retryAt: 0,
    sentAt: 0
  })));
  return batch;
}
async function listBatches(env, limit = 50) {
  const rows = await listValues(env, "idn:ebatch:", Math.max(limit, 100), false);
  return rows.sort((a, b) => toNum(b.created) - toNum(a.created)).slice(0, limit);
}
async function activeBatch(env) {
  const all = await listBatches(env, 100);
  return all.find((b) => b.state === "queued" || b.state === "running") || null;
}
async function listBatchRecipients(env, batchId) {
  const keys = await listKeys(env, `idn:ebr:${batchId}:`, 2e4);
  const rows = (await Promise.all(keys.map((k) => jget(env, k.name)))).filter(Boolean);
  return rows.sort((a, b) => toNum(a.i) - toNum(b.i));
}
async function claimDedupe(env, key, ttlSec = 120 * 86400) {
  const k = ek.dedupe(key);
  const cur = await env.SCHOOL.get(k);
  if (cur) return false;
  await env.SCHOOL.put(k, String(Date.now()), { expirationTtl: ttlSec });
  return true;
}
async function releaseDedupe(env, key) {
  await env.SCHOOL.delete(ek.dedupe(key));
}
var pad, rid, toNum, QUOTA_INCLUDED, QUOTA_WARN_PCT, ek, getBatch, putBatch, getBatchRecipient, putBatchRecipient;
var init_emailstore = __esm({
  "src/emailstore.js"() {
    init_store();
    pad = /* @__PURE__ */ __name((n, w = 14) => String(n).padStart(w, "0"), "pad");
    rid = /* @__PURE__ */ __name(() => crypto.randomUUID().slice(0, 8), "rid");
    toNum = /* @__PURE__ */ __name((v, d = 0) => {
      const n = Number(v);
      return Number.isFinite(n) ? n : d;
    }, "toNum");
    QUOTA_INCLUDED = 3e3;
    QUOTA_WARN_PCT = 80;
    ek = {
      log: /* @__PURE__ */ __name((ts, id) => `idn:elog:${pad(ts)}:${id}`, "log"),
      pref: /* @__PURE__ */ __name((sid) => `idn:epref:${sid}`, "pref"),
      sup: /* @__PURE__ */ __name((email) => `idn:esup:${normEmail(email)}`, "sup"),
      batch: /* @__PURE__ */ __name((id) => `idn:ebatch:${id}`, "batch"),
      br: /* @__PURE__ */ __name((id, i) => `idn:ebr:${id}:${pad(i, 6)}`, "br"),
      dedupe: /* @__PURE__ */ __name((k) => `idn:edup:${k}`, "dedupe")
    };
    __name(addEmailLog, "addEmailLog");
    __name(listEmailLog, "listEmailLog");
    __name(quotaUsage, "quotaUsage");
    __name(todaySentCount, "todaySentCount");
    __name(getPrefs, "getPrefs");
    __name(setPrefs, "setPrefs");
    __name(isSuppressed, "isSuppressed");
    __name(setSuppressed, "setSuppressed");
    __name(clearSuppressed, "clearSuppressed");
    __name(createBatch, "createBatch");
    getBatch = /* @__PURE__ */ __name((env, id) => jget(env, ek.batch(id)), "getBatch");
    putBatch = /* @__PURE__ */ __name((env, batch) => jput(env, ek.batch(batch.id), batch), "putBatch");
    __name(listBatches, "listBatches");
    __name(activeBatch, "activeBatch");
    __name(listBatchRecipients, "listBatchRecipients");
    getBatchRecipient = /* @__PURE__ */ __name((env, batchId, i) => jget(env, ek.br(batchId, i)), "getBatchRecipient");
    putBatchRecipient = /* @__PURE__ */ __name((env, batchId, r) => jput(env, ek.br(batchId, r.i), r), "putBatchRecipient");
    __name(claimDedupe, "claimDedupe");
    __name(releaseDedupe, "releaseDedupe");
  }
});

// src/mail.js
var mail_exports = {};
__export(mail_exports, {
  EMAIL_RE: () => EMAIL_RE,
  cleanHeaderValue: () => cleanHeaderValue,
  cleanSubject: () => cleanSubject,
  fromAddress: () => fromAddress,
  hasCRLF: () => hasCRLF,
  isValidEmail: () => isValidEmail,
  mapProviderError: () => mapProviderError,
  replyToAddress: () => replyToAddress,
  sendMail: () => sendMail
});
function isValidEmail(e) {
  return typeof e === "string" && e.length <= 254 && EMAIL_RE.test(e) && !/[\r\n]/.test(e);
}
function cleanSubject(s, max = 70) {
  return String(s == null ? "" : s).replace(/[\r\n\t]+/g, " ").replace(/\s+/g, " ").trim().slice(0, max);
}
function cleanHeaderValue(s, max = 998) {
  return String(s == null ? "" : s).replace(/[\r\n]+/g, " ").trim().slice(0, max);
}
function fromAddress(env) {
  const email = cleanHeaderValue(env.MAIL_FROM || "edu@haoma.ly", 254);
  const name = cleanHeaderValue(env.MAIL_NAME || "HAOMA EDU", 80) || "HAOMA EDU";
  return { email: isValidEmail(email) ? email : "edu@haoma.ly", name };
}
function replyToAddress(env) {
  const r = cleanHeaderValue(env.MAIL_REPLY_TO || env.MAIL_FROM || "edu@haoma.ly", 254);
  return isValidEmail(r) ? r : "edu@haoma.ly";
}
function mapProviderError(err) {
  const code = String(err && (err.code || err.name) || "");
  const msg = String(err && err.message || err || "");
  const statusCode = Number(err && err.statusCode || 0);
  if (/domain is not verified|not verified|verify (your |the )?domain|domain.*verification/i.test(msg)) {
    return { code: "E_FROM_DOMAIN", status: "failed", retryable: false, message: "\u0646\u0637\u0627\u0642 \u0627\u0644\u0645\u0631\u0633\u0644 \u063a\u064a\u0631 \u0645\u0648\u062b\u0642 \u0641\u064a Resend. \u0623\u0643\u0645\u0644 \u062a\u062d\u0642\u0642 DNS \u0644\u0644\u0646\u0637\u0627\u0642 \u0641\u064a \u0644\u0648\u062d\u0629 Resend." };
  }
  if (/restricted_api_key|testing emails|own email address/i.test(code + " " + msg)) {
    return { code: "E_RESEND_RESTRICTED", status: "restricted", retryable: false, message: "\u0645\u0641\u062a\u0627\u062d Resend \u0641\u064a \u0648\u0636\u0639 \u0627\u0644\u0627\u062e\u062a\u0628\u0627\u0631 \u0648\u064a\u0631\u0633\u0644 \u0641\u0642\u0637 \u0625\u0644\u0649 \u0628\u0631\u064a\u062f \u0635\u0627\u062d\u0628 \u0627\u0644\u062d\u0633\u0627\u0628. \u0648\u062b\u0651\u0642 \u0627\u0644\u0646\u0637\u0627\u0642 \u0648\u0627\u0633\u062a\u062e\u062f\u0645 \u0645\u0641\u062a\u0627\u062d \u0625\u0631\u0633\u0627\u0644 \u0643\u0627\u0645\u0644." };
  }
  if (statusCode === 401 || /invalid_api_key|missing_api_key|unauthorized|invalid api key|api key[^.]*invalid/i.test(code + " " + msg)) {
    return { code: "E_RESEND_AUTH", status: "failed", retryable: false, message: "\u0645\u0641\u062a\u0627\u062d Resend \u063a\u064a\u0631 \u0635\u0627\u0644\u062d \u0623\u0648 \u063a\u064a\u0631 \u0645\u0641\u0639\u0644. \u0631\u0627\u062c\u0639 \u0645\u0641\u062a\u0627\u062d API \u0641\u064a Resend." };
  }
  if (statusCode === 429 || /rate_limit|rate limit|quota/i.test(code + " " + msg)) {
    return { code: "E_RESEND_RATE", status: "rate_limited", retryable: true, message: "\u062a\u0645 \u0628\u0644\u0648\u063a \u062d\u062f \u0627\u0644\u0625\u0631\u0633\u0627\u0644 \u0641\u064a Resend. \u0633\u064a\u064f\u0639\u0627\u062f \u0627\u0644\u0625\u0631\u0633\u0627\u0644 \u0644\u0627\u062d\u0642\u0627\u064b." };
  }
  if (statusCode === 422 && /(recipient|\bto\b|address)/i.test(msg) && !/from/i.test(msg)) {
    return { code: "E_INVALID_ADDRESS", status: "invalid_address", retryable: false, message: "\u0639\u0646\u0648\u0627\u0646 \u0627\u0644\u0628\u0631\u064a\u062f \u0627\u0644\u0625\u0644\u0643\u062a\u0631\u0648\u0646\u064a \u063a\u064a\u0631 \u0635\u0627\u0644\u062d." };
  }
  switch (code) {
    case "E_RECIPIENT_PLAN_RESTRICTED":
      return {
        code,
        status: "restricted",
        retryable: false,
        message: "\u0627\u0644\u062E\u0637\u0629 \u0627\u0644\u0645\u062C\u0627\u0646\u064A\u0629 \u0644\u0640 Workers \u0644\u0627 \u062A\u0633\u0645\u062D \u0628\u0627\u0644\u0625\u0631\u0633\u0627\u0644 \u0625\u0644\u0627 \u0625\u0644\u0649 \u0627\u0644\u0639\u0646\u0627\u0648\u064A\u0646 \u0627\u0644\u0645\u0648\u062B\u0642\u0629 \u0641\u064A \u0627\u0644\u062D\u0633\u0627\u0628. \u0631\u0642\u0650\u0651 \u0627\u0644\u0639\u0627\u0645\u0644 \u0625\u0644\u0649 \u062E\u0637\u0629 Workers \u0627\u0644\u0645\u062F\u0641\u0648\u0639\u0629 (5 \u062F\u0648\u0644\u0627\u0631\u0627\u062A \u0634\u0647\u0631\u064A\u0627\u064B) \u0644\u0625\u0631\u0633\u0627\u0644 \u0627\u0644\u0631\u0633\u0627\u0626\u0644 \u0625\u0644\u0649 \u0627\u0644\u0645\u0633\u062A\u062E\u062F\u0645\u064A\u0646."
      };
    case "E_DAILY_LIMIT_EXCEEDED":
      return { code, status: "quota_exceeded", retryable: true, message: "\u062A\u0645 \u0628\u0644\u0648\u063A \u0627\u0644\u062D\u062F \u0627\u0644\u064A\u0648\u0645\u064A \u0644\u0644\u0625\u0631\u0633\u0627\u0644 \u0641\u064A Cloudflare. \u0633\u064A\u064F\u0639\u0627\u062F \u0627\u0644\u0625\u0631\u0633\u0627\u0644 \u0644\u0627\u062D\u0642\u0627\u064B." };
    case "E_RATE_LIMIT_EXCEEDED":
      return { code, status: "rate_limited", retryable: true, message: "\u062A\u0645 \u0628\u0644\u0648\u063A \u062D\u062F \u0633\u0631\u0639\u0629 \u0627\u0644\u0625\u0631\u0633\u0627\u0644 \u0641\u064A Cloudflare. \u0633\u064A\u064F\u0639\u0627\u062F \u0627\u0644\u0625\u0631\u0633\u0627\u0644 \u062A\u0644\u0642\u0627\u0626\u064A\u0627\u064B \u0628\u0639\u062F \u0642\u0644\u064A\u0644." };
    case "E_RECIPIENT_SUPPRESSED":
      return { code, status: "suppressed", retryable: false, message: "\u0639\u0646\u0648\u0627\u0646 \u0627\u0644\u0645\u0633\u062A\u0644\u0645 \u0645\u0648\u062C\u0648\u062F \u0641\u064A \u0642\u0627\u0626\u0645\u0629 \u0627\u0644\u062D\u062C\u0628 \u0644\u062F\u0649 Cloudflare." };
    case "E_ACCOUNT_SUSPENDED":
      return { code, status: "account_suspended", retryable: false, message: "\u0625\u0631\u0633\u0627\u0644 \u0627\u0644\u0628\u0631\u064A\u062F \u0645\u0648\u0642\u0648\u0641 \u0645\u0624\u0642\u062A\u0627\u064B \u0645\u0646 Cloudflare. \u062A\u0648\u0627\u0635\u0644 \u0645\u0639 \u0627\u0644\u062F\u0639\u0645." };
    default: {
      if (/invalid[\s_-]*(address|recipient|to)/i.test(msg) || /E_INVALID/i.test(code)) {
        return { code: code || "E_INVALID_ADDRESS", status: "invalid_address", retryable: false, message: "\u0639\u0646\u0648\u0627\u0646 \u0627\u0644\u0628\u0631\u064A\u062F \u0627\u0644\u0625\u0644\u0643\u062A\u0631\u0648\u0646\u064A \u063A\u064A\u0631 \u0635\u0627\u0644\u062D." };
      }
      if (/not a verified address|destination address/i.test(msg)) {
        return {
          code: "E_RECIPIENT_PLAN_RESTRICTED",
          status: "restricted",
          retryable: false,
          message: "\u0627\u0644\u062E\u0637\u0629 \u0627\u0644\u0645\u062C\u0627\u0646\u064A\u0629 \u0644\u0640 Workers \u0644\u0627 \u062A\u0633\u0645\u062D \u0628\u0627\u0644\u0625\u0631\u0633\u0627\u0644 \u0625\u0644\u0627 \u0625\u0644\u0649 \u0627\u0644\u0639\u0646\u0627\u0648\u064A\u0646 \u0627\u0644\u0645\u0648\u062B\u0642\u0629 \u0641\u064A \u0627\u0644\u062D\u0633\u0627\u0628. \u0631\u0642\u0650\u0651 \u0627\u0644\u0639\u0627\u0645\u0644 \u0625\u0644\u0649 \u062E\u0637\u0629 Workers \u0627\u0644\u0645\u062F\u0641\u0648\u0639\u0629 (5 \u062F\u0648\u0644\u0627\u0631\u0627\u062A \u0634\u0647\u0631\u064A\u0627\u064B) \u0644\u0625\u0631\u0633\u0627\u0644 \u0627\u0644\u0631\u0633\u0627\u0626\u0644 \u0625\u0644\u0649 \u0627\u0644\u0645\u0633\u062A\u062E\u062F\u0645\u064A\u0646."
        };
      }
      return { code: code || "E_PROVIDER", status: "failed", retryable: true, message: "\u0641\u0634\u0644 \u0625\u0631\u0633\u0627\u0644 \u0627\u0644\u0631\u0633\u0627\u0644\u0629 \u0645\u0646 \u0645\u0632\u0648\u062F \u0627\u0644\u0628\u0631\u064A\u062F." };
    }
  }
}
async function sendMail(env, opts = {}) {
  const {
    to,
    subject,
    text = "",
    html = "",
    kind = "transactional",
    template = "",
    schoolId = "",
    batchId = "",
    headers = {},
    replyTo,
    from,
    skipLogMail = false
  } = opts;
  const addr = normEmail(to);
  const cleanedSubject = cleanSubject(subject, 70);
  const logBase = {
    school_id: schoolId || "",
    to_addr: addr,
    kind,
    template: template || (kind === "announcement" ? "announcement" : ""),
    subject: cleanedSubject,
    batch_id: batchId || ""
  };
  const fail = /* @__PURE__ */ __name(async (status, code, message, retryable = false) => {
    const row = await addEmailLog(env, { ...logBase, status, error: code ? `${code}: ${message}` : message });
    if (!skipLogMail) {
      try {
        await logMail(env, { to: addr, type: logBase.template || kind, status: "failed", error: row.error });
      } catch {
      }
    }
    return { ok: false, status, code, error: message, retryable, messageId: "" };
  }, "fail");
  if (!isValidEmail(addr)) return fail("invalid_address", "E_INVALID_ADDRESS", "\u0639\u0646\u0648\u0627\u0646 \u0627\u0644\u0628\u0631\u064A\u062F \u0627\u0644\u0625\u0644\u0643\u062A\u0631\u0648\u0646\u064A \u063A\u064A\u0631 \u0635\u0627\u0644\u062D.");
  if (!cleanedSubject) return fail("invalid_subject", "E_INVALID_SUBJECT", "\u0645\u0648\u0636\u0648\u0639 \u0627\u0644\u0631\u0633\u0627\u0644\u0629 \u0641\u0627\u0631\u063A.");
  if (!String(text).trim() && !String(html).trim()) return fail("invalid_body", "E_INVALID_BODY", "\u0646\u0635 \u0627\u0644\u0631\u0633\u0627\u0644\u0629 \u0641\u0627\u0631\u063A.");
  const cleanHeaders = {};
  for (const [k, v] of Object.entries(headers || {})) {
    if (!/^[A-Za-z0-9-]{1,60}$/.test(k)) continue;
    cleanHeaders[k] = cleanHeaderValue(v, 998);
  }
  if (kind === "announcement") {
    if (await isSuppressed(env, addr)) return fail("skipped", "UNSUBSCRIBED", "\u0623\u0644\u063A\u0649 \u0627\u0644\u0645\u0633\u062A\u0644\u0645 \u0627\u0644\u0627\u0634\u062A\u0631\u0627\u0643 \u0641\u064A \u0627\u0644\u0631\u0633\u0627\u0626\u0644 \u0627\u0644\u0625\u0639\u0644\u0627\u0646\u064A\u0629.");
    if (schoolId) {
      const p = await getPrefs(env, schoolId);
      if (!p.announcements) return fail("skipped", "UNSUBSCRIBED", "\u0623\u0648\u0642\u0641 \u0627\u0644\u0645\u0633\u062A\u0644\u0645 \u0631\u0633\u0627\u0626\u0644 \u0627\u0644\u0625\u0639\u0644\u0627\u0646\u0627\u062A.");
    }
  }
  const fromAddr = from ? typeof from === "string" ? { email: cleanHeaderValue(from, 254), name: fromAddress(env).name } : { email: cleanHeaderValue(from.email || "", 254), name: cleanHeaderValue(from.name || "", 80) || fromAddress(env).name } : fromAddress(env);
  const rt = cleanHeaderValue(replyTo || replyToAddress(env), 254);
  let messageId = "";
  const resendKey = String(env.RESEND_API_KEY || "").trim();
  try {
    const message = {
      to: addr,
      from: { email: fromAddr.email, name: fromAddr.name },
      subject: cleanedSubject
    };
    if (rt && isValidEmail(rt)) message.replyTo = rt;
    if (html) message.html = String(html);
    if (text) message.text = String(text);
    if (Object.keys(cleanHeaders).length) message.headers = cleanHeaders;
    if (resendKey) {
      const payload = {
        from: `${fromAddr.name} <${fromAddr.email}>`,
        to: [addr],
        subject: cleanedSubject
      };
      if (rt && isValidEmail(rt)) payload.reply_to = rt;
      if (html) payload.html = String(html);
      if (text) payload.text = String(text);
      if (Object.keys(cleanHeaders).length) payload.headers = cleanHeaders;
      const r = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${resendKey}`, "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      let data = {};
      try { data = await r.json(); } catch {
      }
      if (!r.ok) {
        const err = new Error(data && (data.message || data.error) || `Resend HTTP ${r.status}`);
        err.code = data && (data.name || data.code) || (r.status === 401 ? "invalid_api_key" : r.status === 429 ? "rate_limit_exceeded" : "E_RESEND");
        err.statusCode = r.status;
        throw err;
      }
      messageId = data && data.id || "";
    } else {
      if (!env.EMAIL || typeof env.EMAIL.send !== "function") {
        throw Object.assign(new Error("EMAIL binding is not configured"), { code: "E_EMAIL_BINDING" });
      }
      const res = await env.EMAIL.send(message);
      messageId = res && (res.messageId || res.message_id) || "";
    }
  } catch (e) {
    const mapped = mapProviderError(e);
    const row = await addEmailLog(env, { ...logBase, status: mapped.status, error: `${mapped.code}: ${mapped.message}` });
    if (!skipLogMail) {
      try {
        await logMail(env, { to: addr, type: logBase.template || kind, status: "failed", error: row.error });
      } catch {
      }
    }
    return { ok: false, status: mapped.status, code: mapped.code, error: mapped.message, retryable: mapped.retryable, messageId: "" };
  }
  await addEmailLog(env, { ...logBase, status: "sent", error: "" });
  if (!skipLogMail) {
    try {
      await logMail(env, { to: addr, type: logBase.template || kind, status: "sent", error: "", messageId });
    } catch {
    }
  }
  return { ok: true, status: "sent", code: "", error: "", retryable: false, messageId };
}
var EMAIL_RE, hasCRLF;
var init_mail = __esm({
  "src/mail.js"() {
    init_store();
    init_emailstore();
    EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    __name(isValidEmail, "isValidEmail");
    hasCRLF = /* @__PURE__ */ __name((s) => /[\r\n]/.test(String(s == null ? "" : s)), "hasCRLF");
    __name(cleanSubject, "cleanSubject");
    __name(cleanHeaderValue, "cleanHeaderValue");
    __name(fromAddress, "fromAddress");
    __name(replyToAddress, "replyToAddress");
    __name(mapProviderError, "mapProviderError");
    __name(sendMail, "sendMail");
  }
});

// src/worker.js
init_crypto();
init_store();

// src/emails.js
var BRAND = "#9b51e0";
var DEEP = "#35175c";
var TEXT = "#21152f";
var MUTED = "#5b4a70";
var dict = {
  ar: {
    dir: "rtl",
    lang: "ar",
    brand: "HAOMA Edu",
    tagline: "\u0646\u062D\u0648 \u0625\u062F\u0627\u0631\u0629 \u062A\u0639\u0644\u064A\u0645\u064A\u0629 \u0623\u0643\u062B\u0631 \u0630\u0643\u0627\u0621\u064B.",
    footerNote: "\u0647\u0630\u0627 \u0627\u0644\u0628\u0631\u064A\u062F \u0623\u064F\u0631\u0633\u0644 \u062A\u0644\u0642\u0627\u0626\u064A\u0627\u064B\u060C \u064A\u0631\u062C\u0649 \u0639\u062F\u0645 \u0627\u0644\u0631\u062F \u0639\u0644\u064A\u0647.",
    rights: "\u062C\u0645\u064A\u0639 \u0627\u0644\u062D\u0642\u0648\u0642 \u0645\u062D\u0641\u0648\u0638\u0629",
    team: "\u0641\u0631\u064A\u0642 HAOMA Edu",
    security: "HAOMA Edu | \u0641\u0631\u064A\u0642 \u0627\u0644\u0623\u0645\u0627\u0646",
    securityCenter: "HAOMA Edu | \u0645\u0631\u0643\u0632 \u0627\u0644\u0623\u0645\u0627\u0646",
    hello: /* @__PURE__ */ __name((n) => `\u0645\u0631\u062D\u0628\u0627\u064B ${n}\u060C`, "hello"),
    viewOnline: "\u0641\u062A\u062D \u0627\u0644\u0645\u0646\u0635\u0629",
    hi: "\u0645\u0631\u062D\u0628\u0627\u064B",
    unsub: "\u0625\u0644\u063A\u0627\u0621 \u0627\u0644\u0627\u0634\u062A\u0631\u0627\u0643 \u0645\u0646 \u0631\u0633\u0627\u0626\u0644 \u0627\u0644\u0625\u0639\u0644\u0627\u0646\u0627\u062A",
    unsubNote: "\u0623\u0646\u062A \u062A\u0633\u062A\u0644\u0645 \u0647\u0630\u0647 \u0627\u0644\u0631\u0633\u0627\u0644\u0629 \u0644\u0623\u0646 \u0645\u062F\u0631\u0633\u062A\u0643 \u0645\u0634\u062A\u0631\u0643\u0629 \u0641\u064A HAOMA Edu."
  },
  en: {
    dir: "ltr",
    lang: "en",
    brand: "HAOMA Edu",
    tagline: "Smarter school management.",
    footerNote: "This email was sent automatically, please do not reply.",
    rights: "All rights reserved",
    team: "HAOMA Edu Team",
    security: "HAOMA Edu | Security Team",
    securityCenter: "HAOMA Edu | Security Center",
    hello: /* @__PURE__ */ __name((n) => `Hello ${n},`, "hello"),
    viewOnline: "Open platform",
    hi: "Hello",
    unsub: "Unsubscribe from announcements",
    unsubNote: "You receive this email because your school uses HAOMA Edu."
  }
};
function esc(s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}
__name(esc, "esc");
function layout({ lang, preheader, title, body, cta, note, unsubUrl, isAnnouncement }) {
  const t = dict[lang] || dict.ar;
  const rtl = t.dir === "rtl";
  const align = rtl ? "right" : "left";
  return `<!doctype html>
<html lang="${t.lang}" dir="${t.dir}">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light only"><title>${esc(title)}</title></head>
<body style="margin:0;padding:0;background:#f4eefb;font-family:Tajawal,'Segoe UI',Tahoma,Arial,sans-serif;color:${TEXT};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${esc(preheader || "")}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#f4eefb;padding:24px 12px;">
<tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #dcd0ea;">
  <tr><td style="background:${DEEP};padding:26px 30px;text-align:${align};">
    <div style="font-size:26px;font-weight:800;color:#ffffff;letter-spacing:.5px;direction:ltr;display:inline-block;">HAOMA <span style="color:#cfa9f5;">Edu</span></div>
    <div style="margin-top:6px;font-size:14px;color:#e6d8f5;">${esc(t.tagline)}</div>
  </td></tr>
  <tr><td style="padding:30px 30px 8px;text-align:${align};">
    <h1 style="margin:0 0 14px;font-size:22px;line-height:1.5;color:${DEEP};">${esc(title)}</h1>
    <div style="font-size:16px;line-height:1.9;color:${TEXT};">${body}</div>
  </td></tr>
  ${cta ? `<tr><td style="padding:10px 30px 8px;text-align:center;">
    <a href="${esc(cta.url)}" target="_blank" rel="noopener" style="display:inline-block;background:${BRAND};color:#ffffff;text-decoration:none;font-size:16px;font-weight:700;padding:14px 34px;border-radius:10px;">${esc(cta.label)}</a>
    <div style="margin-top:12px;font-size:12px;color:${MUTED};word-break:break-all;direction:ltr;">${esc(cta.url)}</div>
  </td></tr>` : ""}
  ${note ? `<tr><td style="padding:6px 30px 0;text-align:${align};font-size:14px;line-height:1.8;color:${MUTED};">${note}</td></tr>` : ""}
  <tr><td style="padding:26px 30px 30px;text-align:${align};">
    <div style="border-top:1px solid #ece3f6;padding-top:16px;font-size:15px;font-weight:700;color:${DEEP};">${esc(t.team)}</div>
    <div style="margin-top:4px;font-size:13px;color:${MUTED};">${esc(t.footerNote)}</div>
    ${isAnnouncement && unsubUrl ? `<div style="margin-top:10px;font-size:12px;color:${MUTED};line-height:1.8;">${esc(t.unsubNote)}<br><a href="${esc(unsubUrl)}" target="_blank" rel="noopener" style="color:${BRAND};text-decoration:underline;">${esc(t.unsub)}</a></div>` : ""}
    <div style="margin-top:10px;font-size:12px;color:#8a7ba0;">\xA9 ${(/* @__PURE__ */ new Date()).getFullYear()} HAOMA Edu \u2014 ${esc(t.rights)}</div>
  </td></tr>
</table>
</td></tr></table></body></html>`;
}
__name(layout, "layout");
function textLines(lines) {
  return lines.filter(Boolean).join("\n");
}
__name(textLines, "textLines");
function renderEmail(type, lang, data = {}) {
  const L = dict[lang] ? lang : "ar";
  const t = dict[L];
  const name = data.name || (L === "ar" ? "\u0639\u0632\u064A\u0632\u0646\u0627" : "there");
  const url = data.url || "";
  switch (type) {
    case "welcome":
      return L === "ar" ? {
        subject: "\u0645\u0631\u062D\u0628\u0627\u064B \u0628\u0643 \u0641\u064A HAOMA Edu",
        html: layout({
          lang: L,
          preheader: "\u062A\u0645 \u0625\u0646\u0634\u0627\u0621 \u062D\u0633\u0627\u0628\u0643 \u0628\u0646\u062C\u0627\u062D",
          title: "\u0645\u0631\u062D\u0628\u0627\u064B \u0628\u0643 \u0641\u064A HAOMA Edu!",
          body: `
          <p style="margin:0 0 12px;">${esc(t.hello(name))}</p>
          <p style="margin:0 0 12px;">\u064A\u0633\u0639\u062F\u0646\u0627 \u0627\u0646\u0636\u0645\u0627\u0645\u0643 \u0625\u0644\u0649 <b>HAOMA Edu</b>!</p>
          <p style="margin:0 0 12px;">\u0646\u0631\u062D\u0628 \u0628\u0643 \u0641\u064A \u0645\u0646\u0635\u062A\u0646\u0627 \u0627\u0644\u0645\u062A\u062E\u0635\u0635\u0629 \u0641\u064A \u0625\u062F\u0627\u0631\u0629 \u0627\u0644\u0645\u0624\u0633\u0633\u0627\u062A \u0627\u0644\u062A\u0639\u0644\u064A\u0645\u064A\u0629 \u0648\u062A\u0648\u0641\u064A\u0631 \u0623\u062F\u0648\u0627\u062A \u0630\u0643\u064A\u0629 \u062A\u0633\u0627\u0639\u062F\u0643 \u0639\u0644\u0649 \u062A\u0646\u0638\u064A\u0645 \u0627\u0644\u0639\u0645\u0644 \u0627\u0644\u0645\u062F\u0631\u0633\u064A \u0648\u0625\u062F\u0627\u0631\u0629 \u0627\u0644\u0639\u0645\u0644\u064A\u0629 \u0627\u0644\u062A\u0639\u0644\u064A\u0645\u064A\u0629 \u0628\u0643\u0641\u0627\u0621\u0629 \u0648\u0627\u062D\u062A\u0631\u0627\u0641\u064A\u0629.</p>
          <p style="margin:0 0 12px;">\u062A\u0645 \u0625\u0646\u0634\u0627\u0621 \u062D\u0633\u0627\u0628\u0643 \u0628\u0646\u062C\u0627\u062D\u060C \u0648\u0646\u062A\u0637\u0644\u0639 \u0625\u0644\u0649 \u0623\u0646 \u062A\u0643\u0648\u0646 \u062A\u062C\u0631\u0628\u062A\u0643 \u0645\u0639\u0646\u0627 \u0645\u0645\u064A\u0632\u0629.</p>
          <p style="margin:0;font-weight:700;color:${DEEP};">\u0627\u0628\u062F\u0623 \u0628\u0627\u0633\u062A\u062E\u062F\u0627\u0645 \u062D\u0633\u0627\u0628\u0643 \u0627\u0644\u0622\u0646:</p>`,
          cta: url ? { url, label: "\u0627\u0644\u062F\u062E\u0648\u0644 \u0625\u0644\u0649 \u0627\u0644\u0645\u0646\u0635\u0629" } : null,
          note: `<div style="margin-top:14px;">HAOMA Edu<br>\u0646\u062D\u0648 \u0625\u062F\u0627\u0631\u0629 \u062A\u0639\u0644\u064A\u0645\u064A\u0629 \u0623\u0643\u062B\u0631 \u0630\u0643\u0627\u0621\u064B.</div>`
        }),
        text: textLines([`${t.hello(name)}`, "\u064A\u0633\u0639\u062F\u0646\u0627 \u0627\u0646\u0636\u0645\u0627\u0645\u0643 \u0625\u0644\u0649 HAOMA Edu!", "\u062A\u0645 \u0625\u0646\u0634\u0627\u0621 \u062D\u0633\u0627\u0628\u0643 \u0628\u0646\u062C\u0627\u062D.", url ? `\u0627\u0628\u062F\u0623 \u0627\u0644\u0622\u0646: ${url}` : "", "HAOMA Edu \u2014 \u0646\u062D\u0648 \u0625\u062F\u0627\u0631\u0629 \u062A\u0639\u0644\u064A\u0645\u064A\u0629 \u0623\u0643\u062B\u0631 \u0630\u0643\u0627\u0621\u064B.", t.footerNote])
      } : {
        subject: "Welcome to HAOMA Edu",
        html: layout({
          lang: L,
          preheader: "Your account is ready",
          title: "Welcome to HAOMA Edu!",
          body: `
          <p style="margin:0 0 12px;">${esc(t.hello(name))}</p>
          <p style="margin:0 0 12px;">We are glad you joined <b>HAOMA Edu</b>.</p>
          <p style="margin:0 0 12px;">Your account has been created successfully. HAOMA Edu helps schools organise timetables, exams and daily work with smart, simple tools.</p>
          <p style="margin:0;font-weight:700;color:${DEEP};">Start using your account now:</p>`,
          cta: url ? { url, label: "Open platform" } : null,
          note: `<div style="margin-top:14px;">HAOMA Edu<br>Smarter school management.</div>`
        }),
        text: textLines([`${t.hello(name)}`, "Welcome to HAOMA Edu. Your account is ready.", url ? `Open: ${url}` : "", t.footerNote])
      };
    case "verify":
      return L === "ar" ? {
        subject: "\u062A\u0623\u0643\u064A\u062F \u0627\u0644\u0628\u0631\u064A\u062F \u0627\u0644\u0625\u0644\u0643\u062A\u0631\u0648\u0646\u064A \u2014 HAOMA Edu",
        html: layout({
          lang: L,
          preheader: "\u062E\u0637\u0648\u0629 \u0648\u0627\u062D\u062F\u0629 \u062A\u0641\u0635\u0644\u0643 \u0639\u0646 \u062A\u0641\u0639\u064A\u0644 \u062D\u0633\u0627\u0628\u0643",
          title: "\u062A\u0623\u0643\u064A\u062F \u0627\u0644\u0628\u0631\u064A\u062F \u0627\u0644\u0625\u0644\u0643\u062A\u0631\u0648\u0646\u064A \u0648\u062A\u0641\u0639\u064A\u0644 \u0627\u0644\u062D\u0633\u0627\u0628",
          body: `
          <p style="margin:0 0 12px;">${esc(t.hello(name))}</p>
          <p style="margin:0 0 12px;">\u062E\u0637\u0648\u0629 \u0648\u0627\u062D\u062F\u0629 \u062A\u0641\u0635\u0644\u0643 \u0639\u0646 \u062A\u0641\u0639\u064A\u0644 \u062D\u0633\u0627\u0628\u0643 \u0641\u064A HAOMA Edu.</p>
          <p style="margin:0 0 12px;">\u064A\u0631\u062C\u0649 \u062A\u0623\u0643\u064A\u062F \u0645\u0644\u0643\u064A\u062A\u0643 \u0644\u0647\u0630\u0627 \u0627\u0644\u0628\u0631\u064A\u062F \u0627\u0644\u0625\u0644\u0643\u062A\u0631\u0648\u0646\u064A \u0628\u0627\u0644\u0636\u063A\u0637 \u0639\u0644\u0649 \u0627\u0644\u0631\u0627\u0628\u0637 \u0627\u0644\u062A\u0627\u0644\u064A:</p>`,
          cta: { url, label: "\u062A\u0623\u0643\u064A\u062F \u0627\u0644\u0628\u0631\u064A\u062F \u0627\u0644\u0625\u0644\u0643\u062A\u0631\u0648\u0646\u064A" },
          note: `<b>\u0635\u0644\u0627\u062D\u064A\u0629 \u0631\u0627\u0628\u0637 \u0627\u0644\u062A\u0641\u0639\u064A\u0644: 30 \u062F\u0642\u064A\u0642\u0629.</b><br>\u0625\u0630\u0627 \u0644\u0645 \u062A\u0642\u0645 \u0628\u0625\u0646\u0634\u0627\u0621 \u0647\u0630\u0627 \u0627\u0644\u062D\u0633\u0627\u0628\u060C \u064A\u0645\u0643\u0646\u0643 \u062A\u062C\u0627\u0647\u0644 \u0647\u0630\u0647 \u0627\u0644\u0631\u0633\u0627\u0644\u0629.`
        }),
        text: textLines([`${t.hello(name)}`, "\u0623\u0643\u062F \u0628\u0631\u064A\u062F\u0643 \u0627\u0644\u0625\u0644\u0643\u062A\u0631\u0648\u0646\u064A \u0644\u062A\u0641\u0639\u064A\u0644 \u062D\u0633\u0627\u0628\u0643 \u0641\u064A HAOMA Edu:", url, "\u0635\u0644\u0627\u062D\u064A\u0629 \u0627\u0644\u0631\u0627\u0628\u0637 30 \u062F\u0642\u064A\u0642\u0629.", "\u0625\u0630\u0627 \u0644\u0645 \u062A\u0646\u0634\u0626 \u0647\u0630\u0627 \u0627\u0644\u062D\u0633\u0627\u0628 \u0641\u062A\u062C\u0627\u0647\u0644 \u0627\u0644\u0631\u0633\u0627\u0644\u0629.", t.security])
      } : {
        subject: "Verify your email \u2014 HAOMA Edu",
        html: layout({
          lang: L,
          preheader: "One step left to activate your account",
          title: "Confirm your email and activate your account",
          body: `
          <p style="margin:0 0 12px;">${esc(t.hello(name))}</p>
          <p style="margin:0 0 12px;">One step left to activate your HAOMA Edu account.</p>
          <p style="margin:0 0 12px;">Please confirm that this email belongs to you:</p>`,
          cta: { url, label: "Confirm email" },
          note: `<b>This link is valid for 30 minutes.</b><br>If you did not create this account, you can ignore this email.`
        }),
        text: textLines([`${t.hello(name)}`, "Confirm your email to activate your HAOMA Edu account:", url, "Valid for 30 minutes.", t.security])
      };
    case "reset":
      return L === "ar" ? {
        subject: "\u0627\u0633\u062A\u0639\u0627\u062F\u0629 \u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631 \u2014 HAOMA Edu",
        html: layout({
          lang: L,
          preheader: "\u0631\u0627\u0628\u0637 \u0622\u0645\u0646 \u0644\u0625\u0639\u0627\u062F\u0629 \u062A\u0639\u064A\u064A\u0646 \u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631",
          title: "\u0627\u0633\u062A\u0639\u0627\u062F\u0629 \u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631",
          body: `
          <p style="margin:0 0 12px;">${esc(t.hello(name))}</p>
          <p style="margin:0 0 12px;">\u062A\u0644\u0642\u064A\u0646\u0627 \u0637\u0644\u0628\u0627\u064B \u0644\u0625\u0639\u0627\u062F\u0629 \u062A\u0639\u064A\u064A\u0646 \u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631 \u0627\u0644\u062E\u0627\u0635\u0629 \u0628\u062D\u0633\u0627\u0628\u0643 \u0641\u064A HAOMA Edu.</p>
          <p style="margin:0 0 12px;">\u0644\u0625\u0646\u0634\u0627\u0621 \u0643\u0644\u0645\u0629 \u0645\u0631\u0648\u0631 \u062C\u062F\u064A\u062F\u0629\u060C \u064A\u0631\u062C\u0649 \u0627\u0633\u062A\u062E\u062F\u0627\u0645 \u0627\u0644\u0631\u0627\u0628\u0637 \u0627\u0644\u062A\u0627\u0644\u064A:</p>`,
          cta: { url, label: "\u0625\u0639\u0627\u062F\u0629 \u062A\u0639\u064A\u064A\u0646 \u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631" },
          note: `<b>\u0647\u0630\u0627 \u0627\u0644\u0631\u0627\u0628\u0637 \u0635\u0627\u0644\u062D \u0644\u0645\u062F\u0629 15 \u062F\u0642\u064A\u0642\u0629 \u0648\u064A\u064F\u0633\u062A\u062E\u062F\u0645 \u0645\u0631\u0629 \u0648\u0627\u062D\u062F\u0629 \u0641\u0642\u0637.</b><br>\u0625\u0630\u0627 \u0644\u0645 \u062A\u0637\u0644\u0628 \u0625\u0639\u0627\u062F\u0629 \u062A\u0639\u064A\u064A\u0646 \u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631\u060C \u0641\u062A\u062C\u0627\u0647\u0644 \u0647\u0630\u0647 \u0627\u0644\u0631\u0633\u0627\u0644\u0629. \u0633\u064A\u0638\u0644 \u062D\u0633\u0627\u0628\u0643 \u0622\u0645\u0646\u0627\u064B \u0648\u0644\u0646 \u064A\u062A\u0645 \u062A\u063A\u064A\u064A\u0631 \u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631.`
        }),
        text: textLines([`${t.hello(name)}`, "\u0637\u0644\u0628 \u0625\u0639\u0627\u062F\u0629 \u062A\u0639\u064A\u064A\u0646 \u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631 \u0644\u062D\u0633\u0627\u0628\u0643 \u0641\u064A HAOMA Edu:", url, "\u0627\u0644\u0631\u0627\u0628\u0637 \u0635\u0627\u0644\u062D 15 \u062F\u0642\u064A\u0642\u0629 \u0648\u0644\u0645\u0631\u0629 \u0648\u0627\u062D\u062F\u0629 \u0641\u0642\u0637.", "\u0625\u0630\u0627 \u0644\u0645 \u062A\u0637\u0644\u0628 \u0630\u0644\u0643 \u0641\u062A\u062C\u0627\u0647\u0644 \u0627\u0644\u0631\u0633\u0627\u0644\u0629.", t.security])
      } : {
        subject: "Reset your password \u2014 HAOMA Edu",
        html: layout({
          lang: L,
          preheader: "Secure link to reset your password",
          title: "Reset your password",
          body: `
          <p style="margin:0 0 12px;">${esc(t.hello(name))}</p>
          <p style="margin:0 0 12px;">We received a request to reset the password of your HAOMA Edu account.</p>
          <p style="margin:0 0 12px;">Use the link below to create a new password:</p>`,
          cta: { url, label: "Reset password" },
          note: `<b>This link is valid for 15 minutes and can be used once.</b><br>If you did not request this, ignore this email. Your account stays safe.`
        }),
        text: textLines([`${t.hello(name)}`, "Reset your HAOMA Edu password:", url, "Valid for 15 minutes, single use.", t.security])
      };
    case "passwordChanged":
      return L === "ar" ? {
        subject: "\u062A\u0645 \u062A\u063A\u064A\u064A\u0631 \u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631 \u2014 HAOMA Edu",
        html: layout({
          lang: L,
          preheader: "\u0625\u0634\u0639\u0627\u0631 \u0623\u0645\u0646\u064A: \u062A\u0645 \u062A\u063A\u064A\u064A\u0631 \u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631",
          title: "\u0625\u0634\u0639\u0627\u0631 \u062A\u063A\u064A\u064A\u0631 \u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631",
          body: `
          <p style="margin:0 0 12px;">${esc(t.hello(name))}</p>
          <p style="margin:0 0 12px;">\u0646\u0624\u0643\u062F \u0644\u0643 \u0623\u0646\u0647 \u062A\u0645 \u062A\u063A\u064A\u064A\u0631 \u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631 \u0627\u0644\u062E\u0627\u0635\u0629 \u0628\u062D\u0633\u0627\u0628\u0643 \u0641\u064A HAOMA Edu \u0628\u0646\u062C\u0627\u062D.</p>
          <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="width:100%;background:#f8f4fd;border:1px solid #e6d8f5;border-radius:10px;margin:10px 0;font-size:14px;line-height:1.9;">
            <tr><td style="padding:10px 14px;"><b>\u0648\u0642\u062A \u0627\u0644\u0639\u0645\u0644\u064A\u0629:</b> ${esc(data.time || "")}</td></tr>
            <tr><td style="padding:0 14px 10px;"><b>\u0627\u0644\u062C\u0647\u0627\u0632:</b> ${esc(data.device || "\u063A\u064A\u0631 \u0645\u0639\u0631\u0648\u0641")}</td></tr>
            <tr><td style="padding:0 14px 12px;"><b>\u0627\u0644\u0645\u0648\u0642\u0639 \u0627\u0644\u062A\u0642\u0631\u064A\u0628\u064A:</b> ${esc(data.location || "\u063A\u064A\u0631 \u0645\u0639\u0631\u0648\u0641")}</td></tr>
          </table>
          <p style="margin:0 0 12px;">\u0625\u0630\u0627 \u0643\u0646\u062A \u0623\u0646\u062A \u0645\u0646 \u0642\u0627\u0645 \u0628\u0647\u0630\u0627 \u0627\u0644\u062A\u063A\u064A\u064A\u0631\u060C \u0641\u0644\u0627 \u064A\u0644\u0632\u0645 \u0627\u062A\u062E\u0627\u0630 \u0623\u064A \u0625\u062C\u0631\u0627\u0621.</p>
          <p style="margin:0;">\u0623\u0645\u0627 \u0625\u0630\u0627 \u0644\u0645 \u062A\u0643\u0646 \u0623\u0646\u062A\u060C \u0641\u064A\u0631\u062C\u0649 \u062A\u0623\u0645\u064A\u0646 \u062D\u0633\u0627\u0628\u0643 \u0641\u0648\u0631\u0627\u064B \u0639\u0628\u0631 \u0627\u0644\u062A\u0648\u0627\u0635\u0644 \u0645\u0639 \u0641\u0631\u064A\u0642 \u0627\u0644\u062F\u0639\u0645.</p>`,
          cta: null,
          note: `<div style="margin-top:14px;font-weight:700;color:${DEEP};">${esc(t.securityCenter)}</div>`
        }),
        text: textLines([`${t.hello(name)}`, "\u062A\u0645 \u062A\u063A\u064A\u064A\u0631 \u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631 \u0627\u0644\u062E\u0627\u0635\u0629 \u0628\u062D\u0633\u0627\u0628\u0643 \u0641\u064A HAOMA Edu.", `\u0627\u0644\u0648\u0642\u062A: ${data.time || ""}`, `\u0627\u0644\u062C\u0647\u0627\u0632: ${data.device || ""}`, `\u0627\u0644\u0645\u0648\u0642\u0639: ${data.location || ""}`, "\u0625\u0630\u0627 \u0644\u0645 \u062A\u0643\u0646 \u0623\u0646\u062A\u060C \u0623\u0645\u0646 \u062D\u0633\u0627\u0628\u0643 \u0641\u0648\u0631\u0627\u064B.", t.securityCenter])
      } : {
        subject: "Password changed \u2014 HAOMA Edu",
        html: layout({
          lang: L,
          preheader: "Security notice: your password changed",
          title: "Password changed",
          body: `
          <p style="margin:0 0 12px;">${esc(t.hello(name))}</p>
          <p style="margin:0 0 12px;">The password of your HAOMA Edu account was changed successfully.</p>
          <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="width:100%;background:#f8f4fd;border:1px solid #e6d8f5;border-radius:10px;margin:10px 0;font-size:14px;line-height:1.9;">
            <tr><td style="padding:10px 14px;"><b>Time:</b> ${esc(data.time || "")}</td></tr>
            <tr><td style="padding:0 14px 10px;"><b>Device:</b> ${esc(data.device || "Unknown")}</td></tr>
            <tr><td style="padding:0 14px 12px;"><b>Approximate location:</b> ${esc(data.location || "Unknown")}</td></tr>
          </table>
          <p style="margin:0 0 12px;">If this was you, no action is needed.</p>
          <p style="margin:0;">If it was not you, secure your account now and contact support.</p>`,
          cta: null,
          note: `<div style="margin-top:14px;font-weight:700;color:${DEEP};">${esc(t.securityCenter)}</div>`
        }),
        text: textLines([`${t.hello(name)}`, "Your HAOMA Edu password was changed.", `Time: ${data.time || ""}`, `Device: ${data.device || ""}`, `Location: ${data.location || ""}`, t.securityCenter])
      };
    case "reactivation":
      return L === "ar" ? {
        subject: "\u0627\u0634\u062A\u0642\u0646\u0627 \u0625\u0644\u064A\u0643 \u2014 \u062D\u0633\u0627\u0628\u0643 \u0641\u064A HAOMA Edu \u0628\u0627\u0646\u062A\u0638\u0627\u0631\u0643",
        html: layout({
          lang: L,
          preheader: "\u0645\u0631 \u0648\u0642\u062A \u0645\u0646\u0630 \u0622\u062E\u0631 \u0627\u0633\u062A\u062E\u062F\u0627\u0645 \u0644\u0643 \u0644\u0644\u0645\u0646\u0635\u0629",
          title: "\u0631\u0633\u0627\u0644\u0629 \u062A\u0646\u0634\u064A\u0637 \u0627\u0644\u062D\u0633\u0627\u0628 \u063A\u064A\u0631 \u0627\u0644\u0646\u0634\u0637",
          body: `
          <p style="margin:0 0 12px;">${esc(t.hello(name))}</p>
          <p style="margin:0 0 12px;">\u0645\u0631 \u0648\u0642\u062A \u0645\u0646\u0630 \u0622\u062E\u0631 \u0627\u0633\u062A\u062E\u062F\u0627\u0645 \u0644\u0643 \u0644\u0645\u0646\u0635\u0629 HAOMA Edu.</p>
          <p style="margin:0 0 12px;">\u0646\u0648\u062F \u062A\u0630\u0643\u064A\u0631\u0643 \u0628\u0623\u0646 \u062D\u0633\u0627\u0628\u0643 \u0644\u0627 \u064A\u0632\u0627\u0644 \u0645\u062A\u0627\u062D\u0627\u064B\u060C \u0648\u064A\u0645\u0643\u0646\u0643 \u0627\u0644\u0639\u0648\u062F\u0629 \u0644\u0645\u062A\u0627\u0628\u0639\u0629 \u0623\u0639\u0645\u0627\u0644\u0643 \u0648\u0625\u062F\u0627\u0631\u0629 \u0645\u062F\u0631\u0633\u062A\u0643 \u0645\u0646 \u0645\u0643\u0627\u0646 \u0648\u0627\u062D\u062F.</p>
          <p style="margin:0;font-weight:700;color:${DEEP};">\u0627\u0644\u0639\u0648\u062F\u0629 \u0625\u0644\u0649 \u062D\u0633\u0627\u0628\u0643:</p>`,
          cta: url ? { url, label: "\u0627\u0644\u0639\u0648\u062F\u0629 \u0625\u0644\u0649 \u062D\u0633\u0627\u0628\u0643" } : null,
          note: `<div style="margin-top:14px;">\u064A\u0633\u0639\u062F\u0646\u0627 \u0627\u0633\u062A\u0645\u0631\u0627\u0631 \u0631\u062D\u0644\u062A\u0643 \u0645\u0639 HAOMA Edu.<br>${esc(t.team)}</div>`
        }),
        text: textLines([`${t.hello(name)}`, "\u0645\u0631 \u0648\u0642\u062A \u0645\u0646\u0630 \u0622\u062E\u0631 \u0627\u0633\u062A\u062E\u062F\u0627\u0645 \u0644\u0643 \u0644\u0645\u0646\u0635\u0629 HAOMA Edu. \u062D\u0633\u0627\u0628\u0643 \u0644\u0627 \u064A\u0632\u0627\u0644 \u0645\u062A\u0627\u062D\u0627\u064B.", url, t.team])
      } : {
        subject: "We miss you \u2014 your HAOMA Edu account is waiting",
        html: layout({
          lang: L,
          preheader: "It has been a while since your last visit",
          title: "Your account is still here",
          body: `
          <p style="margin:0 0 12px;">${esc(t.hello(name))}</p>
          <p style="margin:0 0 12px;">It has been a while since you last used HAOMA Edu.</p>
          <p style="margin:0 0 12px;">Your account is still available. Come back and manage your school from one place.</p>`,
          cta: url ? { url, label: "Back to your account" } : null,
          note: `<div style="margin-top:14px;">${esc(t.team)}</div>`
        }),
        text: textLines([`${t.hello(name)}`, "It has been a while since you last used HAOMA Edu. Your account is still active.", url, t.team])
      };
    case "newDevice":
      return L === "ar" ? {
        subject: "\u062A\u0633\u062C\u064A\u0644 \u062F\u062E\u0648\u0644 \u0645\u0646 \u062C\u0647\u0627\u0632 \u062C\u062F\u064A\u062F \u2014 HAOMA Edu",
        html: layout({
          lang: L,
          preheader: "\u062A\u0646\u0628\u064A\u0647 \u0623\u0645\u0646\u064A: \u062A\u0633\u062C\u064A\u0644 \u062F\u062E\u0648\u0644 \u062C\u062F\u064A\u062F",
          title: "\u062A\u0646\u0628\u064A\u0647 \u0623\u0645\u0646\u064A \u0639\u0646\u062F \u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u062F\u062E\u0648\u0644 \u0645\u0646 \u062C\u0647\u0627\u0632 \u062C\u062F\u064A\u062F",
          body: `
          <p style="margin:0 0 12px;">${esc(t.hello(name))}</p>
          <p style="margin:0 0 12px;">\u062A\u0645 \u0631\u0635\u062F \u062A\u0633\u062C\u064A\u0644 \u062F\u062E\u0648\u0644 \u062C\u062F\u064A\u062F \u0625\u0644\u0649 \u062D\u0633\u0627\u0628\u0643 \u0641\u064A HAOMA Edu.</p>
          <p style="margin:0 0 8px;font-weight:700;">\u062A\u0641\u0627\u0635\u064A\u0644 \u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u062F\u062E\u0648\u0644:</p>
          <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="width:100%;background:#f8f4fd;border:1px solid #e6d8f5;border-radius:10px;margin:6px 0 12px;font-size:14px;line-height:1.9;">
            <tr><td style="padding:10px 14px;"><b>\u0627\u0644\u062A\u0627\u0631\u064A\u062E \u0648\u0627\u0644\u0648\u0642\u062A:</b> ${esc(data.time || "")}</td></tr>
            <tr><td style="padding:0 14px 10px;"><b>\u0627\u0644\u062C\u0647\u0627\u0632 \u0648\u0627\u0644\u0645\u062A\u0635\u0641\u062D:</b> ${esc(data.device || "\u063A\u064A\u0631 \u0645\u0639\u0631\u0648\u0641")}</td></tr>
            <tr><td style="padding:0 14px 12px;"><b>\u0627\u0644\u0645\u0648\u0642\u0639 \u0627\u0644\u062A\u0642\u0631\u064A\u0628\u064A:</b> ${esc(data.location || "\u063A\u064A\u0631 \u0645\u0639\u0631\u0648\u0641")}</td></tr>
          </table>
          <p style="margin:0 0 12px;">\u0625\u0630\u0627 \u0643\u0646\u062A \u0623\u0646\u062A \u0645\u0646 \u0642\u0627\u0645 \u0628\u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u062F\u062E\u0648\u0644\u060C \u064A\u0645\u0643\u0646\u0643 \u062A\u062C\u0627\u0647\u0644 \u0647\u0630\u0627 \u0627\u0644\u0625\u0634\u0639\u0627\u0631.</p>
          <p style="margin:0;">\u0625\u0630\u0627 \u0644\u0645 \u062A\u062A\u0639\u0631\u0641 \u0639\u0644\u0649 \u0647\u0630\u0647 \u0627\u0644\u0639\u0645\u0644\u064A\u0629\u060C \u064A\u0631\u062C\u0649 \u062A\u063A\u064A\u064A\u0631 \u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631 \u0648\u0645\u0631\u0627\u062C\u0639\u0629 \u0623\u0645\u0627\u0646 \u062D\u0633\u0627\u0628\u0643 \u0641\u0648\u0631\u0627\u064B.</p>`,
          cta: null,
          note: `<div style="margin-top:14px;font-weight:700;color:${DEEP};">${esc(t.securityCenter)}</div>`
        }),
        text: textLines([`${t.hello(name)}`, "\u062A\u0645 \u0631\u0635\u062F \u062A\u0633\u062C\u064A\u0644 \u062F\u062E\u0648\u0644 \u062C\u062F\u064A\u062F \u0625\u0644\u0649 \u062D\u0633\u0627\u0628\u0643 \u0641\u064A HAOMA Edu.", `\u0627\u0644\u0648\u0642\u062A: ${data.time || ""}`, `\u0627\u0644\u062C\u0647\u0627\u0632: ${data.device || ""}`, `\u0627\u0644\u0645\u0648\u0642\u0639: ${data.location || ""}`, "\u0625\u0630\u0627 \u0644\u0645 \u062A\u0643\u0646 \u0623\u0646\u062A \u0641\u063A\u064A\u0651\u0631 \u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631 \u0641\u0648\u0631\u0627\u064B.", t.securityCenter])
      } : {
        subject: "New device sign-in \u2014 HAOMA Edu",
        html: layout({
          lang: L,
          preheader: "Security alert: new sign-in",
          title: "New sign-in to your account",
          body: `
          <p style="margin:0 0 12px;">${esc(t.hello(name))}</p>
          <p style="margin:0 0 12px;">A new sign-in to your HAOMA Edu account was detected.</p>
          <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="width:100%;background:#f8f4fd;border:1px solid #e6d8f5;border-radius:10px;margin:10px 0;font-size:14px;line-height:1.9;">
            <tr><td style="padding:10px 14px;"><b>Date and time:</b> ${esc(data.time || "")}</td></tr>
            <tr><td style="padding:0 14px 10px;"><b>Device and browser:</b> ${esc(data.device || "Unknown")}</td></tr>
            <tr><td style="padding:0 14px 12px;"><b>Approximate location:</b> ${esc(data.location || "Unknown")}</td></tr>
          </table>
          <p style="margin:0 0 12px;">If this was you, you can ignore this alert.</p>
          <p style="margin:0;">If you do not recognise this sign-in, change your password and review your account security now.</p>`,
          cta: null,
          note: `<div style="margin-top:14px;font-weight:700;color:${DEEP};">${esc(t.securityCenter)}</div>`
        }),
        text: textLines([`${t.hello(name)}`, "New sign-in to your HAOMA Edu account.", `Time: ${data.time || ""}`, `Device: ${data.device || ""}`, `Location: ${data.location || ""}`, t.securityCenter])
      };
    case "invite":
      return L === "ar" ? {
        subject: "\u062F\u0639\u0648\u0629 \u0644\u0644\u0627\u0646\u0636\u0645\u0627\u0645 \u0625\u0644\u0649 \u0645\u062F\u0631\u0633\u062A\u0643 \u0639\u0644\u0649 HAOMA Edu",
        html: layout({
          lang: L,
          preheader: "\u0644\u0642\u062F \u062A\u0645\u062A \u062F\u0639\u0648\u062A\u0643 \u0644\u0625\u0646\u0634\u0627\u0621 \u062D\u0633\u0627\u0628\u0643",
          title: "\u062F\u0639\u0648\u0629 \u0644\u0644\u0627\u0646\u0636\u0645\u0627\u0645 \u0625\u0644\u0649 HAOMA Edu",
          body: `
          <p style="margin:0 0 12px;">${esc(t.hello(name))}</p>
          <p style="margin:0 0 12px;">\u062F\u0639\u0627\u0643 <b>${esc(data.inviter || "\u0645\u062F\u064A\u0631 \u0627\u0644\u0645\u062F\u0631\u0633\u0629")}</b> \u0644\u0644\u0627\u0646\u0636\u0645\u0627\u0645 \u0625\u0644\u0649 <b>${esc(data.org || "\u0627\u0644\u0645\u062F\u0631\u0633\u0629")}</b> \u0639\u0644\u0649 \u0645\u0646\u0635\u0629 HAOMA Edu.</p>
          <p style="margin:0 0 12px;">\u0627\u0636\u063A\u0637 \u0639\u0644\u0649 \u0627\u0644\u0631\u0627\u0628\u0637 \u0627\u0644\u062A\u0627\u0644\u064A \u0644\u062A\u0639\u064A\u064A\u0646 \u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631 \u0648\u062A\u0641\u0639\u064A\u0644 \u062D\u0633\u0627\u0628\u0643. \u0635\u0644\u0627\u062D\u064A\u0629 \u0627\u0644\u062F\u0639\u0648\u0629 7 \u0623\u064A\u0627\u0645.</p>`,
          cta: { url, label: "\u0642\u0628\u0648\u0644 \u0627\u0644\u062F\u0639\u0648\u0629 \u0648\u062A\u0639\u064A\u064A\u0646 \u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631" },
          note: `\u0625\u0630\u0627 \u0644\u0645 \u062A\u0643\u0646 \u062A\u062A\u0648\u0642\u0639 \u0647\u0630\u0647 \u0627\u0644\u062F\u0639\u0648\u0629\u060C \u064A\u0645\u0643\u0646\u0643 \u062A\u062C\u0627\u0647\u0644 \u0647\u0630\u0647 \u0627\u0644\u0631\u0633\u0627\u0644\u0629.`
        }),
        text: textLines([`${t.hello(name)}`, `\u062F\u0639\u0627\u0643 ${data.inviter || "\u0645\u062F\u064A\u0631 \u0627\u0644\u0645\u062F\u0631\u0633\u0629"} \u0644\u0644\u0627\u0646\u0636\u0645\u0627\u0645 \u0625\u0644\u0649 ${data.org || "\u0627\u0644\u0645\u062F\u0631\u0633\u0629"} \u0639\u0644\u0649 HAOMA Edu.`, url, "\u0635\u0644\u0627\u062D\u064A\u0629 \u0627\u0644\u062F\u0639\u0648\u0629 7 \u0623\u064A\u0627\u0645.", t.team])
      } : {
        subject: "You are invited to your school on HAOMA Edu",
        html: layout({
          lang: L,
          preheader: "You were invited to create your account",
          title: "Invitation to join HAOMA Edu",
          body: `
          <p style="margin:0 0 12px;">${esc(t.hello(name))}</p>
          <p style="margin:0 0 12px;"><b>${esc(data.inviter || "The school manager")}</b> invited you to join <b>${esc(data.org || "the school")}</b> on HAOMA Edu.</p>
          <p style="margin:0 0 12px;">Use the link below to set your password and activate your account. The invitation is valid for 7 days.</p>`,
          cta: { url, label: "Accept invitation" },
          note: "If you did not expect this invitation, you can ignore this email."
        }),
        text: textLines([`${t.hello(name)}`, `You were invited to join ${data.org || "the school"} on HAOMA Edu.`, url, "Valid for 7 days.", t.team])
      };
    case "subscription": {
      const plan = data.planLabel || data.plan || "";
      const ends = data.ends || "";
      const receipt = data.receipt || "";
      const ext = !!data.extended;
      return L === "ar" ? {
        subject: ext ? "\u062A\u0645 \u062A\u0645\u062F\u064A\u062F \u0627\u0634\u062A\u0631\u0627\u0643\u0643 \u2014 HAOMA Edu" : "\u062A\u0645 \u062A\u0641\u0639\u064A\u0644 \u0627\u0634\u062A\u0631\u0627\u0643\u0643 \u2014 HAOMA Edu",
        html: layout({
          lang: L,
          preheader: "\u062A\u0641\u0627\u0635\u064A\u0644 \u0627\u0634\u062A\u0631\u0627\u0643 \u0645\u062F\u0631\u0633\u062A\u0643 \u0641\u064A HAOMA Edu",
          title: ext ? "\u062A\u0645 \u062A\u0645\u062F\u064A\u062F \u0627\u0634\u062A\u0631\u0627\u0643\u0643" : "\u062A\u0645 \u062A\u0641\u0639\u064A\u0644 \u0627\u0634\u062A\u0631\u0627\u0643\u0643",
          body: `
          <p style="margin:0 0 12px;">${esc(t.hello(name))}</p>
          <p style="margin:0 0 12px;">${ext ? "\u062A\u0645 \u062A\u0645\u062F\u064A\u062F" : "\u062A\u0645 \u062A\u0641\u0639\u064A\u0644"} \u0627\u0634\u062A\u0631\u0627\u0643 \u0645\u062F\u0631\u0633\u0629 <b>${esc(data.org || "")}</b> \u0641\u064A \u0645\u0646\u0635\u0629 HAOMA Edu.</p>
          <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="width:100%;background:#f8f4fd;border:1px solid #e6d8f5;border-radius:10px;margin:10px 0;font-size:14px;line-height:1.9;">
            <tr><td style="padding:10px 14px;"><b>\u0627\u0644\u062E\u0637\u0629:</b> ${esc(plan)}</td></tr>
            <tr><td style="padding:0 14px 10px;"><b>\u062A\u0627\u0631\u064A\u062E \u0627\u0644\u0627\u0646\u062A\u0647\u0627\u0621:</b> ${esc(ends)}</td></tr>
            <tr><td style="padding:0 14px 12px;"><b>\u0645\u0631\u062C\u0639 \u0627\u0644\u0625\u064A\u0635\u0627\u0644:</b> ${esc(receipt || "\u2014")}</td></tr>
          </table>`,
          cta: url ? { url, label: "\u0641\u062A\u062D \u0627\u0644\u0645\u0646\u0635\u0629" } : null,
          note: "\u0627\u062D\u062A\u0641\u0638 \u0628\u0647\u0630\u0647 \u0627\u0644\u0631\u0633\u0627\u0644\u0629 \u0643\u0645\u0631\u062C\u0639 \u0644\u0644\u0627\u0634\u062A\u0631\u0627\u0643."
        }),
        text: textLines([`${t.hello(name)}`, `${ext ? "\u062A\u0645 \u062A\u0645\u062F\u064A\u062F" : "\u062A\u0645 \u062A\u0641\u0639\u064A\u0644"} \u0627\u0634\u062A\u0631\u0627\u0643 ${data.org || ""} \u0641\u064A HAOMA Edu.`, `\u0627\u0644\u062E\u0637\u0629: ${plan}`, `\u062A\u0627\u0631\u064A\u062E \u0627\u0644\u0627\u0646\u062A\u0647\u0627\u0621: ${ends}`, `\u0645\u0631\u062C\u0639 \u0627\u0644\u0625\u064A\u0635\u0627\u0644: ${receipt || "\u2014"}`, url, t.team])
      } : {
        subject: ext ? "Subscription extended \u2014 HAOMA Edu" : "Subscription activated \u2014 HAOMA Edu",
        html: layout({
          lang: L,
          preheader: "Your school subscription details",
          title: ext ? "Subscription extended" : "Subscription activated",
          body: `
          <p style="margin:0 0 12px;">${esc(t.hello(name))}</p>
          <p style="margin:0 0 12px;">The HAOMA Edu subscription for <b>${esc(data.org || "")}</b> was ${ext ? "extended" : "activated"}.</p>
          <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="width:100%;background:#f8f4fd;border:1px solid #e6d8f5;border-radius:10px;margin:10px 0;font-size:14px;line-height:1.9;">
            <tr><td style="padding:10px 14px;"><b>Plan:</b> ${esc(plan)}</td></tr>
            <tr><td style="padding:0 14px 10px;"><b>End date:</b> ${esc(ends)}</td></tr>
            <tr><td style="padding:0 14px 12px;"><b>Receipt reference:</b> ${esc(receipt || "\u2014")}</td></tr>
          </table>`,
          cta: url ? { url, label: "Open platform" } : null,
          note: "Keep this email as your subscription reference."
        }),
        text: textLines([`${t.hello(name)}`, `The HAOMA Edu subscription for ${data.org || ""} was ${ext ? "extended" : "activated"}.`, `Plan: ${plan}`, `End date: ${ends}`, `Receipt: ${receipt || "\u2014"}`, url, t.team])
      };
    }
    case "subEnding": {
      const days = Math.max(1, Number(data.days) || 1);
      const ends = data.ends || "";
      const plan = data.planLabel || data.plan || "";
      return L === "ar" ? {
        subject: `\u0627\u0634\u062A\u0631\u0627\u0643\u0643 \u0641\u064A HAOMA Edu \u064A\u0646\u062A\u0647\u064A \u062E\u0644\u0627\u0644 ${days} ${days === 1 ? "\u064A\u0648\u0645" : "\u0623\u064A\u0627\u0645"}`,
        html: layout({
          lang: L,
          preheader: "\u062A\u0630\u0643\u064A\u0631 \u0628\u0642\u0631\u0628 \u0627\u0646\u062A\u0647\u0627\u0621 \u0627\u0644\u0627\u0634\u062A\u0631\u0627\u0643",
          title: `\u0627\u0634\u062A\u0631\u0627\u0643\u0643 \u064A\u0646\u062A\u0647\u064A \u062E\u0644\u0627\u0644 ${days} ${days === 1 ? "\u064A\u0648\u0645" : "\u0623\u064A\u0627\u0645"}`,
          body: `
          <p style="margin:0 0 12px;">${esc(t.hello(name))}</p>
          <p style="margin:0 0 12px;">\u0646\u0630\u0643\u0651\u0631\u0643 \u0628\u0623\u0646 \u0627\u0634\u062A\u0631\u0627\u0643 \u0645\u062F\u0631\u0633\u0629 <b>${esc(data.org || "")}</b> \u0641\u064A HAOMA Edu (${esc(plan)}) \u0633\u064A\u0646\u062A\u0647\u064A \u0628\u062A\u0627\u0631\u064A\u062E <b>${esc(ends)}</b>.</p>
          <p style="margin:0 0 12px;">\u062C\u062F\u0651\u062F \u0627\u0644\u0627\u0634\u062A\u0631\u0627\u0643 \u0645\u0628\u0643\u0631\u0627\u064B \u0644\u062A\u0633\u062A\u0645\u0631 \u0641\u064A \u0625\u062F\u0627\u0631\u0629 \u0627\u0644\u062C\u062F\u0648\u0644 \u0627\u0644\u0627\u0645\u062A\u062D\u0627\u0646\u064A \u0648\u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A \u062F\u0648\u0646 \u0627\u0646\u0642\u0637\u0627\u0639.</p>`,
          cta: url ? { url, label: "\u062A\u062C\u062F\u064A\u062F \u0627\u0644\u0627\u0634\u062A\u0631\u0627\u0643" } : null,
          note: "\u0625\u0630\u0627 \u0643\u0627\u0646 \u0627\u0634\u062A\u0631\u0627\u0643\u0643 \u0642\u062F \u062C\u064F\u062F\u0651\u062F \u0628\u0627\u0644\u0641\u0639\u0644 \u0641\u062A\u062C\u0627\u0647\u0644 \u0647\u0630\u0647 \u0627\u0644\u0631\u0633\u0627\u0644\u0629."
        }),
        text: textLines([`${t.hello(name)}`, `\u0627\u0634\u062A\u0631\u0627\u0643 ${data.org || ""} \u0641\u064A HAOMA Edu (${plan}) \u0633\u064A\u0646\u062A\u0647\u064A \u0628\u062A\u0627\u0631\u064A\u062E ${ends}.`, `\u0627\u0644\u0645\u062A\u0628\u0642\u064A: ${days} \u064A\u0648\u0645.`, url, t.team])
      } : {
        subject: `Your HAOMA Edu subscription ends in ${days} day${days === 1 ? "" : "s"}`,
        html: layout({
          lang: L,
          preheader: "Your subscription is about to end",
          title: `Your subscription ends in ${days} day${days === 1 ? "" : "s"}`,
          body: `
          <p style="margin:0 0 12px;">${esc(t.hello(name))}</p>
          <p style="margin:0 0 12px;">The HAOMA Edu subscription for <b>${esc(data.org || "")}</b> (${esc(plan)}) ends on <b>${esc(ends)}</b>.</p>
          <p style="margin:0 0 12px;">Renew early to keep your school running without interruption.</p>`,
          cta: url ? { url, label: "Renew subscription" } : null,
          note: "If you already renewed, ignore this email."
        }),
        text: textLines([`${t.hello(name)}`, `The subscription for ${data.org || ""} (${plan}) ends on ${ends}.`, `Days left: ${days}.`, url, t.team])
      };
    }
    case "subExpired": {
      const ends = data.ends || "";
      return L === "ar" ? {
        subject: "\u0627\u0646\u062A\u0647\u0649 \u0627\u0634\u062A\u0631\u0627\u0643\u0643 \u0641\u064A HAOMA Edu",
        html: layout({
          lang: L,
          preheader: "\u0627\u0646\u062A\u0647\u0649 \u0627\u0634\u062A\u0631\u0627\u0643 \u0645\u062F\u0631\u0633\u062A\u0643",
          title: "\u0627\u0646\u062A\u0647\u0649 \u0627\u0634\u062A\u0631\u0627\u0643\u0643 \u0641\u064A HAOMA Edu",
          body: `
          <p style="margin:0 0 12px;">${esc(t.hello(name))}</p>
          <p style="margin:0 0 12px;">\u0627\u0646\u062A\u0647\u0649 \u0627\u0634\u062A\u0631\u0627\u0643 \u0645\u062F\u0631\u0633\u0629 <b>${esc(data.org || "")}</b> \u0641\u064A HAOMA Edu \u0628\u062A\u0627\u0631\u064A\u062E <b>${esc(ends)}</b>.</p>
          <p style="margin:0 0 12px;">\u0628\u064A\u0627\u0646\u0627\u062A \u0645\u062F\u0631\u0633\u062A\u0643 \u062A\u0628\u0642\u0649 \u0645\u062D\u0641\u0648\u0638\u0629 \u0639\u0644\u0649 \u062C\u0647\u0627\u0632\u0643 \u0648\u064A\u0645\u0643\u0646\u0643 \u0639\u0631\u0636\u0647\u0627 \u0648\u062A\u0646\u0632\u064A\u0644\u0647\u0627 \u0641\u064A \u0623\u064A \u0648\u0642\u062A. \u062C\u062F\u0651\u062F \u0627\u0644\u0627\u0634\u062A\u0631\u0627\u0643 \u0644\u0627\u0633\u062A\u0626\u0646\u0627\u0641 \u0627\u0644\u062A\u0639\u062F\u064A\u0644 \u0648\u0627\u0644\u0625\u0646\u0634\u0627\u0621 \u0648\u0627\u0644\u0637\u0628\u0627\u0639\u0629.</p>`,
          cta: url ? { url, label: "\u062A\u062C\u062F\u064A\u062F \u0627\u0644\u0627\u0634\u062A\u0631\u0627\u0643" } : null,
          note: "\u0644\u0645 \u0646\u0641\u0642\u062F \u0623\u064A \u0628\u064A\u0627\u0646\u0627\u062A\u060C \u0643\u0644 \u0634\u064A\u0621 \u0628\u0627\u0646\u062A\u0638\u0627\u0631 \u0639\u0648\u062F\u062A\u0643."
        }),
        text: textLines([`${t.hello(name)}`, `\u0627\u0646\u062A\u0647\u0649 \u0627\u0634\u062A\u0631\u0627\u0643 ${data.org || ""} \u0641\u064A HAOMA Edu \u0628\u062A\u0627\u0631\u064A\u062E ${ends}.`, "\u0628\u064A\u0627\u0646\u0627\u062A\u0643 \u0645\u062D\u0641\u0648\u0638\u0629 \u0639\u0644\u0649 \u062C\u0647\u0627\u0632\u0643. \u062C\u062F\u0651\u062F \u0627\u0644\u0627\u0634\u062A\u0631\u0627\u0643 \u0644\u0627\u0633\u062A\u0626\u0646\u0627\u0641 \u0627\u0644\u0639\u0645\u0644.", url, t.team])
      } : {
        subject: "Your HAOMA Edu subscription has expired",
        html: layout({
          lang: L,
          preheader: "Your school subscription expired",
          title: "Your HAOMA Edu subscription has expired",
          body: `
          <p style="margin:0 0 12px;">${esc(t.hello(name))}</p>
          <p style="margin:0 0 12px;">The HAOMA Edu subscription for <b>${esc(data.org || "")}</b> expired on <b>${esc(ends)}</b>.</p>
          <p style="margin:0 0 12px;">Your school data stays on your device. Renew the subscription to resume editing and printing.</p>`,
          cta: url ? { url, label: "Renew subscription" } : null,
          note: "No data was lost. Everything is waiting for you."
        }),
        text: textLines([`${t.hello(name)}`, `The subscription for ${data.org || ""} expired on ${ends}.`, "Your data stays on your device. Renew to resume.", url, t.team])
      };
    }
    case "roleChanged": {
      const role = data.role || "";
      const by = data.by || "";
      return L === "ar" ? {
        subject: "\u062A\u063A\u064A\u064A\u0631 \u062F\u0648\u0631\u0643 \u0641\u064A HAOMA Edu",
        html: layout({
          lang: L,
          preheader: "\u0625\u0634\u0639\u0627\u0631 \u0623\u0645\u0646\u064A: \u062A\u0645 \u062A\u063A\u064A\u064A\u0631 \u062F\u0648\u0631 \u062D\u0633\u0627\u0628\u0643",
          title: "\u062A\u0645 \u062A\u063A\u064A\u064A\u0631 \u062F\u0648\u0631\u0643 \u0641\u064A \u0627\u0644\u0645\u0646\u0635\u0629",
          body: `
          <p style="margin:0 0 12px;">${esc(t.hello(name))}</p>
          <p style="margin:0 0 12px;">\u062A\u0645 \u062A\u063A\u064A\u064A\u0631 \u062F\u0648\u0631 \u062D\u0633\u0627\u0628\u0643 \u0641\u064A \u0645\u062F\u0631\u0633\u0629 <b>${esc(data.org || "")}</b> \u0639\u0644\u0649 HAOMA Edu \u0625\u0644\u0649 <b>${esc(role)}</b>${by ? ` \u0628\u0648\u0627\u0633\u0637\u0629 ${esc(by)}` : ""}.</p>
          <p style="margin:0 0 12px;">\u0625\u0630\u0627 \u0644\u0645 \u062A\u0643\u0646 \u062A\u062A\u0648\u0642\u0639 \u0647\u0630\u0627 \u0627\u0644\u062A\u063A\u064A\u064A\u0631\u060C \u062A\u0648\u0627\u0635\u0644 \u0645\u0639 \u0645\u062F\u064A\u0631 \u0627\u0644\u0645\u062F\u0631\u0633\u0629 \u0623\u0648 \u0641\u0631\u064A\u0642 \u0627\u0644\u0623\u0645\u0627\u0646 \u0641\u0648\u0631\u0627\u064B.</p>`,
          cta: url ? { url, label: "\u0645\u0631\u0627\u062C\u0639\u0629 \u062D\u0633\u0627\u0628\u064A" } : null,
          note: `<div style="margin-top:14px;font-weight:700;color:${DEEP};">${esc(t.securityCenter)}</div>`
        }),
        text: textLines([`${t.hello(name)}`, `\u062A\u0645 \u062A\u063A\u064A\u064A\u0631 \u062F\u0648\u0631\u0643 \u0641\u064A \u0645\u062F\u0631\u0633\u0629 ${data.org || ""} \u0639\u0644\u0649 HAOMA Edu \u0625\u0644\u0649 ${role}.`, url, "\u0625\u0630\u0627 \u0644\u0645 \u062A\u0643\u0646 \u062A\u062A\u0648\u0642\u0639 \u0630\u0644\u0643 \u0641\u062A\u0648\u0627\u0635\u0644 \u0645\u0639 \u0627\u0644\u0625\u062F\u0627\u0631\u0629 \u0641\u0648\u0631\u0627\u064B.", t.securityCenter])
      } : {
        subject: "Your role changed \u2014 HAOMA Edu",
        html: layout({
          lang: L,
          preheader: "Security notice: your account role changed",
          title: "Your role was changed",
          body: `
          <p style="margin:0 0 12px;">${esc(t.hello(name))}</p>
          <p style="margin:0 0 12px;">Your role at <b>${esc(data.org || "")}</b> on HAOMA Edu was changed to <b>${esc(role)}</b>${by ? ` by ${esc(by)}` : ""}.</p>
          <p style="margin:0 0 12px;">If you did not expect this change, contact your school manager or the security team now.</p>`,
          cta: url ? { url, label: "Review my account" } : null,
          note: `<div style="margin-top:14px;font-weight:700;color:${DEEP};">${esc(t.securityCenter)}</div>`
        }),
        text: textLines([`${t.hello(name)}`, `Your role at ${data.org || ""} was changed to ${role}.`, url, "If unexpected, contact your manager now.", t.securityCenter])
      };
    }
    default:
      throw new Error("unknown email type: " + type);
  }
}
__name(renderEmail, "renderEmail");
var BUTTON_LINE = /^\[button:\s*(.+?)\]\((https?:\/\/[^\s)]+)\)\s*$/i;
function inlineFormat(escaped) {
  let s = escaped.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  s = s.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, (m, label, url) => `<a href="${url}" target="_blank" rel="noopener" style="color:${BRAND};text-decoration:underline;">${label}</a>`);
  return s;
}
__name(inlineFormat, "inlineFormat");
function formatBody(input) {
  const raw = String(input == null ? "" : input).replace(/\r\n?/g, "\n").trim().slice(0, 2e4);
  const lines = raw.split("\n");
  const htmlParts = [];
  const textParts = [];
  let para = [];
  const flush = /* @__PURE__ */ __name(() => {
    if (!para.length) return;
    const textBlock = para.join("\n").trim();
    if (textBlock) {
      const escLines = para.map((l) => inlineFormat(esc(l.trim())));
      htmlParts.push(`<p style="margin:0 0 14px;line-height:1.9;">${escLines.join("<br>")}</p>`);
      textParts.push(textBlock.replace(/\*\*([^*]+)\*\*/g, "$1").replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, "$1 ($2)"));
    }
    para = [];
  }, "flush");
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) {
      flush();
      continue;
    }
    const b = BUTTON_LINE.exec(trimmed);
    if (b) {
      flush();
      const label = b[1].trim(), url = b[2].trim();
      htmlParts.push(`<p style="margin:0 0 16px;text-align:center;"><a href="${esc(url)}" target="_blank" rel="noopener" style="display:inline-block;background:${BRAND};color:#ffffff;text-decoration:none;font-size:16px;font-weight:700;padding:13px 30px;border-radius:10px;">${esc(label)}</a></p>`);
      textParts.push(`${label}: ${url}`);
    } else {
      para.push(trimmed);
    }
  }
  flush();
  return { html: htmlParts.join("\n"), text: textParts.join("\n\n") };
}
__name(formatBody, "formatBody");
function renderAnnouncement({ subject, body, lang = "ar", unsubUrl = "" }) {
  const L = dict[lang] ? lang : "ar";
  const t = dict[L];
  const cleanSub = String(subject == null ? "" : subject).replace(/[\r\n\t]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 70);
  const fmt = formatBody(body);
  const html = layout({ lang: L, preheader: cleanSub, title: cleanSub, body: fmt.html, unsubUrl, isAnnouncement: true });
  const text = [cleanSub, "", fmt.text, "", unsubUrl ? `${t.unsub}: ${unsubUrl}` : "", "\u2014", t.team, t.footerNote].join("\n");
  return { subject: cleanSub, html, text };
}
__name(renderAnnouncement, "renderAnnouncement");
async function sendEmail(env, { to, type, lang = "ar", data = {}, from, replyTo }) {
  let rendered;
  try {
    rendered = renderEmail(type, lang, data);
  } catch (e) {
    await (await Promise.resolve().then(() => (init_store(), store_exports))).logMail(env, { to, type, lang, status: "failed", error: "template: " + e.message });
    try {
      await (await Promise.resolve().then(() => (init_emailstore(), emailstore_exports))).addEmailLog(env, { to_addr: to, kind: "transactional", template: type, subject: "", status: "failed", error: "template: " + e.message });
    } catch {
    }
    return false;
  }
  const { sendMail: sendMail2 } = await Promise.resolve().then(() => (init_mail(), mail_exports));
  const res = await sendMail2(env, {
    to,
    subject: rendered.subject,
    html: rendered.html,
    text: rendered.text,
    kind: "transactional",
    template: type,
    schoolId: data.orgId || "",
    from,
    replyTo
  });
  return res.ok;
}
__name(sendEmail, "sendEmail");

// src/worker.js
init_emailstore();

// src/emailcenter.js
init_store();
init_crypto();
init_mail();
init_emailstore();
var BATCH_SIZE = 50;
var STOP_AFTER_ERRORS = 5;
var MAX_ATTEMPTS = 3;
var BATCH_DELAY_MS = 1e3;
var REMINDER_MILESTONES = [1, 7, 14];
var DAILY_CAP_DEFAULT = 500;
var DAY = 864e5;
var baseUrl = /* @__PURE__ */ __name((env) => String(env.APP_URL || "https://edu.haoma.ly").replace(/\/$/, ""), "baseUrl");
function fmtDate(ts) {
  const d = new Date(ts);
  if (isNaN(d.getTime())) return "";
  try {
    return d.toLocaleDateString("ar-LY", { dateStyle: "long", timeZone: "Africa/Tripoli" });
  } catch {
    return d.toISOString().slice(0, 10);
  }
}
__name(fmtDate, "fmtDate");
function planLabel(plan) {
  const p = String(plan || "").toLowerCase();
  if (p === "term" || p === "season") return "\u0641\u0635\u0644 \u0648\u0627\u062D\u062F";
  if (p === "year" || p === "annual" || p === "yearly") return "\u0633\u0646\u0648\u064A\u0629";
  if (p === "three" || p === "3years") return "3 \u0633\u0646\u0648\u0627\u062A";
  return String(plan || "\u2014");
}
__name(planLabel, "planLabel");
function toMs(v) {
  if (!v) return 0;
  if (typeof v === "number") return v < 1e12 ? v * 1e3 : v;
  const n = Number(v);
  if (Number.isFinite(n) && String(v).trim() !== "") return n < 1e12 ? n * 1e3 : n;
  const t = Date.parse(String(v));
  return Number.isNaN(t) ? 0 : t;
}
__name(toMs, "toMs");
async function listSchools(env) {
  const orgs = await listValues(env, "idn:org:", 5e3, false);
  let legacy = [];
  try {
    legacy = await listValues(env, "req:", 5e3, false);
  } catch {
    legacy = [];
  }
  const approved = legacy.filter((r) => r && r.status === "approved" && r.until);
  const out = [];
  for (const o of orgs) {
    const email = normEmail(o.ownerEmail || "");
    if (!email || !isValidEmail(email)) continue;
    let ends = toMs(o.ends || o.subscriptionEnds || o.planEnds || 0);
    let plan = o.plan || "";
    if (!ends) {
      const match = approved.filter((r) => normEmail(r.user || "") === email).sort((a, b) => toMs(b.until) - toMs(a.until))[0];
      if (match) {
        ends = toMs(match.until);
        plan = match.plan || plan;
      }
    }
    out.push({
      schoolId: String(o.id || ""),
      name: String(o.name || ""),
      email,
      status: String(o.status || "active"),
      ends,
      plan,
      created: toMs(o.createdAt)
    });
  }
  return out.sort((a, b) => b.created - a.created);
}
__name(listSchools, "listSchools");
var isActive = /* @__PURE__ */ __name((s, now) => (s.status === "active" || !s.status) && (s.ends ? s.ends > now : true), "isActive");
function filterAudience(schools, audience, now = Date.now()) {
  const a = audience && typeof audience === "object" ? audience : { type: String(audience || "all") };
  const type = String(a.type || "all").toLowerCase();
  let picked;
  if (type === "all") picked = schools.slice();
  else if (type === "active") picked = schools.filter((s) => isActive(s, now));
  else if (type === "expiring") {
    const days = Math.min(365, Math.max(1, Number(a.days) || 14));
    picked = schools.filter((s) => s.status !== "suspended" && s.ends && s.ends > now && s.ends - now <= days * DAY);
  } else if (type === "expired") picked = schools.filter((s) => s.ends && s.ends <= now);
  else if (type === "one") {
    const q = String(a.school || a.q || "").trim().toLowerCase();
    picked = !q ? [] : schools.filter((s) => s.email === q || s.name.toLowerCase().includes(q));
  } else if (type === "list") {
    const raw = Array.isArray(a.emails) ? a.emails : String(a.emails || "").split(/[\s,;]+/);
    const set = new Set(raw.map((e) => normEmail(e)).filter(Boolean));
    picked = schools.filter((s) => set.has(s.email));
  } else {
    picked = [];
  }
  const seen = /* @__PURE__ */ new Set();
  return picked.filter((s) => {
    if (!isValidEmail(s.email) || seen.has(s.email)) return false;
    seen.add(s.email);
    return true;
  });
}
__name(filterAudience, "filterAudience");
async function selectAudience(env, audience, now = Date.now()) {
  const schools = await listSchools(env);
  return filterAudience(schools, audience, now);
}
__name(selectAudience, "selectAudience");
function describeAudience(audience) {
  const a = audience && typeof audience === "object" ? audience : {};
  switch (String(a.type || "all")) {
    case "active":
      return "\u0627\u0644\u0645\u0634\u062A\u0631\u0643\u0648\u0646 \u0627\u0644\u0646\u0634\u0637\u0648\u0646";
    case "expiring":
      return `\u0627\u0634\u062A\u0631\u0627\u0643\u0627\u062A \u062A\u0646\u062A\u0647\u064A \u062E\u0644\u0627\u0644 ${Number(a.days) || 14} \u064A\u0648\u0645\u0627\u064B`;
    case "expired":
      return "\u0627\u0644\u0627\u0634\u062A\u0631\u0627\u0643\u0627\u062A \u0627\u0644\u0645\u0646\u062A\u0647\u064A\u0629";
    case "one":
      return `\u0645\u062F\u0631\u0633\u0629 \u0645\u062D\u062F\u062F\u0629: ${String(a.school || "").slice(0, 80)}`;
    case "list":
      return "\u0642\u0627\u0626\u0645\u0629 \u0645\u062E\u062A\u0627\u0631\u0629";
    default:
      return "\u0643\u0644 \u0627\u0644\u0645\u062F\u0627\u0631\u0633";
  }
}
__name(describeAudience, "describeAudience");
async function getUnsubSecret(env) {
  if (env.UNSUB_SECRET) return String(env.UNSUB_SECRET);
  if (env.ADMIN_KEY) return String(env.ADMIN_KEY);
  try {
    const h = await env.SCHOOL.get("admin:hash");
    if (h) return String(h);
  } catch {
  }
  return "haoma-edu-unsubscribe-v1";
}
__name(getUnsubSecret, "getUnsubSecret");
async function hmacB64u(secret, data) {
  const key = await crypto.subtle.importKey("raw", te.encode(String(secret)), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, te.encode(data));
  return b64u(sig);
}
__name(hmacB64u, "hmacB64u");
async function signUnsub(secret, { schoolId = "", email }) {
  const payload = b64u(te.encode(JSON.stringify({ s: String(schoolId || ""), e: normEmail(email), t: Math.floor(Date.now() / 1e3) })));
  return payload + "." + await hmacB64u(secret, payload);
}
__name(signUnsub, "signUnsub");
async function verifyUnsub(secret, token) {
  if (!token || typeof token !== "string" || token.length > 1024) return null;
  const dot = token.indexOf(".");
  if (dot <= 0 || dot !== token.lastIndexOf(".")) return null;
  const payload = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  if (!sig) return null;
  const expect = await hmacB64u(secret, payload);
  if (!safeEqualStr(sig, expect)) return null;
  try {
    const o = JSON.parse(new TextDecoder().decode(ub64u(payload)));
    if (!o || !isValidEmail(normEmail(o.e))) return null;
    return { schoolId: String(o.s || ""), email: normEmail(o.e), iat: Number(o.t) || 0 };
  } catch {
    return null;
  }
}
__name(verifyUnsub, "verifyUnsub");
function unsubscribeUrl(env, token) {
  return `${baseUrl(env)}/api/email/unsubscribe?t=${encodeURIComponent(token)}`;
}
__name(unsubscribeUrl, "unsubscribeUrl");
async function unsubscribe(env, token) {
  const secret = await getUnsubSecret(env);
  const rec = await verifyUnsub(secret, token);
  if (!rec) return { ok: false };
  if (rec.schoolId) await setPrefs(env, rec.schoolId, 0);
  await setSuppressed(env, rec.email, rec.schoolId);
  return { ok: true, ...rec };
}
__name(unsubscribe, "unsubscribe");
function validateCompose({ subject, body }) {
  const errors = [];
  const rawSub = String(subject == null ? "" : subject);
  if (/[\r\n]/.test(rawSub)) errors.push("\u0645\u0648\u0636\u0648\u0639 \u0627\u0644\u0631\u0633\u0627\u0644\u0629 \u0644\u0627 \u064A\u0645\u0643\u0646 \u0623\u0646 \u064A\u062D\u062A\u0648\u064A \u0639\u0644\u0649 \u0623\u0633\u0637\u0631 \u062C\u062F\u064A\u062F\u0629.");
  const clean = cleanSubject(rawSub, 70);
  if (!clean) errors.push("\u0627\u0643\u062A\u0628 \u0645\u0648\u0636\u0648\u0639 \u0627\u0644\u0631\u0633\u0627\u0644\u0629.");
  else if (rawSub.trim().length > 70) errors.push("\u0645\u0648\u0636\u0648\u0639 \u0627\u0644\u0631\u0633\u0627\u0644\u0629 \u064A\u062C\u0628 \u0623\u0644\u0627 \u064A\u062A\u062C\u0627\u0648\u0632 70 \u062D\u0631\u0641\u0627\u064B.");
  const b = String(body == null ? "" : body);
  if (!b.trim()) errors.push("\u0627\u0643\u062A\u0628 \u0646\u0635 \u0627\u0644\u0631\u0633\u0627\u0644\u0629.");
  else if (b.length > 2e4) errors.push("\u0646\u0635 \u0627\u0644\u0631\u0633\u0627\u0644\u0629 \u0637\u0648\u064A\u0644 \u062C\u062F\u0627\u064B (\u0627\u0644\u062D\u062F 20000 \u062D\u0631\u0641).");
  return errors;
}
__name(validateCompose, "validateCompose");
function bodyFragment(html) {
  const m = /<body[^>]*>([\s\S]*)<\/body>/i.exec(html);
  return m ? m[1] : html;
}
__name(bodyFragment, "bodyFragment");
async function previewBroadcast(env, { subject, body, lang = "ar" }) {
  const errors = validateCompose({ subject, body });
  if (errors.length) return { ok: false, error: errors[0], errors };
  const rendered = renderAnnouncement({
    subject: cleanSubject(subject, 70),
    body,
    lang: lang === "en" ? "en" : "ar",
    unsubUrl: `${baseUrl(env)}/api/email/unsubscribe?t=preview`
  });
  return { ok: true, subject: rendered.subject, html: rendered.html, fragment: bodyFragment(rendered.html), text: rendered.text };
}
__name(previewBroadcast, "previewBroadcast");
async function sendTest(env, { subject, body, lang = "ar", to = "", secret }) {
  const errors = validateCompose({ subject, body });
  if (errors.length) return { ok: false, error: errors[0], errors };
  const own = normEmail(env.ADMIN_EMAIL || "");
  const addr = normEmail(to || own);
  if (!isValidEmail(addr)) return { ok: false, error: "\u0644\u0645 \u064A\u064F\u0636\u0628\u0637 \u0628\u0631\u064A\u062F \u0627\u0644\u0625\u062F\u0627\u0631\u0629 ADMIN_EMAIL. \u0623\u0636\u0641\u0647 \u0641\u064A \u0645\u062A\u063A\u064A\u0631\u0627\u062A \u0627\u0644\u0639\u0627\u0645\u0644." };
  if (own && addr !== own) return { ok: false, error: "\u064A\u0645\u0643\u0646 \u0625\u0631\u0633\u0627\u0644 \u0627\u0644\u0631\u0633\u0627\u0644\u0629 \u0627\u0644\u062A\u062C\u0631\u064A\u0628\u064A\u0629 \u0625\u0644\u0649 \u0628\u0631\u064A\u062F \u0627\u0644\u0625\u062F\u0627\u0631\u0629 \u0641\u0642\u0637." };
  const s = secret || await getUnsubSecret(env);
  const token = await signUnsub(s, { schoolId: "", email: addr });
  const url = unsubscribeUrl(env, token);
  const rendered = renderAnnouncement({ subject: cleanSubject(subject, 70), body, lang: lang === "en" ? "en" : "ar", unsubUrl: url });
  const reply = replyToAddress(env);
  const headers = {
    "List-Unsubscribe": `<${url}>, <mailto:${reply}?subject=unsubscribe>`,
    "List-Unsubscribe-Post": "List-Unsubscribe=One-Click"
  };
  const res = await sendMail(env, {
    to: addr,
    subject: rendered.subject,
    html: rendered.html,
    text: rendered.text,
    kind: "transactional",
    template: "test",
    headers,
    replyTo: env.MAIL_REPLY_TO || void 0
  });
  return { ...res, to: addr };
}
__name(sendTest, "sendTest");
function publicBatch(b) {
  if (!b) return null;
  const pending = Math.max(0, (b.total || 0) - (b.sent || 0) - (b.failed || 0) - (b.skipped || 0));
  const queued = b.state === "queued" || b.state === "running" ? pending : 0;
  return {
    id: b.id,
    subject: b.subject,
    audience: b.audience,
    total: b.total || 0,
    sent: b.sent || 0,
    failed: b.failed || 0,
    skipped: b.skipped || 0,
    queued,
    state: b.state,
    created: b.created,
    updated: b.updated || 0,
    created_by: b.created_by || "",
    lastError: b.lastError || "",
    lastCode: b.lastCode || "",
    stoppedReason: b.stoppedReason || ""
  };
}
__name(publicBatch, "publicBatch");
function splitIntoBatches(items, size = BATCH_SIZE) {
  const out = [];
  const n = Math.max(1, Math.floor(size));
  for (let i = 0; i < items.length; i += n) out.push(items.slice(i, i + n));
  return out;
}
__name(splitIntoBatches, "splitIntoBatches");
function backoffMs(attempt) {
  const a = Math.max(1, Number(attempt) || 1);
  return Math.min(15 * 60 * 1e3, 1e3 * 2 ** (a - 1));
}
__name(backoffMs, "backoffMs");
async function buildBroadcastMessage(env, batch, recipient, secret) {
  const token = await signUnsub(secret, { schoolId: recipient.schoolId || "", email: recipient.to });
  const url = unsubscribeUrl(env, token);
  const rendered = renderAnnouncement({ subject: batch.subject, body: batch.body, lang: batch.lang, unsubUrl: url });
  const reply = replyToAddress(env);
  const headers = {
    "List-Unsubscribe": `<${url}>, <mailto:${reply}?subject=unsubscribe>`,
    "List-Unsubscribe-Post": "List-Unsubscribe=One-Click"
  };
  return { ...rendered, headers, unsubscribeUrl: url };
}
__name(buildBroadcastMessage, "buildBroadcastMessage");
async function enqueueBatch(env, batch, recipients) {
  if (env.EMAIL_QUEUE && typeof env.EMAIL_QUEUE.sendBatch === "function") {
    const indexed = recipients.map((r, i) => ({ ...r, i }));
    for (const chunk of splitIntoBatches(indexed, BATCH_SIZE)) {
      await env.EMAIL_QUEUE.sendBatch(chunk.map((r) => ({ body: { batchId: batch.id, i: r.i } })), { delaySeconds: 1 });
    }
    return { queued: true, via: "queue" };
  }
  return { queued: false, via: "inline" };
}
__name(enqueueBatch, "enqueueBatch");
async function startBroadcast(env, { subject, body, lang = "ar", audience, createdBy = "admin", confirm = false, now = Date.now() }) {
  const errors = validateCompose({ subject, body });
  if (errors.length) return { ok: false, error: errors[0], errors };
  if (confirm !== true) return { ok: false, error: "\u064A\u0644\u0632\u0645 \u062A\u0623\u0643\u064A\u062F \u0627\u0644\u0625\u0631\u0633\u0627\u0644 \u0623\u0648\u0644\u0627\u064B." };
  const cleanSub = cleanSubject(subject, 70);
  const recipients = await selectAudience(env, audience, now);
  if (!recipients.length) return { ok: false, error: "\u0644\u0627 \u064A\u0648\u062C\u062F \u0645\u0633\u062A\u0644\u0645\u0648\u0646 \u0645\u0637\u0627\u0628\u0642\u0648\u0646 \u0644\u0647\u0630\u0647 \u0627\u0644\u0641\u0626\u0629." };
  const cap = Number(env.DAILY_CAP) || DAILY_CAP_DEFAULT;
  const today = await todaySentCount(env, now);
  if (today >= cap) return { ok: false, code: "daily_cap", error: `\u062A\u0645 \u0628\u0644\u0648\u063A \u0627\u0644\u062D\u062F \u0627\u0644\u064A\u0648\u0645\u064A \u0644\u0644\u0625\u0631\u0633\u0627\u0644 (${cap} \u0631\u0633\u0627\u0644\u0629). \u062D\u0627\u0648\u0644 \u063A\u062F\u0627\u064B.` };
  if (recipients.length > cap - today) {
    return { ok: false, code: "daily_cap", error: `\u0639\u062F\u062F \u0627\u0644\u0645\u0633\u062A\u0644\u0645\u064A\u0646 (${recipients.length}) \u064A\u062A\u062C\u0627\u0648\u0632 \u0627\u0644\u062D\u062F \u0627\u0644\u064A\u0648\u0645\u064A \u0627\u0644\u0645\u062A\u0628\u0642\u064A (${cap - today} \u0631\u0633\u0627\u0644\u0629).` };
  }
  const active = await activeBatch(env);
  if (active) return { ok: false, code: "batch_active", error: "\u062A\u0648\u062C\u062F \u062D\u0645\u0644\u0629 \u0642\u064A\u062F \u0627\u0644\u0625\u0631\u0633\u0627\u0644 \u062D\u0627\u0644\u064A\u0627\u064B. \u0627\u0646\u062A\u0638\u0631 \u0627\u0646\u062A\u0647\u0627\u0621\u0647\u0627 \u0623\u0648 \u0623\u0644\u063A\u0650\u0647\u0627 \u0623\u0648\u0644\u0627\u064B." };
  const quota = await quotaUsage(env, now);
  const batch = await createBatch(env, {
    subject: cleanSub,
    body: String(body).slice(0, 2e4),
    lang: lang === "en" ? "en" : "ar",
    audience: describeAudience(audience),
    total: recipients.length,
    created_by: createdBy,
    recipients,
    now
  });
  const enq = await enqueueBatch(env, batch, recipients);
  return { ok: true, batch: publicBatch(batch), recipients: recipients.length, quota, transport: enq.via };
}
__name(startBroadcast, "startBroadcast");
async function recountBatch(env, batchId) {
  const b = await getBatch(env, batchId);
  if (!b) return null;
  const rs = await listBatchRecipients(env, batchId);
  b.sent = rs.filter((r) => r.status === "sent").length;
  b.failed = rs.filter((r) => r.status === "failed").length;
  b.skipped = rs.filter((r) => r.status === "skipped").length;
  if ((b.state === "queued" || b.state === "running") && !rs.some((r) => r.status === "pending" || r.status === "retrying")) b.state = "done";
  await putBatch(env, b);
  return b;
}
__name(recountBatch, "recountBatch");
async function processBatchChunk(env, batchId, { max = BATCH_SIZE, now = Date.now() } = {}) {
  const batch = await getBatch(env, batchId);
  if (!batch) return { ok: false, error: "\u0627\u0644\u062D\u0645\u0644\u0629 \u063A\u064A\u0631 \u0645\u0648\u062C\u0648\u062F\u0629" };
  if (batch.state !== "queued" && batch.state !== "running") {
    return { ok: true, batch: publicBatch(batch), processed: 0 };
  }
  if (batch.nextAt && batch.nextAt > now) return { ok: true, batch: publicBatch(batch), processed: 0, waiting: true };
  batch.state = "running";
  const all = await listBatchRecipients(env, batchId);
  const secret = await getUnsubSecret(env);
  let processed = 0;
  let scanned = 0;
  for (const r of all) {
    if (batch.state !== "running" || processed >= max || scanned++ > max * 5) break;
    if (r.status !== "pending" && !(r.status === "retrying" && (r.retryAt || 0) <= now)) continue;
    const fresh = await getBatch(env, batchId);
    if (!fresh || fresh.state === "cancelled" || fresh.state === "stopped") {
      batch.state = fresh ? fresh.state : "cancelled";
      break;
    }
    const msg = await buildBroadcastMessage(env, batch, r, secret);
    const res = await sendMail(env, {
      to: r.to,
      subject: msg.subject,
      html: msg.html,
      text: msg.text,
      kind: "announcement",
      template: "announcement",
      schoolId: r.schoolId,
      batchId,
      headers: msg.headers,
      replyTo: env.MAIL_REPLY_TO || void 0,
      skipLogMail: true
    });
    processed++;
    if (res.ok) {
      r.status = "sent";
      r.sentAt = now;
      r.error = "";
      r.code = "";
      batch.sent++;
      batch.consecutiveErrors = 0;
    } else if (res.code === "UNSUBSCRIBED") {
      r.status = "skipped";
      r.error = res.error;
      r.code = res.code;
      batch.skipped = (batch.skipped || 0) + 1;
    } else if (res.retryable && (r.attempts || 0) + 1 < MAX_ATTEMPTS) {
      r.attempts = (r.attempts || 0) + 1;
      r.status = "retrying";
      r.retryAt = now + backoffMs(r.attempts);
      r.error = res.error;
      r.code = res.code;
      batch.consecutiveErrors = (batch.consecutiveErrors || 0) + 1;
      batch.lastError = res.error;
      batch.lastCode = res.code;
    } else {
      r.status = "failed";
      r.attempts = (r.attempts || 0) + 1;
      r.error = res.error;
      r.code = res.code;
      batch.failed++;
      batch.consecutiveErrors = (batch.consecutiveErrors || 0) + 1;
      batch.lastError = res.error;
      batch.lastCode = res.code;
    }
    await putBatchRecipient(env, batchId, r);
    if (res.code === "E_RECIPIENT_PLAN_RESTRICTED" || res.status === "restricted" || (batch.consecutiveErrors || 0) >= STOP_AFTER_ERRORS) {
      batch.state = "stopped";
      batch.stoppedReason = res.code || batch.lastCode || "E_PROVIDER";
      batch.lastError = res.error || batch.lastError;
      break;
    }
  }
  if (batch.state === "running") {
    const remaining = all.some((r) => r.status === "pending" || r.status === "retrying");
    if (!remaining) batch.state = "done";
    else batch.nextAt = now + BATCH_DELAY_MS;
  }
  batch.updated = now;
  await putBatch(env, batch);
  return { ok: true, batch: publicBatch(batch), processed };
}
__name(processBatchChunk, "processBatchChunk");
async function cancelBatch(env, id, now = Date.now()) {
  const b = await getBatch(env, id);
  if (!b) return { ok: false, error: "\u0627\u0644\u062D\u0645\u0644\u0629 \u063A\u064A\u0631 \u0645\u0648\u062C\u0648\u062F\u0629" };
  if (b.state !== "queued" && b.state !== "running") return { ok: false, error: "\u0644\u0627 \u064A\u0645\u0643\u0646 \u0625\u0644\u063A\u0627\u0621 \u0627\u0644\u062D\u0645\u0644\u0629 \u0641\u064A \u062D\u0627\u0644\u062A\u0647\u0627 \u0627\u0644\u062D\u0627\u0644\u064A\u0629." };
  b.state = "cancelled";
  b.cancelledAt = now;
  b.updated = now;
  await putBatch(env, b);
  return { ok: true, batch: publicBatch(b) };
}
__name(cancelBatch, "cancelBatch");
async function batchDetail(env, id) {
  const b = await getBatch(env, id);
  if (!b) return null;
  const rs = await listBatchRecipients(env, id);
  return {
    batch: publicBatch(b),
    recipients: rs.map((r) => ({ i: r.i, to: r.to, school: r.school || "", schoolId: r.schoolId || "", status: r.status, error: r.error || "", code: r.code || "", attempts: r.attempts || 0, sentAt: r.sentAt || 0 }))
  };
}
__name(batchDetail, "batchDetail");
async function handleQueueBatch(batch, env) {
  let touched = /* @__PURE__ */ new Set();
  for (const msg of batch.messages) {
    const body = msg.body || {};
    const batchId = body.batchId, i = body.i;
    try {
      if (!batchId || i == null) {
        msg.ack();
        continue;
      }
      const b = await getBatch(env, batchId);
      if (!b || b.state === "cancelled" || b.state === "stopped" || b.state === "done") {
        msg.ack();
        continue;
      }
      const r = await getBatchRecipient(env, batchId, i);
      if (!r || r.status === "sent" || r.status === "failed" || r.status === "skipped") {
        msg.ack();
        continue;
      }
      const secret = await getUnsubSecret(env);
      const built = await buildBroadcastMessage(env, b, r, secret);
      const res = await sendMail(env, {
        to: r.to,
        subject: built.subject,
        html: built.html,
        text: built.text,
        kind: "announcement",
        template: "announcement",
        schoolId: r.schoolId,
        batchId,
        headers: built.headers,
        replyTo: env.MAIL_REPLY_TO || void 0,
        skipLogMail: true
      });
      touched.add(batchId);
      const fresh = await getBatch(env, batchId) || b;
      if (res.ok) {
        r.status = "sent";
        r.sentAt = Date.now();
        r.error = "";
        r.code = "";
        fresh.consecutiveErrors = 0;
        if (fresh.state === "queued") fresh.state = "running";
        await putBatchRecipient(env, batchId, r);
        msg.ack();
      } else if (res.code === "UNSUBSCRIBED") {
        r.status = "skipped";
        r.error = res.error;
        r.code = res.code;
        await putBatchRecipient(env, batchId, r);
        msg.ack();
      } else if (res.retryable && (r.attempts || 0) + 1 < MAX_ATTEMPTS) {
        r.attempts = (r.attempts || 0) + 1;
        r.status = "retrying";
        r.error = res.error;
        r.code = res.code;
        r.retryAt = Date.now() + backoffMs(r.attempts);
        fresh.consecutiveErrors = (fresh.consecutiveErrors || 0) + 1;
        fresh.lastError = res.error;
        fresh.lastCode = res.code;
        await putBatchRecipient(env, batchId, r);
        msg.retry({ delaySeconds: Math.min(300, Math.ceil(backoffMs(r.attempts) / 1e3)) });
      } else {
        r.status = "failed";
        r.attempts = (r.attempts || 0) + 1;
        r.error = res.error;
        r.code = res.code;
        fresh.consecutiveErrors = (fresh.consecutiveErrors || 0) + 1;
        fresh.lastError = res.error;
        fresh.lastCode = res.code;
        if (res.code === "E_RECIPIENT_PLAN_RESTRICTED" || res.status === "restricted" || fresh.consecutiveErrors >= STOP_AFTER_ERRORS) {
          fresh.state = "stopped";
          fresh.stoppedReason = res.code || "E_PROVIDER";
        }
        await putBatchRecipient(env, batchId, r);
        msg.ack();
      }
      if (fresh.state !== "stopped") await putBatch(env, fresh);
      else await putBatch(env, fresh);
    } catch {
      try {
        msg.retry({ delaySeconds: 30 });
      } catch {
      }
    }
  }
  for (const id of touched) {
    try {
      await recountBatch(env, id);
    } catch {
    }
  }
}
__name(handleQueueBatch, "handleQueueBatch");
async function drainRunningBatches(env, now = Date.now()) {
  const all = await listBatches(env, 100);
  let n = 0;
  for (const b of all) {
    if (b.state !== "queued" && b.state !== "running") continue;
    if (env.EMAIL_QUEUE) continue;
    const res = await processBatchChunk(env, b.id, { now });
    n += res.processed || 0;
  }
  return n;
}
__name(drainRunningBatches, "drainRunningBatches");
function daysLeft(ends, now = Date.now()) {
  return Math.max(0, Math.ceil((ends - now) / DAY));
}
__name(daysLeft, "daysLeft");
function pickMilestone(left) {
  for (const m of REMINDER_MILESTONES) {
    if (left <= m) return m;
  }
  return null;
}
__name(pickMilestone, "pickMilestone");
async function runSubscriptionReminders(env, now = Date.now()) {
  const schools = await listSchools(env);
  const out = { sent: 0, failed: 0, skipped: 0, items: [] };
  for (const s of schools) {
    if (!s.ends) continue;
    let template, data;
    if (s.ends <= now) {
      template = "subExpired";
      data = { name: s.name || "\u0639\u0632\u064A\u0632\u0646\u0627", org: s.name, ends: fmtDate(s.ends), url: baseUrl(env) + "/account" };
    } else {
      const m = pickMilestone(daysLeft(s.ends, now));
      if (!m) continue;
      template = "subEnding";
      data = { name: s.name || "\u0639\u0632\u064A\u0632\u0646\u0627", org: s.name, days: m, ends: fmtDate(s.ends), planLabel: planLabel(s.plan), url: baseUrl(env) + "/account" };
    }
    const dkey = `${s.schoolId}:${s.ends}:${template}${data.days ? ":" + data.days : ""}`;
    if (!await claimDedupe(env, dkey, 180 * 86400)) {
      out.skipped++;
      continue;
    }
    const rendered = renderEmail(template, "ar", data);
    const res = await sendMail(env, {
      to: s.email,
      subject: rendered.subject,
      html: rendered.html,
      text: rendered.text,
      kind: "transactional",
      template,
      schoolId: s.schoolId
    });
    if (res.ok) {
      out.sent++;
      out.items.push({ schoolId: s.schoolId, template, milestone: data.days || 0, to: s.email, ok: true });
    } else {
      await releaseDedupe(env, dkey);
      out.failed++;
      out.items.push({ schoolId: s.schoolId, template, milestone: data.days || 0, to: s.email, ok: false, code: res.code, error: res.error });
    }
  }
  return out;
}
__name(runSubscriptionReminders, "runSubscriptionReminders");
async function getOwnerPrefs(env, user) {
  const p = await getPrefs(env, user.orgId);
  return { ok: true, announcements: !!p.announcements, email: user.email, school: user.orgId || "" };
}
__name(getOwnerPrefs, "getOwnerPrefs");
async function setOwnerPrefs(env, user, announcements) {
  const on = !!announcements;
  await setPrefs(env, user.orgId, on ? 1 : 0);
  if (on) await clearSuppressed(env, user.email);
  return getOwnerPrefs(env, user);
}
__name(setOwnerPrefs, "setOwnerPrefs");
async function audiencePreview(env, audience, now = Date.now()) {
  const list = await selectAudience(env, audience, now);
  const quota = await quotaUsage(env, now);
  const cap = Number(env.DAILY_CAP) || DAILY_CAP_DEFAULT;
  const today = await todaySentCount(env, now);
  const active = await activeBatch(env);
  return {
    ok: true,
    count: list.length,
    recipients: list.slice(0, 200).map((s) => ({ email: s.email, name: s.name, schoolId: s.schoolId })),
    quota,
    daily: { cap, used: today, remaining: Math.max(0, cap - today) },
    activeBatch: active ? publicBatch(active) : null,
    estimatedQuotaAmount: list.length
  };
}
__name(audiencePreview, "audiencePreview");
async function emailLogForAdmin(env, opts = {}) {
  const rows = await listEmailLog(env, opts);
  const quota = await quotaUsage(env);
  return { ok: true, rows, quota };
}
__name(emailLogForAdmin, "emailLogForAdmin");
function csvEscape(v) {
  const s = String(v == null ? "" : v);
  return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}
__name(csvEscape, "csvEscape");
function emailLogCsv(rows) {
  const head = ["\u0627\u0644\u062A\u0627\u0631\u064A\u062E", "\u0627\u0644\u0645\u0639\u0631\u0641", "\u0627\u0644\u062D\u0645\u0644\u0629", "\u0627\u0644\u0645\u062F\u0631\u0633\u0629", "\u0625\u0644\u0649", "\u0627\u0644\u0646\u0648\u0639", "\u0627\u0644\u0642\u0627\u0644\u0628", "\u0627\u0644\u0645\u0648\u0636\u0648\u0639", "\u0627\u0644\u062D\u0627\u0644\u0629", "\u0627\u0644\u062E\u0637\u0623"];
  const lines = [head.map(csvEscape).join(",")];
  for (const r of rows) {
    lines.push([
      new Date(r.ts).toISOString(),
      r.id || "",
      r.batch_id || "",
      r.school_id || "",
      r.to_addr || "",
      r.kind || "",
      r.template || "",
      r.subject || "",
      r.status || "",
      r.error || ""
    ].map(csvEscape).join(","));
  }
  return "\uFEFF" + lines.join("\r\n") + "\r\n";
}
__name(emailLogCsv, "emailLogCsv");

// src/worker.js
var APP_PATHS = /* @__PURE__ */ new Set(["/login", "/register", "/verify", "/forgot", "/reset", "/account"]);
var j = /* @__PURE__ */ __name((body, status = 200, extra = {}) => new Response(JSON.stringify(body), {
  status,
  headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...extra }
}), "j");
var isEmail = /* @__PURE__ */ __name((e) => typeof e === "string" && e.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e), "isEmail");
var escHtml = /* @__PURE__ */ __name((s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]), "escHtml");
var cleanStr = /* @__PURE__ */ __name((s, max = 120) => String(s == null ? "" : s).replace(/\s+/g, " ").trim().slice(0, max), "cleanStr");
function langOf(req, body) {
  const l = body && body.lang || new URL(req.url).searchParams.get("lang") || "ar";
  return l === "en" ? "en" : "ar";
}
__name(langOf, "langOf");
function allowedOrigins(env, req) {
  const list = /* @__PURE__ */ new Set();
  const add = /* @__PURE__ */ __name((u) => {
    try {
      if (u) list.add(new URL(u).origin);
    } catch {
    }
  }, "add");
  add(env.APP_URL);
  add(env.SCHOOL_URL);
  add("https://edu.haoma.ly");
  add("https://school.haoma.ly");
  add("https://control.haoma.ly");
  const origin = req.headers.get("origin");
  if (origin) {
    try {
      const o = new URL(origin);
      if (o.hostname === "localhost" || o.hostname === "127.0.0.1") list.add(o.origin);
      if (o.hostname.endsWith(".workers.dev")) list.add(o.origin);
    } catch {
    }
  }
  return list;
}
__name(allowedOrigins, "allowedOrigins");
function corsHeaders(env, req) {
  const origin = req.headers.get("origin");
  if (!origin) return {};
  if (!allowedOrigins(env, req).has(origin)) return {};
  return { "access-control-allow-origin": origin, "access-control-allow-credentials": "true", vary: "Origin" };
}
__name(corsHeaders, "corsHeaders");
function api(req, env, body, status = 200, extra = {}) {
  return j(body, status, { ...corsHeaders(env, req), ...extra });
}
__name(api, "api");
function preflight(req, env) {
  const h = corsHeaders(env, req);
  return new Response(null, {
    status: 204,
    headers: {
      ...h,
      "access-control-allow-methods": "GET,POST,PUT,PATCH,DELETE,OPTIONS",
      "access-control-allow-headers": "content-type,x-admin-key",
      "access-control-max-age": "86400"
    }
  });
}
__name(preflight, "preflight");
function badOrigin(req, env) {
  const origin = req.headers.get("origin");
  if (!origin) return false;
  return !allowedOrigins(env, req).has(origin);
}
__name(badOrigin, "badOrigin");
async function handleNotificationsList(req, env) {
  const ctx = await requestOrgContext(env, req);
  if (!ctx) return api(req, env, { ok: false, error: "unauthorized" }, 401);
  const orgId = ctx.org.id;
  const key = "he:" + orgId + ":notifications";
  let items = [];
  try { items = JSON.parse(await env.SCHOOL.get(key) || "[]"); } catch (e) { items = []; }
  const url = new URL(req.url);
  const since = Number(url.searchParams.get("since") || 0);
  if (since) items = items.filter((x) => x && x.at > since);
  const uid = ctx.user.id;
  items = items.map((x) => ({ ...x, read: Array.isArray(x.readBy) && x.readBy.includes(uid) }));
  return api(req, env, { ok: true, items: items.slice(0, 50) });
}
async function handleNotificationsCreate(req, env) {
  const ctx = await requestOrgContext(env, req);
  if (!ctx) return api(req, env, { ok: false, error: "unauthorized" }, 401);
  let body = {};
  try { body = await req.json(); } catch (e) { body = {}; }
  const title = String(body.title || "").trim().slice(0, 140);
  const msgBody = String(body.body || "").trim().slice(0, 400);
  const level = ["info", "warning", "urgent"].includes(body.level) ? body.level : "info";
  if (!title) return api(req, env, { ok: false, error: "title required" }, 400);
  const orgId = ctx.org.id;
  const key = "he:" + orgId + ":notifications";
  let items = [];
  try { items = JSON.parse(await env.SCHOOL.get(key) || "[]"); } catch (e) { items = []; }
  const notif = { id: "srv" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), level, title, body: msgBody, from: ctx.user.name || ctx.user.email, fromId: ctx.user.id, at: Date.now(), readBy: [] };
  items.unshift(notif);
  items = items.slice(0, 100);
  await env.SCHOOL.put(key, JSON.stringify(items));
  return api(req, env, { ok: true, id: notif.id });
}
async function handleNotificationsRead(req, env) {
  const ctx = await requestOrgContext(env, req);
  if (!ctx) return api(req, env, { ok: false, error: "unauthorized" }, 401);
  let body = {};
  try { body = await req.json(); } catch (e) { body = {}; }
  const id = String(body.id || "");
  const orgId = ctx.org.id;
  const key = "he:" + orgId + ":notifications";
  let items = [];
  try { items = JSON.parse(await env.SCHOOL.get(key) || "[]"); } catch (e) { items = []; }
  const idx = items.findIndex((x) => x && x.id === id);
  if (idx >= 0) {
    if (!Array.isArray(items[idx].readBy)) items[idx].readBy = [];
    if (!items[idx].readBy.includes(ctx.user.id)) items[idx].readBy.push(ctx.user.id);
    await env.SCHOOL.put(key, JSON.stringify(items));
  }
  return api(req, env, { ok: true });
}
function cookieDomain(req, env) {
  const host = new URL(req.url).hostname;
  if (host === "haoma.ly" || host.endsWith(".haoma.ly")) return env.COOKIE_DOMAIN || ".haoma.ly";
  return void 0;
}
__name(cookieDomain, "cookieDomain");
function deviceSummary(req) {
  const ua = req.headers.get("user-agent") || "";
  const browser = /Edg\//.test(ua) ? "Edge" : /OPR\//.test(ua) ? "Opera" : /Chrome\//.test(ua) ? "Chrome" : /Firefox\//.test(ua) ? "Firefox" : /Safari\//.test(ua) ? "Safari" : "\u0645\u062A\u0635\u0641\u062D";
  const os = /Android/.test(ua) ? "Android" : /iPhone|iPad|iOS/.test(ua) ? "iOS" : /Windows/.test(ua) ? "Windows" : /Mac OS X|Macintosh/.test(ua) ? "macOS" : /Linux/.test(ua) ? "Linux" : "";
  return (browser + (os ? " \u0639\u0644\u0649 " + os : "")).trim();
}
__name(deviceSummary, "deviceSummary");
function locationSummary(req) {
  const cf = req.cf || {};
  const parts = [cf.city, cf.country].filter(Boolean);
  return parts.length ? parts.join(", ") : "\u063A\u064A\u0631 \u0645\u0639\u0631\u0648\u0641";
}
__name(locationSummary, "locationSummary");
function fmtTime(ts) {
  try {
    return new Date(ts).toLocaleString("ar-LY", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Tripoli" });
  } catch {
    return new Date(ts).toISOString();
  }
}
__name(fmtTime, "fmtTime");
function baseUrl2(env) {
  return (env.APP_URL || "https://edu.haoma.ly").replace(/\/$/, "");
}
__name(baseUrl2, "baseUrl");
function publicUser(u, org) {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    status: u.status,
    orgId: u.orgId,
    orgName: org ? org.name : u.org || "",
    provider: u.provider || (u.googleSub ? "google" : "password"),
    hasPassword: !!u.pass,
    lang: u.lang || "ar",
    createdAt: u.createdAt || null,
    verifiedAt: u.verifiedAt || null,
    lastLoginAt: u.lastLoginAt || null
  };
}
__name(publicUser, "publicUser");
async function requireUser(env, req) {
  const s = await readSession(env, req);
  if (!s) return null;
  const user = await getUser(env, s.email);
  if (!user || user.status === "suspended") return null;
  return { user, session: s };
}
__name(requireUser, "requireUser");
async function requireAdmin(env, req) {
  const token = parseCookies(req.headers.get("cookie")).haoma_adm;
  if (!token) return null;
  const hash = await sha256hex(token);
  const rec = await jget(env, kvKey.adm(hash));
  if (!rec || rec.exp < Date.now()) return null;
  return rec;
}
__name(requireAdmin, "requireAdmin");
var SECURITY_HEADERS = {
  "x-content-type-options": "nosniff",
  "referrer-policy": "strict-origin-when-cross-origin",
  "x-frame-options": "DENY",
  "permissions-policy": "camera=(), microphone=(), geolocation=()"
};
var HTML_CSP = [
  "default-src 'self' blob:",
  "script-src 'self' 'unsafe-inline' https://accounts.google.com https://accounts.google.com/gsi/client",
  "style-src 'self' 'unsafe-inline' https://accounts.google.com",
  "img-src 'self' data: blob: https://*.googleusercontent.com https://accounts.google.com",
  "connect-src 'self' https://accounts.google.com",
  "frame-src https://accounts.google.com",
  "font-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'"
].join("; ");

async function handleRegister(req, env) {
  const body = await req.json().catch(() => null);
  if (!body) return api(req, env, { ok: false, error: "\u0637\u0644\u0628 \u063A\u064A\u0631 \u0635\u0627\u0644\u062D" }, 400);
  const ip = req.headers.get("cf-connecting-ip") || "0";
  if (!await rateLimit(env, `reg:${ip}`, 10, 3600)) return api(req, env, { ok: false, error: "\u0645\u062D\u0627\u0648\u0644\u0627\u062A \u0643\u062B\u064A\u0631\u0629. \u062D\u0627\u0648\u0644 \u0644\u0627\u062D\u0642\u0627\u064B." }, 429);
  const name = cleanStr(body.name, 80), email = normEmail(body.email), orgName = cleanStr(body.org, 120);
  const password = String(body.password || "");
  const lang = langOf(req, body);
  if (name.length < 2) return api(req, env, { ok: false, error: "\u0623\u062F\u062E\u0644 \u0627\u0644\u0627\u0633\u0645 \u0627\u0644\u0643\u0627\u0645\u0644" }, 400);
  if (!isEmail(email)) return api(req, env, { ok: false, error: "\u0627\u0644\u0628\u0631\u064A\u062F \u0627\u0644\u0625\u0644\u0643\u062A\u0631\u0648\u0646\u064A \u063A\u064A\u0631 \u0635\u062D\u064A\u062D" }, 400);
  const phoneRaw = String(body.phone || "").trim();
  let phone = "";
  if (phoneRaw) { phone = normPhoneE164(phoneRaw, body.country); if (phone === null) return api(req, env, { ok: false, error: "\u0631\u0642\u0645 \u0627\u0644\u0647\u0627\u062A\u0641 \u063A\u064A\u0631 \u0635\u062D\u064A\u062D (E.164)." }, 400); }
  if (!validatePassword(password)) return api(req, env, { ok: false, error: "\u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631 \u064A\u062C\u0628 \u0623\u0646 \u062A\u0643\u0648\u0646 8 \u0623\u062D\u0631\u0641 \u0639\u0644\u0649 \u0627\u0644\u0623\u0642\u0644 \u0648\u062A\u062D\u062A\u0648\u064A \u0639\u0644\u0649 \u062D\u0631\u0641 \u0648\u0631\u0642\u0645" }, 400);
  if (orgName.length < 2) return api(req, env, { ok: false, error: "\u0623\u062F\u062E\u0644 \u0627\u0633\u0645 \u0627\u0644\u0645\u062F\u0631\u0633\u0629 \u0623\u0648 \u0627\u0644\u0645\u0624\u0633\u0633\u0629" }, 400);
  if (body.agree === false) return api(req, env, { ok: false, error: "\u064A\u062C\u0628 \u0627\u0644\u0645\u0648\u0627\u0641\u0642\u0629 \u0639\u0644\u0649 \u0627\u0644\u0634\u0631\u0648\u0637 \u0648\u0633\u064A\u0627\u0633\u0629 \u0627\u0644\u062E\u0635\u0648\u0635\u064A\u0629" }, 400);
  const kind = typeof body.kind === "string" ? body.kind.trim() : "";
  if (!ORG_KINDS.includes(kind)) return api(req, env, { ok: false, code: "invalid_kind", error: "\u0627\u062E\u062A\u0631 \u0646\u0648\u0639 \u0627\u0644\u0645\u0624\u0633\u0633\u0629: \u0646\u0638\u0627\u0645 \u0627\u0644\u0645\u062F\u0627\u0631\u0633 \u0623\u0648 \u0646\u0638\u0627\u0645 \u0627\u0644\u062C\u0627\u0645\u0639\u0627\u062A \u0648\u0627\u0644\u0645\u0639\u0627\u0647\u062F" }, 400);
  const existing = await getUser(env, email);
  const now = Date.now();
  const orgId = "org_" + randToken(9);
  if (existing) {
    const existingOrgIds = Array.isArray(existing.orgIds) && existing.orgIds.length ? existing.orgIds : [existing.orgId].filter(Boolean);
    const existingOrgs = await Promise.all(existingOrgIds.map((id) => getOrg(env, id)));
    const existingKinds = existingOrgs.filter(Boolean).map((o) => orgKindOf(o));
    if (existingKinds.includes(kind)) return api(req, env, { ok: false, error: "\u0647\u0630\u0627 \u0627\u0644\u0628\u0631\u064A\u062F \u0627\u0644\u0625\u0644\u0643\u062A\u0631\u0648\u0646\u064A \u0645\u0633\u062C\u0644 \u0645\u0633\u0628\u0642\u0627\u064B \u0641\u064A \u0646\u0641\u0633 \u0627\u0644\u0646\u0638\u0627\u0645. \u0633\u062C\u0651\u0644 \u0627\u0644\u062F\u062E\u0648\u0644 \u0623\u0648 \u0627\u0633\u062A\u0639\u062F \u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631." }, 409);
    await putOrg(env, { id: orgId, name: orgName, kind, ownerEmail: email, createdAt: now, status: "active" });
    existing.orgIds = existingOrgIds.concat([orgId]);
    await putUser(env, existing);
    await audit(env, req, "register", email, "owner");
    return api(req, env, { ok: true, needsVerify: false, email, addedKind: kind });
  }
  const user = {
    id: "usr_" + randToken(9),
    name,
    email,
    pass: await hashPassword(password),
    orgId,
    orgIds: [orgId],
    role: "owner",
    status: "pending",
    provider: "password",
    phone,
    lang,
    createdAt: now,
    verifiedAt: null,
    lastLoginAt: null
  };
  await putOrg(env, { id: orgId, name: orgName, kind, ownerEmail: email, createdAt: now, status: "active" });
  await putUser(env, user);
  const token = await createToken(env, email, "verify");
  const app = baseUrl2(env);
  await sendEmail(env, { to: email, type: "welcome", lang, data: { name, url: app + "/login" } });
  await sendEmail(env, { to: email, type: "verify", lang, data: { name, url: `${app}/verify?token=${encodeURIComponent(token)}` } });
  await audit(env, req, "register", email, "owner");
  return api(req, env, { ok: true, needsVerify: true, email, isNew: true });
}
__name(handleRegister, "handleRegister");
async function googleIdentity(env, credential) {
  if (!env.GOOGLE_CLIENT_ID) return { error: "google_not_configured" };
  if (!credential || typeof credential !== "string") return { error: "missing_credential" };
  try {
    const r = await fetch("https://oauth2.googleapis.com/tokeninfo?id_token=" + encodeURIComponent(credential), { cf: { cacheTtl: 0 } });
    const g = await r.json();
    if (!r.ok || g.aud !== env.GOOGLE_CLIENT_ID) return { error: "invalid_token" };
    if (g.email_verified !== "true" && g.email_verified !== true) return { error: "email_not_verified" };
    if (!isEmail(g.email)) return { error: "invalid_token" };
    return { email: normEmail(g.email), name: cleanStr(g.name || g.email.split("@")[0], 80), sub: String(g.sub || "") };
  } catch {
    return { error: "google_unreachable" };
  }
}
__name(googleIdentity, "googleIdentity");
var GOOGLE_ERRORS = {
  google_not_configured: "\u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u062F\u062E\u0648\u0644 \u0639\u0628\u0631 Google \u063A\u064A\u0631 \u0645\u0641\u0639\u0651\u0644 \u062D\u0627\u0644\u064A\u0627\u064B (\u0644\u0645 \u064A\u062A\u0645 \u0625\u0639\u062F\u0627\u062F GOOGLE_CLIENT_ID).",
  missing_credential: "\u0644\u0645 \u064A\u0635\u0644 \u0631\u0645\u0632 Google. \u062D\u0627\u0648\u0644 \u0645\u0631\u0629 \u0623\u062E\u0631\u0649.",
  invalid_token: "\u062A\u0639\u0630\u0631 \u0627\u0644\u062A\u062D\u0642\u0642 \u0645\u0646 \u062D\u0633\u0627\u0628 Google. \u062D\u0627\u0648\u0644 \u0645\u0631\u0629 \u0623\u062E\u0631\u0649.",
  email_not_verified: "\u0628\u0631\u064A\u062F \u062D\u0633\u0627\u0628 Google \u063A\u064A\u0631 \u0645\u0648\u062B\u0642.",
  google_unreachable: "\u062A\u0639\u0630\u0631 \u0627\u0644\u0627\u062A\u0635\u0627\u0644 \u0628\u062E\u062F\u0645\u0629 Google. \u062D\u0627\u0648\u0644 \u0645\u0631\u0629 \u0623\u062E\u0631\u0649."
};
async function handleGoogle(req, env) {
  const body = await req.json().catch(() => ({}));
  const ip = req.headers.get("cf-connecting-ip") || "0";
  if (!await rateLimit(env, `g:${ip}`, 30, 600)) return api(req, env, { ok: false, error: "\u0645\u062D\u0627\u0648\u0644\u0627\u062A \u0643\u062B\u064A\u0631\u0629. \u062D\u0627\u0648\u0644 \u0644\u0627\u062D\u0642\u0627\u064B." }, 429);
  const g = await googleIdentity(env, body.credential);
  if (g.error) return api(req, env, { ok: false, error: GOOGLE_ERRORS[g.error] || "\u062A\u0639\u0630\u0631 \u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u062F\u062E\u0648\u0644 \u0639\u0628\u0631 Google", code: g.error }, g.error === "google_not_configured" ? 503 : 401);
  const mode = body.mode === "register" ? "register" : "login";
  const lang = langOf(req, body);
  const now = Date.now();
  let user = await getUser(env, g.email);
  let org = null;
  if (!user && mode !== "register") return api(req, env, { ok: false, code: "no_account", error: "\u0644\u0627 \u064A\u0648\u062C\u062F \u062D\u0633\u0627\u0628 \u0628\u0647\u0630\u0627 \u0627\u0644\u0628\u0631\u064A\u062F. \u0623\u0646\u0634\u0626 \u062D\u0633\u0627\u0628\u0627\u064B \u062C\u062F\u064A\u062F\u0627\u064B." }, 404);
  const existingOrgIds = user ? (Array.isArray(user.orgIds) && user.orgIds.length ? user.orgIds : [user.orgId].filter(Boolean)) : [];
  const existingOrgs = await Promise.all(existingOrgIds.map((id) => getOrg(env, id)));
  const existingKinds = existingOrgs.filter(Boolean).map((o) => orgKindOf(o));
  const orgName = cleanStr(body.org, 120);
  const gKind = typeof body.kind === "string" ? body.kind.trim() : "";
  const needCreate = (!user && mode === "register") || (user && mode === "register" && ORG_KINDS.includes(gKind) && !existingKinds.includes(gKind));
  if (needCreate) {
    if (orgName.length < 2) return api(req, env, { ok: false, code: "org_required", error: "\u0623\u062F\u062E\u0644 \u0627\u0633\u0645 \u0627\u0644\u0645\u062F\u0631\u0633\u0629 \u0623\u0648 \u0627\u0644\u0645\u0624\u0633\u0633\u0629 \u0644\u0625\u0643\u0645\u0627\u0644 \u0625\u0646\u0634\u0627\u0621 \u0627\u0644\u062D\u0633\u0627\u0628" }, 400);
    if (!ORG_KINDS.includes(gKind)) return api(req, env, { ok: false, code: "invalid_kind", error: "\u0627\u062E\u062A\u0631 \u0646\u0648\u0639 \u0627\u0644\u0645\u0624\u0633\u0633\u0629: \u0646\u0638\u0627\u0645 \u0627\u0644\u0645\u062F\u0631\u0633 \u0623\u0648 \u0646\u0638\u0627\u0645 \u0627\u0644\u062C\u0627\u0645\u0639\u0627\u062A \u0648\u0627\u0644\u0645\u0639\u0627\u0647\u062F" }, 400);
    const orgId = "org_" + randToken(9);
    org = { id: orgId, name: orgName, kind: gKind, ownerEmail: g.email, createdAt: now, status: "active" };
    await putOrg(env, org);
    if (user) {
      if (!Array.isArray(user.orgIds) || !user.orgIds.length) user.orgIds = existingOrgIds.length ? existingOrgIds : [user.orgId].filter(Boolean);
      user.orgIds = user.orgIds.concat([orgId]);
      await putUser(env, user);
    } else {
      user = {
        id: "usr_" + randToken(9),
        name: cleanStr(body.name, 80) || g.name || g.email.split("@")[0],
        email: g.email,
        pass: null,
        googleSub: g.sub,
        orgId,
        orgIds: [orgId],
        role: "owner",
        status: "active",
        provider: "google",
        lang,
        createdAt: now,
        verifiedAt: now,
        lastLoginAt: null
      };
      await putUser(env, user);
      await sendEmail(env, { to: g.email, type: "welcome", lang, data: { name: user.name, url: baseUrl2(env) + "/login" } });
      await audit(env, req, "register_google", g.email, "owner");
    }
  } else {
    if (user.status === "suspended") return api(req, env, { ok: false, error: "\u062A\u0645 \u0625\u064A\u0642\u0627\u0641 \u0647\u0630\u0627 \u0627\u0644\u062D\u0633\u0627\u0628. \u062A\u0648\u0627\u0635\u0644 \u0645\u0639 \u0627\u0644\u0625\u062F\u0627\u0631\u0629." }, 403);
    const wasActive = user.status === "active";
    if (user.status === "pending") {
      user.status = "active";
      user.verifiedAt = user.verifiedAt || now;
    }
    if (!user.googleSub) user.googleSub = g.sub;
    user.provider = "google";
    const isNew = wasActive && user.lastLoginAt ? await isNewDevice(env, user, req) : false;
    const __next = String(body.next || "");
    const preferredKind = (typeof body.kind === "string" && ORG_KINDS.includes(body.kind.trim())) ? body.kind.trim() : (__next.indexOf("/higher") >= 0 ? "higher_ed" : (__next !== "" ? "school" : ""));
    const gOrgIds = Array.isArray(user.orgIds) && user.orgIds.length ? user.orgIds : [user.orgId].filter(Boolean);
    if (preferredKind) {
      for (const oid of gOrgIds) {
        const oo = await getOrg(env, oid);
        if (oo && orgKindOf(oo) === preferredKind) { user.orgId = oid; break; }
      }
    }
    user.lastLoginAt = now;
    await putUser(env, user);
    org = await getOrg(env, user.orgId);
    if (isNew) {
      await sendEmail(env, { to: user.email, type: "newDevice", lang: user.lang || lang, data: { name: user.name, time: fmtTime(now), device: deviceSummary(req), location: locationSummary(req) } });
    }
    await audit(env, req, "login_google", g.email, "google");
  }
  const { token } = await createSession(env, user, req, { remember: true });
  return api(req, env, { ok: true, user: publicUser(user, org), org: org ? { id: org.id, name: org.name, kind: orgKindOf(org) } : null }, 200, {
    "set-cookie": cookieHeader("haoma_id", token, { maxAge: 30 * 86400, domain: cookieDomain(req, env) })
  });
}
__name(handleGoogle, "handleGoogle");
async function handleLogin(req, env) {
  const body = await req.json().catch(() => ({}));
  const ip = req.headers.get("cf-connecting-ip") || "0";
  const email = normEmail(body.email);
  if (!await rateLimit(env, `l:${ip}`, 25, 600) || !await rateLimit(env, `le:${email}`, 10, 600)) {
    return api(req, env, { ok: false, error: "\u0645\u062D\u0627\u0648\u0644\u0627\u062A \u0643\u062B\u064A\u0631\u0629. \u062D\u0627\u0648\u0644 \u0628\u0639\u062F \u0642\u0644\u064A\u0644." }, 429);
  }
  const password = String(body.password || "");
  const user = isEmail(email) ? await getUser(env, email) : null;
  if (!user || !await verifyPassword(password, user.pass)) {
    await audit(env, req, "login_failed", email, "bad_credentials");
    return api(req, env, { ok: false, error: "\u0627\u0644\u0628\u0631\u064A\u062F \u0627\u0644\u0625\u0644\u0643\u062A\u0631\u0648\u0646\u064A \u0623\u0648 \u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631 \u063A\u064A\u0631 \u0635\u062D\u064A\u062D\u0629" }, 401);
  }
  if (user.status === "suspended") {
    await audit(env, req, "login_blocked", email, "suspended");
    return api(req, env, { ok: false, error: "\u062A\u0645 \u0625\u064A\u0642\u0627\u0641 \u0647\u0630\u0627 \u0627\u0644\u062D\u0633\u0627\u0628. \u062A\u0648\u0627\u0635\u0644 \u0645\u0639 \u0627\u0644\u0625\u062F\u0627\u0631\u0629." }, 403);
  }
  if (user.status === "pending") {
    if (await rateLimit(env, `rv:${ip}`, 5, 900)) {
      const t = await createToken(env, email, "verify");
      await sendEmail(env, { to: email, type: "verify", lang: user.lang || "ar", data: { name: user.name, url: `${baseUrl2(env)}/verify?token=${encodeURIComponent(t)}` } });
    }
    return api(req, env, { ok: false, code: "unverified", error: "\u064A\u0631\u062C\u0649 \u062A\u0623\u0643\u064A\u062F \u0628\u0631\u064A\u062F\u0643 \u0627\u0644\u0625\u0644\u0643\u062A\u0631\u0648\u0646\u064A \u0623\u0648\u0644\u0627\u064B. \u0623\u0631\u0633\u0644\u0646\u0627 \u0644\u0643 \u0631\u0627\u0628\u0637 \u062A\u0641\u0639\u064A\u0644 \u062C\u062F\u064A\u062F\u0627\u064B." }, 403);
  }
  const __next = String(body.next || "");
  const preferredKind = (typeof body.kind === "string" && ORG_KINDS.includes(body.kind.trim())) ? body.kind.trim() : (__next.indexOf("/higher") >= 0 ? "higher_ed" : (__next !== "" ? "school" : ""));
  const orgIds = Array.isArray(user.orgIds) && user.orgIds.length ? user.orgIds : [user.orgId].filter(Boolean);
  if (preferredKind) {
    for (const oid of orgIds) {
      const oo = await getOrg(env, oid);
      if (oo && orgKindOf(oo) === preferredKind) { user.orgId = oid; break; }
    }
  }
  const now = Date.now();
  const remember = !!body.remember;
  const isNew = user.lastLoginAt ? await isNewDevice(env, user, req) : false;
  const { token } = await createSession(env, user, req, { remember });
  user.lastLoginAt = now;
  await putUser(env, user);
  const org = await getOrg(env, user.orgId);
  if (isNew) {
    await sendEmail(env, { to: user.email, type: "newDevice", lang: user.lang || "ar", data: { name: user.name, time: fmtTime(now), device: deviceSummary(req), location: locationSummary(req) } });
  }
  await audit(env, req, "login", email, "password");
  return api(req, env, { ok: true, user: publicUser(user, org), org: org ? { id: org.id, name: org.name, kind: orgKindOf(org) } : null }, 200, {
    "set-cookie": cookieHeader("haoma_id", token, { maxAge: (remember ? 90 : 30) * 86400, domain: cookieDomain(req, env) })
  });
}
__name(handleLogin, "handleLogin");
async function handleMe(req, env) {
  const a = await requireUser(env, req);
  if (!a) return api(req, env, { ok: false, code: "unauthorized" }, 401);
  const org = await getOrg(env, a.user.orgId);
  return api(req, env, { ok: true, user: publicUser(a.user, org), org: org ? { id: org.id, name: org.name, kind: orgKindOf(org) } : null });
}
__name(handleMe, "handleMe");
async function handleLogout(req, env) {
  const s = await readSession(env, req);
  if (s) {
    await revokeSession(env, s.uid, s.hash);
    await audit(env, req, "logout", s.email);
  }
  return api(req, env, { ok: true }, 200, { "set-cookie": cookieHeader("haoma_id", "", { maxAge: 0, domain: cookieDomain(req, env) }) });
}
__name(handleLogout, "handleLogout");
async function handleVerify(req, env) {
  const body = await req.json().catch(() => ({}));
  const rec = await consumeToken(env, body.token, ["verify"]);
  if (!rec) return api(req, env, { ok: false, error: "\u0631\u0627\u0628\u0637 \u0627\u0644\u062A\u0641\u0639\u064A\u0644 \u063A\u064A\u0631 \u0635\u0627\u0644\u062D \u0623\u0648 \u0627\u0646\u062A\u0647\u062A \u0635\u0644\u0627\u062D\u064A\u062A\u0647." }, 400);
  const user = await getUser(env, rec.email);
  if (!user) return api(req, env, { ok: false, error: "\u0627\u0644\u062D\u0633\u0627\u0628 \u063A\u064A\u0631 \u0645\u0648\u062C\u0648\u062F." }, 400);
  if (user.status === "suspended") return api(req, env, { ok: false, error: "\u062A\u0645 \u0625\u064A\u0642\u0627\u0641 \u0647\u0630\u0627 \u0627\u0644\u062D\u0633\u0627\u0628." }, 403);
  const now = Date.now();
  if (user.status === "pending") {
    user.status = "active";
    user.verifiedAt = now;
  }
  user.lastLoginAt = now;
  await putUser(env, user);
  const { token } = await createSession(env, user, req, {});
  const org = await getOrg(env, user.orgId);
  await audit(env, req, "email_verified", user.email);
  return api(req, env, { ok: true, user: publicUser(user, org), org: org ? { id: org.id, name: org.name, kind: orgKindOf(org) } : null }, 200, {
    "set-cookie": cookieHeader("haoma_id", token, { maxAge: 30 * 86400, domain: cookieDomain(req, env) })
  });
}
__name(handleVerify, "handleVerify");
async function handleResendVerify(req, env) {
  const body = await req.json().catch(() => ({}));
  const ip = req.headers.get("cf-connecting-ip") || "0";
  if (!await rateLimit(env, `rv:${ip}`, 6, 900)) return api(req, env, { ok: false, error: "\u0645\u062D\u0627\u0648\u0644\u0627\u062A \u0643\u062B\u064A\u0631\u0629. \u062D\u0627\u0648\u0644 \u0644\u0627\u062D\u0642\u0627\u064B." }, 429);
  const email = normEmail(body.email);
  if (isEmail(email)) {
    const user = await getUser(env, email);
    if (user && user.status === "pending") {
      const lang = langOf(req, body);
      const t = await createToken(env, email, "verify");
      await sendEmail(env, { to: email, type: "verify", lang: user.lang || lang, data: { name: user.name, url: `${baseUrl2(env)}/verify?token=${encodeURIComponent(t)}` } });
      await audit(env, req, "resend_verify", email);
    }
  }
  return api(req, env, { ok: true });
}
__name(handleResendVerify, "handleResendVerify");
async function handleForgot(req, env) {
  const body = await req.json().catch(() => ({}));
  const ip = req.headers.get("cf-connecting-ip") || "0";
  if (!await rateLimit(env, `f:${ip}`, 8, 900)) return api(req, env, { ok: false, error: "\u0645\u062D\u0627\u0648\u0644\u0627\u062A \u0643\u062B\u064A\u0631\u0629. \u062D\u0627\u0648\u0644 \u0644\u0627\u062D\u0642\u0627\u064B." }, 429);
  const email = normEmail(body.email);
  if (isEmail(email) && await rateLimit(env, `fe:${email}`, 4, 900)) {
    const user = await getUser(env, email);
    if (user && user.status !== "suspended") {
      const lang = langOf(req, body);
      const t = await createToken(env, email, "reset");
      await sendEmail(env, { to: email, type: "reset", lang: user.lang || lang, data: { name: user.name, url: `${baseUrl2(env)}/reset?token=${encodeURIComponent(t)}` } });
      await audit(env, req, "password_reset_requested", email);
    }
  }
  return api(req, env, { ok: true });
}
__name(handleForgot, "handleForgot");
async function handleReset(req, env) {
  const body = await req.json().catch(() => ({}));
  const password = String(body.password || "");
  if (!validatePassword(password)) return api(req, env, { ok: false, error: "\u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631 \u064A\u062C\u0628 \u0623\u0646 \u062A\u0643\u0648\u0646 8 \u0623\u062D\u0631\u0641 \u0639\u0644\u0649 \u0627\u0644\u0623\u0642\u0644 \u0648\u062A\u062D\u062A\u0648\u064A \u0639\u0644\u0649 \u062D\u0631\u0641 \u0648\u0631\u0642\u0645" }, 400);
  const rec = await consumeToken(env, body.token, ["reset", "invite"]);
  if (!rec) return api(req, env, { ok: false, code: "bad_token", error: "\u0627\u0644\u0631\u0627\u0628\u0637 \u063A\u064A\u0631 \u0635\u0627\u0644\u062D \u0623\u0648 \u0627\u0646\u062A\u0647\u062A \u0635\u0644\u0627\u062D\u064A\u062A\u0647. \u0627\u0637\u0644\u0628 \u0631\u0627\u0628\u0637\u0627\u064B \u062C\u062F\u064A\u062F\u0627\u064B." }, 400);
  const user = await getUser(env, rec.email);
  if (!user) return api(req, env, { ok: false, error: "\u0627\u0644\u062D\u0633\u0627\u0628 \u063A\u064A\u0631 \u0645\u0648\u062C\u0648\u062F." }, 400);
  if (user.status === "suspended") return api(req, env, { ok: false, error: "\u062A\u0645 \u0625\u064A\u0642\u0627\u0641 \u0647\u0630\u0627 \u0627\u0644\u062D\u0633\u0627\u0628." }, 403);
  const now = Date.now();
  user.pass = await hashPassword(password);
  if (!user.provider || user.provider === "invite") user.provider = "password";
  if (rec.type === "invite") {
    user.status = "active";
    user.verifiedAt = user.verifiedAt || now;
  }
  if (user.status === "pending") {
    user.status = "active";
    user.verifiedAt = user.verifiedAt || now;
  }
  await putUser(env, user);
  await revokeAllSessions(env, user.id);
  await sendEmail(env, { to: user.email, type: "passwordChanged", lang: user.lang || "ar", data: { name: user.name, time: fmtTime(now), device: deviceSummary(req), location: locationSummary(req) } });
  await audit(env, req, rec.type === "invite" ? "invite_accepted" : "password_reset", user.email);
  const org = await getOrg(env, user.orgId);
  return api(req, env, { ok: true, user: publicUser(user, org) });
}
__name(handleReset, "handleReset");
async function handleChangePassword(req, env) {
  const a = await requireUser(env, req);
  if (!a) return api(req, env, { ok: false, code: "unauthorized" }, 401);
  const body = await req.json().catch(() => ({}));
  const password = String(body.password || "");
  if (!validatePassword(password)) return api(req, env, { ok: false, error: "\u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631 \u0627\u0644\u062C\u062F\u064A\u062F\u0629 \u064A\u062C\u0628 \u0623\u0646 \u062A\u0643\u0648\u0646 8 \u0623\u062D\u0631\u0641 \u0639\u0644\u0649 \u0627\u0644\u0623\u0642\u0644 \u0648\u062A\u062D\u062A\u0648\u064A \u0639\u0644\u0649 \u062D\u0631\u0641 \u0648\u0631\u0642\u0645" }, 400);
  if (a.user.pass && !await verifyPassword(String(body.current || ""), a.user.pass)) {
    return api(req, env, { ok: false, error: "\u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631 \u0627\u0644\u062D\u0627\u0644\u064A\u0629 \u063A\u064A\u0631 \u0635\u062D\u064A\u062D\u0629" }, 400);
  }
  const now = Date.now();
  a.user.pass = await hashPassword(password);
  if (!a.user.provider || a.user.provider === "invite") a.user.provider = "password";
  await putUser(env, a.user);
  await revokeAllSessions(env, a.user.id, { exceptHash: a.session.hash });
  await sendEmail(env, { to: a.user.email, type: "passwordChanged", lang: a.user.lang || "ar", data: { name: a.user.name, time: fmtTime(now), device: deviceSummary(req), location: locationSummary(req) } });
  await audit(env, req, "password_changed", a.user.email);
  return api(req, env, { ok: true });
}
__name(handleChangePassword, "handleChangePassword");
async function handleSessions(req, env, path) {
  const a = await requireUser(env, req);
  if (!a) return api(req, env, { ok: false, code: "unauthorized" }, 401);
  if (path === "/api/auth/sessions" && req.method === "GET") {
    const arr = await listUserSessions(env, a.user.id);
    return api(req, env, {
      ok: true,
      sessions: arr.map((s) => ({ sid: s.sid, ua: s.ua, ip: s.ip, country: s.country, city: s.city, ct: s.ct, seen: s.seen, exp: s.exp, current: s.sid === a.session.sid }))
    });
  }
  if (path === "/api/auth/sessions/revoke" && req.method === "POST") {
    const body = await req.json().catch(() => ({}));
    const arr = await listUserSessions(env, a.user.id);
    const target = arr.find((s) => s.sid === body.sid);
    if (!target) return api(req, env, { ok: false, error: "\u0627\u0644\u062C\u0644\u0633\u0629 \u063A\u064A\u0631 \u0645\u0648\u062C\u0648\u062F\u0629" }, 404);
    await revokeSession(env, a.user.id, target.h);
    await audit(env, req, "session_revoked", a.user.email, body.sid);
    return api(req, env, { ok: true });
  }
  return api(req, env, { ok: false, error: "not found" }, 404);
}
__name(handleSessions, "handleSessions");
var ROLES = ["owner", "admin", "staff", "teacher"];
async function handleUsers(req, env, path) {
  const a = await requireUser(env, req);
  if (!a) return api(req, env, { ok: false, code: "unauthorized" }, 401);
  if (!["owner", "admin"].includes(a.user.role)) return api(req, env, { ok: false, error: "\u063A\u064A\u0631 \u0645\u0635\u0631\u062D" }, 403);
  if (path === "/api/users" && req.method === "GET") {
    const all = await listUsers(env);
    const org = await getOrg(env, a.user.orgId);
    return api(req, env, { ok: true, users: all.filter((u) => u.orgId === a.user.orgId).map((u) => publicUser(u, org)) });
  }
  if (path === "/api/users" && req.method === "POST") {
    const body = await req.json().catch(() => ({}));
    const ip = req.headers.get("cf-connecting-ip") || "0";
    if (!await rateLimit(env, `inv:${ip}`, 30, 3600)) return api(req, env, { ok: false, error: "\u0645\u062D\u0627\u0648\u0644\u0627\u062A \u0643\u062B\u064A\u0631\u0629. \u062D\u0627\u0648\u0644 \u0644\u0627\u062D\u0642\u0627\u064B." }, 429);
    const name = cleanStr(body.name, 80), email = normEmail(body.email), role = ROLES.includes(body.role) ? body.role : "teacher";
    if (role === "owner") return api(req, env, { ok: false, error: "\u0644\u0627 \u064A\u0645\u0643\u0646 \u0625\u0646\u0634\u0627\u0621 \u0645\u0627\u0644\u0643 \u0622\u062E\u0631" }, 400);
    if (name.length < 2) return api(req, env, { ok: false, error: "\u0623\u062F\u062E\u0644 \u0627\u0633\u0645 \u0627\u0644\u0645\u0648\u0638\u0641" }, 400);
    if (!isEmail(email)) return api(req, env, { ok: false, error: "\u0627\u0644\u0628\u0631\u064A\u062F \u0627\u0644\u0625\u0644\u0643\u062A\u0631\u0648\u0646\u064A \u063A\u064A\u0631 \u0635\u062D\u064A\u062D" }, 400);
  const phoneRaw = String(body.phone || "").trim();
  let phone = "";
  if (phoneRaw) { phone = normPhoneE164(phoneRaw, body.country); if (phone === null) return api(req, env, { ok: false, error: "\u0631\u0642\u0645 \u0627\u0644\u0647\u0627\u062A\u0641 \u063A\u064A\u0631 \u0635\u062D\u064A\u062D (E.164)." }, 400); }
    if (await getUser(env, email)) return api(req, env, { ok: false, error: "\u0647\u0630\u0627 \u0627\u0644\u0628\u0631\u064A\u062F \u0645\u0633\u062C\u0644 \u0645\u0633\u0628\u0642\u0627\u064B" }, 409);
    const org = await getOrg(env, a.user.orgId);
    const now = Date.now();
    const user = { id: "usr_" + randToken(9), name, email, pass: null, orgId: a.user.orgId, role, status: "pending", provider: "invite", lang: a.user.lang || "ar", invitedBy: a.user.email, createdAt: now, verifiedAt: null, lastLoginAt: null };
    await putUser(env, user);
    const token = await createToken(env, email, "invite");
    await sendEmail(env, { to: email, type: "invite", lang: org && org.lang === "en" ? "en" : "ar", data: { name, inviter: a.user.name, org: org ? org.name : "", url: `${baseUrl2(env)}/reset?invite=1&token=${encodeURIComponent(token)}` } });
    await audit(env, req, "staff_invited", email, role);
    return api(req, env, { ok: true, user: publicUser(user, org) });
  }
  if (path === "/api/users/update" && req.method === "POST") {
    const body = await req.json().catch(() => ({}));
    const email = normEmail(body.email), action = String(body.action || "");
    const target = await getUser(env, email);
    if (!target || target.orgId !== a.user.orgId) return api(req, env, { ok: false, error: "\u0627\u0644\u0645\u0633\u062A\u062E\u062F\u0645 \u063A\u064A\u0631 \u0645\u0648\u062C\u0648\u062F" }, 404);
    if (target.role === "owner" && action !== "resend") return api(req, env, { ok: false, error: "\u0644\u0627 \u064A\u0645\u0643\u0646 \u062A\u0639\u062F\u064A\u0644 \u062D\u0633\u0627\u0628 \u0627\u0644\u0645\u0627\u0644\u0643" }, 400);
    const org = await getOrg(env, a.user.orgId);
    if (action === "suspend") {
      target.status = "suspended";
      await putUser(env, target);
      await revokeAllSessions(env, target.id);
    } else if (action === "activate") {
      target.status = "active";
      target.verifiedAt = target.verifiedAt || Date.now();
      await putUser(env, target);
    } else if (action === "role") {
      const role = ROLES.includes(body.role) ? body.role : "";
      if (!role || role === "owner") return api(req, env, { ok: false, error: "\u0627\u0644\u062F\u0648\u0631 \u063A\u064A\u0631 \u0635\u062D\u064A\u062D" }, 400);
      target.role = role;
      await putUser(env, target);
      const roleLabel = { owner: "\u0645\u0627\u0644\u0643 \u0627\u0644\u062D\u0633\u0627\u0628", admin: "\u0645\u062F\u064A\u0631", staff: "\u0645\u0648\u0638\u0641", teacher: "\u0645\u0639\u0644\u0645" }[role] || role;
      await sendEmail(env, {
        to: target.email,
        type: "roleChanged",
        lang: target.lang || "ar",
        data: { name: target.name, role: roleLabel, by: a.user.name, org: org ? org.name : "", url: `${baseUrl2(env)}/account`, orgId: target.orgId }
      });
    } else if (action === "resend") {
      const lang = target.lang || "ar";
      if (target.status === "pending") {
        const t = await createToken(env, email, "invite");
        await sendEmail(env, { to: email, type: "invite", lang, data: { name: target.name, inviter: a.user.name, org: org ? org.name : "", url: `${baseUrl2(env)}/reset?invite=1&token=${encodeURIComponent(t)}` } });
      } else {
        const t = await createToken(env, email, "verify");
        await sendEmail(env, { to: email, type: "verify", lang, data: { name: target.name, url: `${baseUrl2(env)}/verify?token=${encodeURIComponent(t)}` } });
      }
    } else if (action === "revoke") {
      await revokeAllSessions(env, target.id);
    } else return api(req, env, { ok: false, error: "\u0625\u062C\u0631\u0627\u0621 \u063A\u064A\u0631 \u0645\u0639\u0631\u0648\u0641" }, 400);
    await audit(env, req, "staff_" + action, email, String(body.role || ""));
    return api(req, env, { ok: true, user: publicUser(target, org) });
  }
  return api(req, env, { ok: false, error: "not found" }, 404);
}
__name(handleUsers, "handleUsers");
async function handleIdentityAdmin(req, env, path) {
  const ip = req.headers.get("cf-connecting-ip") || "0";
  if (path === "/api/identity-admin/login" && req.method === "POST") {
    if (!await rateLimit(env, `ad:${ip}`, 10, 900)) return api(req, env, { ok: false, error: "\u0645\u062D\u0627\u0648\u0644\u0627\u062A \u0643\u062B\u064A\u0631\u0629. \u062D\u0627\u0648\u0644 \u0644\u0627\u062D\u0642\u0627\u064B." }, 429);
    const body = await req.json().catch(() => ({}));
    const password = String(body.password || "");
    const hash = (await sha256hex(password)).toLowerCase();
    const stored = (await env.SCHOOL.get("admin:hash") || "").trim().toLowerCase();
    let ok = !!stored && safeEqualStr(hash, stored);
    if (!ok && env.ADMIN_KEY) ok = safeEqualStr(password, env.ADMIN_KEY);
    if (!ok) {
      await audit(env, req, "admin_login_failed", "admin");
      return api(req, env, { ok: false, error: "\u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631 \u063A\u064A\u0631 \u0635\u062D\u064A\u062D\u0629" }, 401);
    }
    const token = randToken(32), th = await sha256hex(token);
    await jput(env, kvKey.adm(th), { exp: Date.now() + 12 * 3600 * 1e3, ip, ua: deviceSummary(req) }, { expirationTtl: 12 * 3600 });
    await audit(env, req, "admin_login", "admin");
    return api(req, env, { ok: true }, 200, { "set-cookie": cookieHeader("haoma_adm", token, { maxAge: 12 * 3600, domain: cookieDomain(req, env) }) });
  }
  if (path === "/api/identity-admin/logout" && req.method === "POST") {
    const token = parseCookies(req.headers.get("cookie")).haoma_adm;
    if (token) await env.SCHOOL.delete(kvKey.adm(await sha256hex(token)));
    return api(req, env, { ok: true }, 200, { "set-cookie": cookieHeader("haoma_adm", "", { maxAge: 0, domain: cookieDomain(req, env) }) });
  }
  const adm = await requireAdmin(env, req);
  if (!adm) return api(req, env, { ok: false, code: "unauthorized", error: "\u064A\u0631\u062C\u0649 \u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u062F\u062E\u0648\u0644" }, 401);
  if (path === "/api/identity-admin/stats" && req.method === "GET") {
    const users = await listUsers(env);
    const orgIds = /* @__PURE__ */ new Set(), mailStats = { sent: 0, failed: 0 };
    const counts = { total: users.length, active: 0, pending: 0, suspended: 0, google: 0, password: 0, sessions: 0 };
    for (const u of users) {
      if (u.orgId) orgIds.add(u.orgId);
      if (u.status === "active") counts.active++;
      else if (u.status === "pending") counts.pending++;
      else if (u.status === "suspended") counts.suspended++;
      if (u.provider === "google" || u.googleSub) counts.google++;
      else counts.password++;
      const ss = await listUserSessions(env, u.id);
      counts.sessions += ss.length;
    }
    const mail = await listValues(env, "idn:mail:", 500, true);
    for (const m of mail) {
      if (m.status === "sent") mailStats.sent++;
      else mailStats.failed++;
    }
    const auditKeys = await listKeys(env, "idn:audit:", 5e3);
    return api(req, env, { ok: true, counts: { ...counts, orgs: orgIds.size }, mail: mailStats, auditCount: auditKeys.length });
  }
  if (path === "/api/identity-admin/users" && req.method === "GET") {
    const users = await listUsers(env);
    const orgIds = [...new Set(users.map((u) => u.orgId).filter(Boolean))];
    const orgs = {};
    for (const id of orgIds) {
      const o = await getOrg(env, id);
      if (o) orgs[id] = o.name;
    }
    return api(req, env, { ok: true, users: users.map((u) => publicUser(u, { name: orgs[u.orgId] || "" })) });
  }
  if (path === "/api/identity-admin/user" && req.method === "POST") {
    const body = await req.json().catch(() => ({}));
    const email = normEmail(body.email), action = String(body.action || "");
    const user = await getUser(env, email);
    if (!user) return api(req, env, { ok: false, error: "\u0627\u0644\u0645\u0633\u062A\u062E\u062F\u0645 \u063A\u064A\u0631 \u0645\u0648\u062C\u0648\u062F" }, 404);
    const org = await getOrg(env, user.orgId);
    if (action === "suspend") {
      user.status = "suspended";
      await putUser(env, user);
      await revokeAllSessions(env, user.id);
    } else if (action === "activate") {
      user.status = "active";
      user.verifiedAt = user.verifiedAt || Date.now();
      await putUser(env, user);
    } else if (action === "revoke") {
      await revokeAllSessions(env, user.id);
    } else if (action === "resend_verify") {
      const t = await createToken(env, email, "verify");
      await sendEmail(env, { to: email, type: "verify", lang: user.lang || "ar", data: { name: user.name, url: `${baseUrl2(env)}/verify?token=${encodeURIComponent(t)}` } });
    } else if (action === "resend_invite") {
      const t = await createToken(env, email, "invite");
      await sendEmail(env, { to: email, type: "invite", lang: user.lang || "ar", data: { name: user.name, inviter: "\u0625\u062F\u0627\u0631\u0629 HAOMA Edu", org: org ? org.name : "", url: `${baseUrl2(env)}/reset?invite=1&token=${encodeURIComponent(t)}` } });
    } else return api(req, env, { ok: false, error: "\u0625\u062C\u0631\u0627\u0621 \u063A\u064A\u0631 \u0645\u0639\u0631\u0648\u0641" }, 400);
    await audit(env, req, "admin_" + action, email, "identity_admin");
    return api(req, env, { ok: true, user: publicUser(user, org) });
  }
  if (path === "/api/identity-admin/audit" && req.method === "GET") {
    const limit = Math.min(200, Math.max(1, Number(new URL(req.url).searchParams.get("limit")) || 100));
    const rows = await listValues(env, "idn:audit:", limit, true);
    return api(req, env, { ok: true, rows });
  }
  if (path === "/api/identity-admin/mail" && req.method === "GET") {
    const limit = Math.min(200, Math.max(1, Number(new URL(req.url).searchParams.get("limit")) || 100));
    const rows = await listValues(env, "idn:mail:", limit, true);
    return api(req, env, { ok: true, rows });
  }
  if (path === "/api/identity-admin/orgs" && req.method === "GET") {
    const users = await listUsers(env);
    const orgIds = [...new Set(users.map((u) => u.orgId).filter(Boolean))];
    const orgs = [];
    for (const id of orgIds) {
      const o = await getOrg(env, id);
      if (o) orgs.push({ id: o.id, name: o.name, kind: orgKindOf(o) });
    }
    return api(req, env, { ok: true, orgs });
  }
  if (path === "/api/identity-admin/notifications" && req.method === "GET") {
    const orgId = String(new URL(req.url).searchParams.get("orgId") || "").trim();
    if (!orgId) return api(req, env, { ok: false, error: "orgId required" }, 400);
    const key = "he:" + orgId + ":notifications";
    let items = [];
    try { items = JSON.parse(await env.SCHOOL.get(key) || "[]"); } catch (e) { items = []; }
    return api(req, env, { ok: true, items: items.slice(0, 50) });
  }
  if (path === "/api/identity-admin/notifications/audience" && req.method === "POST") {
    let body = {};
    try { body = await req.json(); } catch (e) { body = {}; }
    const audience = body.audience && typeof body.audience === "object" ? body.audience : (body.audience ? { type: String(body.audience) } : (body.orgId ? { type: "org", orgId: String(body.orgId) } : { type: "all" }));
    let targets = [];
    if (audience.type === "org" || audience.orgId) {
      const oid = String(audience.orgId || "").trim();
      if (oid && await getOrg(env, oid)) targets = [oid];
    } else {
      const schools = await selectAudience(env, audience, Date.now());
      targets = [...new Set((schools || []).map((s) => String(s.schoolId || "")).filter(Boolean))];
    }
    return api(req, env, { ok: true, count: targets.length });
  }
  if (path === "/api/identity-admin/notifications" && req.method === "POST") {
    let body = {};
    try { body = await req.json(); } catch (e) { body = {}; }
    const title = String(body.title || "").trim().slice(0, 140);
    const msgBody = String(body.body || "").trim().slice(0, 400);
    const level = ["info", "warning", "urgent"].includes(body.level) ? body.level : "info";
    if (!title) return api(req, env, { ok: false, error: "title required" }, 400);
    const audience = body.audience && typeof body.audience === "object" ? body.audience : (body.audience ? { type: String(body.audience) } : (body.orgId ? { type: "org", orgId: String(body.orgId) } : { type: "all" }));
    let targets = [];
    if (audience.type === "org" || audience.orgId) {
      const oid = String(audience.orgId || body.orgId || "").trim();
      if (oid && await getOrg(env, oid)) targets = [oid];
    } else {
      const schools = await selectAudience(env, audience, Date.now());
      targets = [...new Set((schools || []).map((s) => String(s.schoolId || "")).filter(Boolean))];
    }
    if (!targets.length) return api(req, env, { ok: false, error: "no recipients" }, 400);
    let count = 0;
    const firstId = "";
    const ids = [];
    for (const oid of targets) {
      const org = await getOrg(env, oid);
      if (!org) continue;
      const key = "he:" + oid + ":notifications";
      let items = [];
      try { items = JSON.parse(await env.SCHOOL.get(key) || "[]"); } catch (e) { items = []; }
      const notif = { id: "adm" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), level, title, body: msgBody, from: "HAOMA Admin", fromId: "admin", at: Date.now(), readBy: [] };
      items.unshift(notif);
      items = items.slice(0, 100);
      await env.SCHOOL.put(key, JSON.stringify(items));
      ids.push(notif.id);
      count++;
    }
    await audit(env, req, "admin_notification", targets.join(","), title);
    return api(req, env, { ok: true, count, id: ids[0] || "" });
  }
  return api(req, env, { ok: false, error: "not found" }, 404);
}
__name(handleIdentityAdmin, "handleIdentityAdmin");
async function requireEmailAdmin(env, req) {
  const adm = await requireAdmin(env, req);
  if (adm) return { via: "cookie" };
  const key = req.headers.get("x-admin-key");
  if (!key) return null;
  const expected = env.ADMIN_KEY ? String(env.ADMIN_KEY) : "";
  if (expected && safeEqualStr(key, expected)) return { via: "key" };
  const stored = (await env.SCHOOL.get("admin:hash") || "").trim().toLowerCase();
  if (stored && safeEqualStr((await sha256hex(key)).toLowerCase(), stored)) return { via: "key" };
  return null;
}
__name(requireEmailAdmin, "requireEmailAdmin");
async function handleUnsubscribe(req, env) {
  const url = new URL(req.url);
  const token = url.searchParams.get("t") || "";
  const res = await unsubscribe(env, token);
  if (req.method === "POST") {
    return api(req, env, res.ok ? { ok: true, email: res.email } : { ok: false, error: "\u0631\u0627\u0628\u0637 \u0625\u0644\u063A\u0627\u0621 \u0627\u0644\u0627\u0634\u062A\u0631\u0627\u0643 \u063A\u064A\u0631 \u0635\u0627\u0644\u062D." }, res.ok ? 200 : 400);
  }
  const page = /* @__PURE__ */ __name((title, body) => `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title} \u2014 HAOMA Edu</title><style>body{margin:0;font-family:Tajawal,Tahoma,Arial,sans-serif;background:#f4eefb;color:#21152f;display:flex;align-items:center;justify-content:center;min-height:100vh;padding:20px}.card{max-width:480px;background:#fff;border:1px solid #dcd0ea;border-radius:16px;padding:26px;text-align:center}h1{color:#35175c;font-size:22px;margin:0 0 10px}p{line-height:1.9;color:#5b4a70}a{color:#7a2fc9}</style></head><body><div class="card"><h1>${title}</h1>${body}</div></body></html>`, "page");
  const html = res.ok ? page("\u062A\u0645 \u0625\u0644\u063A\u0627\u0621 \u0627\u0644\u0627\u0634\u062A\u0631\u0627\u0643 \u0645\u0646 \u0631\u0633\u0627\u0626\u0644 \u0627\u0644\u0625\u0639\u0644\u0627\u0646\u0627\u062A", `<p>\u0644\u0646 \u062A\u0635\u0644\u0643 \u0631\u0633\u0627\u0626\u0644 \u0627\u0644\u0625\u0639\u0644\u0627\u0646\u0627\u062A \u0648\u0627\u0644\u0639\u0631\u0648\u0636 \u0648\u0627\u0644\u0646\u0635\u0627\u0626\u062D \u0645\u0646 HAOMA Edu \u0625\u0644\u0649 <b dir="ltr">${escHtml(res.email)}</b>.</p><p>\u0631\u0633\u0627\u0626\u0644 \u0627\u0644\u0623\u0645\u0627\u0646 \u0648\u0627\u0644\u0627\u0634\u062A\u0631\u0627\u0643 \u0648\u0627\u0644\u0641\u0648\u0627\u062A\u064A\u0631 \u062A\u0628\u0642\u0649 \u0645\u0641\u0639\u0651\u0644\u0629 \u0644\u0623\u0646\u0647\u0627 \u0645\u0631\u062A\u0628\u0637\u0629 \u0628\u062D\u0633\u0627\u0628\u0643.</p><p><a href="https://edu.haoma.ly/account">\u0625\u062F\u0627\u0631\u0629 \u062A\u0641\u0636\u064A\u0644\u0627\u062A \u0627\u0644\u0631\u0633\u0627\u0626\u0644 \u0645\u0646 \u062D\u0633\u0627\u0628\u0643</a></p>`) : page("\u0631\u0627\u0628\u0637 \u0625\u0644\u063A\u0627\u0621 \u0627\u0644\u0627\u0634\u062A\u0631\u0627\u0643 \u063A\u064A\u0631 \u0635\u0627\u0644\u062D", "<p>\u062A\u062D\u0642\u0642 \u0645\u0646 \u0627\u0644\u0631\u0627\u0628\u0637 \u0641\u064A \u0627\u0644\u0631\u0633\u0627\u0644\u0629 \u0623\u0648 \u062A\u0648\u0627\u0635\u0644 \u0645\u0639 \u0627\u0644\u062F\u0639\u0645.</p>");
  return new Response(html, { status: res.ok ? 200 : 400, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", ...SECURITY_HEADERS } });
}
__name(handleUnsubscribe, "handleUnsubscribe");
async function handleEmailPrefs(req, env) {
  const a = await requireUser(env, req);
  if (!a) return api(req, env, { ok: false, code: "unauthorized" }, 401);
  if (a.user.role !== "owner") return api(req, env, { ok: false, error: "\u063A\u064A\u0631 \u0645\u0635\u0631\u062D" }, 403);
  if (req.method === "GET") return api(req, env, await getOwnerPrefs(env, a.user));
  const body = await req.json().catch(() => ({}));
  if (typeof body.announcements !== "boolean") return api(req, env, { ok: false, error: "\u0642\u064A\u0645\u0629 \u063A\u064A\u0631 \u0635\u0627\u0644\u062D\u0629" }, 400);
  const r = await setOwnerPrefs(env, a.user, body.announcements);
  await audit(env, req, "email_prefs_updated", a.user.email, body.announcements ? "announcements:on" : "announcements:off");
  return api(req, env, r);
}
__name(handleEmailPrefs, "handleEmailPrefs");
async function handleEmailAdmin(req, env, path, ctx) {
  const auth = await requireEmailAdmin(env, req);
  if (!auth) return api(req, env, { ok: false, code: "unauthorized", error: "\u064A\u0631\u062C\u0649 \u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u062F\u062E\u0648\u0644" }, 401);
  const method = req.method;
  const ip = req.headers.get("cf-connecting-ip") || "0";
  if (path === "/api/admin/email/diagnostics" && method === "GET") {
    const out = { ok: true, provider: env.RESEND_API_KEY ? "resend" : env.EMAIL ? "cloudflare" : "none", from: fromAddress(env), replyTo: replyToAddress(env), domains: [] };
    if (env.RESEND_API_KEY) {
      try {
        const dr = await fetch("https://api.resend.com/domains", { headers: { Authorization: `Bearer ${String(env.RESEND_API_KEY).trim()}` } });
        const dj = await dr.json().catch(() => ({}));
        if (dr.ok) {
          out.domains = (Array.isArray(dj.data) ? dj.data : []).map((d) => ({ id: d.id, name: d.name, status: d.status, region: d.region, created_at: d.created_at }));
        } else {
          out.providerError = dj && (dj.message || dj.error) || `Resend HTTP ${dr.status}`;
        }
      } catch (e) {
        out.providerError = e && e.message || "network error";
      }
    }
    return api(req, env, out);
  }
  if (path === "/api/admin/email/preview" && method === "POST") {
    const body = await req.json().catch(() => ({}));
    return api(req, env, await previewBroadcast(env, { subject: body.subject, body: body.body, lang: body.lang }));
  }
  if (path === "/api/admin/email/test" && method === "POST") {
    if (!await rateLimit(env, `et:${ip}`, 20, 3600)) return api(req, env, { ok: false, error: "\u0645\u062D\u0627\u0648\u0644\u0627\u062A \u0643\u062B\u064A\u0631\u0629. \u062D\u0627\u0648\u0644 \u0644\u0627\u062D\u0642\u0627\u064B." }, 429);
    const body = await req.json().catch(() => ({}));
    const r = await sendTest(env, { subject: body.subject, body: body.body, lang: body.lang, to: body.to });
    await audit(env, req, "email_test_sent", env.ADMIN_EMAIL || "admin", r.ok ? "sent" : r.code || "failed");
    return api(req, env, r, r.ok ? 200 : r.status === "invalid_subject" || r.status === "invalid_body" || r.error ? 400 : 502);
  }
  if (path === "/api/admin/email/audience" && method === "POST") {
    const body = await req.json().catch(() => ({}));
    return api(req, env, await audiencePreview(env, body.audience, Date.now()));
  }
  if (path === "/api/admin/email/send" && method === "POST") {
    if (!await rateLimit(env, `es:${ip}`, 30, 3600)) return api(req, env, { ok: false, error: "\u0645\u062D\u0627\u0648\u0644\u0627\u062A \u0643\u062B\u064A\u0631\u0629. \u062D\u0627\u0648\u0644 \u0644\u0627\u062D\u0642\u0627\u064B." }, 429);
    const body = await req.json().catch(() => ({}));
    const r = await startBroadcast(env, {
      subject: body.subject,
      body: body.body,
      lang: body.lang,
      audience: body.audience,
      confirm: body.confirm === true,
      createdBy: auth.via === "cookie" ? "admin" : "admin-key"
    });
    if (r.ok) {
      await audit(env, req, "email_broadcast_queued", "admin", `${r.batch.id} total=${r.recipients}`);
      if (!env.EMAIL_QUEUE && ctx && ctx.waitUntil) ctx.waitUntil(processBatchChunk(env, r.batch.id).catch(() => {
      }));
    }
    return api(req, env, r, r.ok ? 200 : r.code === "batch_active" ? 409 : 400);
  }
  if (path === "/api/admin/email/batches" && method === "GET") {
    const rows = await listBatches(env, 50);
    return api(req, env, { ok: true, batches: rows.map(publicBatch) });
  }
  const m = /^\/api\/admin\/email\/batches\/([A-Za-z0-9_]+)(\/cancel)?$/.exec(path);
  if (m) {
    const id = m[1];
    if (m[2] && method === "POST") {
      const r = await cancelBatch(env, id);
      if (r.ok) await audit(env, req, "email_broadcast_cancelled", "admin", id);
      return api(req, env, r, r.ok ? 200 : 400);
    }
    if (!m[2] && method === "GET") {
      const detail = await batchDetail(env, id);
      if (!detail) return api(req, env, { ok: false, error: "\u0627\u0644\u062D\u0645\u0644\u0629 \u063A\u064A\u0631 \u0645\u0648\u062C\u0648\u062F\u0629" }, 404);
      if (!env.EMAIL_QUEUE && (detail.batch.state === "queued" || detail.batch.state === "running")) {
        await processBatchChunk(env, id).catch(() => {
        });
        const fresh = await batchDetail(env, id);
        return api(req, env, { ok: true, ...fresh });
      }
      return api(req, env, { ok: true, ...detail });
    }
  }
  if (path === "/api/admin/email/log" && method === "GET") {
    const u = new URL(req.url);
    const limit = Math.min(1e3, Math.max(1, Number(u.searchParams.get("limit")) || 100));
    const format = u.searchParams.get("format") || "json";
    const opts = { limit, batchId: u.searchParams.get("batch_id") || "", status: u.searchParams.get("status") || "" };
    const data = await emailLogForAdmin(env, opts);
    if (format === "csv") {
      return new Response(emailLogCsv(data.rows), {
        status: 200,
        headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": 'attachment; filename="haoma-email-log.csv"', "cache-control": "no-store" }
      });
    }
    return api(req, env, data);
  }
  if (path === "/api/admin/email/quota" && method === "GET") {
    const { quotaUsage: quotaUsage2, todaySentCount: todaySentCount2 } = await Promise.resolve().then(() => (init_emailstore(), emailstore_exports));
    const quota = await quotaUsage2(env);
    const cap = Number(env.DAILY_CAP) || 500;
    const today = await todaySentCount2(env);
    return api(req, env, { ok: true, quota, daily: { cap, used: today, remaining: Math.max(0, cap - today) } });
  }
  return api(req, env, { ok: false, error: "not found" }, 404);
}
__name(handleEmailAdmin, "handleEmailAdmin");
async function handleAuth(req, env, path) {
  switch (true) {
    case (path === "/api/auth/config" && req.method === "GET"):
      return api(req, env, { ok: true, googleClientId: env.GOOGLE_CLIENT_ID || "", appUrl: baseUrl2(env), schoolUrl: env.SCHOOL_URL || "https://school.haoma.ly", emailConfigured: !!(env.RESEND_API_KEY || env.EMAIL), emailProvider: env.RESEND_API_KEY ? "resend" : env.EMAIL ? "cloudflare" : "" });
    case (path === "/api/auth/lookup" && req.method === "POST"): {
      const body = await req.json().catch(() => ({}));
      const email = normEmail(body.email || "");
      if (!isValidEmail(email)) return api(req, env, { ok: false, error: "البريد الإلكتروني غير صالح." }, 400);
      const user = await getUser(env, email);
      if (!user) return api(req, env, { ok: true, exists: false, kinds: [] }, 200);
      const orgIds = Array.isArray(user.orgIds) && user.orgIds.length ? user.orgIds : [user.orgId].filter(Boolean);
      const kinds = [];
      const orgs = [];
      for (const oid of orgIds) {
        const oo = await getOrg(env, oid);
        if (oo) { const k = orgKindOf(oo); if (!kinds.includes(k)) kinds.push(k); orgs.push({ kind: k, name: oo.name }); }
      }
      if (!kinds.length && user.orgId) {
        const oo = await getOrg(env, user.orgId);
        if (oo) { const k = orgKindOf(oo); kinds.push(k); orgs.push({ kind: k, name: oo.name }); }
      }
      return api(req, env, { ok: true, exists: true, kinds, orgs }, 200);
    }
    case (path === "/api/auth/register" && req.method === "POST"):
      return handleRegister(req, env);
    case (path === "/api/auth/google" && req.method === "POST"):
      return handleGoogle(req, env);
    case (path === "/api/auth/login" && req.method === "POST"):
      return handleLogin(req, env);
    case (path === "/api/auth/me" && req.method === "GET"):
      return handleMe(req, env);
    case (path === "/api/auth/logout" && req.method === "POST"):
      return handleLogout(req, env);
    case (path === "/api/auth/verify" && req.method === "POST"):
      return handleVerify(req, env);
    case (path === "/api/auth/otp/request" && req.method === "POST"): {
      const body = await req.json().catch(() => ({}));
      const email = normEmail(body.email || "");
      if (!isValidEmail(email)) return api(req, env, { ok: false, error: "البريد الإلكتروني غير صالح." }, 400);
      const user = await getUser(env, email);
      if (!user) return api(req, env, { ok: false, error: "المستخدم غير موجود." }, 404);
      const code = String(Math.floor(100000 + Math.random() * 900000));
      await env.SCHOOL.put("idn:otp:" + email, code, { expirationTtl: 600 });
      const rendered = renderEmail ? null : null;
      await sendEmail(env, { to: email, type: "verify", lang: user.lang || "ar", data: { name: user.name, url: code } });
      return api(req, env, { ok: true, message: "تم إرسال رمز التحقق." }, 200);
    }
    case (path === "/api/auth/otp/verify" && req.method === "POST"): {
      const body = await req.json().catch(() => ({}));
      const email = normEmail(body.email || "");
      const code = String(body.code || "").trim();
      if (!isValidEmail(email) || !code) return api(req, env, { ok: false, error: "بيانات غير صالحة." }, 400);
      const stored = await env.SCHOOL.get("idn:otp:" + email);
      if (!stored || stored !== code) return api(req, env, { ok: false, error: "رمز التحقق غير صحيح أو منتهي." }, 400);
      await env.SCHOOL.delete("idn:otp:" + email);
      const user = await getUser(env, email);
      if (user) { user.status = "active"; user.verifiedAt = user.verifiedAt || Date.now(); await putUser(env, user); }
      return api(req, env, { ok: true, message: "تم التحقق." }, 200);
    }
    case (path === "/api/auth/resend-verification" && req.method === "POST"):
      return handleResendVerify(req, env);
    case (path === "/api/auth/forgot" && req.method === "POST"):
      return handleForgot(req, env);
    case (path === "/api/auth/reset" && req.method === "POST"):
      return handleReset(req, env);
    case (path === "/api/auth/change-password" && req.method === "POST"):
      return handleChangePassword(req, env);
    case (path === "/api/auth/sessions" && req.method === "GET"):
      return handleSessions(req, env, path);
    case (path === "/api/auth/sessions/revoke" && req.method === "POST"):
      return handleSessions(req, env, path);
    default:
      return api(req, env, { ok: false, error: "not found" }, 404);
  }
}
__name(handleAuth, "handleAuth");

async function sendInactiveReminders(env) {
  const users = await listUsers(env);
  const now = Date.now();
  let sent = 0;
  for (const u of users) {
    if (sent >= 80) break;
    if (u.role === "owner") continue; // subscribers (school/university owners) must not receive reactivation messages
    if (u.status !== "active" || !u.lastLoginAt) continue;
    if (now - u.lastLoginAt < 30 * 864e5) continue;
    if (u.inactiveRemindedAt && now - u.inactiveRemindedAt < 30 * 864e5) continue;
    const ok = await sendEmail(env, { to: u.email, type: "reactivation", lang: u.lang || "ar", data: { name: u.name, url: baseUrl2(env) + "/login" } });
    if (ok) {
      u.inactiveRemindedAt = now;
      await putUser(env, u);
      sent++;
    }
  }
  return sent;
}
__name(sendInactiveReminders, "sendInactiveReminders");

// ===================== Current production module (subscriptions / admin panel / legacy API) =====================
const LEGACY = (() => {
// HAOMA EDU — Pages Worker: subscription requests, comments, admin panel
const PANEL = '/haoma-panel-7c41e9';
const CONTROL_HOST = 'control.haoma.ly';
const PLANS = { m: { l: 'شهري', p: 40, d: 30 }, y: { l: 'سنوي', p: 450, d: 365 }, t: { l: '3 سنوات', p: 1200, d: 1095 } };
const DAY = 86400000;
const TRIAL_DAYS = 3;
// مفتاح إعداد لوحة الإدارة: يمنع أي زائر من تعيين كلمة المرور. يُستخدم مرة واحدة عند أول إعداد.
const SETUP_KEY = 'haoma-setup-7f3k9x2m6q4v8p1w';
const FILE_RE = /^data:(image\/(png|jpeg|webp|gif)|application\/pdf);base64,/;
const WHATSAPP = '218934754022';
const MAX_FILES = 3;
const MAX_FILE_BYTES = 4 * 1024 * 1024;
const DEFAULT_SETTINGS = {
  plans: { m: { l: 'شهري', p: 40, d: 30 }, y: { l: 'سنوي', p: 450, d: 365 }, t: { l: '3 سنوات', p: 1200, d: 1095 } },
  bank: { beneficiary: 'HAOMA للأنظمة الإلكترونية والحلول التقنية', bank: '', account: '', iban: '', note: '' },
  whatsapp: WHATSAPP
};
const SETTING_PLAN_KEYS = ['m', 'y', 't'];
function cleanSettings(raw) {
  const s = raw && typeof raw === 'object' ? raw : {};
  const plans = {};
  for (const k of SETTING_PLAN_KEYS) {
    const d = DEFAULT_SETTINGS.plans[k], v = s.plans && s.plans[k] ? s.plans[k] : {};
    plans[k] = {
      l: String(v.l != null ? v.l : d.l).trim().slice(0, 40) || d.l,
      p: Math.max(0, Math.min(99999999, Math.round(+(v.p != null ? v.p : d.p) || 0))),
      d: Math.max(1, Math.min(3650, Math.round(+(v.d != null ? v.d : d.d) || d.d)))
    };
  }
  const b = s.bank && typeof s.bank === 'object' ? s.bank : {};
  const db = DEFAULT_SETTINGS.bank;
  return {
    plans,
    bank: {
      beneficiary: String(b.beneficiary != null ? b.beneficiary : db.beneficiary).trim().slice(0, 120) || db.beneficiary,
      bank: String(b.bank != null ? b.bank : db.bank).trim().slice(0, 80),
      account: String(b.account != null ? b.account : db.account).trim().slice(0, 80),
      iban: String(b.iban != null ? b.iban : db.iban).trim().slice(0, 80),
      note: String(b.note != null ? b.note : db.note).trim().slice(0, 240)
    },
    whatsapp: String(s.whatsapp != null ? s.whatsapp : DEFAULT_SETTINGS.whatsapp).replace(/[^\d]/g, '').slice(0, 20) || WHATSAPP
  };
}
async function getSettings(KV) {
  let raw = null;
  try { raw = JSON.parse((await KV.get('sub:settings')) || 'null'); } catch (e) { raw = null; }
  return cleanSettings(raw);
}

const SEC = {
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'strict-origin-when-cross-origin',
  'x-frame-options': 'DENY',
  'permissions-policy': 'camera=(), microphone=(), geolocation=()',
  'strict-transport-security': 'max-age=31536000; includeSubDomains',
  'content-security-policy': "default-src 'self' blob:; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self'; font-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'"
};
const withSec = h => { for (const k in SEC) if (!h.has(k)) h.set(k, SEC[k]); return h; };
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: withSec(new Headers({ 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' })) });
const uid = (n = 10) => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => b.toString(16).padStart(2, '0')).join('');
const enc = new TextEncoder();
const toHex = buf => Array.from(new Uint8Array(buf), b => b.toString(16).padStart(2, '0')).join('');
const sha = async s => toHex(await crypto.subtle.digest('SHA-256', enc.encode(s)));
const cookie = (req, name) => { const m = (req.headers.get('cookie') || '').match(new RegExp('(?:^|;\\s*)' + name + '=([^;]+)')); return m ? m[1] : ''; };
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const bad = m => json({ ok: false, error: m }, 400);
const forbidden = m => json({ ok: false, error: m || 'forbidden' }, 403);
const tooMany = m => json({ ok: false, error: m || 'rate limited' }, 429);
const MAX_BODY_BYTES = 8 * 1024 * 1024;

// تدوين حدث أمني في سجل مركزي (seclog:*).
async function secLog(KV, event, details) {
  try {
    const now = Date.now();
    const rec = { at: now, event: String(event || '').slice(0, 60), details: details && typeof details === 'object' ? details : { msg: String(details || '').slice(0, 240) } };
    await KV.put('seclog:' + String(now).padStart(15, '0') + ':' + uid(4), JSON.stringify(rec));
  } catch (e) {}
}

// التحقق من Origin لطلبات تغيير الحالة (CSRF).
function originOk(req) {
  const origin = req.headers.get('origin');
  if (!origin) return true; // non-browser or same-origin without Origin header
  try {
    const o = new URL(origin), r = new URL(req.url);
    return o.host === r.host;
  } catch (e) { return false; }
}

// قراءة JSON مع فرض Content-Type وحد الحجم.
async function readJsonBody(req) {
  const ct = String(req.headers.get('content-type') || '').toLowerCase();
  if (!ct.includes('application/json')) return { error: 'content-type must be application/json', status: 415 };
  const cl = parseInt(req.headers.get('content-length') || '0', 10);
  if (cl && cl > MAX_BODY_BYTES) return { error: 'payload too large', status: 413 };
  let text;
  try { text = await req.text(); } catch (e) { return { error: 'invalid body', status: 400 }; }
  if (text.length > MAX_BODY_BYTES) return { error: 'payload too large', status: 413 };
  let body;
  try { body = JSON.parse(text || '{}'); } catch (e) { return { error: 'invalid json', status: 400 }; }
  if (body === null || typeof body !== 'object' || Array.isArray(body)) return { error: 'invalid json', status: 400 };
  return { body };
}

// Base32 (RFC 4648) for TOTP secrets.
const B32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
function base32Encode(bytes) {
  let bits = 0, value = 0, out = '';
  for (const b of bytes) {
    value = (value << 8) | b; bits += 8;
    while (bits >= 5) { out += B32[(value >>> (bits - 5)) & 31]; bits -= 5; }
  }
  if (bits > 0) out += B32[(value << (5 - bits)) & 31];
  while (out.length % 8) out += '=';
  return out;
}
function base32Decode(s) {
  const clean = String(s || '').replace(/=+$/, '').toUpperCase().replace(/\s/g, '');
  let bits = 0, value = 0, out = [];
  for (const c of clean) {
    const i = B32.indexOf(c);
    if (i < 0) return null;
    value = (value << 5) | i; bits += 5;
    if (bits >= 8) { out.push((value >>> (bits - 8)) & 255); bits -= 8; }
  }
  return new Uint8Array(out);
}
async function totpCode(secret, counter) {
  const keyBytes = base32Decode(secret);
  if (!keyBytes) return null;
  const key = await crypto.subtle.importKey('raw', keyBytes, { name: 'HMAC', hash: 'SHA-1' }, false, ['sign']);
  const buf = new ArrayBuffer(8);
  const view = new DataView(buf);
  // counter as 64-bit big-endian
  let c = counter;
  view.setUint32(4, c & 0xffffffff, false);
  view.setUint32(0, Math.floor(c / 0x100000000), false);
  const sig = new Uint8Array(await crypto.subtle.sign('HMAC', key, buf));
  const off = sig[sig.length - 1] & 0x0f;
  const code = ((sig[off] & 0x7f) << 24) | ((sig[off + 1] & 0xff) << 16) | ((sig[off + 2] & 0xff) << 8) | (sig[off + 3] & 0xff);
  return String(code % 1000000).padStart(6, '0');
}
async function totpVerify(secret, code, window = 1) {
  const now = Math.floor(Date.now() / 1000);
  const counter = Math.floor(now / 30);
  const c = String(code || '').replace(/\D/g, '');
  if (c.length !== 6) return false;
  for (let i = -window; i <= window; i++) {
    const expected = await totpCode(secret, counter + i);
    if (expected && expected === c) return true;
  }
  return false;
}
const validPhone = p => p.replace(/\D/g, '').length >= 8 && p.replace(/\D/g, '').length <= 15;
// حد Cloudflare Workers لـ PBKDF2 هو 100000 دورة؛ أعلى من ذلك يفشل تسجيل الدخول.
const PBKDF2_ITER = 100000;

async function hashPw(pw) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: PBKDF2_ITER, hash: 'SHA-256' }, key, 256);
  return 'pbkdf2$' + PBKDF2_ITER + '$' + toHex(salt) + '$' + toHex(bits);
}
function hexToBytes(h) {
  const out = new Uint8Array(h.length / 2);
  for (let i = 0; i < out.length; i++) out[i] = parseInt(h.slice(i * 2, i * 2 + 2), 16);
  return out;
}
async function verifyPbkdf2(pw, stored) {
  const [, iter, saltHex, hashHex] = stored.split('$');
  if (!saltHex || !hashHex || !/^[0-9a-f]+$/i.test(saltHex)) return false;
  const key = await crypto.subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: hexToBytes(saltHex), iterations: +iter || PBKDF2_ITER, hash: 'SHA-256' }, key, 256);
  return toHex(bits) === hashHex;
}
// كلمة مرور الإدارة مشتركة مع worker الهوية (haoma-edu): admin:hash = SHA-256 خام لكلمة المرور.
// admin:hash2 = PBKDF2 لواجهة control.haoma.ly (اختياري، لا يكسر تسجيل دخول edu.haoma.ly/admin).
// كما ندعم صيغة قديمة 'h:<pw>' وصيغة pbkdf2$ إن وُجدت في admin:hash.
async function verifyPw(pw, primary, secondary) {
  if (secondary && secondary.startsWith('pbkdf2$') && await verifyPbkdf2(pw, secondary)) return true;
  if (!primary) return false;
  if (primary.startsWith('pbkdf2$')) return await verifyPbkdf2(pw, primary);
  const p = primary.trim().toLowerCase();
  if (/^[0-9a-f]{64}$/.test(p)) return (await sha(pw)) === p || (await sha('h:' + pw)) === p;
  return false;
}

// جلسة الإدارة الموحدة: نقبل جلسة الهوية (haoma_adm -> idn:adm:<hash>) أو جلسة control القديمة (adm -> sess:).
async function adminAuth(req, env) {
  const KV = env.SCHOOL;
  const idTok = cookie(req, 'haoma_adm');
  if (idTok) {
    const raw = await KV.get('idn:adm:' + (await sha(idTok)));
    if (!raw) return null;
    try { const rec = JSON.parse(raw); if (!rec || (rec.exp && +rec.exp < Date.now())) return null; return { via: 'idn', token: idTok, who: rec.email || rec.name || 'admin' }; } catch (e) { return null; }
  }
  const tok = cookie(req, 'adm');
  if (tok && (await KV.get('sess:' + tok))) return { via: 'legacy', token: tok, who: 'admin' };
  return null;
}

// مزامنة حالة الاشتراك مع حساب المدرسة في منظومة الهوية (idn:org) ليعمل استهداف مركز الرسائل (نشط/ينتهي/منتهي).
async function syncOrg(env, r) {
  try {
    const KV = env.SCHOOL;
    let match = null;
    if (r.orgId) {
      try { match = JSON.parse((await KV.get('idn:org:' + r.orgId)) || 'null'); } catch (e) { match = null; }
      if (!match || !match.id) match = null;
    }
    if (!match) {
      const name = String(r.school || '').trim().toLowerCase();
      const mail = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v || '').trim()) ? String(v).trim().toLowerCase() : '';
      const wantEmail = mail(r.email) || mail(r.user);
      if (!name && !wantEmail) return null;
      let cursor, orgs = [];
      for (let i = 0; i < 5; i++) {
        const ls = await KV.list({ prefix: 'idn:org:', cursor, limit: 1000 });
        for (const k of ls.keys) { const v = await KV.get(k.name); if (!v) continue; try { const o = JSON.parse(v); if (o && o.id) orgs.push(o); } catch (e) {} }
        if (ls.list_complete || !ls.cursor) break;
        cursor = ls.cursor;
      }
      match = orgs.find(o => (wantEmail && String(o.ownerEmail || '').trim().toLowerCase() === wantEmail) || (name && String(o.name || '').trim().toLowerCase() === name));
    }
    if (!match) return null;
    if ((r.kind === 'paid' || r.kind === 'trial') && r.status === 'approved' && r.until) {
      match.ends = Math.max(+match.ends || 0, +r.until);
      match.plan = r.plan || match.plan || '';
      match.subStatus = 'active';
    } else if (r.status === 'suspended' || r.status === 'cancelled') {
      match.subStatus = r.status;
    }
    match.subUpdatedAt = Date.now();
    match.lastReqId = r.id;
    await KV.put('idn:org:' + match.id, JSON.stringify(match));
    await KV.put('orgsub:' + match.id, r.id);
    return { id: match.id, name: match.name || '' };
  } catch (e) { return null; }
}

function b64ToBytes(b64) {
  const bin = atob(b64), out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

// هوية المدرسة من جلسة الدخول الموحدة (haoma_id) — تُستخدم لربط الطلب بالمدرسة دون الاعتماد على بيانات يرسلها المتصفح.
async function identity(req, KV) {
  const tok = cookie(req, 'haoma_id');
  if (!tok) return null;
  let s = null;
  try { s = JSON.parse((await KV.get('idn:sess:' + (await sha(tok)))) || 'null'); } catch (e) { return null; }
  if (!s || !s.email || (s.exp && +s.exp < Date.now())) return null;
  const email = String(s.email).trim().toLowerCase();
  let user = null, org = null;
  try { user = JSON.parse((await KV.get('idn:user:' + email)) || 'null'); } catch (e) { user = null; }
  if (!user || user.status === 'suspended') return null;
  if (user.orgId) { try { org = JSON.parse((await KV.get('idn:org:' + user.orgId)) || 'null'); } catch (e) { org = null; } }
  return { user, org: org && org.id ? org : null, email };
}
async function subAudit(KV, action, rec, auth, note) {
  try {
    const now = Date.now();
    const ev = { at: now, action, id: rec && rec.id || '', ref: rec && rec.ref || '', school: rec && rec.school || '', by: auth && auth.who || 'system', note: String(note || '').slice(0, 240) };
    await KV.put('subaudit:' + String(now).padStart(15, '0') + ':' + uid(4), JSON.stringify(ev));
  } catch (e) {}
}
function reqRef(r) { return r.ref || ('HA-' + String(r.id || '').slice(0, 4).toUpperCase()); }
function pushHistory(rec, status, note, extra) {
  if (!Array.isArray(rec.history)) rec.history = [];
  rec.history.push(Object.assign({ at: Date.now(), status, note: String(note || '') }, extra || {}));
}
function reqView(r, S) {
  const pl = S && S.plans ? S.plans[r.plan] : null;
  const hist = Array.isArray(r.history) ? r.history : [];
  const files = Array.isArray(r.files) ? r.files.map(f => ({ name: f.name || '', type: f.type || '', size: +f.size || 0 })) : (r.file ? [{ name: r.fileName || 'مستند الدفع', type: '', size: 0 }] : []);
  return {
    id: r.id, ref: reqRef(r), status: r.status, kind: r.kind || 'paid', school: r.school || '', user: r.user || '',
    plan: r.plan || '', planLabel: pl ? pl.l : '', amount: r.amount != null ? +r.amount : (pl ? pl.p : 0), days: pl ? pl.d : 0,
    method: r.method || 'bank', features: Array.isArray(r.features) ? r.features : [], note: r.note || '', reason: r.reason || '',
    createdAt: r.created || r.createdAt || null, updatedAt: r.updatedAt || r.approvedAt || r.rejectedAt || r.uploadedAt || r.created || null,
    until: r.until || null, approvedAt: r.approvedAt || null, uploadedAt: r.uploadedAt || null, fileName: r.fileName || '', files,
    history: hist, orgId: r.orgId || ''
  };
}
function fileKindOk(type, b) {
  const at = (i, a) => a.every((x, j) => b[i + j] === x);
  if (type === 'image/png') return at(0, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  if (type === 'image/jpeg') return at(0, [0xff, 0xd8, 0xff]);
  if (type === 'image/gif') return b[0] === 0x47 && b[1] === 0x49 && b[2] === 0x46;
  if (type === 'image/webp') return at(0, [0x52, 0x49, 0x46, 0x46]);
  if (type === 'application/pdf') return at(0, [0x25, 0x50, 0x44, 0x46, 0x2d]);
  return false;
}
// فحص مستند الدفع الجديد: النوع والحجم والتوقيع الثنائي (magic bytes) ثم بصمة SHA-256 لمنع إعادة الاستخدام.
async function checkPaymentFile(data) {
  const raw = String(data || '');
  const m = /^data:([^;,]+);base64,([\s\S]+)$/.exec(raw);
  if (!m) return { error: 'نوع الملف غير مدعوم. المسموح: JPG أو PNG أو PDF.' };
  const type = m[1].toLowerCase();
  if (!/^image\/(png|jpeg|webp|gif)$/.test(type) && type !== 'application/pdf') return { error: 'نوع الملف غير مدعوم. المسموح: JPG أو PNG أو PDF.' };
  if (raw.length > 5600000) return { error: 'حجم الملف كبير. الحد الأقصى 4 ميجابايت لكل ملف.' };
  let bytes;
  try { bytes = b64ToBytes(m[2]); } catch (e) { return { error: 'ملف غير صالح.' }; }
  if (bytes.length < 20 || bytes.length > MAX_FILE_BYTES) return { error: 'حجم الملف غير مناسب. الحد الأقصى 4 ميجابايت لكل ملف.' };
  if (!fileKindOk(type, bytes)) return { error: 'محتوى الملف لا يطابق نوعه. أرفق صورة أو PDF صحيحاً.' };
  const hash = toHex(await crypto.subtle.digest('SHA-256', bytes));
  return { type, bytes, size: bytes.length, hash };
}

async function proxyToEdu(req, p) {
  const u = new URL(req.url);
  const target = 'https://edu.haoma.ly' + p + u.search;
  const headers = new Headers();
  for (const [k, v] of req.headers) {
    if (k.toLowerCase() === 'host') continue;
    headers.set(k, v);
  }
  const init = { method: req.method, headers, redirect: 'manual' };
  if (req.method !== 'GET' && req.method !== 'HEAD') init.body = req.body;
  let res;
  try { res = await fetch(target, init); }
  catch (e) { return json({ ok: false, error: 'proxy error' }, 502); }
  const h = new Headers();
  for (const [k, v] of res.headers) {
    if (k.toLowerCase() === 'set-cookie') continue;
    h.set(k, v);
  }
  const cookies = (typeof res.headers.getSetCookie === 'function') ? res.headers.getSetCookie() : [];
  if (!cookies.length) {
    const sc = res.headers.get('set-cookie');
    if (sc) cookies.push(sc);
  }
  for (const c of cookies) h.append('set-cookie', c);
  for (const k in SEC) if (!h.has(k)) h.set(k, SEC[k]);
  return new Response(res.body, { status: res.status, statusText: res.statusText, headers: h });
}

async function api(req, env, p) {
  const KV = env.SCHOOL;
  if (!KV) return json({ ok: false, error: 'server not configured' }, 500);
  // دمج لوحة الهوية/الرسائل (edu) في control.haoma.ly: تمرير طلباتها إلى worker haoma-edu.
  if (p.startsWith('/api/identity-admin/') || p.startsWith('/api/admin/email/')) {
    return await proxyToEdu(req, p);
  }
  const ip = req.headers.get('cf-connecting-ip') || 'x';
  // CSRF: reject cross-origin state-changing requests from browsers.
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method) && !originOk(req)) {
    await secLog(KV, 'csrf_blocked', { ip, path: p, origin: req.headers.get('origin') });
    return forbidden('cross-origin request blocked');
  }
  // Rate limiting عام لواجهة API (نافذة 60 ثانية، 120 طلب لكل IP).
  const rlKey = 'rlg:' + ip;
  const rlCount = +(await KV.get(rlKey)) || 0;
  if (rlCount >= 120) {
    await secLog(KV, 'rate_limit', { ip, path: p });
    return tooMany('too many requests');
  }
  await KV.put(rlKey, String(rlCount + 1), { expirationTtl: 60 });
  // فرض Content-Type + حد الحجم على طلبات JSON.
  if (['POST', 'PUT', 'PATCH'].includes(req.method)) {
    const ct = String(req.headers.get('content-type') || '').toLowerCase();
    if (!ct.includes('application/json')) {
      return json({ ok: false, error: 'content-type must be application/json' }, 415);
    }
    const cl = parseInt(req.headers.get('content-length') || '0', 10);
    if (cl && cl > MAX_BODY_BYTES) return json({ ok: false, error: 'payload too large' }, 413);
  }

  // ===== HAOMA Smart Access: الباقات وبيانات الدفع وحالة اشتراك المدرسة =====
  if (p === '/api/subscription/plans' && req.method === 'GET') {
    const S = await getSettings(KV), want = new URL(req.url).searchParams.get('plan') || '';
    const out = { ok: true, plans: S.plans, whatsapp: S.whatsapp };
    if (want && S.plans[want]) { out.selected = Object.assign({ id: want }, S.plans[want]); out.bank = S.bank; }
    return json(out);
  }

  if (p === '/api/subscription/status' && req.method === 'GET') {
    const S = await getSettings(KV), idn = await identity(req, KV);
    if (!idn) return json({ ok: false, code: 'unauthorized', error: 'يلزم تسجيل الدخول' }, 401);
    const org = idn.org, now = Date.now();
    if (!org) return json({ ok: true, state: 'trial', active: false, until: null, plan: '', org: null, request: null, plans: S.plans, whatsapp: S.whatsapp, bank: null, now });
    let latest = null;
    const lid = await KV.get('orgsub:' + org.id);
    if (lid && /^[a-f0-9]{20}$/.test(lid)) { try { latest = JSON.parse((await KV.get('req:' + lid)) || 'null'); } catch (e) { latest = null; } }
    if (!latest) {
      // احتياط: أحدث طلب مرتبط بمعرف المدرسة في السجلات القديمة.
      try {
        const ls = await KV.list({ prefix: 'req:', limit: 1000 });
        const arr = (await Promise.all(ls.keys.map(async k => { const v = await KV.get(k.name); try { return v ? JSON.parse(v) : null; } catch (e) { return null; } }))).filter(x => x && x.orgId === org.id);
        arr.sort((a, b) => (b.created || 0) - (a.created || 0));
        latest = arr[0] || null;
      } catch (e) { latest = null; }
    }
    const st = latest && latest.status;
    let state = 'trial', active = false, until = null, plan = '';
    if (st === 'suspended' || org.subStatus === 'suspended') state = 'suspended';
    else if (st === 'cancelled' || org.subStatus === 'cancelled') state = 'cancelled';
    else if (+org.ends > now) { state = 'active'; active = true; until = +org.ends; plan = org.plan || (latest && latest.plan) || ''; }
    else if (st === 'approved') state = 'expired';
    else if (st === 'pending') state = 'pending';
    else if (st === 'awaiting_document') state = 'awaiting_document';
    else if (st === 'rejected') state = 'rejected';
    else if (st === 'trial') state = (latest.until && +latest.until > now) ? 'trial' : 'expired';
    const latestView = latest ? reqView(latest, S) : null;
    return json({ ok: true, state, active, until, plan, planLabel: plan && S.plans[plan] ? S.plans[plan].l : '', org: { id: org.id, name: org.name || '' }, request: latestView, plans: S.plans, whatsapp: S.whatsapp, bank: latest && latest.plan ? S.bank : null, now });
  }

  if (p === '/api/payment-request' && req.method === 'POST') {
    let b; try { b = await req.json(); } catch (e) { return bad('بيانات غير صالحة'); }
    const S = await getSettings(KV), idn = await identity(req, KV), now = Date.now();
    const plan = S.plans[b.plan] ? b.plan : '';
    if (!plan) return bad('اختر الباقة أولاً');
    const method = b.method === 'whatsapp' ? 'whatsapp' : 'bank';
    const features = (Array.isArray(b.features) ? b.features : []).map(x => String(x || '').trim().slice(0, 60)).filter(Boolean).slice(0, 8);
    const note = String(b.note || '').trim().slice(0, 500);
    let orgId = '', school = '', user = '', email = '', phone = String(b.phone || '').replace(/[^\d+]/g, '').slice(0, 20);
    if (idn) { orgId = idn.org ? idn.org.id : ''; school = (idn.org && idn.org.name) || idn.user.org || ''; user = idn.user.name || idn.email; email = idn.email; }
    else { school = String(b.school || '').trim().slice(0, 120); user = String(b.user || '').trim().slice(0, 80) || 'مدير المدرسة'; phone = String(b.phone || '').replace(/[^\d+]/g, '').slice(0, 20); email = String(b.email || '').trim().toLowerCase().slice(0, 160); }
    if (!school) return bad('اسم المدرسة مطلوب');
    // طلب واحد لكل مدرسة: إعادة استخدام الطلب المفتوح أو المرفوض بدل إنشاء طلبات متعددة للمزايا.
    let rec = null;
    if (orgId) {
      const lid = await KV.get('orgsub:' + orgId);
      if (lid && /^[a-f0-9]{20}$/.test(lid)) { try { rec = JSON.parse((await KV.get('req:' + lid)) || 'null'); } catch (e) { rec = null; } }
      if (rec && !['awaiting_document', 'pending', 'rejected'].includes(rec.status)) rec = null;
    }
    if (rec) {
      rec.plan = plan; rec.method = method; rec.features = features; rec.note = note || rec.note || '';
      if (rec.status === 'rejected') { rec.status = 'awaiting_document'; rec.reopenedAt = now; pushHistory(rec, 'awaiting_document', 'تم إعادة فتح الطلب بعد الرفض'); }
      rec.amount = S.plans[plan].p; rec.updatedAt = now;
      await KV.put('req:' + rec.id, JSON.stringify(rec));
      await subAudit(KV, rec.status === 'pending' ? 'request_updated' : 'request_reused', rec, { who: user }, 'إعادة استخدام الطلب المفتوح');
      return json({ ok: true, id: rec.id, ref: reqRef(rec), status: rec.status, reused: true, plan, amount: S.plans[plan].p, bank: method === 'bank' ? S.bank : null, whatsapp: S.whatsapp });
    }
    const id = uid(10), ref = 'HA-' + id.slice(0, 4).toUpperCase();
    rec = {
      id, ref, kind: 'paid', orgId, school, user, email, phone, plan, method, features, note,
      status: 'awaiting_document', created: now, updatedAt: now, amount: S.plans[plan].p,
      history: [{ at: now, status: 'awaiting_document', note: 'تم إنشاء طلب الاشتراك' }]
    };
    await KV.put('req:' + id, JSON.stringify(rec));
    if (orgId) await KV.put('orgsub:' + orgId, id);
    await subAudit(KV, 'request_created', rec, { who: user }, method === 'bank' ? 'تحويل مصرفي' : 'واتساب');
    return json({ ok: true, id, ref, status: rec.status, reused: false, plan, amount: S.plans[plan].p, bank: method === 'bank' ? S.bank : null, whatsapp: S.whatsapp });
  }

  if (p === '/api/payment-request/upload' && req.method === 'POST') {
    let b; try { b = await req.json(); } catch (e) { return bad('بيانات غير صالحة'); }
    const id = String(b.id || '');
    const raw = /^[a-f0-9]{20}$/.test(id) ? await KV.get('req:' + id) : null;
    if (!raw) return json({ ok: false, error: 'الطلب غير موجود' }, 404);
    const rec = JSON.parse(raw), idn = await identity(req, KV), now = Date.now();
    if (rec.orgId && idn && idn.org && idn.org.id !== rec.orgId) { await secLog(KV, 'cross_tenant_access', { ip, path: p, recOrg: rec.orgId, userId: idn.user && idn.user.email }); return json({ ok: false, error: 'غير مصرح' }, 403); }
    if (rec.status === 'approved' && (!rec.until || +rec.until > now)) return bad('الطلب معتمد بالفعل');
    if (rec.status === 'cancelled') return bad('الطلب ملغى. أنشئ طلباً جديداً.');
    let list = [];
    if (Array.isArray(b.files)) list = b.files;
    if (!list.length && b.file) list = [{ name: b.fileName, data: b.file }];
    list = list.filter(x => x && typeof x.data === 'string').slice(0, MAX_FILES + 1);
    if (!list.length) return bad('اختر مستند الدفع أولاً');
    if (list.length > MAX_FILES) return bad('يمكن إرفاق ' + MAX_FILES + ' ملفات كحد أقصى');
    const checked = [];
    for (const f of list) {
      const c = await checkPaymentFile(f.data);
      if (c.error) return bad(c.error);
      const prev = await KV.get('fp:' + c.hash);
      if (prev && prev !== rec.id) return json({ ok: false, error: 'هذا المستند مستخدم في طلب آخر ولا يمكن إعادة استخدامه.' }, 409);
      checked.push({ c, name: String(f.name || 'مستند الدفع').slice(0, 120), data: f.data });
    }
    const oldCount = Array.isArray(rec.files) ? rec.files.length : (rec.file ? 1 : 0);
    const start = oldCount && Array.isArray(rec.files) ? oldCount : 0;
    const metas = Array.isArray(rec.files) ? rec.files.slice() : [];
    for (let j = 0; j < checked.length; j++) {
      const idx = start + j, key = idx === 0 ? 'file:' + rec.id : 'file:' + rec.id + ':' + idx;
      await KV.put(key, checked[j].data);
      await KV.put('fp:' + checked[j].c.hash, rec.id);
      metas.push({ name: checked[j].name, type: checked[j].c.type, size: checked[j].c.size, hash: checked[j].c.hash, at: now });
    }
    rec.files = metas.slice(0, MAX_FILES * 2);
    rec.file = true;
    rec.fileName = rec.files[0] ? rec.files[0].name : (checked[0].name);
    rec.status = 'pending';
    rec.reason = '';
    rec.uploadedAt = now; rec.updatedAt = now;
    pushHistory(rec, 'pending', 'تم استلام مستند الدفع وإرساله للإدارة');
    await KV.put('req:' + rec.id, JSON.stringify(rec));
    if (rec.orgId) await KV.put('orgsub:' + rec.orgId, rec.id);
    await subAudit(KV, 'receipt_uploaded', rec, { who: idn ? (idn.user.name || idn.email) : rec.user }, checked.length + ' ملف');
    const S = await getSettings(KV), v = reqView(rec, S);
    return json({ ok: true, id: rec.id, ref: v.ref, status: 'pending', files: v.files, request: v });
  }

  if (p === '/api/trial' && req.method === 'POST') {
    let b; try { b = await req.json(); } catch (e) { return bad('بيانات غير صالحة'); }
    const school = String(b.school || '').trim().slice(0, 120);
    const user = String(b.user || '').trim().slice(0, 80);
    const phone = String(b.phone || '').replace(/[^\d+]/g, '').slice(0, 20);
    if (!school || !user || !validPhone(phone)) return bad('أكمل اسم المدرسة واسم المستخدم ورقم الواتساب');
    const tk = 'trial:' + (await sha(school.toLowerCase() + '|' + phone.replace(/\D/g, ''))).slice(0, 40);
    const prevId = await KV.get(tk);
    if (prevId && /^[a-f0-9]{20}$/.test(prevId)) {
      const prevRaw = await KV.get('req:' + prevId);
      if (prevRaw) {
        const pr = JSON.parse(prevRaw);
        if ((pr.kind || 'paid') === 'trial') return json({ ok: false, error: 'تم استخدام التجربة المجانية لهذه المدرسة من قبل', id: pr.id, status: pr.status, kind: 'trial', until: pr.until || null }, 409);
        return json({ ok: false, error: 'تم استخدام التجربة المجانية لهذه المدرسة من قبل' }, 409);
      }
    }
    if (await KV.get('rlt:' + ip)) return json({ ok: false, error: 'انتظر قليلاً قبل المحاولة مرة أخرى' }, 429);
    await KV.put('rlt:' + ip, '1', { expirationTtl: 60 });
    const id = uid(10), now = Date.now();
    const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(b.email || '').trim()) ? String(b.email).trim().toLowerCase().slice(0, 160) : '';
    const rec = { id, kind: 'trial', school, user, phone, email, plan: '', note: '', status: 'trial', created: now, until: now + TRIAL_DAYS * DAY };
    await KV.put('req:' + id, JSON.stringify(rec));
    await KV.put(tk, id);
    return json({ ok: true, id, status: 'trial', kind: 'trial', until: rec.until });
  }

  if (p === '/api/subscribe' && req.method === 'POST') {
    let b; try { b = await req.json(); } catch (e) { return bad('بيانات غير صالحة'); }
    const school = String(b.school || '').trim().slice(0, 120);
    const user = String(b.user || '').trim().slice(0, 80);
    const phone = String(b.phone || '').replace(/[^\d+]/g, '').slice(0, 20);
    const plan = PLANS[b.plan] ? b.plan : '';
    const note = String(b.note || '').trim().slice(0, 500);
    const file = String(b.file || '');
    if (!school || !user || !validPhone(phone)) return bad('أكمل البيانات المطلوبة');
    if (!plan) return bad('اختر الخطة');
    if (!FILE_RE.test(file) || file.length < 100 || file.length > 6000000) return bad('أرفق مستند دفع صالحاً (صورة أو PDF)');
    if (await KV.get('rls:' + ip)) return json({ ok: false, error: 'انتظر قليلاً قبل إرسال طلب آخر' }, 429);
    await KV.put('rls:' + ip, '1', { expirationTtl: 60 });
    const id = uid(10);
    const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(b.email || '').trim()) ? String(b.email).trim().toLowerCase().slice(0, 160) : '';
    const rec = { id, kind: 'paid', school, user, phone, email, plan, note, status: 'pending', created: Date.now(), fileName: String(b.fileName || '').slice(0, 120), file: true };
    await KV.put('file:' + id, file);
    await KV.put('req:' + id, JSON.stringify(rec));
    return json({ ok: true, id });
  }

  // ترقية طلب التجربة نفسه إلى اشتراك مدفوع (نفس بيانات الطلب ونفس رقمه).
  if (p === '/api/upgrade' && req.method === 'POST') {
    let b; try { b = await req.json(); } catch (e) { return bad('بيانات غير صالحة'); }
    const id = String(b.id || '');
    const raw = /^[a-f0-9]{20}$/.test(id) ? await KV.get('req:' + id) : null;
    if (!raw) return json({ ok: false, error: 'الطلب غير موجود' }, 404);
    const r = JSON.parse(raw);
    if (r.status === 'approved' && r.until && r.until > Date.now()) return bad('الاشتراك نشط بالفعل');
    if (r.status === 'pending') return bad('يوجد طلب قيد المراجعة بالفعل');
    const plan = PLANS[b.plan] ? b.plan : '';
    const note = String(b.note || '').trim().slice(0, 500);
    const file = String(b.file || '');
    if (!plan) return bad('اختر الخطة');
    if (!FILE_RE.test(file) || file.length < 100 || file.length > 6000000) return bad('أرفق مستند دفع صالحاً (صورة أو PDF)');
    if (await KV.get('rls:' + ip)) return json({ ok: false, error: 'انتظر قليلاً قبل إرسال طلب آخر' }, 429);
    await KV.put('rls:' + ip, '1', { expirationTtl: 60 });
    const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(b.email || '').trim()) ? String(b.email).trim().toLowerCase().slice(0, 160) : '';
    if (email) r.email = email;
    r.plan = plan;
    if (note) r.note = note;
    r.fileName = String(b.fileName || '').slice(0, 120);
    r.file = true;
    r.status = 'pending';
    r.kind = r.kind || 'trial';
    r.upgrade = true;
    r.upgradedAt = Date.now();
    await KV.put('file:' + id, file);
    await KV.put('req:' + id, JSON.stringify(r));
    return json({ ok: true, id, status: 'pending', plan });
  }

  if ((p === '/api/subscription' || p === '/api/payment-request/status') && req.method === 'GET') {
    const id = new URL(req.url).searchParams.get('id') || '';
    const raw = /^[a-f0-9]{20}$/.test(id) ? await KV.get('req:' + id) : null;
    if (!raw) return json({ ok: false, error: 'not found' }, 404);
    const r = JSON.parse(raw), S = await getSettings(KV);
    return json(Object.assign({ ok: true, kind: r.kind || 'paid' }, reqView(r, S)));
  }

  if (p === '/api/comments' && req.method === 'GET') {
    const list = await KV.list({ prefix: 'cmt:', limit: 1000 });
    const keys = list.keys.map(k => k.name).sort().slice(-30).reverse();
    const items = await Promise.all(keys.map(async k => { const v = await KV.get(k); if (!v) return null; try { return JSON.parse(v); } catch (e) { return null; } }));
    return json({ ok: true, comments: items.filter(Boolean) });
  }

  if (p === '/api/comments' && req.method === 'POST') {
    let b; try { b = await req.json(); } catch (e) { return bad('بيانات غير صالحة'); }
    const name = String(b.name || '').trim().slice(0, 60) || 'زائر';
    const text = String(b.text || '').trim().slice(0, 600);
    if (text.length < 2) return bad('اكتب تعليقك أولاً');
    if (await KV.get('rlc:' + ip)) return json({ ok: false, error: 'انتظر قليلاً قبل إرسال تعليق آخر' }, 429);
    await KV.put('rlc:' + ip, '1', { expirationTtl: 60 });
    await KV.put('cmt:' + String(Date.now()).padStart(15, '0') + ':' + uid(4), JSON.stringify({ name, text, t: Date.now() }));
    return json({ ok: true });
  }



  // ===== Security hardening endpoints =====
  // MFA status/setup/verify/disable (admin only)
  if (p === '/api/admin/mfa/status' && req.method === 'GET') {
    const admin = await adminAuth(req, env);
    if (!admin) return json({ ok: false, error: 'unauthorized' }, 401);
    const enabled = (await KV.get('admin:mfa:enabled')) === '1';
    return json({ ok: true, enabled });
  }
  if (p === '/api/admin/mfa/setup' && req.method === 'POST') {
    const admin = await adminAuth(req, env);
    if (!admin) return json({ ok: false, error: 'unauthorized' }, 401);
    const secretBytes = crypto.getRandomValues(new Uint8Array(20));
    const secret = base32Encode(secretBytes);
    await KV.put('admin:mfa:pending', secret, { expirationTtl: 600 });
    const issuer = 'HAOMA';
    const account = 'admin@haoma.ly';
    const otpauth = 'otpauth://totp/' + encodeURIComponent(issuer + ':' + account) + '?secret=' + secret + '&issuer=' + encodeURIComponent(issuer) + '&digits=6&period=30';
    return json({ ok: true, secret, otpauth });
  }
  if (p === '/api/admin/mfa/verify' && req.method === 'POST') {
    const admin = await adminAuth(req, env);
    if (!admin) return json({ ok: false, error: 'unauthorized' }, 401);
    const jr = await readJsonBody(req);
    if (jr.error) return json({ ok: false, error: jr.error }, jr.status);
    const pending = await KV.get('admin:mfa:pending');
    if (!pending) return json({ ok: false, error: 'no pending setup' }, 400);
    if (!(await totpVerify(pending, jr.body.code))) return json({ ok: false, error: 'invalid code' }, 400);
    await KV.put('admin:mfa:secret', pending);
    await KV.put('admin:mfa:enabled', '1');
    await KV.delete('admin:mfa:pending');
    await secLog(KV, 'mfa_enabled', { by: admin.who });
    return json({ ok: true, enabled: true });
  }
  if (p === '/api/admin/mfa/disable' && req.method === 'POST') {
    const admin = await adminAuth(req, env);
    if (!admin) return json({ ok: false, error: 'unauthorized' }, 401);
    const jr = await readJsonBody(req);
    if (jr.error) return json({ ok: false, error: jr.error }, jr.status);
    const secret = await KV.get('admin:mfa:secret');
    if (secret && !(await totpVerify(secret, jr.body.code))) return json({ ok: false, error: 'invalid code' }, 400);
    await KV.delete('admin:mfa:secret');
    await KV.delete('admin:mfa:enabled');
    await secLog(KV, 'mfa_disabled', { by: admin.who });
    return json({ ok: true, enabled: false });
  }
  // Password change (invalidates all admin sessions)
  if (p === '/api/admin/password' && req.method === 'POST') {
    const admin = await adminAuth(req, env);
    if (!admin) return json({ ok: false, error: 'unauthorized' }, 401);
    const jr = await readJsonBody(req);
    if (jr.error) return json({ ok: false, error: jr.error }, jr.status);
    const b = jr.body;
    const current = String(b.current || '');
    const newPw = String(b.new || '');
    const newPw2 = String(b.new2 || b.confirm || '');
    if (newPw.length < 8) return bad('كلمة المرور 8 أحرف على الأقل');
    if (newPw !== newPw2) return bad('كلمتا المرور غير متطابقتين');
    const adminHash = await KV.get('admin:hash');
    const adminHash2 = await KV.get('admin:hash2');
    if (!(await verifyPw(current, adminHash, adminHash2))) return json({ ok: false, error: 'current password incorrect' }, 401);
    // update hashes
    await KV.put('admin:hash', await sha(newPw));
    await KV.put('admin:hash2', await hashPw(newPw));
    // invalidate all sessions
    try {
      const ls = await KV.list({ prefix: 'idn:adm:', limit: 1000 });
      for (const k of ls.keys) await KV.delete(k.name);
      const ls2 = await KV.list({ prefix: 'sess:', limit: 1000 });
      for (const k of ls2.keys) await KV.delete(k.name);
    } catch (e) {}
    await secLog(KV, 'password_changed', { by: admin.who });
    return json({ ok: true });
  }
  // Session/device management
  if (p === '/api/admin/sessions' && req.method === 'GET') {
    const admin = await adminAuth(req, env);
    if (!admin) return json({ ok: false, error: 'unauthorized' }, 401);
    const out = [];
    try {
      const ls = await KV.list({ prefix: 'idn:adm:', limit: 1000 });
      for (const k of ls.keys) {
        const v = await KV.get(k.name);
        if (!v) continue;
        try {
          const rec = JSON.parse(v);
          out.push({ tokenHash: k.name.slice('idn:adm:'.length), ip: rec.ip || '', ua: rec.ua || '', exp: rec.exp || null, src: rec.src || '' });
        } catch (e) {}
      }
    } catch (e) {}
    return json({ ok: true, sessions: out });
  }
  if (p === '/api/admin/sessions/revoke' && req.method === 'POST') {
    const admin = await adminAuth(req, env);
    if (!admin) return json({ ok: false, error: 'unauthorized' }, 401);
    const jr = await readJsonBody(req);
    if (jr.error) return json({ ok: false, error: jr.error }, jr.status);
    const th = String(jr.body.tokenHash || jr.body.token || '').trim();
    if (!th) return bad('token required');
    // accept full token or hash
    let key = th.startsWith('idn:adm:') ? th : 'idn:adm:' + th;
    // if a raw token given, hash it
    if (!/^[0-9a-f]{64}$/.test(th) && th.length !== 64) { /* keep */ }
    // try direct hash of token
    await KV.delete(key);
    // also try sha256 of provided token
    try { await KV.delete('idn:adm:' + (await sha(th))); } catch (e) {}
    await secLog(KV, 'session_revoked', { by: admin.who });
    return json({ ok: true });
  }
  // License manager (admin)
  if (p === '/api/admin/licenses' && req.method === 'GET') {
    const admin = await adminAuth(req, env);
    if (!admin) return json({ ok: false, error: 'unauthorized' }, 401);
    const out = [];
    try {
      const ls = await KV.list({ prefix: 'lic:', limit: 1000 });
      for (const k of ls.keys) { const v = await KV.get(k.name); if (!v) continue; try { out.push(JSON.parse(v)); } catch (e) {} }
    } catch (e) {}
    return json({ ok: true, licenses: out });
  }
  if (p === '/api/admin/licenses' && req.method === 'POST') {
    const admin = await adminAuth(req, env);
    if (!admin) return json({ ok: false, error: 'unauthorized' }, 401);
    const jr = await readJsonBody(req);
    if (jr.error) return json({ ok: false, error: jr.error }, jr.status);
    const b = jr.body;
    const schoolId = String(b.schoolId || b.orgId || '').trim().slice(0, 80);
    if (!schoolId) return bad('schoolId required');
    const deviceLimit = Math.max(1, Math.min(1000, Math.round(+b.deviceLimit || 5)));
    const status = ['active', 'suspended', 'revoked'].includes(b.status) ? b.status : 'active';
    const id = 'lic_' + uid(8);
    const rec = { id, schoolId, deviceLimit, status, createdAt: Date.now(), createdBy: admin.who, history: [{ at: Date.now(), action: 'created', by: admin.who }] };
    await KV.put('lic:' + schoolId, JSON.stringify(rec));
    await secLog(KV, 'license_created', { by: admin.who, schoolId, deviceLimit });
    return json({ ok: true, license: rec });
  }
  if (p === '/api/admin/licenses/revoke' && req.method === 'POST') {
    const admin = await adminAuth(req, env);
    if (!admin) return json({ ok: false, error: 'unauthorized' }, 401);
    const jr = await readJsonBody(req);
    if (jr.error) return json({ ok: false, error: jr.error }, jr.status);
    const schoolId = String(jr.body.schoolId || jr.body.orgId || '').trim();
    const raw = schoolId ? await KV.get('lic:' + schoolId) : null;
    if (!raw) return json({ ok: false, error: 'not found' }, 404);
    const rec = JSON.parse(raw);
    rec.status = 'revoked'; rec.revokedAt = Date.now(); rec.revokedBy = admin.who;
    rec.history = Array.isArray(rec.history) ? rec.history : [];
    rec.history.push({ at: Date.now(), action: 'revoked', by: admin.who });
    await KV.put('lic:' + schoolId, JSON.stringify(rec));
    await secLog(KV, 'license_revoked', { by: admin.who, schoolId });
    return json({ ok: true, license: rec });
  }
  if (p === '/api/admin/licenses/reactivate' && req.method === 'POST') {
    const admin = await adminAuth(req, env);
    if (!admin) return json({ ok: false, error: 'unauthorized' }, 401);
    const jr = await readJsonBody(req);
    if (jr.error) return json({ ok: false, error: jr.error }, jr.status);
    const schoolId = String(jr.body.schoolId || jr.body.orgId || '').trim();
    const raw = schoolId ? await KV.get('lic:' + schoolId) : null;
    if (!raw) return json({ ok: false, error: 'not found' }, 404);
    const rec = JSON.parse(raw);
    rec.status = 'active'; rec.reactivatedAt = Date.now(); rec.reactivatedBy = admin.who;
    rec.history = Array.isArray(rec.history) ? rec.history : [];
    rec.history.push({ at: Date.now(), action: 'reactivated', by: admin.who });
    await KV.put('lic:' + schoolId, JSON.stringify(rec));
    await secLog(KV, 'license_reactivated', { by: admin.who, schoolId });
    return json({ ok: true, license: rec });
  }
  // Security log (admin)
  if (p === '/api/admin/security-log' && req.method === 'GET') {
    const admin = await adminAuth(req, env);
    if (!admin) return json({ ok: false, error: 'unauthorized' }, 401);
    const out = [];
    try {
      const ls = await KV.list({ prefix: 'seclog:', limit: 1000 });
      const keys = ls.keys.map(k => k.name).sort().reverse().slice(0, 200);
      for (const k of keys) { const v = await KV.get(k); if (!v) continue; try { out.push(JSON.parse(v)); } catch (e) {} }
    } catch (e) {}
    return json({ ok: true, log: out });
  }
  // Subscription verification (backend source of truth)
  if (p === '/api/subscription/verify' && req.method === 'GET') {
    const idn = await identity(req, KV);
    if (!idn) return json({ ok: false, code: 'unauthorized', error: 'يلزم تسجيل الدخول' }, 401);
    const org = idn.org;
    const now = Date.now();
    if (!org) return json({ ok: true, active: false, state: 'trial', until: null, plan: '' });
    let active = false, state = 'trial', until = null, plan = '';
    if (org.subStatus === 'suspended') state = 'suspended';
    else if (org.subStatus === 'cancelled') state = 'cancelled';
    else if (+org.ends > now) { state = 'active'; active = true; until = +org.ends; plan = org.plan || ''; }
    else state = 'expired';
    return json({ ok: true, active, state, until, plan, org: { id: org.id, name: org.name || '' }, now });
  }

  if (p.startsWith('/api/admin/')) {
    const admin = await adminAuth(req, env);
    if (!admin) return json({ ok: false, error: 'unauthorized' }, 401);
    const S = await getSettings(KV);
    if (p === '/api/admin/settings' && req.method === 'GET') return json({ ok: true, settings: S });
    if (p === '/api/admin/settings' && req.method === 'POST') {
      let b; try { b = await req.json(); } catch (e) { return bad('بيانات غير صالحة'); }
      const next = cleanSettings(b && b.settings && typeof b.settings === 'object' ? b.settings : b);
      await KV.put('sub:settings', JSON.stringify(next));
      await subAudit(KV, 'settings_updated', { id: 'settings', school: 'إعدادات الاشتراك' }, admin, 'تحديث الباقات أو بيانات التحويل');
      return json({ ok: true, settings: next });
    }
    if (p === '/api/admin/audit' && req.method === 'GET') {
      const list = await KV.list({ prefix: 'subaudit:', limit: 1000 });
      const keys = list.keys.map(k => k.name).sort().reverse().slice(0, 100);
      const items = (await Promise.all(keys.map(async k => { const v = await KV.get(k); try { return v ? JSON.parse(v) : null; } catch (e) { return null; } }))).filter(Boolean);
      return json({ ok: true, audit: items });
    }
    if (p === '/api/admin/requests' && req.method === 'GET') {
      const list = await KV.list({ prefix: 'req:', limit: 1000 });
      const items = (await Promise.all(list.keys.map(async k => { const v = await KV.get(k.name); if (!v) return null; try { return JSON.parse(v); } catch (e) { return null; } }))).filter(Boolean).sort((a, b) => b.created - a.created);
      return json({ ok: true, requests: items.map(x => Object.assign({}, x, { ref: reqRef(x), amount: x.amount != null ? +x.amount : ((S.plans[x.plan] || {}).p || 0) })) });
    }
    if (p === '/api/admin/decide' && req.method === 'POST') {
      let b; try { b = await req.json(); } catch (e) { return bad('بيانات غير صالحة'); }
      const raw = /^[a-f0-9]{20}$/.test(String(b.id || '')) ? await KV.get('req:' + b.id) : null;
      if (!raw) return json({ ok: false, error: 'not found' }, 404);
      const r = JSON.parse(raw), now = Date.now(), act = String(b.action || '');
      let auditNote = '';
      if (act === 'approve') {
        const wasTrial = r.kind === 'trial';
        let plan = S.plans[b.plan] ? b.plan : (S.plans[r.plan] ? r.plan : '');
        if (!plan) plan = 'y';
        const keepBase = (r.status === 'approved' || wasTrial) && r.until && r.until > now;
        const base = keepBase ? r.until : now;
        r.kind = 'paid';
        r.plan = plan;
        r.status = 'approved';
        r.until = base + (S.plans[plan] ? S.plans[plan].d : 30) * DAY;
        r.amount = S.plans[plan] ? S.plans[plan].p : (r.amount || 0);
        r.approvedAt = now;
        r.approvedBy = admin.who || 'admin';
        r.convertedFromTrial = wasTrial ? true : undefined;
        delete r.reason;
        pushHistory(r, 'approved', 'تم اعتماد الدفع وتفعيل الاشتراك', { by: r.approvedBy });
        auditNote = 'اعتماد الخطة ' + (S.plans[plan] ? S.plans[plan].l : plan) + ' — ' + r.amount + ' د.ل';
      } else if (act === 'reject') {
        const reason = String(b.reason || '').trim().slice(0, 300);
        if (!reason) return bad('أدخل سبب الرفض');
        r.status = 'rejected'; r.reason = reason; r.rejectedAt = now; r.rejectedBy = admin.who || 'admin';
        pushHistory(r, 'rejected', 'تم رفض الطلب: ' + reason, { by: r.rejectedBy });
        auditNote = reason;
      } else if (act === 'extend') {
        const days = Math.round(+b.days || 0);
        if (days < 1 || days > 3650) return bad('عدد الأيام غير صحيح');
        r.until = Math.max(now, +r.until || 0) + days * DAY;
        if (r.status === 'pending' || r.status === 'rejected' || r.status === 'cancelled') r.status = r.kind === 'trial' ? 'trial' : 'approved';
        (r.log || (r.log = [])).push({ at: now, action: 'extend', days });
        pushHistory(r, r.status, 'تمديد الاشتراك ' + days + ' يوماً', { by: admin.who || 'admin' });
        auditNote = days + ' يوم';
      } else if (act === 'suspend') {
        r.status = 'suspended'; r.suspendedAt = now;
        pushHistory(r, 'suspended', 'تم إيقاف الاشتراك', { by: admin.who || 'admin' });
      } else if (act === 'cancel') {
        r.status = 'cancelled'; r.cancelledAt = now;
        pushHistory(r, 'cancelled', 'تم إلغاء الاشتراك', { by: admin.who || 'admin' });
      } else if (act === 'resume') {
        if (r.status !== 'suspended') return bad('action');
        r.status = r.kind === 'trial' ? 'trial' : 'approved';
        pushHistory(r, r.status, 'تم استئناف الاشتراك', { by: admin.who || 'admin' });
      } else return bad('action');
      r.updatedAt = now;
      await KV.put('req:' + r.id, JSON.stringify(r));
      const synced = await syncOrg(env, r);
      if (synced) { r.orgSync = synced; await KV.put('req:' + r.id, JSON.stringify(r)); }
      await subAudit(KV, 'admin_' + act, r, admin, auditNote || ('الحالة: ' + r.status));
      return json({ ok: true, status: r.status, until: r.until || null, plan: r.plan || '', ref: reqRef(r), orgSync: synced || null });
    }
    if (p === '/api/admin/file' && req.method === 'GET') {
      const sp = new URL(req.url).searchParams;
      const id = sp.get('id') || '', fi = Math.max(0, Math.min(19, Math.round(+sp.get('i') || 0)));
      const raw = /^[a-f0-9]{20}$/.test(id) ? await KV.get('req:' + id) : null;
      const file = raw ? await KV.get(fi === 0 ? 'file:' + id : 'file:' + id + ':' + fi) : null;
      if (!file) return new Response('not found', { status: 404, headers: withSec(new Headers()) });
      const i = file.indexOf(',');
      const type = file.slice(5, i).split(';')[0], bytes = b64ToBytes(file.slice(i + 1));
      if (!/^image\/(png|jpeg|webp|gif)$/.test(type) && type !== 'application/pdf') return new Response('not found', { status: 404, headers: withSec(new Headers()) });
      return new Response(bytes, { headers: withSec(new Headers({ 'content-type': type, 'content-disposition': 'inline', 'cache-control': 'no-store' })) });
    }
    return json({ ok: false, error: 'not found' }, 404);
  }

  return json({ ok: false, error: 'not found' }, 404);
}

const page = (body, status = 200) => new Response(body, { status, headers: withSec(new Headers({ 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' })) });
const redirect = to => new Response(null, { status: 302, headers: { location: to, 'cache-control': 'no-store' } });

const shell = (title, body) => `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>${title}</title><style>
*{box-sizing:border-box}body{margin:0;font-family:"Segoe UI",Tahoma,Arial,sans-serif;background:#eef2f7;color:#182638;line-height:1.6}
header{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;background:linear-gradient(115deg,#102b4b,#1c4770);color:#fff;padding:14px 20px;border-bottom:3px solid #12a89a}
header b{font-size:18px}header span{color:#c9d8e8;font-size:13px;margin-inline-start:8px}
main{max-width:1080px;margin:0 auto;padding:20px 14px 50px}
button,.btn{font:inherit;font-weight:700;border:1px solid #17365d;background:#17365d;color:#fff;border-radius:9px;padding:8px 14px;cursor:pointer;text-decoration:none;display:inline-block;box-shadow:none}
button:hover,.btn:hover{background:#214b78}button.light,.btn.light{background:#fff;color:#17365d}button.ok{background:#12876f;border-color:#12876f;color:#fff}button.no{background:#b42323;border-color:#b42323;color:#fff}
input,select{font:inherit;padding:10px 12px;border:1px solid #cfd9e4;border-radius:9px;background:#fff;width:100%;margin:6px 0 12px}
.card{background:#fff;border:1px solid #dbe3ec;border-radius:14px;padding:14px 16px;margin:12px 0;box-shadow:0 4px 14px rgba(20,40,70,.05)}
.card .top{display:flex;justify-content:space-between;gap:10px;align-items:center;flex-wrap:wrap}.card .top b{font-size:17px;color:#17365d}
.kv{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:6px 16px;margin:10px 0;font-size:14px}.kv span{color:#6b7b8f}.kv b{font-weight:700;word-break:break-word}
.acts{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;align-items:center}
.b{display:inline-block;padding:2px 10px;border-radius:99px;font-size:13px;font-weight:700}.b.wait{background:#fff3d6;color:#8a5a00}.b.ok{background:#e0f5ef;color:#0c6b58}.b.no{background:#fde4e4;color:#9c1c1c}
.box{max-width:420px;margin:60px auto;background:#fff;border:1px solid #dbe3ec;border-radius:16px;padding:24px;box-shadow:0 8px 26px rgba(20,40,70,.08)}
.box h1{font-size:20px;color:#17365d;margin:0 0 6px}.box p{color:#6b7b8f;margin:0 0 14px}.err{background:#fde4e4;color:#9c1c1c;border-radius:9px;padding:8px 12px;margin-bottom:10px}
.muted{color:#8a98a8;font-size:13px}
.stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;margin:10px 0 14px}
.stat{background:#fff;border:1px solid #dbe3ec;border-radius:13px;padding:12px 14px;box-shadow:0 3px 12px rgba(20,40,70,.04)}.stat span{display:block;color:#6b7b8f;font-size:13px}.stat b{font-size:23px;color:#17365d}
.alertbox{background:#fff8e6;border:1px solid #f0c36d;border-radius:11px;padding:9px 13px;margin:6px 0;font-size:14px;color:#7a5200}
.hnav{display:flex;gap:8px;flex-wrap:wrap;align-items:center}button.on,.btn.on{background:#12a89a;border-color:#12a89a;color:#fff}
.toolbar{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:8px 0}.toolbar input{margin:0;flex:1 1 240px;width:auto}
@media(max-width:600px){.box{margin:24px auto}}
</style></head><body>${body}</body></html>`;

const setupPage = (msg = '', base = '/', key = '') => shell('إعداد لوحة الإدارة', `<div class="box"><h1>إعداد لوحة الإدارة</h1><p>أنشئ كلمة مرور الإدارة. ستُستخدم نفسها للوحة control.haoma.ly ولمركز الرسائل في edu.haoma.ly/admin. احفظها جيداً؛ لا يمكن استرجاعها.</p>${msg ? `<div class="err">${esc(msg)}</div>` : ''}<form method="post" action="${base}setup"><input ${key ? 'type="hidden"' : 'type="password" placeholder="رمز الإعداد"'} name="k" value="${esc(key)}" ${key ? '' : 'required'}><input type="password" name="pw" placeholder="كلمة المرور (8 أحرف على الأقل)" minlength="8" required autofocus><input type="password" name="pw2" placeholder="تأكيد كلمة المرور" minlength="8" required><button type="submit">إنشاء كلمة المرور</button></form></div>`);
const loginPage = (msg = '', base = '/') => shell('دخول لوحة الإدارة', `<div class="box"><h1>لوحة إدارة HAOMA EDU</h1><p>أدخل كلمة مرور الإدارة. الدخول موحّد مع مركز الرسائل ولوحة الحسابات في edu.haoma.ly/admin.</p>${msg ? `<div class="err">${esc(msg)}</div>` : ''}<form method="post" action="${base}login"><input type="password" name="pw" placeholder="كلمة المرور" required autofocus><input type="text" name="code" placeholder="رمز MFA (إن كان مفعّلاً)" inputmode="numeric" autocomplete="one-time-code"><button type="submit">دخول</button></form></div>`);

const panelPage = (base = '/') => shell('لوحة إدارة HAOMA EDU', `<header><div><b>لوحة إدارة HAOMA EDU</b><span>وحدة التحكم الموحّدة — control.haoma.ly</span></div><div class="hnav"><a class="btn on" href="${base}">الاشتراكات والتجارب</a><a class="btn light" href="/admin">مركز الرسائل والحسابات</a><a class="btn light" href="https://edu.haoma.ly/account">بوابة الحساب</a><a class="btn light" href="${base}logout">خروج</a></div></header><main><div class="muted" style="margin-bottom:6px">جلسة الإدارة موحّدة مع edu.haoma.ly/admin. تابع المشتركين والتجارب المجانية؛ التفعيل والتمديد والإيقاف والإلغاء تُطبق على الخادم فوراً وتتزامن مع حساب المدرسة في مركز الرسائل.</div><div id="stats" class="stats"></div><div id="alerts"></div><div class="toolbar"><input id="q" placeholder="ابحث باسم المدرسة أو المستخدم أو الهاتف أو رقم الطلب"><button class="light" onclick="load()">تحديث</button></div><div id="filters" class="acts" style="margin:6px 0"></div><div id="list"></div></main><script>
const PL={m:['شهري',40,30],y:['سنوي',450,365],t:['3 سنوات',1200,1095]};
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const fmt=t=>t?new Date(t).toLocaleString('ar-LY-u-nu-latn',{dateStyle:'medium',timeStyle:'short'}):'—';
const dstr=t=>t?new Date(t).toLocaleDateString('ar-LY-u-nu-latn',{year:'numeric',month:'long',day:'numeric'}):'—';
function eff(x){const now=Date.now();if(x.status==='approved')return x.until&&+x.until<now?'expired':'active';if(x.status==='trial')return x.until&&+x.until<now?'trial_expired':'trial_active';return x.status}
const BADGE={pending:['wait','قيد المراجعة'],active:['ok','نشط'],expired:['no','منتهي'],trial_active:['ok','تجربة نشطة'],trial_expired:['no','تجربة منتهية'],rejected:['no','مرفوض'],suspended:['no','موقوف'],cancelled:['no','ملغى']};
const badge=st=>{const b=BADGE[st]||['wait',st];return '<span class="b '+b[0]+'">'+b[1]+'</span>'};
function left(x){const u=+x.until||0;if(!u)return '';const ms=u-Date.now();if(ms<=0)return 'انتهت الصلاحية';const d=Math.floor(ms/86400000),h=Math.floor(ms%86400000/3600000);return 'متبقي '+d+' يوم و'+h+' ساعة'}
let ALL=[],FILTER='all',Q='';
const F=[['all','الكل'],['pending','قيد المراجعة'],['active','مدفوع نشط'],['trial','تجارب'],['expiring','ينتهي خلال 7 أيام'],['expired','منتهي'],['off','موقوف/ملغى']];
function expiring(x){const s=eff(x);return (s==='active'||s==='trial_active')&&x.until&&+x.until-Date.now()<7*86400000}
function match(x){const s=eff(x);if(FILTER==='all')return true;if(FILTER==='active')return s==='active';if(FILTER==='trial')return s==='trial_active'||s==='trial_expired';if(FILTER==='expiring')return expiring(x);if(FILTER==='expired')return s==='expired'||s==='trial_expired';if(FILTER==='off')return s==='suspended'||s==='cancelled';return s===FILTER}
function search(x){if(!Q)return true;const q=Q.toLowerCase();return [x.school,x.user,x.phone,x.id].some(v=>String(v||'').toLowerCase().includes(q))}
function acts(x){const s=eff(x),tr=x.kind==='trial',id=esc(x.id);let a='';
 if(s==='pending'||s==='rejected'||s==='cancelled'||s==='expired'||s==='trial_expired'||(tr&&s==='trial_active'))a+='<button class="ok" data-act="approve" data-id="'+id+'">'+(tr?'تفعيل مدفوع':'تفعيل')+'</button>';
 if(s==='pending')a+='<button class="no" data-act="reject" data-id="'+id+'">رفض</button>';
 if(s!=='pending'&&s!=='rejected'&&s!=='cancelled')a+='<button data-act="extend" data-id="'+id+'">تمديد</button>';
 if(s==='active'||s==='trial_active')a+='<button class="no" data-act="suspend" data-id="'+id+'">إيقاف</button>';
 if(s==='suspended')a+='<button class="ok" data-act="resume" data-id="'+id+'">استئناف</button>';
 if(s!=='cancelled'&&s!=='pending')a+='<button class="no" data-act="cancel" data-id="'+id+'">إلغاء</button>';
 return a;
}
function render(){
 const n=s=>ALL.filter(x=>eff(x)===s).length,pending=ALL.filter(x=>x.status==='pending').length;
 const exp7=ALL.filter(expiring).length;
 const rev=ALL.filter(x=>eff(x)==='active'&&x.kind!=='trial').reduce((a,x)=>a+((PL[x.plan]||[0,0])[1]),0);
 document.getElementById('stats').innerHTML=
  '<div class="stat"><span>مدفوع نشط</span><b>'+n('active')+'</b></div>'+
  '<div class="stat"><span>تجارب نشطة</span><b>'+n('trial_active')+'</b></div>'+
  '<div class="stat"><span>قيد المراجعة</span><b>'+pending+'</b></div>'+
  '<div class="stat"><span>ينتهي خلال 7 أيام</span><b>'+exp7+'</b></div>'+
  '<div class="stat"><span>منتهي</span><b>'+(n('expired')+n('trial_expired'))+'</b></div>'+
  '<div class="stat"><span>قيمة الاشتراكات النشطة</span><b>'+rev+' د.ل</b></div>';
 let al='';
 if(pending)al+='<div class="alertbox">لديك '+pending+' طلب بانتظار المراجعة.</div>';
 if(exp7)al+='<div class="alertbox">'+exp7+' اشتراك أو تجربة تنتهي خلال 7 أيام. راجعهم للتمديد أو التذكير.</div>';
 if(!ALL.length)al+='<div class="alertbox">لا توجد طلبات بعد. ستظهر هنا طلبات التجربة والاشتراك فور إرسالها من الموقع.</div>';
 document.getElementById('alerts').innerHTML=al;
 document.getElementById('filters').innerHTML=F.map(f=>'<button class="'+(FILTER===f[0]?'':'light')+'" data-filter="'+f[0]+'">'+f[1]+'</button>').join(' ');
 const fs=ALL.filter(x=>match(x)&&search(x));
 const list=document.getElementById('list');
 if(!fs.length){list.innerHTML='<p class="muted">لا توجد نتائج.</p>';return}
 list.innerHTML=fs.map(x=>{
  const p=PL[x.plan]||['—',0,0],s=eff(x),tr=x.kind==='trial';
  const type=tr?(x.upgrade||x.status==='pending'?'تجربة 72 ساعة (طُلب ترقيتها)':'تجربة 72 ساعة'):'اشتراك مدفوع';
  return '<div class="card"><div class="top"><b>'+esc(x.school)+'</b>'+badge(s)+'</div>'+
  '<div class="kv"><div><span>النوع</span><br><b>'+type+'</b></div><div><span>المستخدم</span><br><b>'+esc(x.user)+'</b></div><div><span>واتساب</span><br><b><a href="https://wa.me/'+esc(String(x.phone).replace(/[^0-9]/g,''))+'" target="_blank" rel="noreferrer">'+esc(x.phone)+'</a></b></div><div><span>الخطة</span><br><b>'+(x.plan?esc(p[0])+' — '+p[1]+' د.ل ('+p[2]+' يوم)':'—')+'</b></div><div><span>وقت الطلب</span><br><b>'+esc(fmt(x.created))+'</b></div>'+(x.until?'<div><span>نهاية الصلاحية</span><br><b>'+esc(dstr(x.until))+'</b> <span class="muted">('+esc(left(x))+')</span></div>':'')+(x.note?'<div><span>ملاحظة</span><br><b>'+esc(x.note)+'</b></div>':'')+(x.reason?'<div><span>سبب الرفض</span><br><b>'+esc(x.reason)+'</b></div>':'')+(x.orgSync?'<div><span>مرتبط بحساب المدرسة</span><br><b>'+esc(x.orgSync.name||x.orgSync.id)+'</b></div>':'')+'</div>'+
  '<div class="acts">'+((x.file||x.fileName)?'<a class="btn light" href="/api/admin/file?id='+esc(x.id)+'" target="_blank" rel="noreferrer">عرض مستند الدفع</a>':'')+acts(x)+'<span class="muted">رقم الطلب: '+esc(x.id)+'</span></div></div>';
 }).join('');
}
async function load(){
 const list=document.getElementById('list');list.innerHTML='<p class="muted">جاري التحميل...</p>';
 try{
  const r=await fetch('/api/admin/requests');const d=await r.json();
  if(!d.ok){if(r.status===401){location.reload();return}list.innerHTML='<p class="muted">انتهت الجلسة. أعد تحميل الصفحة وسجّل الدخول.</p>';return}
  ALL=d.requests||[];render();
 }catch(e){list.innerHTML='<p class="muted">تعذر تحميل البيانات.</p>'}
}
document.getElementById('q').addEventListener('input',e=>{Q=e.target.value.trim();render()});
document.getElementById('filters').addEventListener('click',e=>{const b=e.target.closest('button[data-filter]');if(!b)return;FILTER=b.dataset.filter;render()});
document.getElementById('list').addEventListener('click',async e=>{
 const b=e.target.closest('button[data-act]');if(!b)return;
 const id=b.dataset.id,act=b.dataset.act;let reason='',days=0,plan='';
 if(act==='reject'){reason=prompt('سبب الرفض (سيظهر للعميل، اختياري):');if(reason===null)return}
 if(act==='extend'){const v=prompt('عدد أيام التمديد (مثال: 30):','30');if(v===null)return;days=+v;if(!(days>0))return alert('أدخل عدد أيام صحيحاً')}
 if(act==='approve'){
  const x=ALL.find(y=>y.id===id)||{};
  if(x.kind==='trial'){
   const def=x.plan==='m'?'1':(x.plan==='t'?'3':'2');
   const v=prompt('اختر خطة التفعيل: 1 = شهري (30 يوم)، 2 = سنوي (365 يوم)، 3 = ثلاث سنوات (1095 يوم)',def);
   if(v===null)return;
   plan=({'1':'m','2':'y','3':'t'})[String(v).trim()]||'';
   if(!plan)return alert('اختر 1 أو 2 أو 3');
  } else if(x.plan)plan=x.plan;
  if(!confirm('تفعيل هذا المشترك وفتح النظام له؟'))return;
 }
 if((act==='suspend'||act==='cancel')&&!confirm('تأكيد العملية؟'))return;
 b.disabled=true;
 try{
  const r=await fetch('/api/admin/decide',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({id,action:act,reason,days,plan})});
  const d=await r.json();if(!d.ok)alert(d.error||'تعذر تنفيذ العملية');load();
 }catch(err){alert('تعذر الاتصال');load()}
});
load();
</script>`);

const panelV2 = (base = '/') => shell('إدارة الاشتراكات — HAOMA EDU', `<header><div><b>HAOMA — إدارة الاشتراكات</b><span>control.haoma.ly</span></div><div class="hnav"><a class="btn on" href="${base}">الاشتراكات والتحويلات</a><a class="btn light" href="/admin">مركز الرسائل والحسابات</a><a class="btn light" href="${base}logout">خروج</a></div></header><main><div class="muted" style="margin-bottom:6px">مراجعة طلبات الدفع والتحويلات المصرفية. لا يتم تفعيل أي اشتراك إلا بعد التحقق من وصول المبلغ واعتماد الطلب من موظف HAOMA.</div><div id="stats" class="stats"></div><div id="alerts"></div><div class="hnav" style="margin:12px 0 8px"><button data-tab="req">طلبات الدفع</button><button class="light" data-tab="set">الباقات وبيانات التحويل</button><button class="light" data-tab="aud">سجل التدقيق</button></div><section id="tab-req"><div class="toolbar"><input id="q" placeholder="ابحث باسم المدرسة أو رقم الطلب أو المرجع أو الهاتف"><button class="light" onclick="loadAll()">تحديث</button></div><div id="filters" class="acts" style="margin:6px 0"></div><div id="list"><p class="muted">جاري التحميل...</p></div></section><section id="tab-set" hidden><div class="card"><div class="top"><b>بيانات التحويل المصرفي</b></div><div class="kv" style="grid-template-columns:repeat(auto-fit,minmax(220px,1fr))"><label>اسم المستفيد<input id="b_beneficiary"></label><label>المصرف<input id="b_bank"></label><label>رقم الحساب<input id="b_account" dir="ltr"></label><label>رقم الآيبان IBAN<input id="b_iban" dir="ltr"></label><label>ملاحظة تظهر للمدرسة<input id="b_note"></label><label>رقم واتساب HAOMA<input id="s_wa" dir="ltr"></label></div></div><div class="card"><div class="top"><b>الباقات والأسعار</b></div><div id="planFields"></div><div class="acts"><button onclick="saveSettings()">حفظ الإعدادات</button><span id="setMsg" class="muted"></span></div></div></section><section id="tab-aud" hidden><div class="toolbar"><button class="light" onclick="loadAudit()">تحديث السجل</button><span class="muted">آخر 100 عملية إدارية</span></div><div id="audit"></div></section></main><script>
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const fmt=t=>t?new Date(t).toLocaleString('ar-LY-u-nu-latn',{dateStyle:'medium',timeStyle:'short'}):'—';
const dstr=t=>t?new Date(t).toLocaleDateString('ar-LY-u-nu-latn',{year:'numeric',month:'long',day:'numeric'}):'—';
const FEAT={print:'الطباعة',pdf:'تصدير PDF',excel:'تصدير Excel',archive:'الحفظ طويل المدى',backup:'النسخ الاحتياطي',preview:'معاينة متقدمة',reports:'التقارير'};
const BADGE={awaiting_document:['wait','بانتظار المستند'],pending:['wait','قيد المراجعة'],approved:['ok','معتمد'],rejected:['no','مرفوض'],suspended:['no','موقوف'],cancelled:['no','ملغى'],trial:['ok','تجربة']};
const badge=st=>{const b=BADGE[st]||['wait',st];return '<span class="b '+b[0]+'">'+b[1]+'</span>'};
const F=[['all','الكل'],['awaiting_document','بانتظار المستند'],['pending','قيد المراجعة'],['approved','معتمد'],['rejected','مرفوض'],['active','اشتراك نشط'],['expiring','ينتهي خلال 7 أيام'],['off','موقوف/ملغى']];
let SET=null,ALL=[],AUD=[],FILTER='all',Q='';
const refOf=x=>x.ref||('HA-'+String(x.id||'').slice(0,4).toUpperCase());
const planOf=x=>{const p=SET&&SET.plans&&SET.plans[x.plan];return p?p:{l:x.plan||'—',p:+x.amount||0,d:0}};
const amountOf=x=>{const p=planOf(x);return x.amount!=null?+x.amount:(+p.p||0)};
const featTxt=x=>{const a=Array.isArray(x.features)?x.features:[];return a.length?a.map(k=>FEAT[k]||k).join('، '):'—'};
const filesOf=x=>Array.isArray(x.files)&&x.files.length?x.files:((x.file||x.fileName)?[{name:x.fileName||'مستند الدفع'}]:[]);
const isActive=x=>x.status==='approved'&&x.until&&+x.until>Date.now();
const expiring=x=>isActive(x)&&+x.until-Date.now()<7*86400000;
function match(x){const st=x.status||'pending';if(FILTER==='all')return true;if(FILTER==='active')return isActive(x);if(FILTER==='expiring')return expiring(x);if(FILTER==='off')return st==='suspended'||st==='cancelled';return st===FILTER}
function search(x){if(!Q)return true;const q=Q.toLowerCase();return [x.school,x.user,x.phone,x.id,refOf(x),x.orgId].some(v=>String(v||'').toLowerCase().includes(q))}
function acts(x){const st=x.status||'pending',tr=x.kind==='trial',id=esc(x.id),hasFile=filesOf(x).length>0;let a='';
 if((st==='pending'&&hasFile)||(st==='rejected'&&hasFile)||st==='trial'||(st==='approved'&&!isActive(x)&&hasFile))a+='<button class="ok" data-act="approve" data-id="'+id+'">'+(tr?'تفعيل مدفوع':'اعتماد الدفع والتفعيل')+'</button>';
 if(st==='pending')a+='<button class="no" data-act="reject" data-id="'+id+'">رفض</button>';
 if(st!=='cancelled'&&st!=='rejected'&&st!=='awaiting_document')a+='<button data-act="extend" data-id="'+id+'">تمديد</button>';
 if(isActive(x)||st==='trial')a+='<button class="no" data-act="suspend" data-id="'+id+'">إيقاف</button>';
 if(st==='suspended')a+='<button class="ok" data-act="resume" data-id="'+id+'">استئناف</button>';
 if(st!=='cancelled'&&st!=='rejected'&&st!=='awaiting_document')a+='<button class="no" data-act="cancel" data-id="'+id+'">إلغاء</button>';
 return a}
function render(){
 const total=ALL.length, awaited=ALL.filter(x=>x.status==='awaiting_document').length, pending=ALL.filter(x=>x.status==='pending').length, approved=ALL.filter(x=>x.status==='approved').length, rejected=ALL.filter(x=>x.status==='rejected').length;
 const exp7=ALL.filter(expiring).length, rev=ALL.filter(x=>x.status==='approved').reduce((a,x)=>a+amountOf(x),0);
 document.getElementById('stats').innerHTML=
  '<div class="stat"><span>إجمالي الطلبات</span><b>'+total+'</b></div>'+
  '<div class="stat"><span>بانتظار المستند</span><b>'+awaited+'</b></div>'+
  '<div class="stat"><span>قيد المراجعة</span><b>'+pending+'</b></div>'+
  '<div class="stat"><span>طلبات معتمدة</span><b>'+approved+'</b></div>'+
  '<div class="stat"><span>طلبات مرفوضة</span><b>'+rejected+'</b></div>'+
  '<div class="stat"><span>إجمالي الإيرادات المعتمدة</span><b>'+rev+' د.ل</b></div>';
 let al='';
 if(pending)al+='<div class="alertbox">لديك '+pending+' طلب دفع بانتظار مراجعة الإيصال والتحقق من وصول المبلغ.</div>';
 if(awaited)al+='<div class="alertbox">'+awaited+' مدرسة أنشأت طلباً ولم ترفع مستند التحويل بعد.</div>';
 if(exp7)al+='<div class="alertbox">'+exp7+' اشتراك ينتهي خلال 7 أيام. راجعهم للتجديد أو التذكير.</div>';
 if(!ALL.length)al+='<div class="alertbox">لا توجد طلبات بعد. ستظهر هنا طلبات الاشتراك والتحويلات المصرفية فور إرسالها من الموقع.</div>';
 document.getElementById('alerts').innerHTML=al;
 document.getElementById('filters').innerHTML=F.map(f=>'<button class="'+(FILTER===f[0]?'':'light')+'" data-filter="'+f[0]+'">'+f[1]+'</button>').join(' ');
 const fs=ALL.filter(x=>match(x)&&search(x)), list=document.getElementById('list');
 if(!fs.length){list.innerHTML='<p class="muted">لا توجد نتائج.</p>';return}
 list.innerHTML=fs.map(x=>{
  const p=planOf(x), st=x.status||'pending', amount=amountOf(x), files=filesOf(x);
  const links=files.map((f,i)=>'<a class="btn light" href="/api/admin/file?id='+esc(x.id)+'&i='+i+'" target="_blank" rel="noreferrer">عرض الإيصال'+(files.length>1?' '+(i+1):'')+'</a>').join(' ');
  const hist=(Array.isArray(x.history)?x.history:[]).slice(-3).reverse().map(h=>'<div>• '+esc(h.note||h.status||'')+' <span class="muted">'+esc(fmt(h.at))+'</span></div>').join('');
  return '<div class="card"><div class="top"><div><b>'+esc(x.school||'—')+'</b> <span class="muted">#'+esc(refOf(x))+'</span></div>'+badge(st)+'</div>'+
   '<div class="kv"><div><span>رقم الطلب</span><br><b>#'+esc(refOf(x))+'</b></div>'+
   '<div><span>معرف المدرسة</span><br><b>'+esc(x.orgId||'—')+'</b></div>'+
   '<div><span>مقدم الطلب</span><br><b>'+esc(x.user||'—')+'</b></div>'+
   '<div><span>وسيلة الدفع</span><br><b>'+(x.method==='whatsapp'?'تواصل واتساب':'تحويل مصرفي')+'</b></div>'+
   '<div><span>الباقة</span><br><b>'+esc(p.l)+' — '+amount+' د.ل'+(p.d?' ('+p.d+' يوم)':'')+'</b></div>'+
   '<div><span>المزايا المطلوبة</span><br><b>'+esc(featTxt(x))+'</b></div>'+
   '<div><span>وقت الطلب</span><br><b>'+esc(fmt(x.created))+'</b></div>'+
   (x.phone?'<div><span>واتساب</span><br><b><a href="https://wa.me/'+esc(String(x.phone).replace(/[^0-9]/g,''))+'" target="_blank" rel="noreferrer">'+esc(x.phone)+'</a></b></div>':'')+
   (x.until?'<div><span>نهاية الصلاحية</span><br><b>'+esc(dstr(x.until))+'</b></div>':'')+
   (x.note?'<div><span>ملاحظة المدرسة</span><br><b>'+esc(x.note)+'</b></div>':'')+
   (x.reason?'<div><span>سبب الرفض</span><br><b>'+esc(x.reason)+'</b></div>':'')+
   (files.length?'<div><span>مستندات الدفع</span><br><b>'+files.length+' ملف</b></div>':'')+
   (x.approvedBy?'<div><span>اعتمد بواسطة</span><br><b>'+esc(x.approvedBy)+'</b></div>':'')+'</div>'+
   (hist?'<div class="muted" style="margin:8px 0;line-height:1.8">'+hist+'</div>':'')+
   '<div class="acts">'+links+acts(x)+'<span class="muted">رقم الطلب: '+esc(x.id)+'</span></div></div>';
 }).join('');
}
function renderSettings(){
 const S=SET||{plans:{},bank:{},whatsapp:''},b=S.bank||{},P=S.plans||{};
 const setv=(id,v)=>{const e=document.getElementById(id);if(e)e.value=v==null?'':v};
 setv('b_beneficiary',b.beneficiary);setv('b_bank',b.bank);setv('b_account',b.account);setv('b_iban',b.iban);setv('b_note',b.note);setv('s_wa',S.whatsapp);
 document.getElementById('planFields').innerHTML=['m','y','t'].map(k=>{const p=P[k]||{l:'',p:0,d:30};return '<div style="border:1px solid #dbe3ec;border-radius:11px;padding:10px 12px;margin:8px 0"><b>'+esc(p.l||k)+'</b><div class="kv" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr));margin:6px 0 0"><label>اسم الباقة<input id="p_l_'+k+'" value="'+esc(p.l)+'"></label><label>السعر (د.ل)<input id="p_p_'+k+'" type="number" min="0" value="'+(+p.p||0)+'"></label><label>المدة (يوم)<input id="p_d_'+k+'" type="number" min="1" value="'+(+p.d||30)+'"></label></div></div>'}).join('');
}
async function saveSettings(){
 const S=SET||{plans:{},bank:{},whatsapp:''}, plans={};
 const gv=id=>{const e=document.getElementById(id);return e?e.value:''};
 ['m','y','t'].forEach(k=>{plans[k]={l:gv('p_l_'+k),p:+gv('p_p_'+k)||0,d:+gv('p_d_'+k)||30}});
 const body={plans,bank:{beneficiary:gv('b_beneficiary'),bank:gv('b_bank'),account:gv('b_account'),iban:gv('b_iban'),note:gv('b_note')},whatsapp:gv('s_wa')};
 const msg=document.getElementById('setMsg');msg.textContent='جاري الحفظ...';
 try{const r=await fetch('/api/admin/settings',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)});const d=await r.json();if(!d.ok){msg.textContent=d.error||'تعذر الحفظ';return}SET=d.settings;renderSettings();msg.textContent='تم حفظ الإعدادات.';loadAll()}catch(e){msg.textContent='تعذر الاتصال'}
}
function renderAudit(){
 const box=document.getElementById('audit');
 if(!AUD.length){box.innerHTML='<p class="muted">لا توجد عمليات مسجلة بعد.</p>';return}
 const ACT={request_created:'إنشاء طلب اشتراك',request_reused:'إعادة استخدام طلب مفتوح',request_updated:'تحديث طلب اشتراك',receipt_uploaded:'رفع مستند دفع',admin_approve:'اعتماد طلب وتفعيل اشتراك',admin_reject:'رفض طلب',admin_extend:'تمديد اشتراك',admin_suspend:'إيقاف اشتراك',admin_cancel:'إلغاء اشتراك',admin_resume:'استئناف اشتراك',settings_updated:'تحديث إعدادات الاشتراك'};
 box.innerHTML=AUD.map(a=>'<div class="card"><div class="top"><b>'+esc(ACT[a.action]||a.action)+'</b><span class="muted">'+esc(fmt(a.at))+'</span></div><div class="kv"><div><span>المدرسة</span><br><b>'+esc(a.school||'—')+'</b></div><div><span>الطلب</span><br><b>'+esc(a.ref?'#'+a.ref:'—')+'</b></div><div><span>الموظف</span><br><b>'+esc(a.by||'system')+'</b></div>'+(a.note?'<div><span>التفاصيل</span><br><b>'+esc(a.note)+'</b></div>':'')+'</div></div>').join('');
}
async function loadAudit(){
 try{const r=await fetch('/api/admin/audit');const d=await r.json();if(d.ok){AUD=d.audit||[];renderAudit()}}catch(e){}
}
async function loadAll(){
 try{
  const rs=await Promise.all([fetch('/api/admin/requests'),fetch('/api/admin/settings'),fetch('/api/admin/audit')]);
  if(rs.some(r=>r.status===401)){location.reload();return}
  const dr=await rs[0].json(),ds=await rs[1].json(),da=await rs[2].json();
  if(dr.ok)ALL=dr.requests||[];if(ds.ok)SET=ds.settings;if(da.ok)AUD=da.audit||[];
  ALL.sort((a,b)=>(b.created||0)-(a.created||0));
  render();renderSettings();renderAudit();
 }catch(e){document.getElementById('list').innerHTML='<p class="muted">تعذر تحميل البيانات.</p>'}
}
document.getElementById('q').addEventListener('input',e=>{Q=e.target.value.trim();render()});
document.getElementById('filters').addEventListener('click',e=>{const b=e.target.closest('button[data-filter]');if(!b)return;FILTER=b.dataset.filter;render()});
document.querySelectorAll('button[data-tab]').forEach(b=>b.addEventListener('click',()=>{
 document.querySelectorAll('button[data-tab]').forEach(x=>x.className=x===b?'':'light');
 ['req','set','aud'].forEach(t=>{document.getElementById('tab-'+t).hidden=(t!==b.dataset.tab)});
}));
document.getElementById('list').addEventListener('click',async e=>{
 const b=e.target.closest('button[data-act]');if(!b)return;
 const id=b.dataset.id,act=b.dataset.act,x=ALL.find(y=>y.id===id)||{};let reason='',days=0,plan=x.plan||'';
 if(act==='reject'){reason=prompt('سبب الرفض (سيظهر للمدرسة، مطلوب):');if(reason===null)return;if(!reason.trim())return alert('أدخل سبب الرفض');reason=reason.trim()}
 if(act==='extend'){const v=prompt('عدد أيام التمديد (مثال: 30):','30');if(v===null)return;days=+v;if(!(days>0))return alert('أدخل عدد أيام صحيحاً')}
 if(act==='approve'){
  const P=(SET&&SET.plans)||{};
  if(!plan||!P[plan]||x.kind==='trial'){
   const labels=Object.keys(P).map((k,i)=>(i+1)+' = '+P[k].l+' ('+P[k].p+' د.ل، '+P[k].d+' يوم)').join('، ');
   const v=prompt('اختر باقة التفعيل: '+labels,'1');if(v===null)return;
   const keys=Object.keys(P);plan=keys[+v-1]||v;
   if(!P[plan])return alert('اختر رقم باقة صحيحاً');
  }
  const pl=P[plan]||{l:plan,p:0,d:0};
  if(!confirm('اعتماد وصول مبلغ '+pl.p+' د.ل وتفعيل اشتراك «'+(x.school||'')+'» على باقة '+pl.l+' ('+pl.d+' يوم)؟'))return;
 }
 if((act==='suspend'||act==='cancel')&&!confirm('تأكيد العملية؟'))return;
 b.disabled=true;
 try{
  const r=await fetch('/api/admin/decide',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({id,action:act,reason,days,plan})});
  const d=await r.json();if(!d.ok)alert(d.error||'تعذر تنفيذ العملية');loadAll();
 }catch(err){alert('تعذر الاتصال');loadAll()}
});
loadAll();
</script>`);

async function panel(req, env, p) {
  const KV = env.SCHOOL;
  if (!KV) return new Response('server not configured', { status: 500, headers: withSec(new Headers()) });
  const base = p.startsWith(PANEL) ? PANEL + '/' : '/';
  const adminHash = await KV.get('admin:hash');
  const adminHash2 = await KV.get('admin:hash2');
  const auth = await adminAuth(req, env);
  const authed = !!auth;
  const ip = req.headers.get('cf-connecting-ip') || 'x';
  const url = new URL(req.url);
  const isHaoma = /(^|\.)haoma\.ly$/i.test(url.hostname);
  const clearCookies = h => {
    h.append('set-cookie', 'haoma_adm=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0' + (isHaoma ? '; Domain=.haoma.ly' : ''));
    h.append('set-cookie', 'adm=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0');
    return h;
  };

  if (p === base + 'logout') {
    if (auth) {
      if (auth.via === 'idn') await KV.delete('idn:adm:' + (await sha(auth.token)));
      else await KV.delete('sess:' + auth.token);
    }
    const h = clearCookies(new Headers({ location: base, 'cache-control': 'no-store' }));
    return new Response(null, { status: 302, headers: h });
  }
  if (!adminHash && !adminHash2) {
    if (req.method === 'POST' && p === base + 'setup') {
      let f; try { f = await req.formData(); } catch (e) { return page(setupPage('طلب غير صالح', base), 400); }
      const k = String(f.get('k') || '');
      if (k !== SETUP_KEY) return page(setupPage('رمز الإعداد غير صحيح. استخدم رابط الإعداد الكامل.', base), 403);
      const pw = String(f.get('pw') || ''), pw2 = String(f.get('pw2') || '');
      if (pw.length < 8) return page(setupPage('كلمة المرور 8 أحرف على الأقل', base), 400);
      if (pw !== pw2) return page(setupPage('كلمتا المرور غير متطابقتين', base), 400);
      // منع سباق الإعداد: لا يُكتب إلا إذا لم يكن هناك هاش بعد.
      if ((await KV.get('admin:hash')) || (await KV.get('admin:hash2'))) return redirect(base);
      // admin:hash بصيغة SHA-256 الخام كما يتوقعها worker الهوية (haoma-edu) لتوحيد كلمة المرور.
      await KV.put('admin:hash', await sha(pw));
      await KV.put('admin:hash2', await hashPw(pw));
      return redirect(base);
    }
    if (req.method !== 'GET') return page(setupPage('', base), 405);
    const k = url.searchParams.get('k') || '';
    return page(setupPage('', base, k === SETUP_KEY ? k : ''));
  }
  if (req.method === 'POST' && p === base + 'login') {
    const rlKey = 'rla:' + ip, fails = +(await KV.get(rlKey)) || 0;
    if (fails >= 8) return page(loginPage('محاولات كثيرة. انتظر 5 دقائق ثم حاول مرة أخرى.', base), 429);
    let f; try { f = await req.formData(); } catch (e) { return page(loginPage('طلب غير صالح', base), 400); }
    const pw = String(f.get('pw') || '');
    if (!(await verifyPw(pw, adminHash, adminHash2))) {
      await KV.put(rlKey, String(fails + 1), { expirationTtl: 300 });
      await secLog(KV, 'login_failed', { ip, reason: 'bad_password' });
      return page(loginPage('كلمة المرور غير صحيحة', base), 401);
    }
    // MFA (optional): if enabled, require valid TOTP code.
    const mfaEnabled = (await KV.get('admin:mfa:enabled')) === '1';
    if (mfaEnabled) {
      const code = String(f.get('code') || f.get('totp') || '');
      const secret = await KV.get('admin:mfa:secret');
      if (!secret || !(await totpVerify(secret, code))) {
        await KV.put(rlKey, String(fails + 1), { expirationTtl: 300 });
        await secLog(KV, 'login_failed', { ip, reason: 'bad_mfa' });
        return page(loginPage('رمز المصادقة (MFA) غير صحيح', base), 401);
      }
    }
    await KV.delete(rlKey);
    await secLog(KV, 'login_success', { ip, mfa: mfaEnabled });
    // ترقية تخزين كلمة المرور لواجهة control فقط دون تغيير admin:hash المشترك مع edu.haoma.ly/admin.
    if (!adminHash2) await KV.put('admin:hash2', await hashPw(pw));
    const t = uid(32);
    await KV.put('idn:adm:' + (await sha(t)), JSON.stringify({ exp: Date.now() + 12 * 3600 * 1000, ip, ua: String(req.headers.get('user-agent') || '').slice(0, 120), src: 'control' }), { expirationTtl: 12 * 3600 });
    const h = new Headers({ location: base, 'cache-control': 'no-store' });
    h.append('set-cookie', 'haoma_adm=' + t + '; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=43200' + (isHaoma ? '; Domain=.haoma.ly' : ''));
    return new Response(null, { status: 302, headers: h });
  }
  if (!authed) {
    if (req.method !== 'GET') return page(loginPage('', base), 405);
    return page(loginPage('', base));
  }
  return page(panelV2(base));
}

  return { api, panel, proxyToEdu, withSec, json, CONTROL_HOST, PANEL };
})();

// ===================== Merged router / asset serving =====================
const AUTH_PAGE_RE = /^\/(login|register|verify|forgot|reset|account)(\/|$)/;
async function requestOrgContext(env, req) {
  const a = await requireUser(env, req);
  if (!a) return null;
  const org = await getOrg(env, a.user.orgId);
  const kind = orgKindOf(org);
  return { user: a.user, session: a.session, org, kind };
}
__name(requestOrgContext, "requestOrgContext");

async function handleSyncStatus(req, env) {
  const ctx = await requestOrgContext(env, req);
  if (!ctx) return api(req, env, { ok: false, error: "unauthorized" }, 401);
  return api(req, env, {
    ok: true,
    serverTime: Date.now(),
    orgId: ctx.org && ctx.org.id,
    orgKind: ctx.kind,
    user: { email: ctx.user.email, role: ctx.user.role }
  });
}
__name(handleSyncStatus, "handleSyncStatus");

async function handleSyncReconcile(req, env) {
  const ctx = await requestOrgContext(env, req);
  if (!ctx) return api(req, env, { ok: false, error: "unauthorized" }, 401);
  let body = {};
  try { body = await req.json(); } catch (e) { body = {}; }
  const ops = Array.isArray(body.operations) ? body.operations : [];
  // Automatic server reconciliation state (idempotent by operationId per org+user).
  const userKey = (ctx.user && (ctx.user.id || ctx.user.email)) || 'anon';
  const orgKey = (ctx.org && ctx.org.id) || ctx.user.orgId || '';
  const stateKey = 'sync:recon:' + orgKey + ':' + userKey;
  let seen = new Set();
  try {
    const raw = await env.SCHOOL.get(stateKey);
    if (raw) { const arr = JSON.parse(raw); if (Array.isArray(arr)) seen = new Set(arr); }
  } catch (e) {}
  const results = [];
  let changed = false;
  for (const op of ops) {
    if (!op || !op.operationId) {
      results.push({ operationId: op && op.operationId, ok: false, error: "invalid_operation" });
      continue;
    }
    if (seen.has(op.operationId)) {
      results.push({ operationId: op.operationId, ok: true, status: "duplicate", serverTime: Date.now() });
      continue;
    }
    seen.add(op.operationId);
    changed = true;
    results.push({ operationId: op.operationId, ok: true, status: "accepted", serverTime: Date.now() });
  }
  if (changed) {
    try { await env.SCHOOL.put(stateKey, JSON.stringify([...seen].slice(-5000)), { expirationTtl: 86400 * 30 }); } catch (e) {}
  }
  try { await env.SCHOOL.put('sync:recon:last:' + orgKey + ':' + userKey, String(Date.now()), { expirationTtl: 86400 * 30 }); } catch (e) {}
  return api(req, env, { ok: true, processed: results.length, results, serverTime: Date.now() });
}
__name(handleSyncReconcile, "handleSyncReconcile");
// ===================== Higher Education module (Stage 3) =====================
// Independent, org-isolated higher-education backend. Every KV key lives under `he:<orgId>:...` and the
// orgId always comes from the trusted session + org record, never from the browser.
const HE_PERMS = [
  "settings.read", "settings.manage",
  "academic.read", "academic.manage",
  "students.read", "students.manage", "students.documents", "students.status",
  "faculty.read", "faculty.manage",
  "registration.read", "registration.manage",
  "exams.read", "exams.manage",
  "grades.enter", "results.approve", "results.amend",
  "reports.read", "roles.manage", "audit.read", "sync.read"
];
const HE_ROLES = {
  owner: { name: "مالك المؤسسة", perms: ["*"] },
  sysadmin: { name: "مدير النظام الجامعي", perms: HE_PERMS.slice() },
  registrar: { name: "مسجل الجامعة", perms: ["settings.read", "academic.read", "students.read", "students.manage", "students.documents", "students.status", "faculty.read", "registration.read", "registration.manage", "exams.read", "reports.read", "sync.read"] },
  dean: { name: "عميد الكلية", perms: ["settings.read", "academic.read", "students.read", "faculty.read", "registration.read", "exams.read", "reports.read", "results.approve", "sync.read"] },
  hod: { name: "رئيس القسم", perms: ["settings.read", "academic.read", "students.read", "faculty.read", "registration.read", "exams.read", "grades.enter", "reports.read", "sync.read"] },
  faculty: { name: "عضو هيئة التدريس", perms: ["settings.read", "academic.read", "students.read", "registration.read", "exams.read", "grades.enter", "reports.read", "sync.read"] },
  student_affairs: { name: "موظف شؤون الطلاب", perms: ["settings.read", "academic.read", "students.read", "students.manage", "students.documents", "students.status", "reports.read", "sync.read"] },
  exams_officer: { name: "موظف الامتحانات والنتائج", perms: ["settings.read", "academic.read", "students.read", "registration.read", "exams.read", "exams.manage", "grades.enter", "results.approve", "reports.read", "sync.read"] },
  viewer: { name: "مستخدم للقراءة فقط", perms: ["settings.read", "academic.read", "students.read", "faculty.read", "registration.read", "exams.read", "reports.read", "sync.read"] }
};
const HE_STUDENT_STATUSES = ["active", "deferred", "suspended", "withdrawn", "graduated", "dismissed"];
const HE_DEFAULT_SETTINGS = {
  institutionName: "",
  gradingScale: [
    { min: 95, letter: "A+", points: 4.0, pass: true },
    { min: 90, letter: "A", points: 4.0, pass: true },
    { min: 85, letter: "B+", points: 3.5, pass: true },
    { min: 80, letter: "B", points: 3.0, pass: true },
    { min: 75, letter: "C+", points: 2.5, pass: true },
    { min: 70, letter: "C", points: 2.0, pass: true },
    { min: 65, letter: "D+", points: 1.5, pass: true },
    { min: 60, letter: "D", points: 1.0, pass: true },
    { min: 0, letter: "F", points: 0, pass: false }
  ],
  passMark: 60,
  weights: { coursework: 40, final: 60 },
  minCredits: 12,
  maxCredits: 21,
  warningGpa: 2.0,
  maxWarnings: 3
};
const HE_COLL_PREFIX = { term: "trm", calendar: "cal", college: "col", dept: "dep", major: "maj", level: "lvl", program: "prg", course: "crs", section: "sec", exam: "exm", student: "std", studentdoc: "doc", faculty: "fac", enroll: "enr", grade: "grd" };
const HE_RESOURCES = {
  terms: { coll: "term", read: "settings.read", write: "settings.manage", label: "الفصل الدراسي" },
  calendar: { coll: "calendar", read: "settings.read", write: "settings.manage", label: "حدث التقويم" },
  colleges: { coll: "college", read: "academic.read", write: "academic.manage", label: "الكلية" },
  departments: { coll: "dept", read: "academic.read", write: "academic.manage", label: "القسم العلمي" },
  majors: { coll: "major", read: "academic.read", write: "academic.manage", label: "التخصص" },
  levels: { coll: "level", read: "academic.read", write: "academic.manage", label: "المستوى الدراسي" },
  programs: { coll: "program", read: "academic.read", write: "academic.manage", label: "البرنامج" },
  courses: { coll: "course", read: "academic.read", write: "academic.manage", label: "المقرر" },
  sections: { coll: "section", read: "registration.read", write: "registration.manage", label: "الشعبة" },
  students: { coll: "student", read: "students.read", write: "students.manage", label: "الطالب" },
  "student-documents": { coll: "studentdoc", read: "students.read", write: "students.documents", label: "المستند" },
  faculty: { coll: "faculty", read: "faculty.read", write: "faculty.manage", label: "عضو هيئة التدريس" },
  exams: { coll: "exam", read: "exams.read", write: "exams.manage", label: "الامتحان" },
  enrollments: { coll: "enroll", read: "registration.read", write: "registration.manage", label: "التسجيل" },
  grades: { coll: "grade", read: "exams.read", write: "grades.enter", label: "الدرجة" }
};
function heKey(orgId, suffix) { return `he:${orgId}:${suffix}`; }
function heValidId(id) { return typeof id === "string" && /^[A-Za-z0-9_-]{1,80}$/.test(id); }
function heS(v, max = 160) { return String(v == null ? "" : v).replace(/\s+/g, " ").trim().slice(0, max); }
function heN(v, def = 0, min = -Infinity, max = Infinity) { const n = Number(v); if (!Number.isFinite(n)) return def; return Math.min(max, Math.max(min, n)); }
function heStrArr(v, max = 60) {
  if (!Array.isArray(v)) return [];
  const out = [];
  for (const x of v) { const s = heS(x, 80); if (s && !out.includes(s)) out.push(s); }
  return out.slice(0, max);
}
function heNewId(prefix) { return prefix + "_" + randToken(9).replace(/[^A-Za-z0-9_-]/g, "x").slice(0, 12); }
async function heList(env, orgId, coll, limit = 3000) {
  const keys = await listKeys(env, heKey(orgId, coll + ":"), limit);
  const vals = await Promise.all(keys.map((k) => jget(env, k.name)));
  return vals.filter(Boolean);
}
async function heGet(env, orgId, coll, id) {
  if (!heValidId(id)) return null;
  return jget(env, heKey(orgId, coll + ":" + id));
}
async function heSave(env, orgId, coll, item) {
  item.updatedAt = Date.now();
  await jput(env, heKey(orgId, coll + ":" + item.id), item);
  return item;
}
async function heAudit(env, orgId, member, action, entity, entityId, detail = "") {
  const ts = Date.now();
  const id = randToken(5).replace(/[^A-Za-z0-9]/g, "x");
  const rec = { id, ts, action, entity, entityId: entityId || "", detail: String(detail || "").slice(0, 500), actorId: member.userId, actorEmail: member.email, role: member.roleKey };
  try { await jput(env, heKey(orgId, `audit:${String(ts).padStart(14, "0")}:${id}`), rec); } catch (e) {}
  return rec;
}
async function heLoadSettings(env, orgId) {
  const raw = await jget(env, heKey(orgId, "settings"));
  const base = JSON.parse(JSON.stringify(HE_DEFAULT_SETTINGS));
  if (!raw || typeof raw !== "object") return base;
  return {
    ...base, ...raw,
    weights: { ...base.weights, ...(raw.weights || {}) },
    gradingScale: Array.isArray(raw.gradingScale) && raw.gradingScale.length ? raw.gradingScale : base.gradingScale
  };
}
function heCleanSettings(body) {
  const src = body && typeof body === "object" ? body : {};
  const st = JSON.parse(JSON.stringify(HE_DEFAULT_SETTINGS));
  st.institutionName = heS(src.institutionName, 160);
  st.passMark = heN(src.passMark != null ? src.passMark : 60, 60, 0, 100);
  const w = src.weights && typeof src.weights === "object" ? src.weights : {};
  const cw = heN(w.coursework != null ? w.coursework : 40, 40, 0, 100);
  const fin = heN(w.final != null ? w.final : 60, 60, 0, 100);
  if (Math.abs(cw + fin - 100) > 0.001) return { error: "يجب أن يكون مجموع أوزان أعمال السنة والامتحان النهائي 100%." };
  st.weights = { coursework: cw, final: fin };
  st.minCredits = heN(src.minCredits != null ? src.minCredits : 12, 12, 0, 60);
  st.maxCredits = heN(src.maxCredits != null ? src.maxCredits : 21, 21, 1, 120);
  if (st.minCredits > st.maxCredits) return { error: "الحد الأدنى للساعات لا يمكن أن يتجاوز الحد الأعلى." };
  st.warningGpa = heN(src.warningGpa != null ? src.warningGpa : 2, 2, 0, 4);
  st.maxWarnings = Math.round(heN(src.maxWarnings != null ? src.maxWarnings : 3, 3, 1, 20));
  const scaleIn = Array.isArray(src.gradingScale) ? src.gradingScale : HE_DEFAULT_SETTINGS.gradingScale;
  if (!scaleIn.length) return { error: "يجب أن يحتوي نظام التقييم على تقدير واحد على الأقل." };
  const scale = [];
  for (const g of scaleIn) {
    const min = Number(g && g.min);
    const letter = heS(g && g.letter, 6);
    const points = Number(g && g.points);
    if (!letter || !Number.isFinite(min) || min < 0 || min > 100 || !Number.isFinite(points) || points < 0 || points > 5) return { error: "بند في نظام التقييم غير صالح." };
    scale.push({ min, letter, points, pass: g && g.pass === false ? false : (g && g.pass === true ? true : points > 0) });
  }
  scale.sort((a, b) => b.min - a.min);
  st.gradingScale = scale;
  return { settings: st };
}
function heScaleFor(settings, total) {
  const scale = (settings.gradingScale || []).slice().sort((a, b) => Number(b.min) - Number(a.min));
  for (const g of scale) if (total >= Number(g.min)) return g;
  return scale.length ? scale[scale.length - 1] : { min: 0, letter: "F", points: 0, pass: false };
}
function heComputeResult(settings, cwRaw, finRaw) {
  const hasCw = cwRaw !== null && cwRaw !== undefined && cwRaw !== "" && Number.isFinite(Number(cwRaw));
  const hasFin = finRaw !== null && finRaw !== undefined && finRaw !== "" && Number.isFinite(Number(finRaw));
  const cw = hasCw ? Number(cwRaw) : null, fin = hasFin ? Number(finRaw) : null;
  if (!hasCw || !hasFin) return { coursework: cw, final: fin, total: null, letter: "", points: null, pass: null };
  if (cw < 0 || cw > 100 || fin < 0 || fin > 100) return { error: "الدرجة يجب أن تكون بين 0 و100." };
  const w = settings.weights || { coursework: 40, final: 60 };
  const total = Math.round((cw * Number(w.coursework) / 100 + fin * Number(w.final) / 100) * 100) / 100;
  const g = heScaleFor(settings, total);
  const passMark = Number(settings.passMark != null ? settings.passMark : 60);
  const pass = total >= passMark && g.pass !== false && Number(g.points) > 0;
  return { coursework: cw, final: fin, total, letter: g.letter, points: Number(g.points), pass };
}
function heDefaultRoleForUser(u) { if (u.role === "owner") return "owner"; if (u.role === "admin") return "sysadmin"; if (u.role === "teacher") return "faculty"; return "viewer"; }
async function heGetRole(env, orgId, key) {
  if (HE_ROLES[key]) return { key, name: HE_ROLES[key].name, perms: HE_ROLES[key].perms, builtin: true };
  if (!heValidId(key)) return null;
  const c = await jget(env, heKey(orgId, "role:" + key));
  if (c && c.key) return { key: c.key, name: c.name, perms: Array.isArray(c.perms) ? c.perms : [], builtin: false };
  return null;
}
async function heMember(env, orgId, user) {
  const rec = await jget(env, heKey(orgId, "member:" + user.id));
  let roleKey = user.role === "owner" ? "owner" : (rec && rec.roleKey) || heDefaultRoleForUser(user);
  let role = await heGetRole(env, orgId, roleKey);
  if (!role) { roleKey = "viewer"; role = { key: "viewer", name: HE_ROLES.viewer.name, perms: HE_ROLES.viewer.perms, builtin: true }; }
  const perms = role.perms.includes("*") ? HE_PERMS.slice() : role.perms.filter((p) => HE_PERMS.includes(p));
  return {
    userId: user.id, email: user.email, name: user.name, appRole: user.role,
    roleKey, roleName: role.name, isOwner: user.role === "owner", perms,
    collegeId: (rec && rec.collegeId) || "", deptId: (rec && rec.deptId) || "", facultyId: (rec && rec.facultyId) || ""
  };
}
function heCan(member, perm) { return !!(member && Array.isArray(member.perms) && member.perms.includes(perm)); }
async function heAccess(req, env) {
  const c = await requestOrgContext(env, req);
  if (!c) return { res: api(req, env, { ok: false, code: "unauthorized", error: "يلزم تسجيل الدخول." }, 401) };
  if (c.kind !== "higher_ed") return { res: api(req, env, { ok: false, code: "wrong_org_kind", error: "هذه البوابة لمؤسسات التعليم العالي فقط." }, 403) };
  const member = await heMember(env, c.org ? c.org.id : c.user.orgId, c.user);
  return { c, orgId: c.org.id, org: c.org, user: c.user, member };
}
function heFail(req, env, status, code, error) { return api(req, env, { ok: false, code, error }, status); }
function heErr(code, error) { return { ok: false, code, error }; }
async function heFindFaculty(env, orgId, member) {
  const facs = await heList(env, orgId, "faculty");
  if (member.facultyId) { const f = facs.find((x) => x.id === member.facultyId); if (f) return f; }
  return facs.find((x) => x.userId && x.userId === member.userId) || facs.find((x) => x.email && x.email === String(member.email || "").toLowerCase()) || null;
}
async function heFacultySectionIds(env, orgId, member) {
  const fac = await heFindFaculty(env, orgId, member);
  if (!fac) return new Set();
  const sections = await heList(env, orgId, "section");
  return new Set(sections.filter((s) => s.instructorId === fac.id).map((s) => s.id));
}
async function heCanGradeSection(env, orgId, member, section) {
  if (!section) return false;
  if (member.isOwner || ["sysadmin", "exams_officer", "registrar"].includes(member.roleKey)) return true;
  if (member.roleKey === "faculty" || member.roleKey === "hod") {
    const fac = await heFindFaculty(env, orgId, member);
    if (fac && section.instructorId === fac.id) return true;
    if (member.roleKey === "hod" && member.deptId) {
      const course = await heGet(env, orgId, "course", section.courseId);
      if (course && course.deptId === member.deptId) return true;
    }
    return false;
  }
  return true;
}
async function heScopeFilter(env, orgId, member, items, coll) {
  if (member.isOwner || member.roleKey === "sysadmin") return items;
  let out = items;
  if (member.roleKey === "faculty" && coll === "grade") {
    const allowed = await heFacultySectionIds(env, orgId, member);
    return out.filter((g) => allowed.has(g.sectionId));
  }
  if (member.collegeId && out.some((x) => "collegeId" in x)) out = out.filter((x) => x.collegeId === member.collegeId);
  if (member.deptId && out.some((x) => "deptId" in x)) out = out.filter((x) => x.deptId === member.deptId);
  return out;
}
async function heRef(env, orgId, coll, id, label) {
  if (!id) return null;
  if (!heValidId(id)) return `معرّف ${label} غير صالح`;
  const r = await jget(env, heKey(orgId, coll + ":" + id));
  return r ? null : `${label} غير موجود`;
}
function hePickNumberNo(list, field, prefix, pad) {
  let max = 0;
  for (const s of list) {
    const v = String(s[field] || "");
    const m = /(\d+)\s*$/.exec(v);
    if (m) max = Math.max(max, parseInt(m[1], 10) || 0);
  }
  return prefix + String(max + 1).padStart(pad, "0");
}
async function heCleanResource(env, orgId, coll, body, existing) {
  const src = existing ? Object.assign({}, existing, body) : body;
  const base = existing ? Object.assign({}, existing) : {};
  switch (coll) {
    case "term": {
      base.name = heS(src.name, 120);
      if (!base.name) return heErr("name_required", "أدخل اسم الفصل الدراسي.");
      base.code = heS(src.code, 30);
      base.academicYear = heS(src.academicYear, 20);
      base.type = ["semester", "annual", "summer", "trimester"].includes(src.type) ? src.type : "semester";
      base.startDate = heS(src.startDate, 20);
      base.endDate = heS(src.endDate, 20);
      base.regStart = heS(src.regStart, 20);
      base.regEnd = heS(src.regEnd, 20);
      base.status = ["planned", "active", "closed"].includes(src.status) ? src.status : (base.status || "planned");
      base.isCurrent = !!src.isCurrent;
      base.notes = heS(src.notes, 400);
      break;
    }
    case "calendar": {
      base.title = heS(src.title, 140);
      if (!base.title) return heErr("title_required", "أدخل عنوان الحدث.");
      base.date = heS(src.date, 20);
      if (!base.date) return heErr("date_required", "أدخل تاريخ الحدث.");
      base.endDate = heS(src.endDate, 20);
      base.type = ["study", "exam", "holiday", "registration", "event"].includes(src.type) ? src.type : "event";
      base.notes = heS(src.notes, 400);
      break;
    }
    case "college": {
      base.name = heS(src.name, 140);
      if (!base.name) return heErr("name_required", "أدخل اسم الكلية.");
      base.code = heS(src.code, 20);
      base.deanId = heS(src.deanId, 80);
      base.notes = heS(src.notes, 300);
      break;
    }
    case "dept": {
      base.name = heS(src.name, 140);
      if (!base.name) return heErr("name_required", "أدخل اسم القسم العلمي.");
      base.code = heS(src.code, 20);
      base.collegeId = heS(src.collegeId, 80);
      if (!base.collegeId) return heErr("college_required", "اختر الكلية.");
      const e = await heRef(env, orgId, "college", base.collegeId, "الكلية");
      if (e) return heErr("bad_ref", e);
      base.headId = heS(src.headId, 80);
      base.notes = heS(src.notes, 300);
      break;
    }
    case "major": {
      base.name = heS(src.name, 140);
      if (!base.name) return heErr("name_required", "أدخل اسم التخصص.");
      base.code = heS(src.code, 20);
      base.deptId = heS(src.deptId, 80);
      if (!base.deptId) return heErr("dept_required", "اختر القسم العلمي.");
      const e = await heRef(env, orgId, "dept", base.deptId, "القسم العلمي");
      if (e) return heErr("bad_ref", e);
      base.degree = heS(src.degree, 60);
      base.notes = heS(src.notes, 300);
      break;
    }
    case "level": {
      base.name = heS(src.name, 80);
      if (!base.name) return heErr("name_required", "أدخل اسم المستوى الدراسي.");
      base.order = Math.round(heN(src.order, 1, 1, 30));
      base.notes = heS(src.notes, 200);
      break;
    }
    case "program": {
      base.name = heS(src.name, 140);
      if (!base.name) return heErr("name_required", "أدخل اسم البرنامج.");
      base.code = heS(src.code, 20);
      base.collegeId = heS(src.collegeId, 80);
      if (!base.collegeId) return heErr("college_required", "اختر الكلية.");
      let e = await heRef(env, orgId, "college", base.collegeId, "الكلية");
      if (e) return heErr("bad_ref", e);
      base.deptId = heS(src.deptId, 80);
      base.majorId = heS(src.majorId, 80);
      if (base.deptId) { e = await heRef(env, orgId, "dept", base.deptId, "القسم العلمي"); if (e) return heErr("bad_ref", e); }
      if (base.majorId) { e = await heRef(env, orgId, "major", base.majorId, "التخصص"); if (e) return heErr("bad_ref", e); }
      base.degree = heS(src.degree, 60) || "بكالوريوس";
      base.durationYears = heN(src.durationYears, 4, 1, 10);
      base.totalCredits = heN(src.totalCredits, 0, 0, 500);
      base.levelIds = heStrArr(src.levelIds);
      for (const lid of base.levelIds) { if (!heValidId(lid)) return heErr("bad_ref", "مستوى دراسي غير صالح"); }
      base.notes = heS(src.notes, 300);
      break;
    }
    case "course": {
      base.code = heS(src.code, 30);
      base.name = heS(src.name, 160);
      if (!base.code) return heErr("code_required", "أدخل رمز المقرر.");
      if (!base.name) return heErr("name_required", "أدخل اسم المقرر.");
      const crRaw = Number(src.credits);
      if (!Number.isFinite(crRaw) || crRaw <= 0 || crRaw > 30) return heErr("bad_credits", "الساعات المعتمدة يجب أن تكون أكبر من صفر (حتى 30).");
      base.credits = Math.round(crRaw * 100) / 100;
      base.collegeId = heS(src.collegeId, 80);
      base.deptId = heS(src.deptId, 80);
      base.levelId = heS(src.levelId, 80);
      base.programIds = heStrArr(src.programIds);
      for (const k of [["college", base.collegeId, "الكلية"], ["dept", base.deptId, "القسم العلمي"], ["level", base.levelId, "المستوى الدراسي"]]) {
        if (k[1]) { const e = await heRef(env, orgId, k[0], k[1], k[2]); if (e) return heErr("bad_ref", e); }
      }
      base.type = ["core", "elective", "general", "supporting"].includes(src.type) ? src.type : "core";
      base.description = heS(src.description, 500);
      base.prereqIds = heStrArr(src.prereqIds);
      if (existing && base.prereqIds.includes(existing.id)) return heErr("bad_prereq", "لا يمكن أن يكون المقرر متطلباً سابقاً لنفسه.");
      for (const pid of base.prereqIds) {
        if (!heValidId(pid) || pid === (existing && existing.id)) return heErr("bad_prereq", "متطلب سابق غير صالح.");
        if (pid === base.id) return heErr("bad_prereq", "لا يمكن أن يكون المقرر متطلباً سابقاً لنفسه.");
        const e = await heRef(env, orgId, "course", pid, "المتطلب السابق");
        if (e) return heErr("bad_prereq", e);
      }
      break;
    }
    case "section": {
      base.courseId = heS(src.courseId, 80);
      base.termId = heS(src.termId, 80);
      if (!base.courseId) return heErr("course_required", "اختر المقرر.");
      if (!base.termId) return heErr("term_required", "اختر الفصل الدراسي.");
      let e = await heRef(env, orgId, "course", base.courseId, "المقرر");
      if (e) return heErr("bad_ref", e);
      e = await heRef(env, orgId, "term", base.termId, "الفصل الدراسي");
      if (e) return heErr("bad_ref", e);
      base.instructorId = heS(src.instructorId, 80);
      if (base.instructorId) { e = await heRef(env, orgId, "faculty", base.instructorId, "عضو هيئة التدريس"); if (e) return heErr("bad_ref", e); }
      base.code = heS(src.code, 20);
      base.capacity = Math.round(heN(src.capacity, 0, 0, 2000));
      base.room = heS(src.room, 40);
      base.schedule = heS(src.schedule, 120);
      base.status = ["active", "closed", "cancelled"].includes(src.status) ? src.status : (base.status || "active");
      break;
    }
    case "exam": {
      base.sectionId = heS(src.sectionId, 80);
      base.title = heS(src.title, 140);
      if (!base.title) return heErr("title_required", "أدخل عنوان الامتحان.");
      if (base.sectionId) {
        const sec = await heGet(env, orgId, "section", base.sectionId);
        if (!sec) return heErr("bad_ref", "الشعبة غير موجودة.");
        base.courseId = sec.courseId;
        base.termId = sec.termId;
      }
      base.date = heS(src.date, 20);
      base.time = heS(src.time, 20);
      base.room = heS(src.room, 40);
      base.maxScore = heN(src.maxScore, 100, 1, 1000);
      base.weight = heN(src.weight, 0, 0, 100);
      base.status = ["planned", "done", "cancelled"].includes(src.status) ? src.status : (base.status || "planned");
      base.notes = heS(src.notes, 300);
      break;
    }
    case "student": {
      base.name = heS(src.name, 140);
      if (!base.name) return heErr("name_required", "أدخل اسم الطالب.");
      const programId = heS(src.programId, 80);
      let prog = null;
      if (programId) {
        prog = await heGet(env, orgId, "program", programId);
        if (!prog) return heErr("bad_ref", "البرنامج غير موجود.");
      }
      base.programId = programId;
      base.majorId = heS(src.majorId, 80) || (prog && prog.majorId) || "";
      base.collegeId = heS(src.collegeId, 80) || (prog && prog.collegeId) || "";
      base.deptId = heS(src.deptId, 80) || (prog && prog.deptId) || "";
      base.levelId = heS(src.levelId, 80);
      for (const k of [["major", base.majorId, "التخصص"], ["college", base.collegeId, "الكلية"], ["dept", base.deptId, "القسم العلمي"], ["level", base.levelId, "المستوى الدراسي"]]) {
        if (k[1]) { const e = await heRef(env, orgId, k[0], k[1], k[2]); if (e) return heErr("bad_ref", e); }
      }
      base.gender = ["male", "female"].includes(src.gender) ? src.gender : "";
      base.nationalId = heS(src.nationalId, 30);
      base.dob = heS(src.dob, 20);
      base.phone = heS(src.phone, 30);
      base.email = heS(src.email, 120);
      base.address = heS(src.address, 200);
      base.admissionDate = heS(src.admissionDate, 20);
      base.status = HE_STUDENT_STATUSES.includes(src.status) ? src.status : (base.status || "active");
      base.notes = heS(src.notes, 400);
      const studentNo = heS(src.studentNo, 30);
      if (studentNo) {
        const all = await heList(env, orgId, "student");
        if (all.some((s) => s.studentNo === studentNo && (!existing || s.id !== existing.id))) return heErr("duplicate_student_no", "الرقم الجامعي مستخدم مسبقاً.");
        base.studentNo = studentNo;
      } else if (!existing || !existing.studentNo) {
        const all = await heList(env, orgId, "student");
        base.studentNo = hePickNumberNo(all, "studentNo", String(new Date().getFullYear()) + "-", 4);
      }
      if (!existing) {
        base.statusHistory = [{ status: base.status, at: Date.now(), by: "" }];
        base.academic = { gpa: 0, earnedCredits: 0, attemptedCredits: 0, warnings: 0, standing: "good" };
      }
      break;
    }
    case "studentdoc": {
      base.studentId = heS(src.studentId, 80);
      if (!base.studentId) return heErr("student_required", "اختر الطالب.");
      const e = await heRef(env, orgId, "student", base.studentId, "الطالب");
      if (e) return heErr("bad_ref", e);
      base.title = heS(src.title, 140);
      if (!base.title) return heErr("title_required", "أدخل عنوان المستند.");
      base.type = ["id", "certificate", "transcript", "photo", "payment", "other"].includes(src.type) ? src.type : "other";
      base.fileName = heS(src.fileName, 140);
      base.mime = heS(src.mime, 80);
      base.size = Math.round(heN(src.size, 0, 0, 5 * 1024 * 1024));
      base.notes = heS(src.notes, 300);
      const content = typeof src.content === "string" ? src.content : "";
      if (content) {
        if (!/^data:(image\/(png|jpeg|webp|gif)|application\/pdf);base64,/i.test(content)) return heErr("bad_file", "نوع الملف يجب أن يكون صورة أو PDF.");
        if (content.length > 400000) return heErr("file_too_large", "حجم الملف أكبر من الحد المسموح (حوالي 300 كيلوبايت).");
        base.content = content;
      } else if (!existing || src.removeContent) { delete base.content; }
      break;
    }
    case "faculty": {
      base.name = heS(src.name, 140);
      if (!base.name) return heErr("name_required", "أدخل اسم عضو هيئة التدريس.");
      base.email = heS(src.email, 120).toLowerCase();
      base.phone = heS(src.phone, 30);
      base.userId = heS(src.userId, 80);
      base.collegeId = heS(src.collegeId, 80);
      base.deptId = heS(src.deptId, 80);
      for (const k of [["college", base.collegeId, "الكلية"], ["dept", base.deptId, "القسم العلمي"]]) {
        if (k[1]) { const e = await heRef(env, orgId, k[0], k[1], k[2]); if (e) return heErr("bad_ref", e); }
      }
      base.specialty = heS(src.specialty, 140);
      base.rank = heS(src.rank, 80);
      base.employmentStatus = ["active", "on_leave", "retired", "terminated"].includes(src.employmentStatus) ? src.employmentStatus : (base.employmentStatus || "active");
      base.hireDate = heS(src.hireDate, 20);
      base.maxLoad = heN(src.maxLoad, 12, 0, 60);
      base.notes = heS(src.notes, 400);
      if (Array.isArray(src.qualifications)) {
        base.qualifications = src.qualifications.slice(0, 20).map((q) => typeof q === "string" ? { degree: heS(q, 120), major: "", institution: "", year: "" } : { degree: heS(q && q.degree, 120), major: heS(q && q.major, 120), institution: heS(q && q.institution, 140), year: heS(q && q.year, 10) }).filter((q) => q.degree || q.major);
      } else if (typeof src.qualifications === "string") {
        base.qualifications = src.qualifications.split(/\n|;/).map((s) => heS(s, 160)).filter(Boolean).map((s) => ({ degree: s, major: "", institution: "", year: "" }));
      } else if (!existing) base.qualifications = [];
      if (!existing || !base.employeeNo) {
        const all = await heList(env, orgId, "faculty");
        base.employeeNo = heS(src.employeeNo, 30) || hePickNumberNo(all, "employeeNo", "FAC-", 4);
      }
      const empNo = heS(src.employeeNo, 30);
      if (empNo) base.employeeNo = empNo;
      break;
    }
    default: return heErr("unknown_resource", "مورد غير معروف");
  }
  return { ok: true, item: base };
}
async function heDeleteBlocked(env, orgId, coll, item) {
  const lists = async (c) => heList(env, orgId, c);
  const anyRef = (arr, field, id) => arr.some((x) => x[field] === id);
  if (coll === "college") {
    const depts = await lists("dept"), progs = await lists("program"), crs = await lists("course"), studs = await lists("student"), facs = await lists("faculty");
    if (anyRef(depts, "collegeId", item.id) || anyRef(progs, "collegeId", item.id) || anyRef(crs, "collegeId", item.id) || anyRef(studs, "collegeId", item.id) || anyRef(facs, "collegeId", item.id)) return "الكلية مرتبطة بأقسام أو برامج أو مقررات أو طلاب أو أعضاء هيئة تدريس.";
  }
  if (coll === "dept") {
    const progs = await lists("program"), crs = await lists("course"), studs = await lists("student"), facs = await lists("faculty"), majors = await lists("major");
    if (anyRef(progs, "deptId", item.id) || anyRef(crs, "deptId", item.id) || anyRef(studs, "deptId", item.id) || anyRef(facs, "deptId", item.id) || anyRef(majors, "deptId", item.id)) return "القسم العلمي مرتبط بتخصصات أو برامج أو مقررات أو طلاب أو أعضاء هيئة تدريس.";
  }
  if (coll === "major") {
    const progs = await lists("program"), studs = await lists("student");
    if (anyRef(progs, "majorId", item.id) || anyRef(studs, "majorId", item.id)) return "التخصص مرتبط ببرامج أو طلاب.";
  }
  if (coll === "level") {
    const crs = await lists("course"), studs = await lists("student");
    if (anyRef(crs, "levelId", item.id) || anyRef(studs, "levelId", item.id)) return "المستوى الدراسي مرتبط بمقررات أو طلاب.";
  }
  if (coll === "program") {
    const studs = await lists("student"), crs = await lists("course");
    if (anyRef(studs, "programId", item.id) || crs.some((c) => Array.isArray(c.programIds) && c.programIds.includes(item.id))) return "البرنامج مرتبط بطلاب أو مقررات.";
  }
  if (coll === "course") {
    const secs = await lists("section"), enrs = await lists("enroll"), grds = await lists("grade"), crs = await lists("course");
    if (anyRef(secs, "courseId", item.id) || anyRef(enrs, "courseId", item.id) || anyRef(grds, "courseId", item.id) || crs.some((c) => Array.isArray(c.prereqIds) && c.prereqIds.includes(item.id))) return "المقرر مرتبط بشعب أو تسجيلات أو درجات أو متطلبات سابقة.";
  }
  if (coll === "section") {
    const enrs = await lists("enroll"), grds = await lists("grade"), exms = await lists("exam");
    if (anyRef(enrs, "sectionId", item.id) || anyRef(grds, "sectionId", item.id) || anyRef(exms, "sectionId", item.id)) return "الشعبة مرتبطة بتسجيلات أو درجات أو امتحانات.";
  }
  if (coll === "term") {
    const secs = await lists("section"), enrs = await lists("enroll"), grds = await lists("grade"), exms = await lists("exam");
    if (anyRef(secs, "termId", item.id) || anyRef(enrs, "termId", item.id) || anyRef(grds, "termId", item.id) || anyRef(exms, "termId", item.id)) return "الفصل الدراسي مرتبط بشعب أو تسجيلات أو درجات أو امتحانات.";
  }
  if (coll === "student") {
    const enrs = await lists("enroll"), grds = await lists("grade"), docs = await lists("studentdoc");
    if (anyRef(enrs, "studentId", item.id) || anyRef(grds, "studentId", item.id) || anyRef(docs, "studentId", item.id)) return "ملف الطالب مرتبط بتسجيلات أو درجات أو مستندات.";
  }
  if (coll === "faculty") {
    const secs = await lists("section");
    if (anyRef(secs, "instructorId", item.id)) return "عضو هيئة التدريس مرتبط بشعب دراسية.";
  }
  if (coll === "exam") {
    const grds = await lists("grade");
    if (grds.some((g) => g.examId === item.id)) return "الامتحان مرتبط بدرجات مسجلة.";
  }
  return "";
}
function heSortItems(items, coll) {
  if (coll === "calendar") return items.sort((a, b) => String(a.date || "").localeCompare(String(b.date || "")));
  if (coll === "student") return items.sort((a, b) => String(a.studentNo || "").localeCompare(String(b.studentNo || "")));
  if (coll === "audit") return items.sort((a, b) => (b.ts || 0) - (a.ts || 0));
  if (coll === "grade") return items.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  return items.sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
}
async function heRecalcStudent(env, orgId, studentId, settings) {
  const student = await heGet(env, orgId, "student", studentId);
  if (!student) return null;
  const sum = await heStudentSummary(env, orgId, student, settings);
  student.academic = {
    gpa: sum.cumulative.gpa, earnedCredits: sum.cumulative.earnedCredits, attemptedCredits: sum.cumulative.attemptedCredits,
    warnings: sum.warnings.count, standing: sum.standing, updatedAt: Date.now()
  };
  await heSave(env, orgId, "student", student);
  return student.academic;
}
async function heStudentSummary(env, orgId, student, settings) {
  const [grades, courses, enrolls, sections, terms] = await Promise.all([
    heList(env, orgId, "grade"), heList(env, orgId, "course"), heList(env, orgId, "enroll"), heList(env, orgId, "section"), heList(env, orgId, "term")
  ]);
  const courseById = Object.fromEntries(courses.map((c) => [c.id, c]));
  const termById = Object.fromEntries(terms.map((t) => [t.id, t]));
  const secById = Object.fromEntries(sections.map((s) => [s.id, s]));
  const termRank = (tid) => { const t = termById[tid]; return t ? String(t.startDate || t.createdAt || t.id) : String(tid || ""); };
  const approved = grades.filter((g) => g.studentId === student.id && g.status === "approved" && g.total !== null && g.total !== undefined && g.letter);
  // latest approved result per course (by term date, then approval time)
  const latest = new Map();
  for (const g of approved) {
    const prev = latest.get(g.courseId);
    if (!prev) { latest.set(g.courseId, g); continue; }
    const cmpTerm = termRank(g.termId).localeCompare(termRank(prev.termId));
    const gt = g.approvedAt || g.updatedAt || 0, pt = prev.approvedAt || prev.updatedAt || 0;
    if (cmpTerm > 0 || (cmpTerm === 0 && gt >= pt)) latest.set(g.courseId, g);
  }
  const termMap = new Map();
  let attempted = 0, earned = 0, pointsSum = 0;
  for (const g of latest.values()) {
    const c = courseById[g.courseId]; if (!c) continue;
    const cr = Number(c.credits) || 0;
    const pts = Number(g.points) || 0;
    const passed = g.pass === true || (g.pass !== false && pts > 0);
    attempted += cr; pointsSum += cr * pts; if (passed) earned += cr;
    if (!termMap.has(g.termId)) termMap.set(g.termId, []);
    termMap.get(g.termId).push({ gradeId: g.id, courseId: g.courseId, code: c.code || "", name: c.name || "", credits: cr, coursework: g.coursework, final: g.final, total: g.total, letter: g.letter, points: pts, pass: passed });
  }
  const termList = [...termMap.entries()].map(([tid, list]) => {
    const at = list.reduce((a, x) => a + x.credits, 0);
    const ps = list.reduce((a, x) => a + x.credits * x.points, 0);
    const t = termById[tid];
    return { termId: tid, termName: t ? t.name : tid, gpa: at ? Math.round(ps / at * 100) / 100 : 0, credits: at, points: Math.round(ps * 100) / 100, courses: list };
  }).sort((a, b) => termRank(a.termId).localeCompare(termRank(b.termId)));
  const cumulativeGpa = attempted ? Math.round(pointsSum / attempted * 100) / 100 : 0;
  const warningGpa = Number(settings.warningGpa != null ? settings.warningGpa : 2);
  // Academic warnings: one per term whose own result GPA (before any later retake) is below the warning GPA.
  const rawTerms = new Map();
  for (const g of approved) {
    const c = courseById[g.courseId]; if (!c) continue;
    if (!rawTerms.has(g.termId)) rawTerms.set(g.termId, new Map());
    const m = rawTerms.get(g.termId);
    const prev = m.get(g.courseId);
    if (!prev || (g.approvedAt || g.updatedAt || 0) >= (prev.approvedAt || prev.updatedAt || 0)) m.set(g.courseId, g);
  }
  let warningsCount = 0;
  for (const m of rawTerms.values()) {
    let cr = 0, pts = 0;
    for (const g of m.values()) { const c = courseById[g.courseId]; const w = Number(c && c.credits) || 0; cr += w; pts += w * (Number(g.points) || 0); }
    if (cr > 0 && pts / cr < warningGpa) warningsCount++;
  }
  const maxWarnings = Number(settings.maxWarnings != null ? settings.maxWarnings : 3);
  const standing = warningsCount >= maxWarnings ? "dismissal_required" : (cumulativeGpa < warningGpa && attempted > 0 ? "warning" : "good");
  const activeEnrolls = enrolls.filter((e) => e.studentId === student.id && e.status === "registered");
  const completedIds = new Set([...latest.values()].filter((g) => g.pass === true || (g.pass !== false && Number(g.points) > 0)).map((g) => g.courseId));
  const inProgress = activeEnrolls.map((e) => {
    const sec = secById[e.sectionId], c = courseById[e.courseId] || (sec && courseById[sec.courseId]);
    return { enrollmentId: e.id, sectionId: e.sectionId, courseId: e.courseId, termId: e.termId, code: c ? c.code : "", name: c ? c.name : "", credits: c ? Number(c.credits) || 0 : 0, sectionCode: sec ? sec.code || "" : "", instructorId: sec ? sec.instructorId || "" : "" };
  });
  const inProgIds = new Set(inProgress.map((x) => x.courseId));
  const scope = courses.filter((c) => !student.programId || (Array.isArray(c.programIds) && c.programIds.includes(student.programId)));
  const remaining = scope.filter((c) => !completedIds.has(c.id) && !inProgIds.has(c.id)).map((c) => {
    const pre = (c.prereqIds || []).map((pid) => courses.find((x) => x.id === pid)).filter(Boolean);
    return { courseId: c.id, code: c.code || "", name: c.name || "", credits: Number(c.credits) || 0, levelId: c.levelId || "", type: c.type || "", prereqIds: c.prereqIds || [], prereqNames: pre.map((p) => p.name), ready: (c.prereqIds || []).every((pid) => completedIds.has(pid)) };
  });
  const completed = [...latest.values()].map((g) => {
    const c = courseById[g.courseId] || {};
    return { courseId: g.courseId, code: c.code || "", name: c.name || "", credits: Number(c.credits) || 0, termId: g.termId, gradeId: g.id, total: g.total, letter: g.letter, points: g.points, pass: g.pass === true || Number(g.points) > 0 };
  });
  return {
    student: { id: student.id, studentNo: student.studentNo || "", name: student.name, status: student.status, programId: student.programId || "", levelId: student.levelId || "" },
    terms: termList,
    cumulative: { gpa: cumulativeGpa, earnedCredits: earned, attemptedCredits: attempted, points: Math.round(pointsSum * 100) / 100 },
    warnings: { count: warningsCount, gpaThreshold: warningGpa, max: maxWarnings },
    standing,
    completed, inProgress, remaining
  };
}
async function heHandleGrades(req, env, orgId, member, segs, url, method) {
  const id = segs[1] || "";
  const action = segs[2] || "";
  const settings = await heLoadSettings(env, orgId);
  if (method === "GET" && segs.length === 2 && id) {
    if (!heCan(member, "exams.read")) return heFail(req, env, 403, "forbidden", "غير مصرح");
    const g = await heGet(env, orgId, "grade", id);
    if (!g) return heFail(req, env, 404, "not_found", "الدرجة غير موجودة.");
    if (member.roleKey === "faculty") { const allowed = await heFacultySectionIds(env, orgId, member); if (!allowed.has(g.sectionId)) return heFail(req, env, 403, "forbidden", "هذه الشعبة ليست ضمن نطاقك."); }
    return api(req, env, { ok: true, item: g });
  }
  if (segs.length === 3 && action === "submit" && method === "POST") {
    if (!heCan(member, "grades.enter")) return heFail(req, env, 403, "forbidden", "غير مصرح");
    const g = await heGet(env, orgId, "grade", id);
    if (!g) return heFail(req, env, 404, "not_found", "الدرجة غير موجودة.");
    if (g.status === "approved") return heFail(req, env, 409, "grade_locked", "النتيجة معتمدة ومقفلة ولا يمكن تعديلها.");
    const sec = await heGet(env, orgId, "section", g.sectionId);
    if (!(await heCanGradeSection(env, orgId, member, sec))) return heFail(req, env, 403, "not_instructor", "لا يمكنك اعتماد درجات شعبة لا تدرّسها.");
    if (g.total === null || g.total === undefined) return heFail(req, env, 400, "incomplete_grade", "أدخل درجات أعمال السنة والامتحان النهائي أولاً.");
    g.status = "submitted"; g.submittedBy = member.userId; g.submittedAt = Date.now();
    await heSave(env, orgId, "grade", g);
    await heAudit(env, orgId, member, "grade_submit", "grade", g.id, `total=${g.total}`);
    return api(req, env, { ok: true, item: g });
  }
  if (segs.length === 3 && action === "approve" && method === "POST") {
    if (!heCan(member, "results.approve")) return heFail(req, env, 403, "forbidden", "لا تملك صلاحية اعتماد النتائج.");
    const g = await heGet(env, orgId, "grade", id);
    if (!g) return heFail(req, env, 404, "not_found", "الدرجة غير موجودة.");
    if (g.status === "approved") return heFail(req, env, 409, "grade_locked", "النتيجة معتمدة مسبقاً.");
    if (g.status !== "submitted") return heFail(req, env, 400, "not_submitted", "يجب إرسال الدرجة للاعتماد قبل اعتمادها.");
    g.status = "approved"; g.approvedBy = member.userId; g.approvedAt = Date.now();
    if (!Array.isArray(g.history)) g.history = [];
    g.history.push({ at: g.approvedAt, by: member.email, action: "approve", total: g.total, letter: g.letter });
    await heSave(env, orgId, "grade", g);
    await heAudit(env, orgId, member, "grade_approve", "grade", g.id, `student=${g.studentId} total=${g.total} letter=${g.letter}`);
    const acad = await heRecalcStudent(env, orgId, g.studentId, settings);
    return api(req, env, { ok: true, item: g, academic: acad });
  }
  if (segs.length === 3 && action === "amend" && method === "POST") {
    if (!heCan(member, "results.amend")) return heFail(req, env, 403, "forbidden", "لا تملك صلاحية تعديل النتائج المعتمدة.");
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") return heFail(req, env, 400, "invalid_body", "طلب غير صالح.");
    const reason = heS(body.reason, 300);
    if (reason.length < 3) return heFail(req, env, 400, "reason_required", "أدخل سبباً موثقاً لتعديل النتيجة المعتمدة.");
    const g = await heGet(env, orgId, "grade", id);
    if (!g) return heFail(req, env, 404, "not_found", "الدرجة غير موجودة.");
    if (g.status !== "approved") return heFail(req, env, 409, "not_approved", "هذه الدرجة غير معتمدة؛ استخدم الإدخال العادي.");
    const res = heComputeResult(settings, body.coursework !== undefined ? body.coursework : g.coursework, body.final !== undefined ? body.final : g.final);
    if (res.error) return heFail(req, env, 400, "invalid_score", res.error);
    if (res.total === null) return heFail(req, env, 400, "incomplete_grade", "أدخل درجات أعمال السنة والامتحان النهائي.");
    const oldSnap = { coursework: g.coursework, final: g.final, total: g.total, letter: g.letter, points: g.points, pass: g.pass };
    Object.assign(g, res);
    g.amended = true; g.amendedAt = Date.now(); g.amendedBy = member.userId; g.amendReason = reason;
    if (!Array.isArray(g.history)) g.history = [];
    g.history.push({ at: g.amendedAt, by: member.email, action: "amend", reason, old: oldSnap, new: { coursework: g.coursework, final: g.final, total: g.total, letter: g.letter, points: g.points, pass: g.pass } });
    await heSave(env, orgId, "grade", g);
    await heAudit(env, orgId, member, "grade_amend", "grade", g.id, `reason=${reason}; old=${oldSnap.total}; new=${g.total}`);
    await heRecalcStudent(env, orgId, g.studentId, settings);
    return api(req, env, { ok: true, item: g });
  }
  if (method === "POST" && segs.length === 1) {
    if (!heCan(member, "grades.enter")) return heFail(req, env, 403, "forbidden", "غير مصرح");
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") return heFail(req, env, 400, "invalid_body", "طلب غير صالح.");
    const studentId = heS(body.studentId, 80), sectionId = heS(body.sectionId, 80);
    const student = await heGet(env, orgId, "student", studentId);
    const section = await heGet(env, orgId, "section", sectionId);
    if (!student) return heFail(req, env, 404, "student_not_found", "الطالب غير موجود.");
    if (!section) return heFail(req, env, 404, "section_not_found", "الشعبة غير موجودة.");
    if (!(await heCanGradeSection(env, orgId, member, section))) return heFail(req, env, 403, "not_instructor", "لا يمكنك إدخال درجات شعبة لا تدرّسها.");
    const enrolls = await heList(env, orgId, "enroll");
    const enr = enrolls.find((e) => e.studentId === studentId && e.sectionId === sectionId && e.status === "registered");
    if (!enr) return heFail(req, env, 400, "not_enrolled", "الطالب غير مسجل في هذه الشعبة.");
    let g = (await heList(env, orgId, "grade")).find((x) => x.studentId === studentId && x.sectionId === sectionId);
    const created = !g;
    if (g && g.status === "approved") return heFail(req, env, 409, "grade_locked", "النتيجة معتمدة ومقفلة. استخدم إجراء التعديل الموثق.");
    const res = heComputeResult(settings, body.coursework !== undefined ? body.coursework : (g ? g.coursework : null), body.final !== undefined ? body.final : (g ? g.final : null));
    if (res.error) return heFail(req, env, 400, "invalid_score", res.error);
    const now = Date.now();
    if (!g) {
      g = { id: heNewId("grd"), studentId, sectionId, courseId: section.courseId, termId: section.termId, status: "draft", history: [], createdAt: now, enteredBy: member.userId };
    }
    Object.assign(g, res);
    g.enteredBy = member.userId; g.enteredAt = now;
    g.updatedAt = now;
    await jput(env, heKey(orgId, "grade:" + g.id), g);
    await heAudit(env, orgId, member, "grade_enter", "grade", g.id, `student=${studentId} section=${sectionId} total=${g.total}`);
    return api(req, env, { ok: true, item: g }, created ? 201 : 200);
  }
  if (method === "DELETE" && segs.length === 2 && id) {
    if (!heCan(member, "grades.enter")) return heFail(req, env, 403, "forbidden", "غير مصرح");
    const g = await heGet(env, orgId, "grade", id);
    if (!g) return heFail(req, env, 404, "not_found", "الدرجة غير موجودة.");
    if (g.status === "approved") return heFail(req, env, 409, "grade_locked", "لا يمكن حذف نتيجة معتمدة.");
    const sec = await heGet(env, orgId, "section", g.sectionId);
    if (!(await heCanGradeSection(env, orgId, member, sec))) return heFail(req, env, 403, "not_instructor", "غير مصرح.");
    await env.SCHOOL.delete(heKey(orgId, "grade:" + g.id));
    await heAudit(env, orgId, member, "grade_delete", "grade", g.id, `student=${g.studentId}`);
    return api(req, env, { ok: true });
  }
  return null;
}
async function heHandleEnrollments(req, env, orgId, member, segs, url, method) {
  const id = segs[1] || "";
  const settings = await heLoadSettings(env, orgId);
  const filterable = async (items) => heScopeFilter(env, orgId, member, items, "enroll");
  if (method === "GET") {
    if (!heCan(member, "registration.read")) return heFail(req, env, 403, "forbidden", "غير مصرح");
    if (id) {
      const e = await heGet(env, orgId, "enroll", id);
      if (!e) return heFail(req, env, 404, "not_found", "التسجيل غير موجود.");
      return api(req, env, { ok: true, item: e });
    }
    let items = await heList(env, orgId, "enroll");
    items = await filterable(items);
    const q = (k) => url.searchParams.get(k) || "";
    if (q("studentId")) items = items.filter((x) => x.studentId === q("studentId"));
    if (q("sectionId")) items = items.filter((x) => x.sectionId === q("sectionId"));
    if (q("termId")) items = items.filter((x) => x.termId === q("termId"));
    if (q("courseId")) items = items.filter((x) => x.courseId === q("courseId"));
    if (q("status")) items = items.filter((x) => x.status === q("status"));
    return api(req, env, { ok: true, items: items.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)) });
  }
  if (method === "POST" && !id) {
    if (!heCan(member, "registration.manage")) return heFail(req, env, 403, "forbidden", "غير مصرح");
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") return heFail(req, env, 400, "invalid_body", "طلب غير صالح.");
    const studentId = heS(body.studentId, 80), sectionId = heS(body.sectionId, 80);
    const student = await heGet(env, orgId, "student", studentId);
    if (!student) return heFail(req, env, 404, "student_not_found", "الطالب غير موجود.");
    if (student.status !== "active") return heFail(req, env, 400, "student_not_active", "لا يمكن تسجيل مقررات إلا للطالب النشط.");
    const section = await heGet(env, orgId, "section", sectionId);
    if (!section) return heFail(req, env, 404, "section_not_found", "الشعبة غير موجودة.");
    if (section.status !== "active") return heFail(req, env, 400, "section_closed", "الشعبة غير مفتوحة للتسجيل.");
    const term = await heGet(env, orgId, "term", section.termId);
    if (!term) return heFail(req, env, 404, "term_not_found", "الفصل الدراسي غير موجود.");
    if (term.status === "closed") return heFail(req, env, 400, "term_closed", "الفصل الدراسي مغلق.");
    const course = await heGet(env, orgId, "course", section.courseId);
    if (!course) return heFail(req, env, 404, "course_not_found", "المقرر غير موجود.");
    const enrolls = await heList(env, orgId, "enroll");
    const active = enrolls.filter((e) => e.studentId === studentId && e.status === "registered");
    const approved = (await heList(env, orgId, "grade")).filter((g) => g.studentId === studentId && g.status === "approved");
    const completed = new Set(approved.filter((g) => g.pass === true || (g.pass !== false && Number(g.points) > 0)).map((g) => g.courseId));
    if (completed.has(course.id)) return heFail(req, env, 409, "already_completed", "الطالب أنجز هذا المقرر مسبقاً.");
    const secTerm = new Set(active.filter((e) => e.termId === section.termId).map((e) => e.courseId));
    if (secTerm.has(course.id)) return heFail(req, env, 409, "duplicate_course", "الطالب مسجل في هذا المقرر في نفس الفصل.");
    if (section.capacity > 0 && enrolls.filter((e) => e.sectionId === sectionId && e.status === "registered").length >= section.capacity) return heFail(req, env, 409, "section_full", "اكتملت سعة الشعبة.");
    const missing = (course.prereqIds || []).filter((pid) => !completed.has(pid));
    if (missing.length) {
      const names = await Promise.all(missing.map(async (pid) => { const c = await heGet(env, orgId, "course", pid); return c ? c.name : pid; }));
      return api(req, env, { ok: false, code: "prereq_missing", error: "المتطلبات السابقة غير مكتملة: " + names.join("، "), missingPrereqIds: missing }, 400);
    }
    const courses = await heList(env, orgId, "course");
    const cById = Object.fromEntries(courses.map((c) => [c.id, c]));
    const curCredits = active.reduce((s, e) => s + (Number((cById[e.courseId] || {}).credits) || 0), 0);
    const newCredits = Math.round((curCredits + Number(course.credits)) * 100) / 100;
    if (newCredits > Number(settings.maxCredits)) return api(req, env, { ok: false, code: "max_credits", error: `تجاوزت الحد الأعلى للساعات (${settings.maxCredits}). الساعات الحالية: ${curCredits}`, maxCredits: settings.maxCredits }, 400);
    const enr = { id: heNewId("enr"), studentId, sectionId, courseId: course.id, termId: section.termId, status: "registered", createdAt: Date.now(), createdBy: member.userId };
    await heSave(env, orgId, "enroll", enr);
    await heAudit(env, orgId, member, "enroll_add", "enroll", enr.id, `student=${studentId} course=${course.code || course.id} term=${section.termId}`);
    return api(req, env, { ok: true, item: enr, credits: newCredits }, 201);
  }
  if (method === "DELETE" && id) {
    if (!heCan(member, "registration.manage")) return heFail(req, env, 403, "forbidden", "غير مصرح");
    const body = await req.json().catch(() => ({}));
    const enr = await heGet(env, orgId, "enroll", id);
    if (!enr) return heFail(req, env, 404, "not_found", "التسجيل غير موجود.");
    if (enr.status !== "registered") return heFail(req, env, 409, "already_dropped", "التسجيل محذوف مسبقاً.");
    const grades = await heList(env, orgId, "grade");
    if (grades.some((g) => g.studentId === enr.studentId && g.sectionId === enr.sectionId && g.status === "approved")) return heFail(req, env, 409, "grade_locked", "لا يمكن حذف مقرر له نتيجة معتمدة.");
    const term = await heGet(env, orgId, "term", enr.termId);
    if (term && term.status === "closed") return heFail(req, env, 400, "term_closed", "الفصل الدراسي مغلق.");
    const active = (await heList(env, orgId, "enroll")).filter((e) => e.studentId === enr.studentId && e.status === "registered");
    const courses = await heList(env, orgId, "course");
    const cById = Object.fromEntries(courses.map((c) => [c.id, c]));
    const curCredits = active.reduce((s, e) => s + (Number((cById[e.courseId] || {}).credits) || 0), 0);
    const after = Math.round((curCredits - Number((cById[enr.courseId] || {}).credits || 0)) * 100) / 100;
    const force = body && body.force === true;
    if (after < Number(settings.minCredits) && after > 0 - 1) {
      if (!force) return api(req, env, { ok: false, code: "min_credits", error: `سيقل العبء عن الحد الأدنى للساعات (${settings.minCredits}). أضف مقرراً بديلاً أو استخدم التجاوز الموثق.`, minCredits: settings.minCredits, after }, 400);
      if (!heS(body.overrideReason, 300)) return heFail(req, env, 400, "reason_required", "أدخل سبب التجاوز الموثق.");
      if (member.roleKey === "faculty" || member.roleKey === "hod" || member.roleKey === "viewer") return heFail(req, env, 403, "forbidden", "لا تملك صلاحية تجاوز الحد الأدنى.");
    }
    enr.status = "dropped"; enr.droppedAt = Date.now(); enr.droppedBy = member.userId;
    if (force) enr.overrideReason = heS(body.overrideReason, 300);
    await heSave(env, orgId, "enroll", enr);
    await heAudit(env, orgId, member, "enroll_drop", "enroll", enr.id, `student=${enr.studentId} course=${enr.courseId}${force ? " override=" + enr.overrideReason : ""}`);
    return api(req, env, { ok: true, item: enr });
  }
  return null;
}
async function heHandleStudents(req, env, orgId, member, segs, url, method) {
  const id = segs[1] || "", action = segs[2] || "";
  if (method === "GET" && action === "transcript") {
    if (!heCan(member, "students.read")) return heFail(req, env, 403, "forbidden", "غير مصرح");
    const student = await heGet(env, orgId, "student", id);
    if (!student) return heFail(req, env, 404, "not_found", "الطالب غير موجود.");
    const settings = await heLoadSettings(env, orgId);
    const sum = await heStudentSummary(env, orgId, student, settings);
    const grades = (await heList(env, orgId, "grade")).filter((g) => g.studentId === student.id).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
    return api(req, env, { ok: true, ...sum, student, grades });
  }
  if (method === "POST" && action === "status") {
    if (!heCan(member, "students.status")) return heFail(req, env, 403, "forbidden", "لا تملك صلاحية تعديل حالة القيد.");
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") return heFail(req, env, 400, "invalid_body", "طلب غير صالح.");
    const student = await heGet(env, orgId, "student", id);
    if (!student) return heFail(req, env, 404, "not_found", "الطالب غير موجود.");
    const reason = heS(body.reason, 300);
    const kind = String(body.action || "change");
    const now = Date.now();
    if (!Array.isArray(student.statusHistory)) student.statusHistory = [];
    if (kind === "reinstate") {
      if (!["withdrawn", "suspended", "dismissed", "deferred"].includes(student.status)) return heFail(req, env, 409, "bad_status", "إعادة القيد متاحة فقط للطالب الموقوف أو المؤجل أو المنسحب أو المفصول.");
      if (!reason) return heFail(req, env, 400, "reason_required", "أدخل سبب إعادة القيد.");
      student.statusHistory.push({ status: "active", previous: student.status, action: "reinstate", at: now, by: member.email, reason });
      student.status = "active";
    } else if (kind === "promote") {
      const levelId = heS(body.levelId, 80);
      const level = await heGet(env, orgId, "level", levelId);
      if (!level) return heFail(req, env, 400, "bad_ref", "المستوى الدراسي غير موجود.");
      student.statusHistory.push({ status: student.status, action: "promote", fromLevelId: student.levelId || "", levelId, at: now, by: member.email, reason });
      student.levelId = levelId;
    } else {
      const status = String(body.status || "");
      if (!HE_STUDENT_STATUSES.includes(status)) return heFail(req, env, 400, "invalid_status", "حالة القيد غير صالحة.");
      if (status !== student.status && !reason) return heFail(req, env, 400, "reason_required", "أدخل سبب تغيير حالة القيد.");
      student.statusHistory.push({ status, previous: student.status, at: now, by: member.email, reason });
      student.status = status;
    }
    await heSave(env, orgId, "student", student);
    await heAudit(env, orgId, member, "student_status", "student", student.id, `action=${kind} status=${student.status} reason=${reason}`);
    return api(req, env, { ok: true, item: student });
  }
  if (method === "GET" && action === "documents" && segs.length === 3) {
    if (!heCan(member, "students.read")) return heFail(req, env, 403, "forbidden", "غير مصرح");
    const student = await heGet(env, orgId, "student", id);
    if (!student) return heFail(req, env, 404, "not_found", "الطالب غير موجود.");
    const docs = (await heList(env, orgId, "studentdoc")).filter((d) => d.studentId === id).map((d) => ({ ...d, content: d.content ? "stored" : "" }));
    return api(req, env, { ok: true, items: docs });
  }
  if (method === "GET" && action === "documents" && segs[3]) {
    if (!heCan(member, "students.read")) return heFail(req, env, 403, "forbidden", "غير مصرح");
    const doc = await heGet(env, orgId, "studentdoc", segs[3]);
    if (!doc || doc.studentId !== id) return heFail(req, env, 404, "not_found", "المستند غير موجود.");
    return api(req, env, { ok: true, item: doc });
  }
  if (method === "GET" && action === "courses") {
    if (!heCan(member, "students.read")) return heFail(req, env, 403, "forbidden", "غير مصرح");
    const student = await heGet(env, orgId, "student", id);
    if (!student) return heFail(req, env, 404, "not_found", "الطالب غير موجود.");
    const settings = await heLoadSettings(env, orgId);
    const sum = await heStudentSummary(env, orgId, student, settings);
    return api(req, env, { ok: true, registered: sum.inProgress, completed: sum.completed, remaining: sum.remaining });
  }
  return null;
}
async function heHandleRoles(req, env, orgId, member, segs, url, method) {
  const key = segs[1] || "";
  if (!heCan(member, "roles.manage")) return heFail(req, env, 403, "forbidden", "غير مصرح بإدارة الأدوار.");
  if (method === "GET" && !key) {
    const custom = await heList(env, orgId, "role");
    const builtin = Object.entries(HE_ROLES).map(([k, v]) => ({ key: k, name: v.name, perms: v.perms.includes("*") ? HE_PERMS.slice() : v.perms.slice(), builtin: true }));
    return api(req, env, { ok: true, perms: HE_PERMS, roles: [...builtin, ...custom.map((c) => ({ key: c.key, name: c.name, perms: c.perms || [], builtin: false, updatedAt: c.updatedAt }))] });
  }
  const perms = (arr) => { if (!Array.isArray(arr)) return null; const out = [...new Set(arr.filter((p) => HE_PERMS.includes(p)))]; return out; };
  if (method === "POST" && !key) {
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") return heFail(req, env, 400, "invalid_body", "طلب غير صالح.");
    const name = heS(body.name, 80);
    if (name.length < 2) return heFail(req, env, 400, "name_required", "أدخل اسم الدور.");
    let rk = heS(body.key, 40).toLowerCase().replace(/[^a-z0-9_]/g, "_");
    if (!rk || rk.length < 2) rk = "role_" + randToken(5).replace(/[^a-zA-Z0-9]/g, "x").toLowerCase();
    if (HE_ROLES[rk] || await heGetRole(env, orgId, rk)) return heFail(req, env, 409, "duplicate_role", "يوجد دور بهذا المعرّف.");
    const ps = perms(body.perms);
    if (!ps || !ps.length) return heFail(req, env, 400, "perms_required", "اختر صلاحية واحدة على الأقل.");
    const item = { id: rk, key: rk, name, perms: ps, builtin: false, createdAt: Date.now() };
    await heSave(env, orgId, "role", item);
    await heAudit(env, orgId, member, "role_create", "role", rk, `perms=${ps.join(",")}`);
    return api(req, env, { ok: true, item: { key: rk, name, perms: ps, builtin: false } }, 201);
  }
  if ((method === "PUT" || method === "PATCH") && key) {
    if (HE_ROLES[key]) return heFail(req, env, 400, "builtin_role", "لا يمكن تعديل الأدوار الأساسية.");
    const cur = await jget(env, heKey(orgId, "role:" + key));
    if (!cur) return heFail(req, env, 404, "not_found", "الدور غير موجود.");
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") return heFail(req, env, 400, "invalid_body", "طلب غير صالح.");
    const name = body.name !== undefined ? heS(body.name, 80) : cur.name;
    if (name.length < 2) return heFail(req, env, 400, "name_required", "أدخل اسم الدور.");
    const ps = body.perms !== undefined ? perms(body.perms) : cur.perms;
    if (!ps || !ps.length) return heFail(req, env, 400, "perms_required", "اختر صلاحية واحدة على الأقل.");
    const item = { ...cur, name, perms: ps };
    await heSave(env, orgId, "role", item);
    await heAudit(env, orgId, member, "role_update", "role", key, `perms=${ps.join(",")}`);
    return api(req, env, { ok: true, item: { key, name, perms: ps, builtin: false } });
  }
  if (method === "DELETE" && key) {
    if (HE_ROLES[key]) return heFail(req, env, 400, "builtin_role", "لا يمكن حذف الأدوار الأساسية.");
    const cur = await jget(env, heKey(orgId, "role:" + key));
    if (!cur) return heFail(req, env, 404, "not_found", "الدور غير موجود.");
    const mems = await heList(env, orgId, "member");
    if (mems.some((m) => m.roleKey === key)) return heFail(req, env, 409, "role_in_use", "الدور مستخدم من قبل أعضاء؛ غيّر أدوارهم أولاً.");
    await env.SCHOOL.delete(heKey(orgId, "role:" + key));
    await heAudit(env, orgId, member, "role_delete", "role", key, "");
    return api(req, env, { ok: true });
  }
  return null;
}
async function heHandleMembers(req, env, orgId, org, member, segs, url, method) {
  if (!heCan(member, "roles.manage")) return heFail(req, env, 403, "forbidden", "غير مصرح.");
  if (method === "GET") {
    const users = (await listUsers(env)).filter((u) => u.orgId === orgId);
    const recs = await heList(env, orgId, "member");
    const byId = Object.fromEntries(recs.map((r) => [r.userId, r]));
    const out = [];
    for (const u of users) {
      const m = await heMember(env, orgId, u);
      const rec = byId[u.id] || {};
      out.push({ userId: u.id, name: u.name, email: u.email, appRole: u.role, status: u.status, roleKey: m.roleKey, roleName: m.roleName, collegeId: rec.collegeId || "", deptId: rec.deptId || "", facultyId: rec.facultyId || "", isOwner: u.role === "owner" });
    }
    return api(req, env, { ok: true, items: out });
  }
  if (method === "POST") {
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") return heFail(req, env, 400, "invalid_body", "طلب غير صالح.");
    const email = normEmail(body.email || "");
    const userId = heS(body.userId, 80);
    const users = (await listUsers(env)).filter((u) => u.orgId === orgId);
    const target = users.find((u) => (userId && u.id === userId) || (email && u.email === email));
    if (!target) return heFail(req, env, 404, "user_not_found", "المستخدم غير موجود في هذه المؤسسة.");
    if (target.role === "owner") return heFail(req, env, 400, "owner_immutable", "دور مالك المؤسسة ثابت ولا يمكن تغييره.");
    const roleKey = heS(body.roleKey, 40);
    const role = await heGetRole(env, orgId, roleKey);
    if (!role) return heFail(req, env, 400, "bad_role", "الدور غير موجود.");
    if (roleKey === "owner") return heFail(req, env, 400, "owner_immutable", "لا يمكن تعيين دور المالك لمستخدم آخر.");
    const collegeId = heS(body.collegeId, 80), deptId = heS(body.deptId, 80), facultyId = heS(body.facultyId, 80);
    for (const k of [["college", collegeId, "الكلية"], ["dept", deptId, "القسم العلمي"], ["faculty", facultyId, "عضو هيئة التدريس"]]) {
      if (k[1]) { const e = await heRef(env, orgId, k[0], k[1], k[2]); if (e) return heFail(req, env, 400, "bad_ref", e); }
    }
    const item = { id: target.id, userId: target.id, email: target.email, name: target.name, roleKey, collegeId, deptId, facultyId, updatedAt: Date.now() };
    await jput(env, heKey(orgId, "member:" + target.id), item);
    await heAudit(env, orgId, member, "member_role", "member", target.id, `${target.email} -> ${roleKey}`);
    return api(req, env, { ok: true, item });
  }
  return null;
}
async function heHandleReports(req, env, orgId, member, segs, url, method) {
  const what = segs[1] || "";
  if (method === "GET" && what === "summary") {
    if (!heCan(member, "reports.read")) return heFail(req, env, 403, "forbidden", "غير مصرح");
    const termId = url.searchParams.get("termId") || "";
    const [sections, courses, grades, enrolls, terms, students] = await Promise.all([
      heList(env, orgId, "section"), heList(env, orgId, "course"), heList(env, orgId, "grade"), heList(env, orgId, "enroll"), heList(env, orgId, "term"), heList(env, orgId, "student")
    ]);
    const cById = Object.fromEntries(courses.map((c) => [c.id, c]));
    const tById = Object.fromEntries(terms.map((t) => [t.id, t]));
    const sById = Object.fromEntries(students.map((s) => [s.id, s]));
    const rows = sections.filter((s) => !termId || s.termId === termId).map((s) => {
      const c = cById[s.courseId] || {};
      const enr = enrolls.filter((e) => e.sectionId === s.id && e.status === "registered");
      const gs = grades.filter((g) => g.sectionId === s.id && g.status === "approved" && g.total !== null);
      const passed = gs.filter((g) => g.pass === true || (g.pass !== false && Number(g.points) > 0)).length;
      const failed = gs.length - passed;
      return {
        sectionId: s.id, sectionCode: s.code || "", termId: s.termId, termName: (tById[s.termId] || {}).name || "", courseId: s.courseId, courseCode: c.code || "", courseName: c.name || "", credits: Number(c.credits) || 0,
        enrolled: enr.length, graded: gs.length, passed, failed, passRate: gs.length ? Math.round(passed / gs.length * 100) : 0,
        average: gs.length ? Math.round(gs.reduce((a, g) => a + Number(g.total), 0) / gs.length * 100) / 100 : 0
      };
    });
    const graded = rows.reduce((a, r) => a + r.graded, 0), passed = rows.reduce((a, r) => a + r.passed, 0), failed = rows.reduce((a, r) => a + r.failed, 0);
    return api(req, env, { ok: true, rows, totals: { enrolled: rows.reduce((a, r) => a + r.enrolled, 0), graded, passed, failed, passRate: graded ? Math.round(passed / graded * 100) : 0 }, generatedAt: Date.now() });
  }
  if (method === "GET" && what === "students") {
    if (!heCan(member, "reports.read")) return heFail(req, env, 403, "forbidden", "غير مصرح");
    let students = await heList(env, orgId, "student");
    students = await heScopeFilter(env, orgId, member, students, "student");
    const status = url.searchParams.get("status") || "";
    if (status) students = students.filter((s) => s.status === status);
    const settings = await heLoadSettings(env, orgId);
    const rows = [];
    for (const s of students) {
      const a = s.academic || {};
      rows.push({ id: s.id, studentNo: s.studentNo || "", name: s.name, status: s.status, collegeId: s.collegeId || "", deptId: s.deptId || "", programId: s.programId || "", levelId: s.levelId || "", gpa: a.gpa != null ? a.gpa : 0, earnedCredits: a.earnedCredits != null ? a.earnedCredits : 0, warnings: a.warnings || 0, standing: a.standing || "good" });
    }
    rows.sort((a, b) => (b.gpa || 0) - (a.gpa || 0));
    return api(req, env, { ok: true, rows, warningGpa: settings.warningGpa, generatedAt: Date.now() });
  }
  return null;
}
async function heHandleSync(req, env, orgId, member, segs, url, method) {
  if (method !== "GET") return null;
  if (!heCan(member, "sync.read")) return heFail(req, env, 403, "forbidden", "غير مصرح");
  const what = segs[1] || "";
  const colls = ["term", "calendar", "college", "dept", "major", "level", "program", "course", "section", "student", "studentdoc", "faculty", "exam", "enroll", "grade"];
  const strip = (c, items) => c === "studentdoc" ? items.map((d) => ({ ...d, content: d.content ? "stored" : "" })) : items;
  if (what === "snapshot") {
    const data = {};
    for (const c of colls) data[c] = strip(c, await heList(env, orgId, c));
    const settings = await heLoadSettings(env, orgId);
    return api(req, env, { ok: true, serverTime: Date.now(), settings, data });
  }
  if (what === "changes") {
    const since = Number(url.searchParams.get("since") || 0) || 0;
    const records = [];
    for (const c of colls) {
      const items = strip(c, await heList(env, orgId, c));
      for (const it of items) if ((it.updatedAt || 0) > since) records.push({ coll: c, item: it });
    }
    return api(req, env, { ok: true, serverTime: Date.now(), since, full: false, records });
  }
  return null;
}
async function heHandleDashboard(req, env, orgId, member, url) {
  if (!heCan(member, "reports.read")) return heFail(req, env, 403, "forbidden", "غير مصرح");
  const termId = url.searchParams.get("termId") || "";
  const [students, colleges, depts, faculty, courses, sections, enrolls, grades, terms, programs] = await Promise.all([
    heList(env, orgId, "student"), heList(env, orgId, "college"), heList(env, orgId, "dept"), heList(env, orgId, "faculty"),
    heList(env, orgId, "course"), heList(env, orgId, "section"), heList(env, orgId, "enroll"), heList(env, orgId, "grade"), heList(env, orgId, "term"), heList(env, orgId, "program")
  ]);
  const scopedStudents = await heScopeFilter(env, orgId, member, students, "student");
  const byStatus = {};
  for (const s of HE_STUDENT_STATUSES) byStatus[s] = 0;
  for (const s of scopedStudents) byStatus[s.status] = (byStatus[s.status] || 0) + 1;
  const activeEnrolls = enrolls.filter((e) => e.status === "registered" && (!termId || e.termId === termId));
  const approved = grades.filter((g) => g.status === "approved" && g.total !== null && (!termId || g.termId === termId));
  const passed = approved.filter((g) => g.pass === true || (g.pass !== false && Number(g.points) > 0)).length;
  const failed = approved.length - passed;
  const pendingApproval = grades.filter((g) => g.status === "submitted" && (!termId || g.termId === termId)).length;
  const gpaAvg = approved.length ? Math.round(approved.reduce((a, g) => a + Number(g.points || 0), 0) / approved.length * 100) / 100 : 0;
  const warnings = scopedStudents.filter((s) => s.academic && s.academic.standing && s.academic.standing !== "good").length;
  const facultyActive = faculty.filter((f) => f.employmentStatus === "active").length;
  const termList = terms.map((t) => ({ id: t.id, name: t.name, isCurrent: !!t.isCurrent, status: t.status }));
  const current = terms.find((t) => t.isCurrent) || null;
  const perCollege = colleges.map((c) => ({ collegeId: c.id, name: c.name, students: scopedStudents.filter((s) => s.collegeId === c.id).length, departments: depts.filter((d) => d.collegeId === c.id).length, faculty: faculty.filter((f) => f.collegeId === c.id).length, courses: courses.filter((x) => x.collegeId === c.id).length }));
  return api(req, env, {
    ok: true, generatedAt: Date.now(), termId: termId || "", currentTerm: current ? { id: current.id, name: current.name } : null, terms: termList,
    stats: {
      studentsTotal: scopedStudents.length, studentsActive: byStatus.active || 0, studentsByStatus: byStatus,
      colleges: colleges.length, departments: depts.length, programs: programs.length,
      facultyTotal: faculty.length, facultyActive,
      courses: courses.length, sections: sections.length, registeredCourses: activeEnrolls.length,
      approvedResults: approved.length, passed, failed, passRate: approved.length ? Math.round(passed / approved.length * 100) : 0,
      pendingApproval, averageGpa: gpaAvg, warnings
    },
    perCollege
  });
}
async function heResourceRoute(req, env, orgId, member, resName, segs, url, method) {
  const cfg = HE_RESOURCES[resName];
  if (!cfg) return null;
  const id = segs[1] || "";
  const coll = cfg.coll;
  if (segs.length > 2) return null;
  if (method === "GET") {
    if (!heCan(member, cfg.read)) return heFail(req, env, 403, "forbidden", "غير مصرح");
    if (id) {
      const item = await heGet(env, orgId, coll, id);
      if (!item) return heFail(req, env, 404, "not_found", `${cfg.label} غير موجود.`);
      const scoped = await heScopeFilter(env, orgId, member, [item], coll);
      if (!scoped.length) return heFail(req, env, 403, "forbidden", "هذا السجل خارج نطاق صلاحيتك.");
      return api(req, env, { ok: true, item: coll === "studentdoc" ? { ...item, content: item.content ? "stored" : "" } : item });
    }
    let items = await heList(env, orgId, coll);
    items = await heScopeFilter(env, orgId, member, items, coll);
    const q = (k) => url.searchParams.get(k) || "";
    for (const k of ["studentId", "sectionId", "courseId", "termId", "collegeId", "deptId", "majorId", "programId", "levelId", "status", "type", "instructorId"]) {
      if (q(k)) items = items.filter((x) => x[k] === q(k));
    }
    if (q("q")) {
      const s = q("q").toLowerCase();
      items = items.filter((x) => [x.name, x.code, x.studentNo, x.title, x.employeeNo, x.email, x.specialty].some((v) => String(v || "").toLowerCase().includes(s)));
    }
    heSortItems(items, coll);
    if (coll === "studentdoc") items = items.map((d) => ({ ...d, content: d.content ? "stored" : "" }));
    return api(req, env, { ok: true, items });
  }
  if (method === "POST" && !id) {
    if (!heCan(member, cfg.write)) return heFail(req, env, 403, "forbidden", "غير مصرح");
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object" || Array.isArray(body)) return heFail(req, env, 400, "invalid_body", "طلب غير صالح.");
    const r = await heCleanResource(env, orgId, coll, body, null);
    if (!r.ok) return heFail(req, env, 400, r.code, r.error);
    const item = r.item;
    item.id = heNewId(HE_COLL_PREFIX[coll] || "he");
    item.createdAt = Date.now();
    item.createdBy = member.userId;
    const now = Date.now();
    if (coll === "term" && item.isCurrent) {
      const others = await heList(env, orgId, "term");
      for (const t of others) if (t.isCurrent) { t.isCurrent = false; t.updatedAt = now; await jput(env, heKey(orgId, "term:" + t.id), t); }
    }
    if (coll === "student") { item.statusHistory = [{ status: item.status, at: now, by: member.email }]; item.academic = { gpa: 0, earnedCredits: 0, attemptedCredits: 0, warnings: 0, standing: "good" }; }
    await heSave(env, orgId, coll, item);
    await heAudit(env, orgId, member, coll + "_create", coll, item.id, item.name || item.code || item.title || item.studentNo || "");
    return api(req, env, { ok: true, item: coll === "studentdoc" ? { ...item, content: item.content ? "stored" : "" } : item }, 201);
  }
  if ((method === "PUT" || method === "PATCH") && id) {
    if (!heCan(member, cfg.write)) return heFail(req, env, 403, "forbidden", "غير مصرح");
    const existing = await heGet(env, orgId, coll, id);
    if (!existing) return heFail(req, env, 404, "not_found", `${cfg.label} غير موجود.`);
    const scoped = await heScopeFilter(env, orgId, member, [existing], coll);
    if (!scoped.length) return heFail(req, env, 403, "forbidden", "هذا السجل خارج نطاق صلاحيتك.");
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object" || Array.isArray(body)) return heFail(req, env, 400, "invalid_body", "طلب غير صالح.");
    // Entity-level version enforcement: no blind overwrite.
    const expRaw = (body.expectedUpdatedAt !== undefined) ? body.expectedUpdatedAt : (body.expectedVersion !== undefined ? body.expectedVersion : req.headers.get('X-Expected-UpdatedAt'));
    if (expRaw !== undefined && expRaw !== null && String(expRaw).trim() !== '') {
      const expNum = Number(expRaw);
      const curNum = Number(existing.updatedAt);
      const match = (!isNaN(expNum) && !isNaN(curNum)) ? (expNum === curNum) : (String(expRaw) === String(existing.updatedAt));
      if (!match) return heFail(req, env, 409, "version_conflict", "تعارض في إصدار السجل.");
    }
    const r = await heCleanResource(env, orgId, coll, body, existing);
    if (!r.ok) return heFail(req, env, 400, r.code, r.error);
    const item = r.item;
    item.id = existing.id; item.createdAt = existing.createdAt; item.createdBy = existing.createdBy;
    if (coll === "term" && item.isCurrent) {
      const others = await heList(env, orgId, "term");
      for (const t of others) if (t.id !== item.id && t.isCurrent) { t.isCurrent = false; t.updatedAt = Date.now(); await jput(env, heKey(orgId, "term:" + t.id), t); }
    }
    if (coll === "student" && item.status !== existing.status) {
      if (!Array.isArray(item.statusHistory)) item.statusHistory = [];
      item.statusHistory.push({ status: item.status, previous: existing.status, at: Date.now(), by: member.email, reason: heS(body.statusReason, 200) || "تعديل من الملف" });
    }
    await heSave(env, orgId, coll, item);
    await heAudit(env, orgId, member, coll + "_update", coll, item.id, item.name || item.code || item.title || item.studentNo || "");
    return api(req, env, { ok: true, item: coll === "studentdoc" ? { ...item, content: item.content ? "stored" : "" } : item });
  }
  if (method === "DELETE" && id) {
    if (!heCan(member, cfg.write)) return heFail(req, env, 403, "forbidden", "غير مصرح");
    const existing = await heGet(env, orgId, coll, id);
    if (!existing) return heFail(req, env, 404, "not_found", `${cfg.label} غير موجود.`);
    const scoped = await heScopeFilter(env, orgId, member, [existing], coll);
    if (!scoped.length) return heFail(req, env, 403, "forbidden", "هذا السجل خارج نطاق صلاحيتك.");
    const blocked = await heDeleteBlocked(env, orgId, coll, existing);
    if (blocked) return heFail(req, env, 409, "in_use", blocked);
    await env.SCHOOL.delete(heKey(orgId, coll + ":" + existing.id));
    await heAudit(env, orgId, member, coll + "_delete", coll, existing.id, existing.name || existing.code || existing.title || existing.studentNo || "");
    return api(req, env, { ok: true });
  }
  return null;
}
async function handleHigherEd(req, env, path) {
  const url = new URL(req.url);
  const method = req.method;
  const tail = path.slice("/api/higher-ed/".length);
  const segs = tail.split("/").filter(Boolean).map((s) => { try { return decodeURIComponent(s); } catch (e) { return s; } });
  if (segs.length === 1 && segs[0] === "context" && method === "GET") {
    const c = await requestOrgContext(env, req);
    if (!c) return api(req, env, { ok: false, code: "unauthorized" }, 401);
    if (c.kind !== "higher_ed") return api(req, env, { ok: false, code: "wrong_org_kind", error: "هذه البوابة لمؤسسات التعليم العالي فقط." }, 403);
    const org = c.org || { id: c.user.orgId, name: c.user.org || "" };
    const member = await heMember(env, c.org ? c.org.id : c.user.orgId, c.user);
    return api(req, env, { ok: true, org: { id: org.id, name: org.name, kind: "higher_ed" }, user: publicUser(c.user, org), role: member.roleKey, roleName: member.roleName, perms: member.perms, isOwner: member.isOwner, member: { collegeId: member.collegeId, deptId: member.deptId } });
  }
  const acc = await heAccess(req, env);
  if (acc.res) return acc.res;
  const { orgId, org, member } = acc;
  if (!segs.length) return heFail(req, env, 404, "not_found", "not found");
  const res0 = segs[0];
  let r = null;
  if (res0 === "me" && method === "GET") {
    return api(req, env, { ok: true, member: { userId: member.userId, name: member.name, email: member.email, roleKey: member.roleKey, roleName: member.roleName, perms: member.perms, isOwner: member.isOwner, collegeId: member.collegeId, deptId: member.deptId } });
  }
  if (res0 === "settings") {
    if (method === "GET") {
      if (!heCan(member, "settings.read")) return heFail(req, env, 403, "forbidden", "غير مصرح");
      return api(req, env, { ok: true, settings: await heLoadSettings(env, orgId) });
    }
    if (method === "PUT" || method === "PATCH" || method === "POST") {
      if (!heCan(member, "settings.manage")) return heFail(req, env, 403, "forbidden", "غير مصرح");
      const body = await req.json().catch(() => null);
      if (!body || typeof body !== "object") return heFail(req, env, 400, "invalid_body", "طلب غير صالح.");
      const cur = await heLoadSettings(env, orgId);
      const expRaw = (body.expectedUpdatedAt !== undefined) ? body.expectedUpdatedAt : (body.expectedVersion !== undefined ? body.expectedVersion : req.headers.get('X-Expected-UpdatedAt'));
      if (expRaw !== undefined && expRaw !== null && String(expRaw).trim() !== '') {
        const expNum = Number(expRaw); const curNum = Number(cur.updatedAt);
        const match = (!isNaN(expNum) && !isNaN(curNum)) ? (expNum === curNum) : (String(expRaw) === String(cur.updatedAt));
        if (!match) return heFail(req, env, 409, "version_conflict", "تعارض في إصدار الإعدادات.");
      }
      const merged = { ...cur, ...body, weights: { ...cur.weights, ...(body.weights || {}) }, gradingScale: body.gradingScale !== undefined ? body.gradingScale : cur.gradingScale };
      const r2 = heCleanSettings(merged);
      if (r2.error) return heFail(req, env, 400, "invalid_settings", r2.error);
      const saved = { ...r2.settings, updatedAt: Date.now(), updatedBy: member.userId };
      await jput(env, heKey(orgId, "settings"), saved);
      await heAudit(env, orgId, member, "settings_update", "settings", "", `weights=${saved.weights.coursework}/${saved.weights.final}; min=${saved.minCredits}; max=${saved.maxCredits}`);
      return api(req, env, { ok: true, settings: saved });
    }
    return heFail(req, env, 405, "method_not_allowed", "طريقة غير مسموحة.");
  }
  if (res0 === "dashboard" && method === "GET") return await heHandleDashboard(req, env, orgId, member, url);
  if (res0 === "audit" && method === "GET") {
    if (!heCan(member, "audit.read")) return heFail(req, env, 403, "forbidden", "غير مصرح");
    const keys = await listKeys(env, heKey(orgId, "audit:"), 500);
    const vals = (await Promise.all(keys.map((k) => jget(env, k.name)))).filter(Boolean);
    vals.sort((a, b) => (b.ts || 0) - (a.ts || 0));
    return api(req, env, { ok: true, items: vals.slice(0, 200) });
  }
  if (res0 === "roles") { r = await heHandleRoles(req, env, orgId, member, segs, url, method); if (r) return r; }
  if (res0 === "members") { r = await heHandleMembers(req, env, orgId, org, member, segs, url, method); if (r) return r; }
  if (res0 === "grades") { r = await heHandleGrades(req, env, orgId, member, segs, url, method); if (r) return r; }
  if (res0 === "enrollments") { r = await heHandleEnrollments(req, env, orgId, member, segs, url, method); if (r) return r; }
  if (res0 === "students") { r = await heHandleStudents(req, env, orgId, member, segs, url, method); if (r) return r; }
  if (res0 === "reports") { r = await heHandleReports(req, env, orgId, member, segs, url, method); if (r) return r; }
  if (res0 === "sync") { r = await heHandleSync(req, env, orgId, member, segs, url, method); if (r) return r; }
  if (res0 === "transcript" && method === "GET" && segs[1]) {
    if (!heCan(member, "students.read")) return heFail(req, env, 403, "forbidden", "غير مصرح");
    const student = await heGet(env, orgId, "student", segs[1]);
    if (!student) return heFail(req, env, 404, "not_found", "الطالب غير موجود.");
    const settings = await heLoadSettings(env, orgId);
    const sum = await heStudentSummary(env, orgId, student, settings);
    const grades = (await heList(env, orgId, "grade")).filter((g) => g.studentId === student.id).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
    return api(req, env, { ok: true, ...sum, student, grades });
  }
  if (res0 === "results" && segs[1] === "approve" && method === "POST") {
    if (!heCan(member, "results.approve")) return heFail(req, env, 403, "forbidden", "لا تملك صلاحية اعتماد النتائج.");
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") return heFail(req, env, 400, "invalid_body", "طلب غير صالح.");
    const termId = heS(body.termId, 80), sectionId = heS(body.sectionId, 80);
    if (!termId && !sectionId) return heFail(req, env, 400, "scope_required", "حدد الفصل الدراسي أو الشعبة.");
    const settings = await heLoadSettings(env, orgId);
    const all = await heList(env, orgId, "grade");
    const targets = all.filter((g) => g.status === "submitted" && (!termId || g.termId === termId) && (!sectionId || g.sectionId === sectionId));
    const now = Date.now();
    const studentsTouched = new Set();
    for (const g of targets) {
      g.status = "approved"; g.approvedBy = member.userId; g.approvedAt = now;
      if (!Array.isArray(g.history)) g.history = [];
      g.history.push({ at: now, by: member.email, action: "approve_bulk", total: g.total, letter: g.letter });
      await heSave(env, orgId, "grade", g);
      studentsTouched.add(g.studentId);
    }
    for (const sid of studentsTouched) await heRecalcStudent(env, orgId, sid, settings);
    await heAudit(env, orgId, member, "results_approve_bulk", "term", termId || sectionId, `count=${targets.length}`);
    return api(req, env, { ok: true, approved: targets.length, students: studentsTouched.size });
  }
  if (res0 === "faculty-load" && method === "GET") {
    if (!heCan(member, "faculty.read")) return heFail(req, env, 403, "forbidden", "غير مصرح");
    const termId = url.searchParams.get("termId") || "";
    const [facs, secs, courses, enrolls] = await Promise.all([heList(env, orgId, "faculty"), heList(env, orgId, "section"), heList(env, orgId, "course"), heList(env, orgId, "enroll")]);
    const cById = Object.fromEntries(courses.map((c) => [c.id, c]));
    const items = facs.map((f) => {
      const mine = secs.filter((s) => s.instructorId === f.id && (!termId || s.termId === termId));
      const secIds = new Set(mine.map((s) => s.id));
      const students = enrolls.filter((e) => secIds.has(e.sectionId) && e.status === "registered").length;
      const credits = mine.reduce((a, s) => a + (Number((cById[s.courseId] || {}).credits) || 0), 0);
      return { facultyId: f.id, name: f.name, employeeNo: f.employeeNo || "", employmentStatus: f.employmentStatus || "active", deptId: f.deptId || "", sections: mine.length, credits, students, maxLoad: Number(f.maxLoad) || 0, sectionsList: mine.map((s) => ({ id: s.id, code: s.code || "", courseId: s.courseId, courseName: (cById[s.courseId] || {}).name || "", termId: s.termId })) };
    });
    return api(req, env, { ok: true, items });
  }
  const cfg = HE_RESOURCES[res0];
  if (cfg) {
    r = await heResourceRoute(req, env, orgId, member, res0, segs, url, method);
    if (r) return r;
  }
  return heFail(req, env, 404, "not_found", "not found");
}
__name(handleHigherEd, "handleHigherEd");

function routeRedirect(location) {
  return new Response(null, { status: 302, headers: { location, "cache-control": "no-store" } });
}
async function serveAssetMerged(env, url, assetPath, html = false) {
  const r = await env.ASSETS.fetch(new Request(new URL(assetPath, url.origin).toString(), { method: "GET" }));
  if (!r.ok) return r;
  const h = new Headers(r.headers);
  for (const [k, v] of Object.entries(SECURITY_HEADERS)) h.set(k, v);
  if (html) {
    h.set("content-security-policy", HTML_CSP);
    h.set("cache-control", "no-store");
  }
  return new Response(r.body, { status: r.status, headers: h });
}


async function handleHaoma(req, env, path) {
  const a = await requireUser(env, req);
  if (!a) return api(req, env, { ok: false, code: "unauthorized" }, 401);
  const user = a.user;
  const orgIds = Array.isArray(user.orgIds) && user.orgIds.length ? user.orgIds : [user.orgId].filter(Boolean);
  const orgs = (await Promise.all(orgIds.map((id) => getOrg(env, id)))).filter(Boolean);
  if (path === "/api/haoma/home" && req.method === "GET") {
    const reqs = [];
    try {
      const list = await env.SCHOOL.list({ prefix: "idn:joinreq:", limit: 200 });
      for (const k of (list.keys || [])) {
        const raw = await env.SCHOOL.get(k.name);
        if (!raw) continue;
        const r = JSON.parse(raw);
        if (r.userEmail === user.email || orgs.some((o) => o.id === r.orgId && o.ownerEmail === user.email)) reqs.push(r);
      }
    } catch (e) {}
    return api(req, env, {
      ok: true,
      user: publicUser(user, await getOrg(env, user.orgId)),
      orgs: orgs.map((o) => ({ id: o.id, name: o.name, kind: orgKindOf(o) })),
      requests: reqs
    });
  }
  if (path === "/api/haoma/profile" && (req.method === "GET" || req.method === "POST" || req.method === "PATCH")) {
    if (req.method === "GET") {
      return api(req, env, { ok: true, user: publicUser(user, await getOrg(env, user.orgId)) });
    }
    const body = await req.json().catch(() => ({}));
    if (body.name) user.name = cleanStr(body.name, 80);
    if (body.phone) {
      const p = normPhoneE164(String(body.phone).trim(), body.country);
      if (p === null) return api(req, env, { ok: false, error: "رقم الهاتف غير صحيح (E.164)." }, 400);
      user.phone = p;
    }
    if (body.lang) user.lang = langOf(req, body);
    await putUser(env, user);
    await audit(env, req, "profile_update", user.email);
    return api(req, env, { ok: true, user: publicUser(user, await getOrg(env, user.orgId)) });
  }
  if (path === "/api/haoma/join-request" && req.method === "POST") {
    const body = await req.json().catch(() => ({}));
    const orgId = String(body.orgId || "").trim();
    const org = orgId ? await getOrg(env, orgId) : null;
    if (!org) return api(req, env, { ok: false, error: "المؤسسة غير موجودة." }, 404);
    const id = "jr_" + randToken(9);
    const rec = { id, orgId, orgName: org.name, userEmail: user.email, userName: user.name, status: "pending", createdAt: Date.now() };
    await env.SCHOOL.put("idn:joinreq:" + id, JSON.stringify(rec));
    await audit(env, req, "join_request", user.email, orgId);
    return api(req, env, { ok: true, request: rec });
  }
  if (path === "/api/haoma/join-approve" && req.method === "POST") {
    const body = await req.json().catch(() => ({}));
    const id = String(body.id || "").trim();
    const raw = await env.SCHOOL.get("idn:joinreq:" + id);
    if (!raw) return api(req, env, { ok: false, error: "الطلب غير موجود." }, 404);
    const rec = JSON.parse(raw);
    const org = await getOrg(env, rec.orgId);
    if (!org || org.ownerEmail !== user.email) return api(req, env, { ok: false, error: "غير مصرح." }, 403);
    const targetUser = await getUser(env, rec.userEmail);
    if (targetUser) {
      if (!Array.isArray(targetUser.orgIds)) targetUser.orgIds = [targetUser.orgId].filter(Boolean);
      if (!targetUser.orgIds.includes(rec.orgId)) targetUser.orgIds.push(rec.orgId);
      await putUser(env, targetUser);
    }
    rec.status = "approved";
    rec.approvedAt = Date.now();
    await env.SCHOOL.put("idn:joinreq:" + id, JSON.stringify(rec));
    await audit(env, req, "join_approved", user.email, rec.orgId);
    return api(req, env, { ok: true, request: rec });
  }
  return api(req, env, { ok: false, error: "not found" }, 404);
}

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url), path = url.pathname, host = url.hostname, method = req.method;
    // --- Idempotency layer (Phase 6) ---
    const idemKey = req.headers.get('X-Idempotency-Key') || req.headers.get('x-idempotency-key');
    const isMutating = method !== 'GET' && method !== 'HEAD' && method !== 'OPTIONS';
    let idemCacheKey = null;
    let idemFingerprint = null;
    let idemLockKey = null;
    if (idemKey && isMutating && path.startsWith('/api/')) {
      // bind to user/session/org when available (best-effort; cookie-based) for scope isolation
      const cookie = req.headers.get('cookie') || '';
      let scope = cookie;
      try {
        const m = cookie.match(/haoma_id=([^;]+)/);
        if (m) {
          const token = decodeURIComponent(m[1]);
          const sessRaw = await env.SCHOOL.get('idn:sess:' + sha256hex(token));
          if (sessRaw) {
            const s = JSON.parse(sessRaw);
            scope = token + '|' + (s.uid || s.userId || '') + '|' + (s.orgId || '');
          }
        }
      } catch (e) {}
      const fpInput = method + '|' + path + '|' + (await (async () => { try { return await req.clone().text(); } catch (e) { return ''; } })());
      idemFingerprint = await sha256hex(fpInput);
      const bind = await sha256hex(idemKey + '|' + method + '|' + path + '|' + scope);
      idemCacheKey = 'idem:' + bind.slice(0, 40);
      idemLockKey = 'idemlock:' + idemCacheKey;
      const cachedRaw = await env.SCHOOL.get(idemCacheKey);
      if (cachedRaw) {
        try {
          const cached = JSON.parse(cachedRaw);
          if (cached.fingerprint && cached.fingerprint !== idemFingerprint) {
            return api(req, env, { ok: false, error: 'idempotency key reused with different payload' }, 409);
          }
          const headers = Object.assign({ 'X-Idempotent-Replayed': 'true' }, cached.headers || {});
          return new Response(cached.body, { status: cached.status, headers });
        } catch (e) {}
      }
      // Concurrent duplicate protection (best-effort lock)
      try {
        const lockRaw = await env.SCHOOL.get(idemLockKey);
        if (lockRaw) {
          return api(req, env, { ok: false, error: 'request in progress' }, 409);
        }
        await env.SCHOOL.put(idemLockKey, '1', { expirationTtl: 30 });
      } catch (e) {}
    }
    let response;
    try { response = await (async () => {
      if (path.startsWith("/api/")) {
        if (path.startsWith("/api/higher-ed/")) {
          if (method === "OPTIONS") return preflight(req, env);
          if (method !== "GET" && method !== "HEAD" && badOrigin(req, env)) return api(req, env, { ok: false, error: "origin not allowed" }, 403);
          try { return await handleHigherEd(req, env, path); }
          catch (e) { console.error("higher-ed api error", path, e && e.message); return api(req, env, { ok: false, error: "\u062E\u0637\u0623 \u0641\u064A \u0627\u0644\u062E\u0627\u062F\u0645" }, 500); }
        }
        if (path === "/api/email/unsubscribe" && (method === "GET" || method === "POST")) {
          try { return await handleUnsubscribe(req, env); }
          catch (e) { return api(req, env, { ok: false, error: "\u062E\u0637\u0623 \u0641\u064A \u0627\u0644\u062E\u0627\u062F\u0645" }, 500); }
        }
        const isIdentityApi = path === "/api/auth/config" || path.startsWith("/api/auth/") ||
          path.startsWith("/api/identity-admin/") || path === "/api/users" || path.startsWith("/api/users/") ||
          path === "/api/email/prefs" || path.startsWith("/api/admin/email/") || path.startsWith("/api/haoma/");
        if (isIdentityApi) {
          if (method === "OPTIONS") return preflight(req, env);
          if (method !== "GET" && method !== "HEAD" && badOrigin(req, env)) return api(req, env, { ok: false, error: "origin not allowed" }, 403);
          try {
            if (path === "/api/email/prefs" && (method === "GET" || method === "POST")) return await handleEmailPrefs(req, env);
            if (path.startsWith("/api/admin/email/")) return await handleEmailAdmin(req, env, path, ctx);
            if (path === "/api/auth/config" || path.startsWith("/api/auth/")) return await handleAuth(req, env, path);
            if (path.startsWith("/api/identity-admin/")) return await handleIdentityAdmin(req, env, path);
            if (path === "/api/users" || path.startsWith("/api/users/")) return await handleUsers(req, env, path);
            if (path.startsWith("/api/haoma/")) return await handleHaoma(req, env, path);
          } catch (e) {
            console.error("identity api error", path, e && e.message);
            return api(req, env, { ok: false, error: "\u062E\u0637\u0623 \u0641\u064A \u0627\u0644\u062E\u0627\u062F\u0645" }, 500);
          }
        }
        // In-app notifications API (org-scoped)
        if (path === "/api/notifications" && req.method === "GET") return await handleNotificationsList(req, env);
        if (path === "/api/notifications" && req.method === "POST") return await handleNotificationsCreate(req, env);
        if (path === "/api/notifications/read" && req.method === "POST") return await handleNotificationsRead(req, env);
        // Sync reconciliation (Phase 6)
        if (path === "/api/sync/status" && req.method === "GET") return await handleSyncStatus(req, env);
        if (path === "/api/sync/reconcile" && req.method === "POST") return await handleSyncReconcile(req, env);
        try {
          return await LEGACY.api(req, env, path);
        } catch (e) {
          console.error("legacy api error", path, e && e.message);
          return LEGACY.json({ ok: false, error: "server error" }, 500);
        }
      }
      if (host === LEGACY.CONTROL_HOST) {
        if (path === LEGACY.PANEL || path.startsWith(LEGACY.PANEL + "/")) return Response.redirect("https://" + LEGACY.CONTROL_HOST + "/", 302);
        if (path === "/") return await LEGACY.panel(req, env, "/");
        if (path === "/setup" || path === "/login" || path === "/logout") return await LEGACY.panel(req, env, path);
        if (path === "/messages" || path.startsWith("/messages/") || path === "/mail") return Response.redirect("https://control.haoma.ly/admin", 302);
        if (path === "/admin" || path === "/admin/" || path === "/admin.html") return await serveAssetMerged(env, url, "/admin.html", true);
        if (path.startsWith("/admin/")) return Response.redirect("https://control.haoma.ly/admin", 302);
        if (path.startsWith("/fonts/")) return await LEGACY.proxyToEdu(req, path);
        if (path === "/account" || path.startsWith("/account/")) return Response.redirect("https://edu.haoma.ly/account", 302);
        if (path === "/school" || path === "/app") return Response.redirect("https://edu.haoma.ly/", 302);
        return Response.redirect("https://" + LEGACY.CONTROL_HOST + "/", 302);
      }
      if (path === LEGACY.PANEL || path.startsWith(LEGACY.PANEL + "/")) {
        const suffix = path.slice(LEGACY.PANEL.length);
        return Response.redirect("https://" + LEGACY.CONTROL_HOST + (suffix || "/"), 302);
      }
      if (path === "/admin" || path === "/admin/" || path === "/admin.html") return await serveAssetMerged(env, url, "/admin.html", true);
      // Higher-ed portal: only higher_ed organisations (kind read from the trusted org record, never from the browser).
      if (path === "/higher-ed" || path === "/higher-ed/" || path === "/higher-ed.html") {
        if (path !== "/higher-ed") return routeRedirect("/higher-ed");
        let ctxHe = await requestOrgContext(env, req);
        if (!ctxHe) return routeRedirect("/login?next=%2Fhigher-ed");
        if (ctxHe.kind !== "higher_ed") {
          // Switch the active organisation to a higher-ed one owned by this user, if available.
          const u = ctxHe.user;
          const ids = Array.isArray(u.orgIds) && u.orgIds.length ? u.orgIds : [u.orgId].filter(Boolean);
          for (const oid of ids) {
            const oo = await getOrg(env, oid);
            if (oo && orgKindOf(oo) === "higher_ed") { u.orgId = oid; await putUser(env, u); break; }
          }
          ctxHe = await requestOrgContext(env, req);
        }
        if (!ctxHe) return routeRedirect("/login?next=%2Fhigher-ed");
        if (ctxHe.kind !== "higher_ed") return routeRedirect("/");
        return await serveAssetMerged(env, url, "/higher-ed.html", true);
      }
      // School app: school organisations and guests only; higher_ed organisations are sent to their own portal.
      if (path === "/" || path === "/index.html") {
        const ctxHome = await requestOrgContext(env, req);
        if (ctxHome && ctxHome.kind === "higher_ed") {
          // If this user also owns a school organisation, switch the active org to it so the
          // school system opens instead of silently entering the university account.
          const u = ctxHome.user;
          const ids = Array.isArray(u.orgIds) && u.orgIds.length ? u.orgIds : [u.orgId].filter(Boolean);
          let switched = false;
          for (const oid of ids) {
            const oo = await getOrg(env, oid);
            if (oo && orgKindOf(oo) === "school") { u.orgId = oid; await putUser(env, u); switched = true; break; }
          }
          if (switched) {
            const ctx2 = await requestOrgContext(env, req);
            if (ctx2 && ctx2.kind === "school") return await serveAssetMerged(env, url, "/index.html", true);
          }
          return routeRedirect("/higher-ed");
        }
        return await serveAssetMerged(env, url, "/index.html", true);
      }
      if (path === "/home" || path === "/home/") return await serveAssetMerged(env, url, "/home.html", true);
      if (path === "/welcome" || path === "/welcome/") return await serveAssetMerged(env, url, "/welcome.html", true);
      if (path === "/profile" || path === "/profile/") return await serveAssetMerged(env, url, "/profile.html", true);
      if (AUTH_PAGE_RE.test(path)) return await serveAssetMerged(env, url, "/auth.html", true);
      return await serveAssetMerged(env, url, path, path.endsWith(".html"));
    })(); } catch (e) {
      const msg = String((e && e.message) || e);
      console.error("worker error", path, msg, e && e.stack);
      if (path.startsWith("/api/")) response = api(req, env, { ok: false, error: "\u062E\u0637\u0623 \u0641\u064A \u0627\u0644\u062E\u0627\u062F\u0645" }, 500);
      else response = new Response("server error", { status: 500, headers: SECURITY_HEADERS });
    }
    if (idemLockKey) { try { await env.SCHOOL.delete(idemLockKey); } catch (e) {} }
    if (idemCacheKey && response) {
      try {
        const bodyText = await response.clone().text();
        const headersObj = {};
        response.headers.forEach((v, k) => { headersObj[k] = v; });
        await env.SCHOOL.put(idemCacheKey, JSON.stringify({
          status: response.status,
          body: bodyText,
          headers: headersObj,
          fingerprint: idemFingerprint,
          cachedAt: Date.now()
        }), { expirationTtl: 86400 });
      } catch (e) {}
    }
    return response;
  },
  async queue(batch, env, ctx) {
    return await handleQueueBatch(batch, env);
  },
  async scheduled(event, env, ctx) {
    try { await sendInactiveReminders(env); } catch (e) {}
    try { await runSubscriptionReminders(env); } catch (e) {}
    try { await drainRunningBatches(env); } catch (e) {}
  }
};
