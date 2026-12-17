// shared/idempotency.js
// UUID v4 generation per operation. Dependency-free. Works in browser, WebView, and Node.

export function uuidv4() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    try { return crypto.randomUUID(); } catch (e) { /* fall through */ }
  }
  // Fallback (RFC4122 v4) using crypto.getRandomValues if available.
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const b = new Uint8Array(16);
    crypto.getRandomValues(b);
    b[6] = (b[6] & 0x0f) | 0x40;
    b[8] = (b[8] & 0x3f) | 0x80;
    const h = [...b].map(x => x.toString(16).padStart(2, '0'));
    return `${h.slice(0,4).join('')}-${h.slice(4,6).join('')}-${h.slice(6,8).join('')}-${h.slice(8,10).join('')}-${h.slice(10,16).join('')}`;
  }
  // Last-resort fallback (not cryptographically strong; dev only).
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

// Build an idempotency key for a logical operation.
// opType: e.g. 'student.create', 'grade.amend'
// entityId: optional target id
export function idempotencyKey(opType, entityId) {
  const base = String(opType || 'op').replace(/[^a-z0-9._-]/gi, '_');
  const id = entityId ? String(entityId) : '';
  return `${base}:${id}:${uuidv4()}`;
}

export default { uuidv4, idempotencyKey };